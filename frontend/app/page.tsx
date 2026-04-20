'use client';

import { useState } from 'react';
import { useAccount } from 'wagmi';
import { useMoatData, useMoatApi } from '@/hooks/useMoatData';
import { usePriceData } from '@/hooks/usePriceData';
import { useQuantEngine } from '@/hooks/useQuantEngine';
import ConnectWallet from '@/components/ConnectWallet';
import MoatOverview from '@/components/MoatOverview';
import LiveSimulation from '@/components/LiveSimulation';
import BreakevenChart from '@/components/BreakevenChart';
import PenaltyArbitrage from '@/components/PenaltyArbitrage';
import type { StressTestPoint, BreakevenResult, QuantSummary } from '@/types';

export default function Dashboard() {
  const { isConnected, address } = useAccount();
  const { globalData, userData } = useMoatData();
  const { priceData } = usePriceData();
  const { runStressTest, isLoading: isWasmLoading } = useQuantEngine();
  
  // Fetch Moats API data
  const { moatPoints, mapsScore } = useMoatApi(
    globalData ? '0xD0b5249EA2f93E54B90ff0737B4d78AA13a222BC' : undefined,
    address ?? undefined
  );

  const [stressTestResults, setStressTestResults] = useState<StressTestPoint[]>([]);
  const [breakevenPoint, setBreakevenPoint] = useState<BreakevenResult | null>(null);
  const [summary, setSummary] = useState<QuantSummary | null>(null);

  // Callback from LiveSimulation
  const handleSimulationResult = (
    results: StressTestPoint[],
    breakeven: BreakevenResult,
    sum: QuantSummary
  ) => {
    setStressTestResults(results);
    setBreakevenPoint(breakeven);
    setSummary(sum);
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-[#F8F8F7]">
      {/* Fixed Nav Bar */}
      <nav className="fixed top-0 w-full z-50 border-b border-white/10 bg-[#0A0A0A]/80 backdrop-blur-xl">
        <div className="max-w-[90rem] mx-auto px-6 lg:px-12 h-16 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-3 text-[#F8F8F7] group">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="group-hover:text-[#FF3300] transition-colors duration-300">
              <rect x="3" y="3" width="18" height="18" stroke="currentColor" strokeWidth="2"/>
              <path d="M3 9H21" stroke="currentColor" strokeWidth="2"/>
              <path d="M9 21V9" stroke="currentColor" strokeWidth="2"/>
            </svg>
            <span className="text-xl font-display font-medium tracking-tight uppercase leading-none mt-1">MOATYIELD</span>
          </div>

          {/* Status Indicator */}
          <div className="hidden lg:flex items-center gap-3 font-mono text-xs text-[#5A5A5C] uppercase tracking-widest">
            <span className="w-1.5 h-1.5 bg-[#FF3300] relative">
              <span className="absolute inset-0 bg-[#FF3300] animate-ping opacity-75" />
            </span>
            ENGINE LIVE
          </div>

          {/* Connect Wallet */}
          <ConnectWallet />
        </div>
      </nav>

      {/* Hero Section */}
      <header className="relative pt-32 pb-12 lg:pt-40 lg:pb-16 px-6 lg:px-12 max-w-[90rem] mx-auto w-full border-b border-white/10">
        <div className="relative z-10">
          <div className="inline-flex flex-wrap items-center gap-4 mb-6 font-mono text-xs text-[#5A5A5C] uppercase tracking-widest bg-[#111]/50 backdrop-blur-sm px-3 py-1.5 border border-white/10">
            <span className="text-[#FF3300] flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-[#FF3300] relative">
                <span className="absolute inset-0 bg-[#FF3300] animate-ping opacity-75" />
              </span>
              ENGINE LIVE
            </span>
            <div className="h-3 w-px bg-white/20" />
            <span>Rust WASM Core</span>
            <div className="h-3 w-px bg-white/20" />
            <span>Avalanche C-Chain</span>
          </div>
          
          <h1 className="font-display text-4xl md:text-6xl lg:text-7xl font-medium tracking-tight leading-[0.9] mb-6 uppercase text-[#F8F8F7]">
            MoatYield <br />
            <span className="text-transparent" style={{ WebkitTextStroke: '1px #5A5A5C', color: 'transparent' }}>Quant-Engine</span>
          </h1>
          
          <p className="text-[#5A5A5C] font-normal text-base md:text-lg max-w-[50ch] leading-relaxed mb-8 border-l-2 border-[#FF3300] pl-6 py-1">
            Real-time DeFi profitability calculator for Moat LP positions. 
            Calculate impermanent loss, breakeven analysis, and penalty arbitrage opportunities.
          </p>
        </div>
      </header>

      {/* Marquee Ticker */}
      <div className="border-b border-white/10 py-2.5 bg-[#0A0A0A] text-white overflow-hidden relative z-20">
        <div className="flex overflow-hidden whitespace-nowrap">
          <div className="flex animate-marquee font-mono text-xs tracking-widest uppercase gap-12">
            <span className="flex items-center gap-3">IMPERMANENT LOSS <span className="text-[#FF3300]">•</span></span>
            <span className="flex items-center gap-3">FORT SCORE <span className="text-[#FF3300]">•</span></span>
            <span className="flex items-center gap-3">NET YIELD <span className="text-[#FF3300]">•</span></span>
            <span className="flex items-center gap-3">STRESS TEST <span className="text-[#FF3300]">•</span></span>
            <span className="flex items-center gap-3">BREAKEVEN ANALYSIS <span className="text-[#FF3300]">•</span></span>
            <span className="flex items-center gap-3">PENALTY ARBITRAGE <span className="text-[#FF3300]">•</span></span>
            <span className="flex items-center gap-3">IMPERMANENT LOSS <span className="text-[#FF3300]">•</span></span>
            <span className="flex items-center gap-3">FORT SCORE <span className="text-[#FF3300]">•</span></span>
            <span className="flex items-center gap-3">NET YIELD <span className="text-[#FF3300]">•</span></span>
            <span className="flex items-center gap-3">STRESS TEST <span className="text-[#FF3300]">•</span></span>
            <span className="flex items-center gap-3">BREAKEVEN ANALYSIS <span className="text-[#FF3300]">•</span></span>
            <span className="flex items-center gap-3">PENALTY ARBITRAGE <span className="text-[#FF3300]">•</span></span>
          </div>
        </div>
      </div>

      <div className="max-w-[90rem] mx-auto px-6 lg:px-12">
        {/* Overview Stats Section */}
        <section className="py-16 lg:py-24 border-b border-white/10">
          <div className="mb-8">
            <div className="font-mono text-xs text-[#5A5A5C] uppercase tracking-widest mb-4 flex items-center gap-3">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <path d="M3 9h18" />
                <path d="M9 21V9" />
              </svg>
              Protocol Overview
            </div>
            <h2 className="font-display text-3xl font-medium tracking-tight uppercase text-[#F8F8F7]">
              Live Metrics
            </h2>
          </div>
          <MoatOverview
            globalData={globalData}
            userData={userData}
            priceData={priceData}
            isConnected={isConnected}
            moatPoints={moatPoints}
            mapsScore={mapsScore}
          />
        </section>

        {/* Live Simulation + Chart Section */}
        <section className="py-16 lg:py-24 border-b border-white/10">
          <div className="mb-8">
            <div className="font-mono text-xs text-[#5A5A5C] uppercase tracking-widest mb-4 flex items-center gap-3">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M12 2v4" />
                <path d="m16.2 7.8 2.9-2.9" />
                <path d="M18 12h4" />
                <path d="m16.2 16.2 2.9 2.9" />
                <path d="M12 18v4" />
                <path d="m4.9 19.1 2.9-2.9" />
                <path d="M2 12h4" />
                <path d="m4.9 4.9 2.9 2.9" />
              </svg>
              Simulation Engine
            </div>
            <h2 className="font-display text-3xl font-medium tracking-tight uppercase text-[#F8F8F7]">
              Stress Test & Breakeven
            </h2>
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            <LiveSimulation
              runStressTest={runStressTest}
              isWasmLoading={isWasmLoading}
              globalData={globalData}
              userData={userData}
              priceData={priceData}
              isConnected={isConnected}
              onSimulationResult={handleSimulationResult}
            />
            <BreakevenChart
              stressTestResults={stressTestResults}
              breakevenPoint={breakevenPoint}
              summary={summary}
            />
          </div>
        </section>

        {/* Penalty Arbitrage Section */}
        <section className="py-16 lg:py-24 border-b border-white/10">
          <div className="mb-8">
            <div className="font-mono text-xs text-[#5A5A5C] uppercase tracking-widest mb-4 flex items-center gap-3">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <circle cx="12" cy="12" r="10" />
                <path d="m15 9-6 6" />
                <path d="m9 9 6 6" />
              </svg>
              Arbitrage Calculator
            </div>
            <h2 className="font-display text-3xl font-medium tracking-tight uppercase text-[#F8F8F7]">
              Penalty Arbitrage
            </h2>
          </div>
          <PenaltyArbitrage
            runStressTest={runStressTest}
            globalData={globalData}
            userData={userData}
            priceData={priceData}
          />
        </section>

        {/* Footer */}
        <footer className="py-12 border-t border-[#1A1A1A]">
          <div className="flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="flex flex-col items-center md:items-start gap-2">
              <div className="flex items-center gap-4">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-[#F8F8F7]">
                  <rect x="3" y="3" width="18" height="18" stroke="currentColor" strokeWidth="2"/>
                  <path d="M3 9H21" stroke="currentColor" strokeWidth="2"/>
                  <path d="M9 21V9" stroke="currentColor" strokeWidth="2"/>
                </svg>
                <div className="text-xl font-display font-medium tracking-tight text-[#F8F8F7] uppercase leading-none mt-1">MOATYIELD</div>
              </div>
              <div className="font-mono text-[10px] text-[#5A5A5C] uppercase tracking-widest">Real-time DeFi Quant Engine</div>
            </div>
            
            <div className="font-mono text-xs text-[#5A5A5C] flex flex-wrap justify-center gap-6 uppercase tracking-widest">
              <span className="hover:text-[#F8F8F7] transition-colors cursor-pointer">Overview</span>
              <span className="hover:text-[#F8F8F7] transition-colors cursor-pointer">Simulation</span>
              <span className="hover:text-[#F8F8F7] transition-colors cursor-pointer">Chart</span>
              <span className="hover:text-[#F8F8F7] transition-colors cursor-pointer">Arbitrage</span>
            </div>
            
            <div className="font-mono text-[10px] text-[#5A5A5C] flex items-center gap-2 uppercase tracking-widest">
              © 2025 MOATYIELD
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
