'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';

type FaqItem = {
  q: string;
  a: React.ReactNode;
};

const FAQS: FaqItem[] = [
  {
    q: 'How much does each swap cost?',
    a: (
      <>
        <span className="text-ink">0.05%</span> on LiftUp Pool swaps (the
        stable-pair tier — Aerodrome / Curve range). On the Circle App Kit
        route, LiftUp adds <span className="text-ink">10 bps</span> on top of
        Circle&apos;s own fee. Both fees land in the on-chain LiftEngine.
      </>
    ),
  },
  {
    q: 'Where do the fees actually go?',
    a: (
      <>
        100% of every protocol fee is sent to LiftEngine.{' '}
        <span className="text-ink">settle()</span> splits new inflow by fixed
        constants —{' '}
        <span className="text-ink">10% growth · 31.5% daily · 31.5% weekly ·
        22.5% monthly · 4.5% bonus</span> — and each cadence bucket splits
        again <span className="text-ink">60% traders / 40% LPs</span> into
        separate sub-buckets. The splits cannot be changed, even by the owner.
      </>
    ),
  },
  {
    q: 'How do I earn rewards?',
    a: (
      <>
        Two paths, both funded by the same buckets:
        <ul className="mt-2 space-y-1.5 pl-4">
          <li>
            <span className="text-ink">Swap on LiftUp Pool:</span> instant
            cashback on every USDC / EURC / cirBTC swap (≈ $0.0945 per $1,000),
            plus weekly and monthly bonuses split pro-rata by volume among
            qualifying traders.
          </li>
          <li>
            <span className="text-ink">Provide LP:</span> daily rewards by %
            of pool, weekly rewards weighted toward busier pools, and a monthly
            loyalty premium multiplied by conviction tier &amp; tenure.
          </li>
        </ul>
        <p className="mt-2">
          Swaps routed through Circle App Kit pay the 10 bps fee into
          LiftEngine but do not earn trader rewards.
        </p>
      </>
    ),
  },
  {
    q: 'Is there any randomness?',
    a: (
      <>
        No. v1.1 replaced the old draws with deterministic, pro-rata payouts.
        An off-chain job reads on-chain Swap and LP Transfer events, applies
        the published formulas and calls{' '}
        <span className="font-mono text-ink">accrue*</span> on LiftEngine.
        Anyone can re-derive the same amounts from the same events; every
        credit emits an <span className="text-ink">Accrued</span> event.
      </>
    ),
  },
  {
    q: 'When are rewards credited?',
    a: (
      <>
        <ul className="space-y-1 pl-4">
          <li>
            <span className="text-ink">Trader cashback:</span> batched every 10
            minutes
          </li>
          <li>
            <span className="text-ink">Daily LP:</span> 10:00 UTC every day
          </li>
          <li>
            <span className="text-ink">Weekly trader + LP:</span> Monday 10:00 UTC
          </li>
          <li>
            <span className="text-ink">Monthly trader + LP:</span> 1st of the
            month, 10:00 UTC
          </li>
        </ul>
        <p className="mt-2">
          If nobody qualifies in a run, that bucket simply carries over to the
          next one.
        </p>
      </>
    ),
  },
  {
    q: 'How do I claim?',
    a: (
      <>
        Credited rewards stay in LiftEngine under your address with no expiry.
        Use the claim card above — one <span className="text-ink">claim()</span>{' '}
        transaction sends all your accrued USDC, EURC and cirBTC to your wallet.
      </>
    ),
  },
  {
    q: 'What about the bonus bucket?',
    a: (
      <>
        4.5% accrues to a separate bonus reserve. No bonus program is active
        right now; the only thing the owner can do with it is sweep it to the
        growth wallet.
      </>
    ),
  },
  {
    q: 'What can the owner change?',
    a: (
      <>
        LiftEngine has no upgrade path and its bucket splits are{' '}
        <span className="text-ink">constants</span>. The owner can submit
        accruals, withdraw the growth bucket and sweep the bonus reserve (both
        only to the growth wallet), and set a one-time, capped launch boost per
        pair (max 2.0×, max 30 days). The owner cannot touch balances already
        credited to users.
      </>
    ),
  },
];

export function RewardFAQ() {
  return (
    <section id="faq" className="relative py-20">
      <div className="mx-auto max-w-3xl px-4">
        <div className="text-center">
          <p className="text-xs uppercase tracking-[0.18em] text-gold-500">FAQ</p>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            What&apos;s live · <span className="text-gradient-lift">how it works</span>
          </h2>
          <p className="mt-4 text-ink-muted">
            How LiftEngine and the reward job work. Contract addresses are
            listed on the Docs page.
          </p>
        </div>

        <div className="mt-10 divide-y divide-border overflow-hidden rounded-3xl border border-border bg-bg-surface/40 backdrop-blur">
          {FAQS.map((item, i) => (
            <FaqRow key={item.q} item={item} initialOpen={i === 0} />
          ))}
        </div>
      </div>
    </section>
  );
}

function FaqRow({
  item,
  initialOpen,
}: {
  item: FaqItem;
  initialOpen?: boolean;
}) {
  const [open, setOpen] = useState(!!initialOpen);
  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left transition-colors hover:bg-bg-base/30"
        aria-expanded={open}
      >
        <span className="font-display text-sm font-medium text-ink sm:text-base">
          {item.q}
        </span>
        <ChevronDown
          size={16}
          className={`shrink-0 text-ink-muted transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="overflow-hidden"
          >
            <div className="px-6 pb-5 text-sm leading-relaxed text-ink-muted">
              {item.a}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
