'use client';

import { useEffect } from 'react';
import { useAccount, useReadContract, useWaitForTransactionReceipt, useWriteContract } from 'wagmi';
import { formatUnits } from 'viem';
import { Gift } from 'lucide-react';
import { arcMainnet } from '@/lib/chains';
import { LIFTUP_LIFT_ENGINE, liftEngineAbi } from '@/lib/liftupAmm';
import { ARC_TOKENS } from '@/lib/tokens';

// Reward tokens LiftEngine can hold — every token with an ERC-20 address.
const CLAIM_TOKENS = ARC_TOKENS.map((t) => ({
  symbol: t.symbol,
  address: (t.wrappedAddress ?? t.address)!,
  decimals: t.native ? 6 : t.decimals,
}));

/**
 * Connected wallet's accrued LiftEngine rewards + one-click claim().
 */
export function ClaimCard() {
  const { address } = useAccount();

  const { data: pending, refetch } = useReadContract({
    address: LIFTUP_LIFT_ENGINE,
    abi: liftEngineAbi,
    functionName: 'pendingFor',
    args: [address ?? '0x0000000000000000000000000000000000000000', CLAIM_TOKENS.map((t) => t.address)],
    chainId: arcMainnet.id,
    query: { enabled: !!address, refetchInterval: 15_000 },
  });

  const { writeContract, data: txHash, isPending, error } = useWriteContract();
  const { isLoading: confirming, isSuccess } = useWaitForTransactionReceipt({
    hash: txHash,
    chainId: arcMainnet.id,
    query: { enabled: !!txHash },
  });
  useEffect(() => {
    if (isSuccess) void refetch();
  }, [isSuccess, refetch]);

  const claimable = CLAIM_TOKENS.map((t, i) => ({ ...t, raw: pending?.[i] ?? 0n })).filter((t) => t.raw > 0n);

  const onClaim = () =>
    writeContract({
      address: LIFTUP_LIFT_ENGINE,
      abi: liftEngineAbi,
      functionName: 'claim',
      args: [claimable.map((t) => t.address)],
      chainId: arcMainnet.id,
    });

  return (
    <section id="claim" className="relative py-20">
      <div className="mx-auto max-w-4xl px-4">
        <div className="overflow-hidden rounded-3xl border border-border bg-bg-surface/40 p-7 backdrop-blur">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-brand-400/30 bg-bg-base text-brand-400 shadow-glow">
                <Gift size={20} />
              </div>
              <div>
                <div className="text-xs uppercase tracking-[0.16em] text-ink-subtle">Your rewards</div>
                <div className="mt-1 text-sm text-ink">
                  {!address
                    ? 'Connect your wallet to see claimable rewards.'
                    : claimable.length === 0
                      ? 'Nothing to claim yet.'
                      : claimable
                          .map((t) => `${Number(formatUnits(t.raw, t.decimals)).toLocaleString(undefined, { maximumFractionDigits: 6 })} ${t.symbol}`)
                          .join(' · ')}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onClaim}
              disabled={!address || claimable.length === 0 || isPending || confirming}
              className="rounded-xl bg-brand-500 px-5 py-2.5 text-sm font-medium text-bg-base transition-opacity disabled:cursor-not-allowed disabled:opacity-40"
            >
              {isPending ? 'Confirm in wallet…' : confirming ? 'Claiming…' : 'Claim'}
            </button>
          </div>

          {txHash && (
            <a
              href={`${arcMainnet.blockExplorers.default.url}/tx/${txHash}`}
              target="_blank"
              rel="noreferrer noopener"
              className="mt-4 inline-block text-xs text-brand-400 hover:underline"
            >
              {isSuccess ? 'Claimed' : 'Pending'} · View on Arc Explorer ↗
            </a>
          )}
          {error && <p className="mt-4 text-xs text-gold-300">{error.message.split('\n')[0]}</p>}
        </div>
      </div>
    </section>
  );
}
