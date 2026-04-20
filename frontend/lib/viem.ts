import { createPublicClient, http, defineChain } from 'viem';
import { avalanche } from 'viem/chains';

// Define The Grotto (Avalanche L1)
export const theGrotto = defineChain({
  id: 36463,
  name: 'The Grotto',
  nativeCurrency: { name: 'HERESY', symbol: 'HERESY', decimals: 18 },
  rpcUrls: {
    default: { http: ['https://subnets.avax.network/thegrotto/mainnet/rpc'] },
  },
  blockExplorers: {
    default: { name: 'Explorer', url: 'https://explorer.avax.network/thegrotto' },
  },
});

export const publicClient = createPublicClient({
  chain: avalanche,
  transport: http('https://api.avax.network/ext/bc/C/rpc'),
});

export const grottoPublicClient = createPublicClient({
  chain: theGrotto,
  transport: http('https://subnets.avax.network/thegrotto/mainnet/rpc'),
});
