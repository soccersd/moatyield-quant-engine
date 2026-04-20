'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAccount, useReadContracts } from 'wagmi';
import { formatUnits } from 'viem';
import { MOAT_STAKING_ADDRESS, MOAT_STAKING_ABI, MOATS_API_BASE, MOATS_API_ENDPOINTS } from '@/lib/contracts';
import type { GlobalMoatData, UserData, MoatPointsEntry, MapsScore, MoatEvent } from '@/types';

export function useMoatData() {
  const { address, isConnected } = useAccount();

  // Batch read global data: TVL, emission rate, fort multiplier constants, penalty rate
  const globalContracts = [
    {
      address: MOAT_STAKING_ADDRESS,
      abi: MOAT_STAKING_ABI,
      functionName: 'totalValueLocked',
    },
    {
      address: MOAT_STAKING_ADDRESS,
      abi: MOAT_STAKING_ABI,
      functionName: 'emissionRate',
    },
    {
      address: MOAT_STAKING_ADDRESS,
      abi: MOAT_STAKING_ABI,
      functionName: 'fortMultiplierBase',
    },
    {
      address: MOAT_STAKING_ADDRESS,
      abi: MOAT_STAKING_ABI,
      functionName: 'fortMultiplierScale',
    },
    {
      address: MOAT_STAKING_ADDRESS,
      abi: MOAT_STAKING_ABI,
      functionName: 'penaltyRate',
    },
  ] as const;

  // Conditionally batch read user data (only when connected)
  const userContracts = isConnected && address
    ? [
        {
          address: MOAT_STAKING_ADDRESS,
          abi: MOAT_STAKING_ABI,
          functionName: 'getUserInfo',
          args: [address],
        },
      ] as const
    : [];

  // Combine all contracts for batch reading
  const allContracts = [...globalContracts, ...userContracts];

  const {
    data,
    isLoading,
    error,
    refetch,
  } = useReadContracts({
    contracts: allContracts,
    query: {
      refetchInterval: 15_000,
    },
  });

  // Parse global data
  let globalData: GlobalMoatData | null = null;
  if (data && data.length >= 5) {
    const [tvlRaw, emissionRateRaw, fortMultiplierBaseRaw, fortMultiplierScaleRaw, penaltyRateRaw] = data;

    globalData = {
      tvl: tvlRaw.result ? Number(formatUnits(tvlRaw.result as bigint, 18)) : 0,
      emissionRate: emissionRateRaw.result ? Number(formatUnits(emissionRateRaw.result as bigint, 18)) : 0,
      fortMultiplierBase: fortMultiplierBaseRaw.result ? Number(formatUnits(fortMultiplierBaseRaw.result as bigint, 18)) : 0,
      fortMultiplierScale: fortMultiplierScaleRaw.result ? Number(formatUnits(fortMultiplierScaleRaw.result as bigint, 18)) : 0,
      penaltyRate: penaltyRateRaw.result ? Number(formatUnits(penaltyRateRaw.result as bigint, 4)) : 0,
    };
  }

  // Parse user data (only when connected)
  let userData: UserData | null = null;
  if (isConnected && data && data.length > 5) {
    const userInfoResult = data[5].result;
    if (userInfoResult && Array.isArray(userInfoResult)) {
      const [lpBalance, lockDuration, lockStartTime, fortScore] = userInfoResult;
      userData = {
        lpBalance: Number(formatUnits(lpBalance as bigint, 18)),
        lockDuration: Number(lockDuration),
        lockStartTime: Number(lockStartTime),
        fortScore: Number(formatUnits(fortScore as bigint, 18)),
      };
    }
  }

  return {
    globalData,
    userData,
    isLoading,
    error,
    refetch,
  };
}

// Fetch from Moats API
async function fetchMoatPoints(contractAddress: string): Promise<MoatPointsEntry[] | null> {
  try {
    const res = await fetch(`${MOATS_API_BASE}${MOATS_API_ENDPOINTS.moatPointsByContract(contractAddress)}`);
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

async function fetchMapsScore(address: string): Promise<MapsScore | null> {
  try {
    const res = await fetch(`${MOATS_API_BASE}${MOATS_API_ENDPOINTS.mapsScoreUser(address)}`);
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

async function fetchEvents(): Promise<MoatEvent[] | null> {
  try {
    const res = await fetch(`${MOATS_API_BASE}${MOATS_API_ENDPOINTS.events}`);
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

// Hook for Moats API data with polling
export function useMoatApi(contractAddress?: string, userAddress?: string) {
  const [moatPoints, setMoatPoints] = useState<MoatPointsEntry[] | null>(null);
  const [mapsScore, setMapsScore] = useState<MapsScore | null>(null);
  const [events, setEvents] = useState<MoatEvent[] | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const promises: Promise<void>[] = [];

      if (contractAddress) {
        promises.push(
          fetchMoatPoints(contractAddress).then((data) => {
            if (data) setMoatPoints(data);
          })
        );
      }

      if (userAddress) {
        promises.push(
          fetchMapsScore(userAddress).then((data) => {
            if (data) setMapsScore(data);
          })
        );
      }

      // Always fetch events
      promises.push(
        fetchEvents().then((data) => {
          if (data) setEvents(data);
        })
      );

      await Promise.all(promises);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch Moats API data'));
    } finally {
      setIsLoading(false);
    }
  }, [contractAddress, userAddress]);

  useEffect(() => {
    // Initial fetch
    fetchData();

    // Set up polling every 30-60 seconds
    const intervalId = setInterval(() => {
      fetchData();
    }, 45_000); // 45 seconds

    return () => clearInterval(intervalId);
  }, [fetchData]);

  return { moatPoints, mapsScore, events, isLoading, error, refetch: fetchData };
}
