'use client';

import { useMemo, useState } from 'react';
import { ExternalLink, Search, ShieldCheck } from 'lucide-react';
import { arcMainnet } from '@/lib/chains';
import { useEarnVaults } from '@/hook/useEarnVaults';

const pct = (n: number) => `${(n * 100).toFixed(2)}%`;
const usd = (n: number) =>
  n >= 1_000_000 ? `$${(n / 1_000_000).toFixed(2)}M` : n >= 1_000 ? `$${(n / 1_000).toFixed(1)}K` : `$${n.toFixed(0)}`;

/**
 * Existing lending vaults on Arc Mainnet, sourced from Circle Earn Kit.
 */
export function VaultsClient() {
  const { data: vaults, isLoading, error } = useEarnVaults();
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!vaults || !q) return vaults ?? [];
    return vaults.filter((v) =>
      [v.name, v.protocol, v.curator ?? '', v.asset].some((s) => s.toLowerCase().includes(q)),
    );
  }, [vaults, query]);

  return (
    <div className="space-y-4">
      <div className="px-1 pb-1">
        <h1 className="font-display text-xl font-semibold tracking-tight">Pools</h1>
        <p className="text-xs text-ink-muted">
          Lending vaults live on Arc Mainnet · data from Circle Earn Kit
        </p>
      </div>

      <div className="relative">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-subtle" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search vault, protocol, curator…"
          className="w-full rounded-xl border border-border bg-bg-surface/40 py-2.5 pl-9 pr-3 text-sm text-ink placeholder:text-ink-subtle focus:border-brand-400/40 focus:outline-none"
        />
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-bg-surface/40 backdrop-blur">
        <div className="hidden grid-cols-[2fr_1fr_1fr_1fr_1fr] gap-3 border-b border-border px-5 py-3 text-[11px] uppercase tracking-[0.14em] text-ink-subtle md:grid">
          <span>Vault</span>
          <span className="text-right">APY</span>
          <span className="text-right">30d APY</span>
          <span className="text-right">Deposits</span>
          <span className="text-right">Available</span>
        </div>

        {isLoading && <p className="px-5 py-8 text-center text-sm text-ink-muted">Loading vaults…</p>}
        {error && <p className="px-5 py-8 text-center text-sm text-gold-300">Could not load vaults.</p>}
        {!isLoading && !error && filtered.length === 0 && (
          <p className="px-5 py-8 text-center text-sm text-ink-muted">No vaults found.</p>
        )}

        {filtered.map((v) => (
          <a
            key={v.address}
            href={`${arcMainnet.blockExplorers.default.url}/address/${v.address}`}
            target="_blank"
            rel="noreferrer noopener"
            className="grid grid-cols-2 gap-3 border-b border-border/60 px-5 py-4 text-sm transition-colors last:border-b-0 hover:bg-bg-base/40 md:grid-cols-[2fr_1fr_1fr_1fr_1fr]"
          >
            <div className="col-span-2 min-w-0 md:col-span-1">
              <div className="flex items-center gap-2">
                <span className="truncate text-ink">{v.name}</span>
                {v.circleGuarded && <ShieldCheck size={13} className="shrink-0 text-brand-400" />}
                <ExternalLink size={12} className="shrink-0 text-ink-subtle" />
              </div>
              <div className="mt-0.5 text-[11px] text-ink-muted">
                {v.protocol}
                {v.curator ? ` · ${v.curator}` : ''} · {v.asset}
                {v.status === 'low_liquidity' ? ' · low liquidity' : ''}
              </div>
            </div>
            <div className="md:text-right">
              <span className="text-[11px] text-ink-subtle md:hidden">APY </span>
              <span className="text-brand-400">{pct(v.apy)}</span>
            </div>
            <div className="text-right text-ink-muted">
              <span className="text-[11px] text-ink-subtle md:hidden">30d </span>
              {v.apy30d === null ? '—' : pct(v.apy30d)}
            </div>
            <div className="md:text-right">
              <span className="text-[11px] text-ink-subtle md:hidden">Deposits </span>
              {usd(v.totalDeposits)}
            </div>
            <div className="text-right text-ink-muted">
              <span className="text-[11px] text-ink-subtle md:hidden">Available </span>
              {usd(v.available)}
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}
