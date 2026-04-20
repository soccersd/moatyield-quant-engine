'use client';

import { useReadContract } from 'wagmi';
import { formatUnits } from 'viem';
import { DEX_PAIR_ADDRESS, DEX_PAIR_ABI } from '@/lib/contracts';
import type { PriceData } from '@/types';

export function usePriceData() {
  const {
    data: reservesData,
    isLoading,
    error,
    refetch,
  } = useReadContract({
    address: DEX_PAIR_ADDRESS,
    abi: DEX_PAIR_ABI,
    functionName: 'getReserves',
    query: {
      refetchInterval: 10_000,
    },
  });

  // Compute spot price from reserves
  let priceData: PriceData | null = null;

  if (reservesData && Array.isArray(reservesData)) {
    const [reserve0, reserve1] = reservesData;
    const reserve0BigInt = reserve0 as bigint;
    const reserve1BigInt = reserve1 as bigint;

    // Guard against division by zero
    const hcashPrice = reserve0BigInt > 0n
      ? Number(formatUnits(reserve1BigInt, 18)) / Number(formatUnits(reserve0BigInt, 18))
      : 0;

    priceData = {
      hcashPrice,
      reserve0: reserve0BigInt,
      reserve1: reserve1BigInt,
    };
  }

  return {
    priceData,
    isLoading,
    error,
    refetch,
  };
}
