import { NextResponse } from 'next/server';
import { arcMainnet } from '@/lib/chains';
import { LIFTUP_FACTORY, LIFTUP_LIFT_ENGINE, LIFTUP_ROUTER } from '@/lib/liftupAmm';
import { DEPLOYED_PAIR_ADDRESSES } from '@/lib/pools';
import { CIRBTC_ON_ARC, EURC_ON_ARC, USDC_ON_ARC } from '@/lib/tokens';
import { LOG_CHUNK_BLOCKS } from '@/lib/arcLogsTransport';

// eth_getLogs for one aligned block chunk, served through the CDN.
// Finished chunks never change (Arc has instant finality), so they are
// cached for a year and the public RPC is hit once per chunk instead of
// once per page view.

export const dynamic = 'force-dynamic';

const RPC = arcMainnet.rpcUrls.default.http[0];
const CHUNK = BigInt(LOG_CHUNK_BLOCKS);
const ALLOWED = new Set(
  [
    LIFTUP_FACTORY,
    LIFTUP_ROUTER,
    LIFTUP_LIFT_ENGINE,
    USDC_ON_ARC,
    EURC_ON_ARC,
    CIRBTC_ON_ARC,
    ...DEPLOYED_PAIR_ADDRESSES,
  ].map((a) => a.toLowerCase()),
);
const HEX32 = /^0x[0-9a-fA-F]{64}$/;

let head: { block: bigint; at: number } | null = null;

// Per-instance: finished chunks kept in memory, identical misses share one
// upstream call, and at most 2 upstream calls run at once (the public RPC
// rate-limits at roughly 1–2 req/s per IP).
const done = new Map<string, unknown[]>();
const pending = new Map<string, Promise<unknown[]>>();
const MAX_DONE = 5_000;
let active = 0;
const waiting: (() => void)[] = [];

async function limited<T>(fn: () => Promise<T>): Promise<T> {
  if (active >= 2) await new Promise<void>((r) => waiting.push(r));
  active++;
  try {
    return await fn();
  } finally {
    active--;
    waiting.shift()?.();
  }
}

async function rpc(method: string, params: unknown[]) {
  return limited(() => rpcOnce(method, params));
}

async function rpcOnce(method: string, params: unknown[]) {
  for (let i = 0; ; i++) {
    const res = await fetch(RPC, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
      cache: 'no-store',
    });
    const json = res.ok ? await res.json() : null;
    if (json && !json.error) return json.result;
    const limited = res.status === 429 || json?.error?.code === -32005;
    if (!limited || i >= 4) {
      throw new Error(json?.error?.message ?? `RPC HTTP ${res.status}`);
    }
    await new Promise((r) => setTimeout(r, 400 * 2 ** i));
  }
}

async function latestBlock(): Promise<bigint> {
  if (head && Date.now() - head.at < 2_000) return head.block;
  head = { block: BigInt(await rpc('eth_blockNumber', [])), at: Date.now() };
  return head.block;
}

function validTopics(t: unknown): boolean {
  if (t === undefined) return true;
  if (!Array.isArray(t) || t.length > 4) return false;
  return t.every(
    (x) =>
      x === null ||
      (typeof x === 'string' && HEX32.test(x)) ||
      (Array.isArray(x) && x.length <= 8 && x.every((y) => typeof y === 'string' && HEX32.test(y))),
  );
}

export async function GET(req: Request) {
  const sp = new URL(req.url).searchParams;
  const k = Number(sp.get('k'));
  let filter: { address?: unknown; topics?: unknown };
  try {
    filter = JSON.parse(sp.get('q') ?? '');
  } catch {
    return NextResponse.json({ error: 'bad q' }, { status: 400 });
  }
  const addrs = Array.isArray(filter.address) ? filter.address : [filter.address];
  if (
    !Number.isSafeInteger(k) ||
    k < 0 ||
    addrs.length === 0 ||
    addrs.length > 16 ||
    !addrs.every((a) => typeof a === 'string' && ALLOWED.has(a.toLowerCase())) ||
    !validTopics(filter.topics)
  ) {
    return NextResponse.json({ error: 'bad request' }, { status: 400 });
  }

  try {
    const from = BigInt(k) * CHUNK;
    const end = from + CHUNK - 1n;
    const latest = await latestBlock();
    const complete = end <= latest;
    const key = `${k}|${sp.get('q')}`;
    let logs = complete ? done.get(key) : undefined;
    if (!logs && from <= latest) {
      const toBlock = '0x' + (complete ? end : latest).toString(16);
      const pkey = `${key}|${toBlock}`;
      let p = pending.get(pkey);
      if (!p) {
        p = rpc('eth_getLogs', [
          {
            address: filter.address,
            topics: filter.topics,
            fromBlock: '0x' + from.toString(16),
            toBlock,
          },
        ]).finally(() => pending.delete(pkey));
        pending.set(pkey, p);
      }
      logs = await p;
      if (complete) {
        if (done.size >= MAX_DONE) done.delete(done.keys().next().value!);
        done.set(key, logs);
      }
    }
    logs ??= [];
    return NextResponse.json(logs, {
      headers: {
        'Cache-Control': complete
          ? 'public, max-age=31536000, s-maxage=31536000, immutable'
          : 'public, max-age=5, s-maxage=10, stale-while-revalidate=30',
      },
    });
  } catch (e) {
    return NextResponse.json(
      { error: (e as Error).message },
      { status: 502, headers: { 'Cache-Control': 'no-store' } },
    );
  }
}
