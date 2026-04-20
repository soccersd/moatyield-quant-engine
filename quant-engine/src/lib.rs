use serde::{Deserialize, Serialize};
use wasm_bindgen::prelude::*;

// Input struct
#[derive(Deserialize, Serialize)]
struct QuantInput {
    tvl: f64,                    // Total Value Locked in USD
    emission_rate: f64,          // hCASH per second
    lp_balance: f64,             // User's LP token balance in USD
    lock_duration_days: f64,     // Lock duration in days
    lock_elapsed_days: f64,      // Days already elapsed in current lock
    total_lock_days: f64,        // Total lock duration (for EEL calculation)
    hcash_price: f64,            // Current hCASH price in USD
    gas_cost: f64,               // Estimated gas cost in USD
    opportunity_cost_rate: f64,  // Annual opportunity cost rate (e.g. 0.05 = 5%)
    target_apy: f64,             // Target APY of alternative Moat (e.g. 0.5 = 50%)
    staked_amount: f64,          // Amount staked (1x multiplier)
    burned_amount: f64,          // Amount burned (10x multiplier)
}

// Output structs
#[derive(Serialize)]
struct StressTestPoint {
    price_change_pct: f64,  // e.g. -50.0, 0.0, 100.0
    il_pct: f64,            // Impermanent loss as percentage
    net_yield: f64,         // Net yield in USD
    profitable: bool,
}

#[derive(Serialize)]
struct BreakevenResult {
    breakeven_price_change: f64,  // Price change % where net yield = 0
    found: bool,
}

#[derive(Serialize)]
struct PenaltyArbitrageResult {
    cost_of_breaking: f64,       // USD cost of breaking lock
    eel_penalty_pct: f64,        // EEL penalty percentage
    tokens_burned: f64,          // 95% of penalty goes to burn
    protocol_fee: f64,           // 5% of penalty
    standard_fee: f64,           // 0.5% unstaking fee
    potential_gain: f64,         // USD gain from new Moat
    net_result: f64,             // potential_gain - cost_of_breaking
    should_break: bool,
    lock_completion_pct: f64,    // Lock completion percentage
}

#[derive(Serialize)]
struct QuantSummary {
    max_loss: f64,
    max_gain: f64,
    current_net_yield: f64,
    effective_apy: f64,
    lock_multiplier: f64,        // Current lock multiplier
    moat_points: f64,            // Calculated Moat Points
}

#[derive(Serialize)]
struct QuantOutput {
    stress_test: Vec<StressTestPoint>,
    breakeven: BreakevenResult,
    penalty_arbitrage: PenaltyArbitrageResult,
    summary: QuantSummary,
}

// Core math functions

/// Real Moats protocol lock multiplier schedule
/// Returns multiplier based on lock duration in days
fn get_lock_multiplier(days: f64) -> f64 {
    // Real Moats protocol lock multiplier schedule
    let schedule: &[(f64, f64)] = &[
        (1.0, 2.11),
        (7.0, 2.31),
        (30.0, 2.52),
        (60.0, 2.73),
        (90.0, 2.91),
        (120.0, 3.23),
        (180.0, 3.52),
        (240.0, 4.00),
        (365.0, 4.31),
        (450.0, 4.57),
        (540.0, 4.73),
        (600.0, 4.87),
        (660.0, 4.95),
        (700.0, 4.99),
        (730.0, 5.00),
    ];
    
    if days <= 0.0 { return 1.0; } // Stake only (no lock) = 1x
    if days >= 730.0 { return 5.0; }
    
    // Linear interpolation between schedule points
    for i in 0..schedule.len() - 1 {
        let (d1, m1) = schedule[i];
        let (d2, m2) = schedule[i + 1];
        if days >= d1 && days <= d2 {
            let t = (days - d1) / (d2 - d1);
            return m1 + t * (m2 - m1);
        }
    }
    schedule.last().unwrap().1
}

/// Real Moats Emergency End Lock (EEL) penalty schedule
/// lock_completion_pct: 0.0 to 1.0 (0% to 100% of lock completed)
/// Returns penalty as fraction (0.0 to 0.95)
fn get_eel_penalty(lock_completion_pct: f64) -> f64 {
    // Real Moats Emergency End Lock penalty schedule
    if lock_completion_pct >= 1.0 { return 0.0; }
    if lock_completion_pct >= 0.9 { return 0.10; }
    if lock_completion_pct >= 0.8 { return 0.20; }
    if lock_completion_pct >= 0.7 { return 0.30; }
    if lock_completion_pct >= 0.6 { return 0.40; }
    if lock_completion_pct >= 0.5 { return 0.50; }
    if lock_completion_pct >= 0.4 { return 0.60; }
    if lock_completion_pct >= 0.3 { return 0.70; }
    if lock_completion_pct >= 0.2 { return 0.80; }
    if lock_completion_pct >= 0.1 { return 0.90; }
    0.95 // Less than 10% complete
}

/// Calculate Moat Points
/// Formula: sqrt((Staked × 1) + (Locked × ML) + (Burned × 10))
fn calculate_moat_points(staked: f64, locked: f64, lock_days: f64, burned: f64) -> f64 {
    let stake_multiplier = 1.0;
    let lock_multiplier = get_lock_multiplier(lock_days);
    let burn_multiplier = 10.0;
    
    let raw = (staked * stake_multiplier) + (locked * lock_multiplier) + (burned * burn_multiplier);
    raw.sqrt() // sqrt dampens whale positions
}

/// Calculate Impermanent Loss
/// IL = (2.0 * price_ratio.sqrt()) / (1.0 + price_ratio) - 1.0
/// Returns IL as a negative fraction (e.g., -0.05 = 5% loss)
fn calculate_il(price_ratio: f64) -> f64 {
    (2.0 * price_ratio.sqrt()) / (1.0 + price_ratio) - 1.0
}

/// Calculate net yield for a given price ratio
fn calculate_net_yield(input: &QuantInput, price_ratio: f64) -> f64 {
    // Guard against invalid inputs that would cause division by zero
    if input.tvl <= 0.0 || input.hcash_price <= 0.0 {
        return 0.0;
    }
    let lock_multiplier = get_lock_multiplier(input.lock_duration_days);
    let lock_seconds = input.lock_duration_days * 86400.0;
    let user_share = input.lp_balance / input.tvl;
    let base_rewards = input.emission_rate * lock_seconds * user_share * input.hcash_price;
    let boosted_rewards = base_rewards * lock_multiplier;
    let il_loss = input.lp_balance * calculate_il(price_ratio).abs();
    let opportunity_cost = input.lp_balance * input.opportunity_cost_rate * (input.lock_duration_days / 365.0);
    
    let result = boosted_rewards - il_loss - input.gas_cost - opportunity_cost;
    // Guard against NaN (can occur from edge cases)
    if result.is_nan() { 0.0 } else { result }
}

/// Run stress test across price changes from -80% to +300%
fn run_stress_test(input: &QuantInput) -> Vec<StressTestPoint> {
    let mut results = Vec::with_capacity(381);
    
    // Iterate from -80% to +300% in 1% steps (381 points)
    for price_change_pct in -80..=300 {
        let price_change_pct = price_change_pct as f64;
        let price_ratio = 1.0 + (price_change_pct / 100.0);
        
        let il = calculate_il(price_ratio);
        let il_pct = il * 100.0;  // Convert to percentage
        let net_yield = calculate_net_yield(input, price_ratio);
        let profitable = net_yield > 0.0;
        
        results.push(StressTestPoint {
            price_change_pct,
            il_pct,
            net_yield,
            profitable,
        });
    }
    
    results
}

/// Find breakeven point where net yield = 0
/// Searches both downside [min_ratio, 1.0] and upside [1.0, max_ratio] intervals
/// Returns the breakeven closest to price_ratio = 1.0 (smallest price change)
fn find_breakeven(input: &QuantInput) -> BreakevenResult {
    // Binary search parameters
    let min_ratio = 0.2;  // -80%
    let max_ratio = 4.0;  // +300%
    let tolerance = 0.01; // USD tolerance
    let max_iterations = 100;
    
    // Helper function to find root in a single interval using bisection
    // Only operates if f(low) and f(high) have opposite signs
    fn bisect_interval(
        input: &QuantInput,
        mut low: f64,
        mut high: f64,
        tolerance: f64,
        max_iterations: usize,
    ) -> Option<f64> {
        let low_yield = calculate_net_yield(input, low);
        let high_yield = calculate_net_yield(input, high);
        
        // Check if there's a root in this interval (sign change)
        if low_yield.signum() == high_yield.signum() {
            return None; // No root in this interval
        }
        
        for _ in 0..max_iterations {
            let mid = (low + high) / 2.0;
            let mid_yield = calculate_net_yield(input, mid);
            
            if mid_yield.abs() < tolerance {
                return Some(mid);
            }
            
            // Determine which half contains the root
            let low_yield = calculate_net_yield(input, low);
            if (mid_yield > 0.0) == (low_yield > 0.0) {
                low = mid;
            } else {
                high = mid;
            }
        }
        
        // Return best approximation
        Some((low + high) / 2.0)
    }
    
    // Search downside interval [min_ratio, 1.0]
    let downside_result = bisect_interval(input, min_ratio, 1.0, tolerance, max_iterations);
    
    // Search upside interval [1.0, max_ratio]
    let upside_result = bisect_interval(input, 1.0, max_ratio, tolerance, max_iterations);
    
    // Determine which result to return (closest to 1.0 = smallest price change)
    match (downside_result, upside_result) {
        (Some(downside), Some(upside)) => {
            // Return the one closest to 1.0 (smallest absolute price change)
            let downside_dist = (downside - 1.0).abs();
            let upside_dist = (upside - 1.0).abs();
            let breakeven_ratio = if downside_dist < upside_dist { downside } else { upside };
            BreakevenResult {
                breakeven_price_change: (breakeven_ratio - 1.0) * 100.0,
                found: true,
            }
        }
        (Some(downside), None) => BreakevenResult {
            breakeven_price_change: (downside - 1.0) * 100.0,
            found: true,
        },
        (None, Some(upside)) => BreakevenResult {
            breakeven_price_change: (upside - 1.0) * 100.0,
            found: true,
        },
        (None, None) => BreakevenResult {
            breakeven_price_change: 0.0,
            found: false,
        },
    }
}

/// Calculate penalty arbitrage opportunity
fn calculate_penalty_arbitrage(input: &QuantInput) -> PenaltyArbitrageResult {
    // Calculate lock completion percentage
    let lock_completion_pct = if input.total_lock_days > 0.0 {
        (input.lock_elapsed_days / input.total_lock_days).clamp(0.0, 1.0)
    } else {
        1.0
    };
    
    // Get EEL penalty based on lock completion
    let eel_penalty = get_eel_penalty(lock_completion_pct);
    let standard_fee = 0.005; // 0.5% standard unstaking fee
    
    // Calculate costs
    let cost_of_breaking = input.lp_balance * eel_penalty + input.lp_balance * standard_fee;
    let tokens_burned = input.lp_balance * eel_penalty * 0.95; // 95% burned to 0xDead
    let protocol_fee = input.lp_balance * eel_penalty * 0.05;  // 5% to protocol
    let standard_fee_amount = input.lp_balance * standard_fee;
    
    // Calculate potential gain from new Moat
    let remaining_days = input.lock_duration_days;
    let potential_gain = input.lp_balance * input.target_apy * (remaining_days / 365.0);
    
    let net_result = potential_gain - cost_of_breaking;
    let should_break = net_result > 0.0;
    
    PenaltyArbitrageResult {
        cost_of_breaking,
        eel_penalty_pct: eel_penalty,
        tokens_burned,
        protocol_fee,
        standard_fee: standard_fee_amount,
        potential_gain,
        net_result,
        should_break,
        lock_completion_pct,
    }
}

/// Generate summary statistics
fn generate_summary(input: &QuantInput, stress_test: &[StressTestPoint]) -> QuantSummary {
    let first_yield = if !stress_test.is_empty() { stress_test[0].net_yield } else { 0.0 };
    let mut max_loss = if first_yield.is_nan() { 0.0 } else { first_yield };
    let mut max_gain = if first_yield.is_nan() { 0.0 } else { first_yield };
    
    for point in stress_test {
        let ny = if point.net_yield.is_nan() { 0.0 } else { point.net_yield };
        if ny < max_loss {
            max_loss = ny;
        }
        if ny > max_gain {
            max_gain = ny;
        }
    }
    
    let current_net_yield = calculate_net_yield(input, 1.0);
    let current_net_yield = if current_net_yield.is_nan() { 0.0 } else { current_net_yield };

    // Effective APY = (net_yield / lp_balance) * (365 / lock_duration)
    let effective_apy = if input.lp_balance > 0.0 && input.lock_duration_days > 0.0 {
        let apy = (current_net_yield / input.lp_balance) * (365.0 / input.lock_duration_days);
        if apy.is_nan() { 0.0 } else { apy }
    } else {
        0.0
    };
    
    let lock_multiplier = get_lock_multiplier(input.lock_duration_days);
    let moat_points = calculate_moat_points(
        input.staked_amount,
        input.lp_balance,
        input.lock_duration_days,
        input.burned_amount
    );
    
    QuantSummary {
        max_loss,
        max_gain,
        current_net_yield,
        effective_apy,
        lock_multiplier,
        moat_points,
    }
}

// Exported wasm_bindgen functions

#[wasm_bindgen]
pub fn run_simulation(input_json: &str) -> String {
    // Parse QuantInput from JSON string
    let input: QuantInput = match serde_json::from_str(input_json) {
        Ok(input) => input,
        Err(e) => {
            return serde_json::json!({
                "error": format!("Failed to parse input: {}", e)
            }).to_string();
        }
    };
    
    // Run all calculations
    let stress_test = run_stress_test(&input);
    let breakeven = find_breakeven(&input);
    let penalty_arbitrage = calculate_penalty_arbitrage(&input);
    let summary = generate_summary(&input, &stress_test);
    
    let output = QuantOutput {
        stress_test,
        breakeven,
        penalty_arbitrage,
        summary,
    };
    
    // Return QuantOutput as JSON string
    match serde_json::to_string(&output) {
        Ok(json) => json,
        Err(e) => {
            serde_json::json!({
                "error": format!("Failed to serialize output: {}", e)
            }).to_string()
        }
    }
}

#[wasm_bindgen]
pub fn calculate_il_only(price_change_pct: f64) -> f64 {
    // Quick IL calculation for single price point
    let price_ratio = 1.0 + (price_change_pct / 100.0);
    calculate_il(price_ratio)
}

#[cfg(test)]
mod tests {
    use super::*;

    fn create_test_input() -> QuantInput {
        QuantInput {
            tvl: 1_000_000.0,
            emission_rate: 0.1,
            lp_balance: 10_000.0,
            lock_duration_days: 30.0,
            lock_elapsed_days: 15.0,
            total_lock_days: 30.0,
            hcash_price: 1.0,
            gas_cost: 5.0,
            opportunity_cost_rate: 0.05,
            target_apy: 0.5,
            staked_amount: 0.0,
            burned_amount: 0.0,
        }
    }

    #[test]
    fn test_calculate_il() {
        // At price_ratio = 1.0, IL should be 0
        assert!((calculate_il(1.0) - 0.0).abs() < 0.0001);
        
        // At price_ratio = 4.0 (+300%), IL should be around -20%
        let il_4x = calculate_il(4.0);
        assert!(il_4x < 0.0);
        assert!(il_4x > -0.5);
        
        // At price_ratio = 0.25 (-75%), IL should be around -20%
        let il_quarter = calculate_il(0.25);
        assert!(il_quarter < 0.0);
        assert!(il_quarter > -0.5);
    }

    #[test]
    fn test_calculate_il_only() {
        let il = calculate_il_only(0.0);
        assert!((il - 0.0).abs() < 0.0001);
        
        let il_50 = calculate_il_only(100.0);
        assert!(il_50 < 0.0);
    }

    #[test]
    fn test_run_simulation() {
        let input = create_test_input();
        let input_json = serde_json::to_string(&input).unwrap();
        let output_json = run_simulation(&input_json);
        
        // Should return valid JSON without error
        let output: serde_json::Value = serde_json::from_str(&output_json).unwrap();
        assert!(output.get("error").is_none(), "Error in output: {:?}", output.get("error"));
        assert!(output.get("stress_test").is_some());
        assert!(output.get("breakeven").is_some());
        assert!(output.get("penalty_arbitrage").is_some());
        assert!(output.get("summary").is_some());
        
        // Check new fields in summary
        let summary = output.get("summary").unwrap();
        assert!(summary.get("lock_multiplier").is_some());
        assert!(summary.get("moat_points").is_some());
        
        // Check new fields in penalty_arbitrage
        let penalty = output.get("penalty_arbitrage").unwrap();
        assert!(penalty.get("eel_penalty_pct").is_some());
        assert!(penalty.get("tokens_burned").is_some());
        assert!(penalty.get("protocol_fee").is_some());
        assert!(penalty.get("standard_fee").is_some());
        assert!(penalty.get("lock_completion_pct").is_some());
    }

    #[test]
    fn test_get_lock_multiplier() {
        // Stake only (no lock) = 1x
        assert!((get_lock_multiplier(0.0) - 1.0).abs() < 0.0001);
        assert!((get_lock_multiplier(-1.0) - 1.0).abs() < 0.0001);
        
        // Day 1 = 2.11x
        assert!((get_lock_multiplier(1.0) - 2.11).abs() < 0.0001);
        
        // Day 30 = 2.52x
        assert!((get_lock_multiplier(30.0) - 2.52).abs() < 0.0001);
        
        // Day 365 = 4.31x
        assert!((get_lock_multiplier(365.0) - 4.31).abs() < 0.0001);
        
        // Day 730 (max) = 5.0x
        assert!((get_lock_multiplier(730.0) - 5.0).abs() < 0.0001);
        assert!((get_lock_multiplier(800.0) - 5.0).abs() < 0.0001);
        
        // Test interpolation between points (day 15 should be between 2.11 and 2.52)
        let multiplier_15 = get_lock_multiplier(15.0);
        assert!(multiplier_15 > 2.11 && multiplier_15 < 2.52);
    }

    #[test]
    fn test_get_eel_penalty() {
        // Lock complete = 0% penalty
        assert!((get_eel_penalty(1.0) - 0.0).abs() < 0.0001);
        assert!((get_eel_penalty(1.5) - 0.0).abs() < 0.0001);
        
        // 90% complete = 10% penalty
        assert!((get_eel_penalty(0.9) - 0.10).abs() < 0.0001);
        
        // 80% complete = 20% penalty
        assert!((get_eel_penalty(0.8) - 0.20).abs() < 0.0001);
        
        // 50% complete = 50% penalty
        assert!((get_eel_penalty(0.5) - 0.50).abs() < 0.0001);
        
        // 10% complete = 90% penalty
        assert!((get_eel_penalty(0.1) - 0.90).abs() < 0.0001);
        
        // Less than 10% complete = 95% penalty
        assert!((get_eel_penalty(0.05) - 0.95).abs() < 0.0001);
        assert!((get_eel_penalty(0.0) - 0.95).abs() < 0.0001);
    }

    #[test]
    fn test_calculate_moat_points() {
        // Staked only: sqrt(100 * 1) = 10.0
        let points_staked = calculate_moat_points(100.0, 0.0, 0.0, 0.0);
        assert!((points_staked - 10.0).abs() < 0.0001);
        
        // Locked 30 days: sqrt(100 * 2.52) = 15.87...
        let points_locked = calculate_moat_points(0.0, 100.0, 30.0, 0.0);
        assert!(points_locked > 15.0 && points_locked < 16.0);
        
        // Burned: sqrt(100 * 10) = 31.62...
        let points_burned = calculate_moat_points(0.0, 0.0, 0.0, 100.0);
        assert!((points_burned - 31.6227766).abs() < 0.001);
        
        // Combined: sqrt(100*1 + 100*2.52 + 100*10) = sqrt(1352) = 36.77...
        let points_combined = calculate_moat_points(100.0, 100.0, 30.0, 100.0);
        assert!(points_combined > 36.0 && points_combined < 37.0);
    }
}
