import { fallback, http, type Transport } from 'viem';

/** Block span of one cached log chunk; under Arc RPC's 10k getLogs cap. */
export const LOG_CHUNK_BLOCKS = 9_500;

const CHUNK = BigInt(LOG_CHUNK_BLOCKS);

type RpcLog = { blockNumber: string; logIndex: string };

// Hooks ask for overlapping ranges at the same time; share in-flight fetches.
const inflight = new Map<string, Promise<RpcLog[]>>();

function fetchChunk(url: string): Promise<RpcLog[]> {
  let p = inflight.get(url);
  if (!p) {
    p = fetch(url)
      .then(async (r) => {
        if (!r.ok) throw new Error(`/api/logs ${r.status}`);
        return (await r.json()) as RpcLog[];
      })
      .finally(() => inflight.delete(url));
    inflight.set(url, p);
  }
  return p;
}

type LogFilter = {
  address?: string | string[];
  topics?: unknown[];
  fromBlock?: string;
  toBlock?: string;
  blockHash?: string;
};

/**
 * Arc transport. Browser eth_getLogs calls go to /api/logs, split into
 * aligned chunks so every visitor asks for the same URLs and the CDN
 * answers instead of the rate-limited public RPC. Everything else goes to
 * the RPCs in order, moving to the next one when a call fails (e.g. 429).
 */
export function arcLogsTransport(rpcUrls: string[]): Transport {
  const base = fallback(rpcUrls.map((url) => http(url, { retryCount: 0 })));
  return (params) => {
    const t = base(params);
    const request = (async (args: { method: string; params?: unknown }) => {
      const filter = (args.params as LogFilter[] | undefined)?.[0];
      if (
        args.method !== 'eth_getLogs' ||
        typeof window === 'undefined' ||
        !filter ||
        filter.blockHash ||
        !filter.fromBlock?.startsWith('0x') ||
        !filter.toBlock?.startsWith('0x')
      ) {
        return t.request(args as never);
      }
      const from = BigInt(filter.fromBlock);
      const to = BigInt(filter.toBlock);
      const q = encodeURIComponent(
        JSON.stringify({ address: filter.address, topics: filter.topics }),
      );
      const chunks: Promise<RpcLog[]>[] = [];
      for (let k = from / CHUNK; k <= to / CHUNK; k++) {
        chunks.push(fetchChunk(`/api/logs?k=${k}&q=${q}`));
      }
      return (await Promise.all(chunks))
        .flat()
        .filter((l) => {
          const b = BigInt(l.blockNumber);
          return b >= from && b <= to;
        });
    }) as typeof t.request;
    return { ...t, request };
  };
}
