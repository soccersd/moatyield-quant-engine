'use client';

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
  CartesianGrid,
} from 'recharts';

import type { StressTestPoint, BreakevenResult, QuantSummary } from '@/types';

interface BreakevenChartProps {
  stressTestResults: StressTestPoint[];
  breakevenPoint: BreakevenResult | null;
  summary: QuantSummary | null;
}

function formatCurrency(value: number): string {
  return `$${Math.abs(value).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function formatPercent(value: number): string {
  return `${value >= 0 ? '+' : ''}${value.toFixed(1)}%`;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: StressTestPoint }>;
}

function CustomTooltip({ active, payload }: CustomTooltipProps) {
  if (active && payload && payload.length > 0) {
    const data = payload[0].payload;
    return (
      <div className="bg-[#1A1A1A] border border-white/10 p-3 shadow-lg">
        <p className="font-mono text-[10px] text-[#5A5A5C] uppercase tracking-widest mb-1">Price Change</p>
        <p className={`font-mono text-sm font-semibold ${data.price_change_pct >= 0 ? 'text-[#FF3300]' : 'text-red-400'}`}>
          {formatPercent(data.price_change_pct)}
        </p>
        <p className="font-mono text-[10px] text-[#5A5A5C] uppercase tracking-widest mt-2 mb-1">IL%</p>
        <p className="font-mono text-sm font-semibold text-[#F8F8F7]">
          {data.il_pct.toFixed(2)}%
        </p>
        <p className="font-mono text-[10px] text-[#5A5A5C] uppercase tracking-widest mt-2 mb-1">Net Yield</p>
        <p className={`font-mono text-sm font-semibold ${data.net_yield >= 0 ? 'text-[#FF3300]' : 'text-red-400'}`}>
          {data.net_yield >= 0 ? '+' : '-'}{formatCurrency(data.net_yield)}
        </p>
        <p className="font-mono text-[10px] text-[#5A5A5C] uppercase tracking-widest mt-2 mb-1">Profitable</p>
        <p className={`font-mono text-sm font-semibold ${data.profitable ? 'text-[#FF3300]' : 'text-red-400'}`}>
          {data.profitable ? 'Yes' : 'No'}
        </p>
      </div>
    );
  }
  return null;
}

export default function BreakevenChart({
  stressTestResults,
  breakevenPoint,
  summary,
}: BreakevenChartProps) {
  const hasData = stressTestResults.length > 0;

  return (
    <div className="bg-[#111] border border-white/10 overflow-hidden">
      {/* Window chrome header */}
      <div className="h-10 border-b border-white/10 flex items-center px-4 justify-between bg-[#0A0A0A]">
        <div className="flex gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-[#333]" />
          <div className="w-2.5 h-2.5 rounded-full bg-[#333]" />
          <div className="w-2.5 h-2.5 rounded-full bg-[#333]" />
        </div>
        <div className="font-mono text-xs text-[#5A5A5C] tracking-widest uppercase">BREAKEVEN_ANALYSIS // CHART_v1.0</div>
      </div>

      <div className="p-6">
        {hasData ? (
          <>
            <div className="h-64 w-full min-h-[256px]">
              <ResponsiveContainer width="100%" height={256}>
                <AreaChart
                  data={stressTestResults}
                  margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="colorNetYield" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#FF3300" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#FF3300" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                  <XAxis
                    dataKey="price_change_pct"
                    tick={{ fill: '#5A5A5C', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                    tickFormatter={(value) => `${value}%`}
                    stroke="#333"
                    label={{ value: 'Price Change %', position: 'insideBottom', offset: -5, fill: '#5A5A5C', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                  />
                  <YAxis
                    tick={{ fill: '#5A5A5C', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                    tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`}
                    stroke="#333"
                    label={{ value: 'Net Yield (USD)', angle: -90, position: 'insideLeft', fill: '#5A5A5C', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <ReferenceLine
                    y={0}
                    stroke="#F8F8F7"
                    strokeDasharray="4 4"
                    label={{ value: 'Breakeven', fill: '#5A5A5C', fontSize: 10, position: 'right', fontFamily: 'JetBrains Mono' }}
                  />
                  {breakevenPoint?.found && (
                    <ReferenceLine
                      x={breakevenPoint.breakeven_price_change}
                      stroke="#FF3300"
                      strokeDasharray="4 4"
                      label={{ value: `${breakevenPoint.breakeven_price_change.toFixed(1)}%`, fill: '#FF3300', fontSize: 10, position: 'top', fontFamily: 'JetBrains Mono' }}
                    />
                  )}
                  <Area
                    type="monotone"
                    dataKey="net_yield"
                    stroke="#FF3300"
                    strokeWidth={2}
                    fill="url(#colorNetYield)"
                    dot={false}
                    activeDot={{ r: 4, fill: '#FF3300', stroke: '#fff', strokeWidth: 2 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Summary Stats - Bordered cells style */}
            {summary && (
              <div className="mt-6 grid grid-cols-3 gap-0 border border-[#333]">
                <div className="text-center p-4 border-r border-[#333] bg-[#0A0A0A]/50">
                  <p className="font-mono text-[10px] text-[#5A5A5C] uppercase tracking-widest mb-1">Max Loss</p>
                  <p className="font-mono text-lg font-semibold text-red-400">
                    {formatCurrency(summary.max_loss)}
                  </p>
                </div>
                <div className="text-center p-4 border-r border-[#333] bg-[#0A0A0A]/50">
                  <p className="font-mono text-[10px] text-[#5A5A5C] uppercase tracking-widest mb-1">Max Gain</p>
                  <p className="font-mono text-lg font-semibold text-[#FF3300]">
                    {formatCurrency(summary.max_gain)}
                  </p>
                </div>
                <div className="text-center p-4 bg-[#0A0A0A]/50">
                  <p className="font-mono text-[10px] text-[#5A5A5C] uppercase tracking-widest mb-1">Breakeven</p>
                  <p className="font-mono text-lg font-semibold text-[#F8F8F7]">
                    {breakevenPoint?.found 
                      ? `${breakevenPoint.breakeven_price_change.toFixed(1)}%` 
                      : summary && summary.current_net_yield > 0 
                        ? 'Always +' 
                        : 'No breakeven'}
                  </p>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="h-64 flex items-center justify-center text-[#5A5A5C] font-mono text-sm border border-[#333] border-dashed">
            Run simulation to see breakeven analysis
          </div>
        )}
      </div>
    </div>
  );
}
