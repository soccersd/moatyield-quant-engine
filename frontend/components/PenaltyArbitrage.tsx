'use client';

import { useState, useCallback } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, AlertTriangle, CheckCircle, Flame, Building, Receipt } from 'lucide-react';
import type { GlobalMoatData, UserData, QuantInput, QuantOutput } from '@/types';
import { getEelPenalty, STANDARD_UNSTAKING_FEE, EEL_BURN_SHARE, EEL_PROTOCOL_SHARE } from '@/lib/contracts';

interface PenaltyArbitrageProps {
  runStressTest: (input: QuantInput) => Promise<QuantOutput | null>;
  globalData: GlobalMoatData | null;
  userData: UserData | null;
  priceData: { hcashPrice: number } | null;
}

// Default/demo values when wallet is not connected
const DEFAULT_VALUES = {
  tvl: 2500000,
  emissionRate: 0.5,
  hcashPrice: 0.85,
  lpBalance: 1000,
  lockDuration: 90,
  lockElapsedDays: 30,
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
  return `${(value * 100).toFixed(1)}%`;
}

export default function PenaltyArbitrage({
  runStressTest,
  globalData,
  userData,
  priceData,
}: PenaltyArbitrageProps) {
  const [targetApy, setTargetApy] = useState(50);
  const [lockElapsedDays, setLockElapsedDays] = useState(
    userData?.lockDuration ? Math.floor(userData.lockDuration / 86400 / 2) : DEFAULT_VALUES.lockElapsedDays
  );
  const [totalLockDays, setTotalLockDays] = useState(
    userData?.lockDuration ? Math.floor(userData.lockDuration / 86400) : DEFAULT_VALUES.totalLockDays
  );
  const [isCalculating, setIsCalculating] = useState(false);
  const [result, setResult] = useState<{
    costOfBreaking: number;
    eelPenaltyPct: number;
    tokensBurned: number;
    protocolFee: number;
    standardFee: number;
    potentialGain: number;
    netResult: number;
    shouldBreak: boolean;
    lockCompletionPct: number;
  } | null>(null);

  // Calculate EEL penalty based on lock completion
  const lockCompletionPct = totalLockDays > 0 ? lockElapsedDays / totalLockDays : 0;
  const eelPenaltyPct = getEelPenalty(lockCompletionPct);

  const handleCalculate = useCallback(async () => {
    setIsCalculating(true);

    const tvl = globalData?.tvl || DEFAULT_VALUES.tvl;
    const emissionRate = globalData?.emissionRate || DEFAULT_VALUES.emissionRate;
    const hcashPrice = priceData?.hcashPrice || DEFAULT_VALUES.hcashPrice;
    const lpBalance = userData?.lpBalance || DEFAULT_VALUES.lpBalance;
    const stakedAmount = DEFAULT_VALUES.stakedAmount;
    const burnedAmount = DEFAULT_VALUES.burnedAmount;

    const input: QuantInput = {
      tvl,
      emission_rate: emissionRate,
      lp_balance: lpBalance,
      lock_duration_days: totalLockDays - lockElapsedDays,
      lock_elapsed_days: lockElapsedDays,
      total_lock_days: totalLockDays,
      hcash_price: hcashPrice,
      gas_cost: DEFAULT_VALUES.gasCost,
      opportunity_cost_rate: DEFAULT_VALUES.opportunityCostRate,
      target_apy: targetApy / 100,
      staked_amount: stakedAmount,
      burned_amount: burnedAmount,
    };

    const output = await runStressTest(input);

    if (output) {
      const completionPct = totalLockDays > 0 ? lockElapsedDays / totalLockDays : 0;
      const penaltyPct = getEelPenalty(completionPct);
      const costOfBreaking = output.penalty_arbitrage.cost_of_breaking;
      
      // Calculate penalty breakdown
      const tokensBurned = costOfBreaking * EEL_BURN_SHARE;
      const protocolFee = costOfBreaking * EEL_PROTOCOL_SHARE;
      const standardFee = lpBalance * STANDARD_UNSTAKING_FEE;

      setResult({
        costOfBreaking,
        eelPenaltyPct: penaltyPct,
        tokensBurned,
        protocolFee,
        standardFee,
        potentialGain: output.penalty_arbitrage.potential_gain,
        netResult: output.penalty_arbitrage.net_result,
        shouldBreak: output.penalty_arbitrage.should_break,
        lockCompletionPct: completionPct,
      });
    }

    setIsCalculating(false);
  }, [runStressTest, globalData, userData, priceData, targetApy, lockElapsedDays, totalLockDays]);

  return (
    <div className="bg-[#111] border border-white/10 card-angular overflow-hidden">
      <div className="p-6 lg:p-8">
        <div className="grid gap-8 md:grid-cols-2">
          {/* Input Section */}
          <div className="space-y-6">
            <div className="space-y-3">
              <Label htmlFor="targetApy" className="font-mono text-xs text-[#5A5A5C] uppercase tracking-widest">
                Target Moat APY (%)
              </Label>
              <Input
                id="targetApy"
                type="number"
                value={targetApy}
                onChange={(e) => setTargetApy(Number(e.target.value))}
                min={0}
                max={1000}
                step={1}
                className="bg-[#0A0A0A] border-[#333] text-[#F8F8F7] font-mono focus:border-[#FF3300] focus:ring-[#FF3300]/20"
              />
            </div>

            <div className="space-y-3">
              <Label htmlFor="lockElapsedDays" className="font-mono text-xs text-[#5A5A5C] uppercase tracking-widest">
                Lock Elapsed Days
              </Label>
              <Input
                id="lockElapsedDays"
                type="number"
                value={lockElapsedDays}
                onChange={(e) => setLockElapsedDays(Number(e.target.value))}
                min={0}
                max={730}
                step={1}
                className="bg-[#0A0A0A] border-[#333] text-[#F8F8F7] font-mono focus:border-[#FF3300] focus:ring-[#FF3300]/20"
              />
            </div>

            <div className="space-y-3">
              <Label htmlFor="totalLockDays" className="font-mono text-xs text-[#5A5A5C] uppercase tracking-widest">
                Total Lock Days
              </Label>
              <Input
                id="totalLockDays"
                type="number"
                value={totalLockDays}
                onChange={(e) => setTotalLockDays(Number(e.target.value))}
                min={1}
                max={730}
                step={1}
                className="bg-[#0A0A0A] border-[#333] text-[#F8F8F7] font-mono focus:border-[#FF3300] focus:ring-[#FF3300]/20"
              />
            </div>

            {/* EEL Penalty Preview */}
            <div className="border border-[#333] p-4 bg-[#0A0A0A]/30">
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono text-[10px] text-[#5A5A5C] uppercase tracking-widest">Lock Completion</span>
                <span className="font-mono text-sm font-semibold text-[#F8F8F7]">
                  {formatPercent(lockCompletionPct)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] text-[#5A5A5C] uppercase tracking-widest">EEL Penalty</span>
                <span className="font-mono text-sm font-semibold text-red-400">
                  {formatPercent(eelPenaltyPct)}
                </span>
              </div>
            </div>

            {/* Calculate Button with hover animation */}
            <button
              onClick={handleCalculate}
              disabled={isCalculating}
              className="btn-angular relative group overflow-hidden bg-[#FF3300] text-white w-full py-4 flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span className="relative z-10 font-mono text-xs uppercase tracking-widest group-hover:text-white transition-colors duration-300 flex items-center gap-2">
                {isCalculating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Calculating...
                  </>
                ) : (
                  'Calculate Arbitrage'
                )}
              </span>
              <div className="hover-layer absolute inset-0 bg-[#0A0A0A] translate-y-[101%] z-0" />
            </button>
          </div>

          {/* Results Section - Bordered cells */}
          <div className="space-y-0 border border-[#333]">
            {result ? (
              <>
                <div className="flex items-center justify-between p-4 border-b border-[#333] bg-[#0A0A0A]/30">
                  <span className="font-mono text-[10px] text-[#5A5A5C] uppercase tracking-widest">Lock Completion</span>
                  <span className="font-mono text-sm font-semibold text-[#F8F8F7]">
                    {formatPercent(result.lockCompletionPct)}
                  </span>
                </div>

                <div className="flex items-center justify-between p-4 border-b border-[#333] bg-[#0A0A0A]/30">
                  <span className="font-mono text-[10px] text-[#5A5A5C] uppercase tracking-widest">EEL Penalty Rate</span>
                  <span className="font-mono text-sm font-semibold text-red-400">
                    {formatPercent(result.eelPenaltyPct)}
                  </span>
                </div>

                <div className="flex items-center justify-between p-4 border-b border-[#333] bg-[#0A0A0A]/30">
                  <span className="font-mono text-[10px] text-[#5A5A5C] uppercase tracking-widest flex items-center gap-2">
                    <Flame className="h-3 w-3" />
                    Tokens Burned (95%)
                  </span>
                  <span className="font-mono text-sm font-semibold text-orange-400">
                    {formatCurrency(result.tokensBurned)}
                  </span>
                </div>

                <div className="flex items-center justify-between p-4 border-b border-[#333] bg-[#0A0A0A]/30">
                  <span className="font-mono text-[10px] text-[#5A5A5C] uppercase tracking-widest flex items-center gap-2">
                    <Building className="h-3 w-3" />
                    Protocol Fee (5%)
                  </span>
                  <span className="font-mono text-sm font-semibold text-[#5A5A5C]">
                    {formatCurrency(result.protocolFee)}
                  </span>
                </div>

                <div className="flex items-center justify-between p-4 border-b border-[#333] bg-[#0A0A0A]/30">
                  <span className="font-mono text-[10px] text-[#5A5A5C] uppercase tracking-widest flex items-center gap-2">
                    <Receipt className="h-3 w-3" />
                    Standard Fee (0.5%)
                  </span>
                  <span className="font-mono text-sm font-semibold text-[#5A5A5C]">
                    {formatCurrency(result.standardFee)}
                  </span>
                </div>

                <div className="flex items-center justify-between p-4 border-b border-[#333] bg-[#0A0A0A]/30">
                  <span className="font-mono text-[10px] text-[#5A5A5C] uppercase tracking-widest">Cost of Breaking Lock</span>
                  <span className="font-mono text-sm font-semibold text-red-400">
                    {formatCurrency(result.costOfBreaking)}
                  </span>
                </div>

                <div className="flex items-center justify-between p-4 border-b border-[#333] bg-[#0A0A0A]/30">
                  <span className="font-mono text-[10px] text-[#5A5A5C] uppercase tracking-widest">Potential Gain (New Moat)</span>
                  <span className="font-mono text-sm font-semibold text-[#FF3300]">
                    {formatCurrency(result.potentialGain)}
                  </span>
                </div>

                <div className="flex items-center justify-between p-4 border-b border-[#333] bg-[#0A0A0A]/50">
                  <span className="font-mono text-[10px] text-[#5A5A5C] uppercase tracking-widest">Net Result</span>
                  <span className={`font-mono text-lg font-bold ${result.netResult >= 0 ? 'text-[#FF3300]' : 'text-red-400'}`}>
                    {result.netResult >= 0 ? '+' : '-'}{formatCurrency(result.netResult)}
                  </span>
                </div>

                <div className="flex items-center justify-between p-4 bg-[#0A0A0A]/30">
                  <span className="font-mono text-[10px] text-[#5A5A5C] uppercase tracking-widest">Recommendation</span>
                  <div className={`inline-flex items-center gap-2 px-3 py-1.5 font-mono text-xs uppercase tracking-widest ${result.shouldBreak ? 'bg-[#FF3300] text-white' : 'bg-[#333] text-[#F8F8F7]'}`}>
                    {result.shouldBreak ? (
                      <>
                        <CheckCircle className="h-3 w-3" />
                        BREAK LOCK
                      </>
                    ) : (
                      <>
                        <AlertTriangle className="h-3 w-3" />
                        KEEP LOCK
                      </>
                    )}
                  </div>
                </div>
              </>
            ) : (
              <div className="h-full min-h-[200px] flex items-center justify-center text-[#5A5A5C] font-mono text-sm">
                Click Calculate to see results
              </div>
            )}
          </div>
        </div>

        {!userData && (
          <div className="text-xs text-center text-[#5A5A5C] font-mono mt-6 pt-6 border-t border-[#333]">
            Using demo data. Connect wallet for your actual lock information.
          </div>
        )}
      </div>
    </div>
  );
}
