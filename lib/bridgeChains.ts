/**
 * Curated set of chains LiftUp surfaces in the /bridge UI. Each entry maps
 * the Circle BridgeKit `BridgeChain` enum to display data the UI needs.
 *
 * EVM mainnets with CCTP routes to Arc Mainnet.
 */
import { BridgeChain } from '@circle-fin/bridge-kit';

export interface BridgeChainInfo {
  bridgeChain: BridgeChain;
  /** Display name. */
  name: string;
  /** Short label for UI chips. */
  short: string;
  /** EIP-155 chain id used by wagmi/MetaMask. */
  chainId: number;
  /** Path under `public/` to the chain logo. Falls back to gradient. */
  logo?: string;
  /** Gradient fallback for the chain logo placeholder. */
  gradient: [string, string];
  /** True when this is Arc (we treat it specially in copy). */
  isArc?: boolean;
}

export const BRIDGE_CHAINS: BridgeChainInfo[] = [
  {
    bridgeChain: BridgeChain.Arc,
    name: 'Arc',
    short: 'Arc',
    chainId: 5042,
    logo: '/assets/chains/arc.png',
    gradient: ['#22D3A4', '#7B61FF'],
    isArc: true,
  },
  {
    bridgeChain: BridgeChain.Ethereum,
    name: 'Ethereum',
    short: 'Ethereum',
    chainId: 1,
    logo: '/assets/chains/ethereum.png',
    gradient: ['#627EEA', '#8C8DD4'],
  },
  {
    bridgeChain: BridgeChain.Base,
    name: 'Base',
    short: 'Base',
    chainId: 8_453,
    logo: '/assets/chains/base.jpeg',
    gradient: ['#0052FF', '#4F88FF'],
  },
  {
    bridgeChain: BridgeChain.Arbitrum,
    name: 'Arbitrum',
    short: 'Arbitrum',
    chainId: 42_161,
    logo: '/assets/chains/arbitrum.png',
    gradient: ['#28A0F0', '#7BC8FF'],
  },
  {
    bridgeChain: BridgeChain.Avalanche,
    name: 'Avalanche',
    short: 'Avalanche',
    chainId: 43_114,
    logo: '/assets/chains/avalanche.jpeg',
    gradient: ['#E84142', '#FF7B7C'],
  },
  {
    bridgeChain: BridgeChain.Linea,
    name: 'Linea',
    short: 'Linea',
    chainId: 59_144,
    logo: '/assets/chains/linea.png',
    gradient: ['#121212', '#3D3D3D'],
  },
];
