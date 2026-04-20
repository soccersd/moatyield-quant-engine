'use client';

import { useState, useCallback, useEffect, useRef } from 'react';

import { Slider } from '@/components/ui/slider';
import { Loader2 } from 'lucide-react';
import type { GlobalMoatData, UserData, QuantInput, StressTestPoint, BreakevenResult, QuantSummary } from '@/types';
import { getLockMultiplier } from '@/lib/contracts';

interface LiveSimulationProps {
  runStressTest: (input: QuantInput) => Promise<{
    stress_test: StressTestPoint[];
    breakeven: BreakevenResult;
    summary: QuantSummary;
  } | null>;
  isWasmLoading: boolean;
  globalData: GlobalMoatData | null;
  userData: UserData | null;
  priceData: { hcashPrice: number } | null;
  isConnected: boolean;
  onSimulationResult: (results: StressTestPoint[], breakeven: BreakevenResult, summary: QuantSummary) => void;
}

// Default/demo values when wallet is not connected
// Using hardcoded real protocol values as primary source
const DEFAULT_VALUES = {
  tvl: 244320,
  emissionRate: 0.005,
  hcashPrice: 0.85,
  lpBalance: 1000,
  lockDuration: 90,
  lockElapsedDays: 0,
  totalLockDays: 90,
  stakedAmount: 0,
  burnedAmount: 0,
  gasCost: 0.1,
  opportunityCostRate: 0.05,
  targetApy: 0.5,
};

function formatCurrency(value: number): string {
  return `$${Math.abs(value).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function formatPercent(value: number): string {
  return `${value >= 0 ? '+' : ''}${value.toFixed(2)}%`;
}

export default function LiveSimulation({
  runStressTest,
  isWasmLoading,
  globalData,
  userData,
  priceData,
  isConnected,
  onSimulationResult,
}: LiveSimulationProps) {
  const [priceChange, setPriceChange] = useState(0);
  const [lockDuration, setLockDuration] = useState(30);
  const [isComputing, setIsComputing] = useState(false);
  const [currentResult, setCurrentResult] = useState<{
    ilPct: number;
    netYield: number;
    rewards: number;
    effectiveApy: number;
  } | null>(null);

  // Mounted state to prevent hydration mismatch
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);

  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  // Calculate lock multiplier based on current slider value
  const lockMultiplier = getLockMultiplier(lockDuration);

  const buildQuantInput = useCallback((): QuantInput => {
    const tvl = globalData?.tvl || DEFAULT_VALUES.tvl;
    const emissionRate = globalData?.emissionRate || DEFAULT_VALUES.emissionRate;
    const hcashPrice = priceData?.hcashPrice || DEFAULT_VALUES.hcashPrice;
    const lpBalance = userData?.lpBalance || DEFAULT_VALUES.lpBalance;
    const lockElapsedDays = DEFAULT_VALUES.lockElapsedDays;
    const totalLockDays = DEFAULT_VALUES.totalLockDays;
    const stakedAmount = DEFAULT_VALUES.stakedAmount;
    const burnedAmount = DEFAULT_VALUES.burnedAmount;

    return {
      tvl,
      emission_rate: emissionRate,
      lp_balance: lpBalance,
      lock_duration_days: lockDuration,
      lock_elapsed_days: lockElapsedDays,
      total_lock_days: totalLockDays,
      hcash_price: hcashPrice,
      gas_cost: DEFAULT_VALUES.gasCost,
      opportunity_cost_rate: DEFAULT_VALUES.opportunityCostRate,
      target_apy: DEFAULT_VALUES.targetApy,
      staked_amount: stakedAmount,
      burned_amount: burnedAmount,
    };
  }, [globalData, userData, priceData, lockDuration]);

  const runSimulation = useCallback(async () => {
    if (isWasmLoading) return;

    setIsComputing(true);
    const input = buildQuantInput();
    const result = await runStressTest(input);

    if (result) {
      onSimulationResult(result.stress_test, result.breakeven, result.summary);

      // Find the result for current price change
      const point = result.stress_test.find(
        (p) => Math.abs(p.price_change_pct - priceChange) < 0.1
      );

      if (point) {
        // Reconstruct boosted_rewards from net_yield
        // net_yield = boosted_rewards - il_loss - gas_cost - opportunity_cost
        // Therefore: boosted_rewards = net_yield + il_loss + gas_cost + opportunity_cost
        const lp = userData?.lpBalance ?? DEFAULT_VALUES.lpBalance;
        const ilLoss = Math.abs(point.il_pct / 100) * lp;
        const gasCost = DEFAULT_VALUES.gasCost;
        const opportunityCost = lp * DEFAULT_VALUES.opportunityCostRate * (lockDuration / 365);
        const rewards = point.net_yield + ilLoss + gasCost + opportunityCost;
        setCurrentResult({
          ilPct: point.il_pct,
          // Use summary.current_net_yield for Net Yield (at 0% price change = real-time value)
          netYield: result.summary.current_net_yield,
          rewards: rewards,
          // effective_apy from Rust is a ratio (e.g., 1.39), multiply by 100 for percentage
          effectiveApy: result.summary.effective_apy * 100,
        });
      }
    }

    setIsComputing(false);
  }, [buildQuantInput, runStressTest, isWasmLoading, priceChange, onSimulationResult, userData?.lpBalance, lockDuration]);

  // Debounced simulation on slider change
  useEffect(() => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    debounceRef.current = setTimeout(() => {
      runSimulation();
    }, 300);

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, [priceChange, lockDuration, runSimulation]);

  // Initial simulation – avoid calling setState directly in the effect body
  useEffect(() => {
    if (!isWasmLoading) {
      const id = requestAnimationFrame(() => runSimulation());
      return () => cancelAnimationFrame(id);
    }
  }, [isWasmLoading, runSimulation]);

  return (
    <div className="relative border border-[#333] bg-[linear-gradient(180deg,#111_0%,#0A0A0A_100%)] overflow-hidden">
      {/* Window chrome header */}
      <div className="h-10 border-b border-[#333] flex items-center px-4 justify-between bg-[#111]">
        <div className="flex gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-[#333]" />
          <div className="w-2.5 h-2.5 rounded-full bg-[#333]" />
          <div className="w-2.5 h-2.5 rounded-full bg-[#333]" />
        </div>
        <div className="font-mono text-xs text-[#5A5A5C] tracking-widest uppercase">QUANT_ENGINE // SIMULATION_v1.0</div>
      </div>

      <div className="p-6 space-y-6 relative">
        {/* Grid background */}
        <div className="absolute inset-0 bg-grid opacity-5 pointer-events-none" />
        
        <div className="relative z-10 space-y-6">
          {/* Price Change Slider */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="font-mono text-xs text-[#5A5A5C] uppercase tracking-widest">Projected hCASH Price Change</label>
              <span className={`font-mono text-sm font-semibold ${priceChange >= 0 ? 'text-[#FF3300]' : 'text-red-400'}`}>
                {formatPercent(priceChange)}
              </span>
            </div>
            <Slider
              value={[priceChange]}
              onValueChange={(value) => setPriceChange(Array.isArray(value) ? value[0] : value)}
              min={-80}
              max={300}
              step={1}
              className="[&_[role=slider]]:bg-[#FF3300] [&_[role=slider]]:border-[#FF3300] [&_.bg-primary]:bg-[#FF3300]"
            />
            <div className="flex justify-between font-mono text-xs text-[#5A5A5C]">
              <span>-80%</span>
              <span>+300%</span>
            </div>
          </div>

          {/* Lock Duration Slider */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="font-mono text-xs text-[#5A5A5C] uppercase tracking-widest">Future Lock Duration</label>
              <span className="font-mono text-sm font-semibold text-[#F8F8F7]">
                {lockDuration} days
              </span>
            </div>
            <Slider
              value={[lockDuration]}
              onValueChange={(value) => setLockDuration(Array.isArray(value) ? value[0] : value)}
              min={1}
              max={365}
              step={1}
              className="[&_[role=slider]]:bg-[#FF3300] [&_[role=slider]]:border-[#FF3300] [&_.bg-primary]:bg-[#FF3300]"
            />
            <div className="flex justify-between font-mono text-xs text-[#5A5A5C]">
              <span>1 day</span>
              <span>365 days</span>
            </div>
            {/* Lock Multiplier Display */}
            <div className="flex items-center justify-between pt-2 border-t border-[#333]">
              <span className="font-mono text-xs text-[#5A5A5C] uppercase tracking-widest">Lock Multiplier</span>
              <span className="font-mono text-sm font-semibold text-[#FF3300]">
                {lockMultiplier.toFixed(2)}x
              </span>
            </div>
          </div>

          {/* Results - Bordered cells style */}
          <div className="pt-4 border-t border-[#333]">
            {isComputing || isWasmLoading ? (
              <div className="flex items-center justify-center py-4">
                <Loader2 className="h-6 w-6 animate-spin text-[#FF3300]" />
              </div>
            ) : currentResult ? (
              <div className="grid grid-cols-2 gap-4">
                <div className="border border-[#333] p-4 bg-[#111]/50 backdrop-blur-sm">
                  <div className="font-mono text-[10px] text-[#5A5A5C] uppercase tracking-widest mb-2">Impermanent Loss</div>
                  <div className={`font-mono text-lg font-semibold ${currentResult.ilPct <= 0 ? 'text-[#F8F8F7]' : 'text-red-400'}`}>
                    {formatPercent(currentResult.ilPct)}
                  </div>
                  <div className="w-full bg-[#333] h-1 mt-3">
                    <div 
                      className="bg-[#FF3300] h-full transition-all duration-300" 
                      style={{ width: `${Math.min(Math.abs(currentResult.ilPct) / 3, 100)}%` }} 
                    />
                  </div>
                </div>

                <div className="border border-[#333] p-4 bg-[#111]/50 backdrop-blur-sm">
                  <div className="font-mono text-[10px] text-[#5A5A5C] uppercase tracking-widest mb-2">Estimated Rewards</div>
                  <div className="font-mono text-lg font-semibold text-[#FF3300]">
                    {formatCurrency(currentResult.rewards)}
                  </div>
                  <div className="w-full bg-[#333] h-1 mt-3">
                    <div 
                      className="bg-[#FF3300] h-full transition-all duration-300" 
                      style={{ width: `${Math.min(currentResult.rewards / 100, 100)}%` }} 
                    />
                  </div>
                </div>

                <div className="border border-[#333] p-4 bg-[#111]/50 backdrop-blur-sm">
                  <div className="font-mono text-[10px] text-[#5A5A5C] uppercase tracking-widest mb-2">Net Yield</div>
                  <div className={`font-mono text-lg font-semibold ${currentResult.netYield >= 0 ? 'text-[#FF3300]' : 'text-red-400'}`}>
                    {currentResult.netYield >= 0 ? '+' : '-'}{formatCurrency(currentResult.netYield)}
                  </div>
                  <div className="w-full bg-[#333] h-1 mt-3">
                    <div 
                      className={`h-full transition-all duration-300 ${currentResult.netYield >= 0 ? 'bg-[#FF3300]' : 'bg-red-400'}`} 
                      style={{ width: `${Math.min(Math.abs(currentResult.netYield) / 50, 100)}%` }} 
                    />
                  </div>
                </div>

                <div className="border border-[#333] p-4 bg-[#111]/50 backdrop-blur-sm">
                  <div className="font-mono text-[10px] text-[#5A5A5C] uppercase tracking-widest mb-2">Effective APY</div>
                  <div className="font-mono text-lg font-semibold text-[#F8F8F7]">
                    {formatPercent(currentResult.effectiveApy)}
                  </div>
                  <div className="w-full bg-[#333] h-1 mt-3">
                    <div 
                      className="bg-[#FF3300] h-full transition-all duration-300" 
                      style={{ width: `${Math.min(currentResult.effectiveApy, 100)}%` }} 
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-[#5A5A5C] font-mono text-sm border border-[#333] border-dashed">
                Adjust sliders to run simulation
              </div>
            )}
          </div>

          {mounted && !isConnected && (
            <div className="text-xs text-center text-[#5A5A5C] font-mono pt-2">
              Using demo data. Connect wallet for live data.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
