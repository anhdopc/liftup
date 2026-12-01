'use client';

import { motion } from 'framer-motion';
import {
  Clock,
  CalendarDays,
  CalendarRange,
  Trophy,
  Users,
  CheckCircle2,
  Repeat,
} from 'lucide-react';

type PrizeRow = { place: string; share: string };

type Pool = {
  id: 'daily' | 'weekly' | 'monthly';
  cadence: string;
  icon: typeof Clock;
  tone: 'brand' | 'violet' | 'gold';
  share: string;
  winners: string;
  drawCount: string;
  fairness: string;
  eligibility: string[];
  prizes: PrizeRow[];
  note: string;
};

const POOLS: Pool[] = [
  {
    id: 'daily',
    cadence: 'Instant cashback',
    icon: Clock,
    tone: 'brand',
    share: '18.9%',
    winners: 'Every swap',
    drawCount: 'Credited in batches every 10 minutes',
    fairness: 'Linear in volume — about $0.0945 for every $1,000 you swap.',
    eligibility: [
      'Any swap of $1 or more',
      'USDC / EURC / cirBTC swaps · LiftUp Pool route',
      'No further gate',
    ],
    prizes: [
      { place: 'Cashback rate', share: '0.00945% of swap volume' },
      { place: 'Paid from', share: 'Daily bucket · trader side' },
    ],
    note: 'Every swap earns something straight away. Because cashback is linear, splitting volume across wallets earns the same total and only costs more gas.',
  },
  {
    id: 'weekly',
    cadence: 'Weekly bonus',
    icon: CalendarDays,
    tone: 'violet',
    share: '18.9%',
    winners: 'All qualifiers',
    drawCount: 'Credited every Monday 10:00 UTC',
    fairness: 'Pro-rata by your 7-day swap volume among qualifying traders.',
    eligibility: [
      '≥ $1,000 swap volume in the trailing 7 days, OR',
      'Active swap on ≥ 5 distinct days in the trailing 7 days',
    ],
    prizes: [
      { place: 'Your share', share: 'your volume ÷ qualifying volume' },
      { place: 'Paid from', share: 'Weekly bucket · trader side' },
    ],
    note: 'Traders who miss the gate get nothing from this bucket — their share is split among qualifiers automatically. Stacks with instant cashback.',
  },
  {
    id: 'monthly',
    cadence: 'Monthly bonus',
    icon: CalendarRange,
    tone: 'gold',
    share: '13.5%',
    winners: 'All qualifiers',
    drawCount: 'Credited 1st of month 10:00 UTC',
    fairness: 'Pro-rata by your calendar-month swap volume among qualifying traders.',
    eligibility: [
      '≥ $5,000 swap volume in the calendar month, OR',
      'Active swap on ≥ 20 distinct days in the month',
    ],
    prizes: [
      { place: 'Your share', share: 'your volume ÷ qualifying volume' },
      { place: 'Paid from', share: 'Monthly bucket · trader side' },
    ],
    note: 'The strictest trader gate. Fewer qualifiers means a larger payout per wallet. Stacks with instant cashback and the weekly bonus.',
  },
];

export function RewardPools() {
  return (
    <section id="swap-rewards" className="relative py-20">
      <div className="mx-auto max-w-6xl px-4">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs uppercase tracking-[0.18em] text-brand-400">
            Path 1 · Trader rewards
          </p>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            Trade and <span className="text-gradient-lift">earn it back</span>.
          </h2>
          <p className="mt-4 text-ink-muted">
            Every USDC / EURC / cirBTC swap through LiftUp Pool earns instant
            cashback. Traders who swap consistently also earn weekly and
            monthly bonuses, split pro-rata by volume. No draws, no odds —
            every qualifying wallet is paid. Swaps routed through Circle App
            Kit fund the engine but do not earn trader rewards.
          </p>
          <p className="mt-3 inline-flex items-center gap-2 rounded-full border border-border bg-bg-elevated/40 px-3 py-1 text-xs text-ink-subtle">
            <Repeat size={11} className="text-brand-400" />
            Trader side = 60% of each bucket · 51.3% of all fees
          </p>
        </div>

        <div className="mt-12 grid gap-5 lg:grid-cols-3">
          {POOLS.map((p, i) => (
            <PoolCard key={p.id} pool={p} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}

function PoolCard({ pool, index }: { pool: Pool; index: number }) {
  const Icon = pool.icon;
  const tone = {
    brand: {
      border: 'border-brand-400/30',
      glow: 'shadow-glow',
      pill: 'bg-brand-500/10 text-brand-400 border-brand-400/30',
      icon: 'text-brand-400 border-brand-400/30 bg-bg-base',
    },
    violet: {
      border: 'border-violet-500/30',
      glow: '',
      pill: 'bg-violet-500/10 text-violet-400 border-violet-500/30',
      icon: 'text-violet-400 border-violet-500/30 bg-bg-base',
    },
    gold: {
      border: 'border-gold-500/30',
      glow: 'shadow-glow-gold',
      pill: 'bg-gold-500/10 text-gold-500 border-gold-500/30',
      icon: 'text-gold-500 border-gold-500/30 bg-bg-base',
    },
  }[pool.tone];

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.5, delay: index * 0.08 }}
      className={`relative flex flex-col rounded-3xl border ${tone.border} bg-bg-surface/40 p-6 backdrop-blur`}
    >
      <div className="flex items-start justify-between gap-3">
        <div
          className={`flex h-12 w-12 items-center justify-center rounded-2xl border ${tone.icon} ${tone.glow}`}
        >
          <Icon size={20} />
        </div>
        <div
          className={`rounded-full border px-3 py-1 text-[10px] uppercase tracking-[0.18em] ${tone.pill}`}
        >
          {pool.share} of total fees
        </div>
      </div>

      <h3 className="mt-5 font-display text-2xl font-semibold tracking-tight">
        {pool.cadence}
      </h3>
      <p className="mt-1 text-xs uppercase tracking-[0.14em] text-ink-subtle">
        {pool.drawCount}
      </p>

      <div className="mt-5 grid grid-cols-2 gap-3 text-xs">
        <div className="rounded-xl border border-border bg-bg-base/40 px-3 py-2.5">
          <div className="flex items-center gap-1.5 text-ink-subtle">
            <Users size={11} />
            Recipients
          </div>
          <div className="mt-1 font-display text-xl font-semibold text-ink">
            {pool.winners}
          </div>
        </div>
        <div className="rounded-xl border border-border bg-bg-base/40 px-3 py-2.5">
          <div className="flex items-center gap-1.5 text-ink-subtle">
            <Trophy size={11} />
            Weighting
          </div>
          <div className="mt-1 text-[11px] leading-tight text-ink">
            {pool.fairness}
          </div>
        </div>
      </div>

      <div className="mt-5">
        <div className="text-[10px] uppercase tracking-[0.18em] text-gold-500">
          Eligibility
        </div>
        <ul className="mt-2 space-y-1.5 text-xs text-ink-muted">
          {pool.eligibility.map((e) => (
            <li key={e} className="flex items-start gap-2">
              <CheckCircle2 size={12} className="mt-0.5 shrink-0 text-brand-400" />
              <span>{e}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-5">
        <div className="text-[10px] uppercase tracking-[0.18em] text-brand-400">
          Payout
        </div>
        <ul className="mt-2 divide-y divide-border/60 overflow-hidden rounded-xl border border-border">
          {pool.prizes.map((p) => (
            <li
              key={p.place}
              className="flex items-center justify-between bg-bg-base/30 px-3 py-2 text-xs"
            >
              <span className="text-ink-muted">{p.place}</span>
              <span className="font-medium text-ink">{p.share}</span>
            </li>
          ))}
        </ul>
      </div>

      <p className="mt-5 text-xs leading-relaxed text-ink-subtle">{pool.note}</p>
    </motion.div>
  );
}
