import { defineChain } from 'viem';
import type { AppKitNetwork } from '@reown/appkit/networks';

/**
 * Arc Mainnet — stablecoin-native L1; USDC is the native gas token.
 * https://docs.arc.io/arc/references/connect-to-arc
 *
 * IMPORTANT: AppKit requires `chainNamespace` + `caipNetworkId` on every
 * network. Without them Reown's `switchNetwork` silently fails because it
 * cannot resolve the chain inside its own registry.
 */
const arcMainnetBase = defineChain({
  id: 5042,
  name: 'Arc',
  // Arc internally uses wei-style 18-decimal native units even though USDC's
  // ERC-20 wrapper is 6 decimals. Matching arcapis (the working reference)
  // — wallet_addEthereumChain expects decimals=18 for proper balance display.
  nativeCurrency: {
    name: 'USDC',
    symbol: 'USDC',
    decimals: 18,
  },
  rpcUrls: {
    default: { http: ['https://rpc.mainnet.arc.io'] },
  },
  blockExplorers: {
    default: {
      name: 'Arc Explorer',
      url: 'https://explorer.arc.io',
    },
  },
});

export const arcMainnet = {
  ...arcMainnetBase,
  chainNamespace: 'eip155',
  caipNetworkId: `eip155:${arcMainnetBase.id}`,
} as const satisfies AppKitNetwork;

