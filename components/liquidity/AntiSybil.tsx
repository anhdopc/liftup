'use client';

import { motion } from 'framer-motion';
import {
  ShieldAlert,
  Users,
  Clock,
  Award,
  TrendingUp,
  Fingerprint,
} from 'lucide-react';

/**
 * Anti-Sybil section.
 *
 * Rules from docs/lift-engine-spec.md (v1.1):
 *   - LP rewards need $100+ in pool and a 24h hold (trust gate)
 *   - Trader cashback is linear in volume, so wallet-splitting earns nothing extra
 *   - Weekly / monthly trader bonuses have activity gates
 *   - Monthly LP has the strictest hold requirement
 *   - Every amount is reproducible from on-chain events
 */
const RULES = [
  {
    icon: Clock,
    title: '24h LP trust gate',
    desc:
      'Liquidity must sit in the pool for at least 24 hours before it counts for any LP reward. Hot money that adds and pulls inside a day earns nothing.',
    badge: 'LP rewards',
  },
  {
    icon: Users,
    title: '$100 minimum LP value',
    desc:
      'Positions under $100 at the snapshot block are excluded from every LP cadence. Their would-be share goes to qualifying LPs.',
    badge: 'LP rewards',
  },
  {
    icon: TrendingUp,
    title: 'Linear cashback',
    desc:
      'Instant cashback is a fixed share of swap volume. Splitting the same volume across N wallets earns the same total and only adds gas — Sybil is self-defeating.',
    badge: 'Trader cashback',
  },
  {
    icon: Fingerprint,
    title: 'Activity gates on bonuses',
    desc:
      'Weekly bonus needs ≥ $1,000 volume or 5 active days in 7. Monthly needs ≥ $5,000 or 20 active days. One-off swaps never dilute committed traders.',
    badge: 'Weekly · Monthly',
  },
  {
    icon: Award,
    title: 'Strictness scales with cadence',
    desc:
      'Daily LP needs 24h. Monthly LP needs 20 days held in the month or a $5,000 average position — the hardest reward to farm.',
    badge: 'Daily → Monthly',
  },
  {
    icon: ShieldAlert,
    title: 'Reproducible from chain data',
    desc:
      'Every credit is computed from on-chain Swap and LP Transfer events with the published formulas, and emits an Accrued event anyone can audit.',
    badge: 'Verifiable',
  },
];

export function AntiSybil() {
  return (
    <section id="anti-sybil" className="relative py-20">
      <div className="mx-auto max-w-6xl px-4">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs uppercase tracking-[0.18em] text-brand-400">
            Anti-sybil &amp; fairness
          </p>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            Farming <span className="text-gradient-lift">doesn&apos;t pay</span>.
          </h2>
          <p className="mt-4 text-ink-muted">
            Sybil farming is the silent killer of every reward protocol.
            LiftUp&apos;s rules are light on real users and make multi-account
            farming pointless — rewards scale with volume and time held, not
            with the number of wallets.
          </p>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {RULES.map((r, i) => (
            <motion.div
              key={r.title}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.5, delay: i * 0.06 }}
              className="group relative overflow-hidden rounded-2xl border border-border bg-bg-surface/40 p-6 backdrop-blur transition-colors hover:border-brand-400/30"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-brand-400/30 bg-bg-base text-brand-400">
                  <r.icon size={16} />
                </div>
                <span className="rounded-full border border-border bg-bg-base/60 px-2.5 py-1 text-[10px] uppercase tracking-[0.16em] text-ink-subtle">
                  {r.badge}
                </span>
              </div>
              <h3 className="mt-4 font-display text-base font-semibold tracking-tight">
                {r.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">{r.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
