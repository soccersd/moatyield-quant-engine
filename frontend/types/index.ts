// Updated to match real Moats protocol
export interface QuantInput {
  tvl: number;
  emission_rate: number;
  // fort_multiplier removed — calculated from lock_duration_days
  lp_balance: number;
  lock_duration_days: number;
  lock_elapsed_days: number;      // NEW: days elapsed in current lock
  total_lock_days: number;        // NEW: total lock period
  hcash_price: number;
  gas_cost: number;
  opportunity_cost_rate: number;
  // penalty_rate removed — calculated from lock completion %
  target_apy: number;
  staked_amount: number;          // NEW: staked (1x)
  burned_amount: number;          // NEW: burned (10x)
}

export interface StressTestPoint {
  price_change_pct: number;
  il_pct: number;
  net_yield: number;
  profitable: boolean;
}

export interface BreakevenResult {
  breakeven_price_change: number;
  found: boolean;
}

export interface PenaltyArbitrageResult {
  cost_of_breaking: number;
  eel_penalty_pct: number;        // NEW
  tokens_burned: number;           // NEW
  protocol_fee: number;            // NEW
  standard_fee: number;            // NEW: 0.5%
  potential_gain: number;
  net_result: number;
  should_break: boolean;
  lock_completion_pct: number;     // NEW
}

export interface QuantSummary {
  max_loss: number;
  max_gain: number;
  current_net_yield: number;
  effective_apy: number;
  lock_multiplier: number;         // NEW
  moat_points: number;             // NEW
}

export interface QuantOutput {
  stress_test: StressTestPoint[];
  breakeven: BreakevenResult;
  penalty_arbitrage: PenaltyArbitrageResult;
  summary: QuantSummary;
}

export interface GlobalMoatData {
  tvl: number;
  emissionRate: number;
  fortMultiplierBase: number;
  fortMultiplierScale: number;
  penaltyRate: number;
}

export interface UserData {
  lpBalance: number;
  lockDuration: number;
  lockStartTime: number;
  fortScore: number;
}

export interface PriceData {
  hcashPrice: number;
  reserve0: bigint;
  reserve1: bigint;
}

// New: Moats API response types
export interface MoatPointsEntry {
  walletAddress: string;
  contractAddress: string;
  points: number;
  rank?: number;
}

export interface MapsScore {
  walletAddress: string;
  score: number;
  rank?: number;
}

export interface MoatEvent {
  id: string;
  type: string;
  contractAddress: string;
  walletAddress: string;
  amount: string;
  timestamp: number;
}
