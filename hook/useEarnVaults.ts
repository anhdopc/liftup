'use client';

import { useQuery } from '@tanstack/react-query';
import { EarnKit } from '@circle-fin/earn-kit';
// Side-effect import: installs the fetch patch that routes api.circle.com
// through our /api/circle proxy (Circle APIs block browser CORS).
import '@/lib/circleKit';

export interface EarnVault {
  address: `0x${string}`;
  name: string;
  protocol: string;
  curator?: string;
  asset: string;
  apy: number;
  apy30d: number | null;
  totalDeposits: number;
  available: number;
  status: string;
  circleGuarded: boolean;
}

// Hides test/dust vaults (many Arc vaults hold $1–$3).
const MIN_DEPOSITS_USD = 1_000;

let kit: EarnKit | null = null;

/**
 * Lending vaults on Arc Mainnet (Morpho, Veda, …) discovered through
 * Circle Earn Kit, sorted by current APY.
 */
export function useEarnVaults() {
  return useQuery({
    queryKey: ['earn-vaults', 'Arc'],
    staleTime: 5 * 60_000,
    queryFn: async (): Promise<EarnVault[]> => {
      kit ??= new EarnKit();
      const { vaults } = await kit.exploreVaults({ chain: 'Arc', sortBy: 'apy' });
      return vaults
        .filter((v) => Number(v.totalDeposits ?? 0) >= MIN_DEPOSITS_USD)
        .map((v) => ({
        address: v.vaultAddress as `0x${string}`,
        name: v.name || 'Unnamed vault',
        protocol: v.protocol,
        curator: v.manager?.name,
        asset: v.asset,
        apy: v.currentApy,
        apy30d: v.apyProfile?.d30 ?? null,
        totalDeposits: Number(v.totalDeposits ?? 0),
        available: Number(v.liquidity ?? 0),
        status: v.status,
        circleGuarded: v.circleGuarded,
      }));
    },
  });
}
