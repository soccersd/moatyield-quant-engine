'use client';

import { ReactNode } from 'react';
import { WagmiProvider, http } from 'wagmi';
import { avalanche } from 'wagmi/chains';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { RainbowKitProvider, getDefaultConfig } from '@rainbow-me/rainbowkit';
import '@rainbow-me/rainbowkit/styles.css';
import { theGrotto } from '@/lib/viem';

const config = getDefaultConfig({
  appName: 'MoatYield Quant-Engine',
  projectId: 'moatyield-quant-engine', // WalletConnect project ID placeholder
  chains: [avalanche, theGrotto],
  transports: {
    [avalanche.id]: http('https://api.avax.network/ext/bc/C/rpc'),
    [theGrotto.id]: http('https://subnets.avax.network/thegrotto/mainnet/rpc'),
  },
});

const queryClient = new QueryClient();

export function Providers({ children }: { children: ReactNode }) {
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <RainbowKitProvider>
          {children}
        </RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}
