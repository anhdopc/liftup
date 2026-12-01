'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Clock,
  CalendarDays,
  CalendarRange,
  Trophy,
  Users,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { Container } from '@/components/common/Container';

/**
 * Landing-page teaser for the Lift Engine v1.1 reward model. The full
 * mechanics live on /reward — this section is the hook that pulls users
 * there.
 *
 * Three compact cards (Daily / Weekly / Monthly), one per cadence bucket:
 *   - share of total fees (the big number)
 *   - when it is credited
 *   - one-line eligibility hint
 *   - one-line hook
 */
const CADENCES = [
  {
    id: 'daily',
    icon: Clock,
    tone: 'brand',
    cadence: 'Daily',
    frequency: 'Cashback every 10 min · LP at 10:00 UTC',
    share: '31.5%',
    eligibility: 'Any LiftUp Pool swap ≥ $1 · LP ≥ $100 held 24h',
    headline: 'Instant cashback on every swap — no gate',
    accent: 'from-brand-500/20 to-brand-500/0',
  },
  {
    id: 'weekly',
    icon: CalendarDays,
    tone: 'violet',
    cadence: 'Weekly',
    frequency: 'Credited Monday 10:00 UTC',
    share: '31.5%',
    eligibility: '≥ $1k volume OR 5 active days · LP ≥ $100',
    headline: 'Pro-rata by volume — every qualifier is paid',
    accent: 'from-violet-500/20 to-violet-500/0',
  },
  {
    id: 'monthly',
    icon: CalendarRange,
    tone: 'gold',
    cadence: 'Monthly',
    frequency: 'Credited 1st of month 10:00 UTC',
    share: '22.5%',
    eligibility: '≥ $5k volume OR 20 active days · LP 20 days or $5k avg',
    headline: 'LP loyalty premium up to 1.95× (tier × tenure)',
    accent: 'from-gold-500/20 to-gold-500/0',
  },
] as const;

export function EarnRealYield() {
  return (
    <section id="earn" className="relative py-24 sm:py-32">
      <Container>
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs uppercase tracking-[0.18em] text-gold-500">
            Earn real yield
          </p>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-5xl">
            <span className="text-gradient-lift">90% of every fee</span>
            <span className="block text-ink">flows back as rewards.</span>
          </h2>
          <p className="mt-4 text-ink-muted">
            Not emissions. Not a token to dump. Real USDC, EURC and cirBTC
            from real swap fees, split across{' '}
            <span className="text-ink">three on-chain reward buckets</span>{' '}
            — daily, weekly, monthly. Two parallel paths: swap on LiftUp Pool
            for instant cashback and bonuses, or provide liquidity for
            pool-share rewards. No draws — every qualifying wallet is paid,
            and you claim whenever you want.
          </p>
        </div>

        <div className="mt-14 grid gap-5 lg:grid-cols-3">
          {CADENCES.map((c, i) => (
            <CadenceCard key={c.id} lot={c} index={i} />
          ))}
        </div>

        {/* Bottom callout — reinforces the 2 paths + drives to /liquidity */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.5 }}
          className="mt-10 flex flex-col items-center justify-between gap-4 rounded-3xl border border-border bg-bg-surface/40 px-6 py-5 backdrop-blur md:flex-row md:px-8"
        >
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-brand-400/30 bg-bg-base text-brand-400 shadow-glow">
              <Sparkles size={16} />
            </div>
            <div>
              <p className="text-sm font-medium text-ink">
                Swappers and LPs each have their own side of every bucket.
              </p>
              <p className="mt-0.5 text-xs text-ink-muted">
                60% trader · 40% LP. Conviction tier &amp; tenure multiply the
                monthly LP reward only.
              </p>
            </div>
          </div>
          <Link
            href="/reward#swap-rewards"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-2xl border border-brand-400/30 bg-brand-500/[0.06] px-4 py-2.5 text-sm font-medium text-brand-400 transition-colors hover:bg-brand-500/[0.1]"
          >
            See full reward model
            <ArrowRight size={14} />
          </Link>
        </motion.div>
      </Container>
    </section>
  );
}

function CadenceCard({
  lot,
  index,
}: {
  lot: (typeof CADENCES)[number];
  index: number;
}) {
  const Icon = lot.icon;
  const tone = {
    brand: {
      border: 'border-brand-400/30',
      iconWrap: 'text-brand-400 border-brand-400/30 bg-bg-base shadow-glow',
      pill: 'border-brand-400/30 bg-brand-500/10 text-brand-400',
      value: 'text-brand-400',
    },
    violet: {
      border: 'border-violet-500/30',
      iconWrap: 'text-violet-400 border-violet-500/30 bg-bg-base',
      pill: 'border-violet-500/30 bg-violet-500/10 text-violet-400',
      value: 'text-violet-400',
    },
    gold: {
      border: 'border-gold-500/30',
      iconWrap: 'text-gold-500 border-gold-500/30 bg-bg-base shadow-glow-gold',
      pill: 'border-gold-500/30 bg-gold-500/10 text-gold-500',
      value: 'text-gold-500',
    },
  }[lot.tone];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.5, delay: index * 0.08 }}
      className={`group relative overflow-hidden rounded-3xl border ${tone.border} bg-bg-surface/40 p-7 backdrop-blur transition-all hover:-translate-y-1`}
    >
      {/* Decorative orb */}
      <div
        className={`pointer-events-none absolute -top-24 -right-16 h-48 w-48 rounded-full bg-gradient-to-br ${lot.accent} blur-3xl opacity-60 transition-opacity group-hover:opacity-90`}
      />

      <div className="relative flex items-start justify-between gap-3">
        <div
          className={`flex h-12 w-12 items-center justify-center rounded-2xl border ${tone.iconWrap}`}
        >
          <Icon size={20} />
        </div>
        <span
          className={`rounded-full border px-3 py-1 text-[10px] uppercase tracking-[0.16em] ${tone.pill}`}
        >
          60 / 40 trader · LP
        </span>
      </div>

      <h3 className="relative mt-6 font-display text-2xl font-semibold tracking-tight">
        {lot.cadence} bucket
      </h3>
      <p className="relative mt-1 text-xs uppercase tracking-[0.14em] text-ink-subtle">
        {lot.frequency}
      </p>

      {/* The big number — share of total fees */}
      <div className="relative mt-7 flex items-baseline gap-3">
        <span
          className={`font-display text-6xl font-semibold tracking-tight ${tone.value}`}
        >
          {lot.share}
        </span>
        <span className="text-xs uppercase tracking-[0.16em] text-ink-muted">
          of all
          <br />
          fees
        </span>
      </div>

      {/* Detail rows */}
      <div className="relative mt-7 space-y-2.5 text-xs">
        <div className="flex items-start gap-2">
          <Users size={12} className="mt-0.5 shrink-0 text-ink-subtle" />
          <span className="text-ink-muted">{lot.eligibility}</span>
        </div>
        <div className="flex items-start gap-2">
          <Trophy size={12} className="mt-0.5 shrink-0 text-ink-subtle" />
          <span className="text-ink">{lot.headline}</span>
        </div>
      </div>
    </motion.div>
  );
}
