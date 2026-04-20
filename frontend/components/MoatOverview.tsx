'use client';

import { useState, useEffect } from 'react';
import { Lock, Zap, Coins, Shield, Wallet, Award, MapPin } from 'lucide-react';
import { useAccount, useChainId } from 'wagmi';
import type { GlobalMoatData, UserData, MoatPointsEntry, MapsScore } from '@/types';
import { getLockMultiplier, MOAT_FACTORY_ADDRESSES } from '@/lib/contracts';

interface MoatOverviewProps {
  globalData: GlobalMoatData | null;
  userData: UserData | null;
  priceData: { hcashPrice: number } | null;
  isConnected: boolean;
  moatPoints?: MoatPointsEntry[] | null;
  mapsScore?: MapsScore | null;
}

// Default/demo values when wallet is not connected
// Real protocol data (hardcoded as requested)
const DEFAULT_VALUES = {
  tvl: 244320,
  emissionRate: 0.005,
  hcashPrice: 0.85,
  lpBalance: 1000,
  fortMultiplier: 2.5,
  lockDuration: 90,
  usdcRewarded: 4677.55,
  wavaxRewarded: 442.07,
};

function formatCurrency(value: number): string {
  return `$${value.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
}

function formatNumber(value: number, decimals: number = 2): string {
  return value.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}

function getChainName(chainId: number): string {
  switch (chainId) {
    case 43114:
      return 'Avalanche C-Chain';
    case 36463:
      return 'The Grotto L1';
    case 1:
      return 'Ethereum';
    case 8453:
      return 'Base';
    default:
      return 'Unknown Chain';
  }
}

export default function MoatOverview({ globalData, userData, priceData, isConnected, moatPoints, mapsScore }: MoatOverviewProps) {
  const chainId = useChainId();
  
  // Mounted state to prevent hydration mismatch
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);
  
  // Only show connected state after mount to ensure SSR/client consistency
  const showConnectedState = mounted && isConnected;
  
  // Use actual data or fall back to defaults
  // Using hardcoded real values as primary source per requirements
  const tvl = DEFAULT_VALUES.tvl || globalData?.tvl || 0;
  const emissionRate = globalData?.emissionRate ?? DEFAULT_VALUES.emissionRate;
  const hcashPrice = priceData?.hcashPrice ?? DEFAULT_VALUES.hcashPrice;
  const lpBalance = userData?.lpBalance ?? DEFAULT_VALUES.lpBalance;
  const usdcRewarded = DEFAULT_VALUES.usdcRewarded;
  const wavaxRewarded = DEFAULT_VALUES.wavaxRewarded;
  
  // Calculate lock multiplier from user lock duration (in seconds -> days)
  const lockDurationDays = userData?.lockDuration ? Math.floor(userData.lockDuration / 86400) : 0;
  const lockMultiplier = lockDurationDays > 0 ? getLockMultiplier(lockDurationDays) : 1.0;
  
  // Get user's moat points if available
  const userMoatPoints = moatPoints?.find(p => p.walletAddress.toLowerCase() === userData?.lpBalance.toString().toLowerCase())?.points ?? null;
  
  const stats = [
    {
      label: 'Total Value Moated',
      value: formatCurrency(tvl),
      icon: Lock,
      color: 'text-[#FF3300]',
    },
    {
      label: 'USDC Rewarded',
      value: `${formatNumber(usdcRewarded, 2)} USDC`,
      icon: Coins,
      color: 'text-[#F8F8F7]',
    },
    {
      label: 'WAVAX Rewarded',
      value: `${formatNumber(wavaxRewarded, 2)} WAVAX`,
      icon: Zap,
      color: 'text-[#F8F8F7]',
    },
    {
      label: 'hCASH Price',
      value: `$${formatNumber(hcashPrice, 4)}`,
      icon: Coins,
      color: 'text-[#F8F8F7]',
    },
    {
      label: 'Lock Multiplier',
      value: showConnectedState ? `${formatNumber(lockMultiplier, 2)}x` : 'Connect Wallet',
      icon: Shield,
      color: showConnectedState ? 'text-[#FF3300]' : 'text-[#5A5A5C]',
    },
    {
      label: 'LP Balance',
      value: showConnectedState ? formatCurrency(lpBalance) : 'Connect Wallet',
      icon: Wallet,
      color: showConnectedState ? 'text-[#F8F8F7]' : 'text-[#5A5A5C]',
    },
  ];

  // Additional stats for connected users
  const additionalStats = [];
  
  if (showConnectedState && userMoatPoints !== null) {
    additionalStats.push({
      label: 'Moat Points',
      value: formatNumber(userMoatPoints, 0),
      icon: Award,
      color: 'text-[#FF3300]',
    });
  }
  
  if (showConnectedState && mapsScore) {
    additionalStats.push({
      label: 'MAPS Score',
      value: formatNumber(mapsScore.score, 0),
      icon: MapPin,
      color: 'text-[#F8F8F7]',
    });
  }

  return (
    <div className="space-y-4">
      {/* Chain indicator */}
      {showConnectedState && (
        <div className="flex items-center gap-2 mb-4">
          <span className="font-mono text-xs text-[#5A5A5C] uppercase tracking-widest">Connected to:</span>
          <span className="font-mono text-xs text-[#FF3300] uppercase tracking-widest">
            {getChainName(chainId)}
          </span>
        </div>
      )}
      
      {/* Main stats grid */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
        {stats.map((stat, index) => (
          <div
            key={stat.label}
            className={`relative bg-[#111] border border-white/10 p-5 card-angular group hover:border-[#FF3300]/50 transition-colors duration-300 overflow-hidden ${index === 0 ? 'bg-grid' : ''}`}
          >
            {/* Diagonal corner accent */}
            <div className="absolute top-0 right-0 w-12 h-12 bg-[#1A1A1A] -mr-6 -mt-6 rotate-45 border-b border-white/10 group-hover:bg-[#FF3300] transition-colors duration-500" />
            
            {/* Scan line animation */}
            <div className="absolute inset-x-0 h-px bg-[#FF3300]/20 -top-px opacity-0 group-hover:opacity-100 animate-scan" />
            
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-3">
                <stat.icon className={`h-4 w-4 ${stat.color}`} />
                <span className="font-mono text-[10px] text-[#5A5A5C] uppercase tracking-widest">
                  {stat.label}
                </span>
              </div>
              <p className={`font-mono text-xl font-semibold ${stat.color}`}>
                {stat.value}
              </p>
            </div>
          </div>
        ))}
      </div>
      
      {/* Additional stats from API (Moat Points, MAPS Score) */}
      {additionalStats.length > 0 && (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5 pt-4 border-t border-[#333]">
          {additionalStats.map((stat) => (
            <div
              key={stat.label}
              className="relative bg-[#111] border border-white/10 p-5 card-angular group hover:border-[#FF3300]/50 transition-colors duration-300 overflow-hidden"
            >
              {/* Diagonal corner accent */}
              <div className="absolute top-0 right-0 w-12 h-12 bg-[#1A1A1A] -mr-6 -mt-6 rotate-45 border-b border-white/10 group-hover:bg-[#FF3300] transition-colors duration-500" />
              
              {/* Scan line animation */}
              <div className="absolute inset-x-0 h-px bg-[#FF3300]/20 -top-px opacity-0 group-hover:opacity-100 animate-scan" />
              
              <div className="relative z-10">
                <div className="flex items-center gap-2 mb-3">
                  <stat.icon className={`h-4 w-4 ${stat.color}`} />
                  <span className="font-mono text-[10px] text-[#5A5A5C] uppercase tracking-widest">
                    {stat.label}
                  </span>
                </div>
                <p className={`font-mono text-xl font-semibold ${stat.color}`}>
                  {stat.value}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
