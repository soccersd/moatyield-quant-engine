// ============================================
// MOATS PROTOCOL - REAL CONTRACT ADDRESSES
// ============================================

// Factory Contracts (V3 - Current)
export const MOAT_FACTORY_ADDRESSES = {
  avalanche: '0xD0b5249EA2f93E54B90ff0737B4d78AA13a222BC' as const,  // Avalanche C-Chain (43114)
  grotto: '0x5CffC369eD14BFcD730031B137FbCEccd0a49560' as const,     // The Grotto L1 (36463)
  ethereum: '0xcd1901A5AB6CaA8D706D44009609f3c0E04760C4' as const,   // Ethereum
  base: '0xcd1901a5ab6caa8d706d44009609f3c0e04760c4' as const,       // Base
} as const;

// Moats App API Base URL
export const MOATS_API_BASE = 'https://api.moats.app' as const;

// API Endpoints
export const MOATS_API_ENDPOINTS = {
  events: '/events',
  moatPointsAll: '/moat-points/all',
  moatPointsByContract: (addr: string) => `/moat-points/all?contractAddress=${addr}`,
  moatPointsV2All: (addr: string) => `/moat-points/v2/all?contractAddress=${addr}`,
  moatPointsV2User: (addr: string, contract: string) => `/moat-points/v2/user/${addr}?contractAddress=${contract}`,
  mapsScoreAll: '/maps/score/all',
  mapsScoreUser: (addr: string) => `/maps/score/${addr}`,
  tags: '/tags',
  moatTags: (addr: string) => `/moat-config/${addr}/tags`,
} as const;

// Real Lock Multiplier Schedule
export const LOCK_MULTIPLIER_SCHEDULE: [number, number][] = [
  [1, 2.11],
  [7, 2.31],
  [30, 2.52],
  [60, 2.73],
  [90, 2.91],
  [120, 3.23],
  [180, 3.52],
  [240, 4.00],
  [365, 4.31],
  [450, 4.57],
  [540, 4.73],
  [600, 4.87],
  [660, 4.95],
  [700, 4.99],
  [730, 5.00],
];

// Real EEL (Emergency End Lock) Penalty Schedule
// [min_completion_pct, penalty_pct]
export const EEL_PENALTY_SCHEDULE: [number, number][] = [
  [0.0, 0.95],   // <10% complete → 95% penalty
  [0.1, 0.90],   // 10-20% → 90%
  [0.2, 0.80],   // 20-30% → 80%
  [0.3, 0.70],
  [0.4, 0.60],
  [0.5, 0.50],
  [0.6, 0.40],
  [0.7, 0.30],
  [0.8, 0.20],
  [0.9, 0.10],
  [1.0, 0.00],   // 100% complete → no penalty
];

// Participation multipliers
export const PARTICIPATION_MULTIPLIERS = {
  stake: 1.0,    // Unlocked anytime (0.5% fee)
  lock: 'varies', // 2.11x - 5.00x based on duration
  burn: 10.0,    // Permanent, irreversible
} as const;

// Standard fees
export const STANDARD_UNSTAKING_FEE = 0.005; // 0.5%
export const EEL_BURN_SHARE = 0.95;  // 95% of penalty burned to 0xDead
export const EEL_PROTOCOL_SHARE = 0.05; // 5% to protocol

// Helper: Get lock multiplier for given days (with interpolation)
export function getLockMultiplier(days: number): number {
  if (days <= 0) return 1.0;
  if (days >= 730) return 5.0;
  for (let i = 0; i < LOCK_MULTIPLIER_SCHEDULE.length - 1; i++) {
    const [d1, m1] = LOCK_MULTIPLIER_SCHEDULE[i];
    const [d2, m2] = LOCK_MULTIPLIER_SCHEDULE[i + 1];
    if (days >= d1 && days <= d2) {
      const t = (days - d1) / (d2 - d1);
      return m1 + t * (m2 - m1);
    }
  }
  return 5.0;
}

// Helper: Get EEL penalty for lock completion percentage
export function getEelPenalty(completionPct: number): number {
  if (completionPct >= 1.0) return 0;
  for (let i = EEL_PENALTY_SCHEDULE.length - 1; i >= 0; i--) {
    if (completionPct >= EEL_PENALTY_SCHEDULE[i][0]) {
      return EEL_PENALTY_SCHEDULE[i][1];
    }
  }
  return 0.95;
}

// Moat Staking Contract
// Note: These are per-moat addresses resolved from the factory
export const MOAT_STAKING_ADDRESS = '0x1234567890abcdef1234567890abcdef12345678' as const;
export const MOAT_STAKING_ABI = [
  { name: 'totalValueLocked', type: 'function', stateMutability: 'view', inputs: [], outputs: [{ name: '', type: 'uint256' }] },
  { name: 'emissionRate', type: 'function', stateMutability: 'view', inputs: [], outputs: [{ name: '', type: 'uint256' }] },
  { name: 'fortMultiplierBase', type: 'function', stateMutability: 'view', inputs: [], outputs: [{ name: '', type: 'uint256' }] },
  { name: 'fortMultiplierScale', type: 'function', stateMutability: 'view', inputs: [], outputs: [{ name: '', type: 'uint256' }] },
  { name: 'getUserInfo', type: 'function', stateMutability: 'view', inputs: [{ name: 'user', type: 'address' }], outputs: [{ name: 'lpBalance', type: 'uint256' }, { name: 'lockDuration', type: 'uint256' }, { name: 'lockStartTime', type: 'uint256' }, { name: 'fortScore', type: 'uint256' }] },
  { name: 'penaltyRate', type: 'function', stateMutability: 'view', inputs: [], outputs: [{ name: '', type: 'uint256' }] },
] as const;

// DEX Pair Contract (Pharaoh/TraderJoe style)
// Note: These are per-moat addresses resolved from the factory
export const DEX_PAIR_ADDRESS = '0xabcdefabcdefabcdefabcdefabcdefabcdefabcd' as const;
export const DEX_PAIR_ABI = [
  { name: 'getReserves', type: 'function', stateMutability: 'view', inputs: [], outputs: [{ name: 'reserve0', type: 'uint112' }, { name: 'reserve1', type: 'uint112' }, { name: 'blockTimestampLast', type: 'uint32' }] },
  { name: 'token0', type: 'function', stateMutability: 'view', inputs: [], outputs: [{ name: '', type: 'address' }] },
  { name: 'token1', type: 'function', stateMutability: 'view', inputs: [], outputs: [{ name: '', type: 'address' }] },
] as const;
