# MoatYield Quant-Engine

[![Rust](https://img.shields.io/badge/Rust-000000?style=for-the-badge&logo=rust&logoColor=white)](https://www.rust-lang.org/)
[![WASM](https://img.shields.io/badge/WebAssembly-654FF0?style=for-the-badge&logo=webassembly&logoColor=white)](https://webassembly.org/)
[![Next.js](https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![Avalanche](https://img.shields.io/badge/Avalanche-E84142?style=for-the-badge&logo=avalanche&logoColor=white)](https://www.avax.com/)

> **Real-time quantitative analytics for Moats LP positions. Calculate impermanent loss, optimize lock multipliers, and discover penalty arbitrage opportunities — all running in your browser.**

---

## 🏆 Hackathon Submission

**HashCash Hashathon - "The Moats" Track**

This project directly addresses the track goal: *"Build tools and experiences that grow hCASH/wAVAX LP participation through Moats and reward long-term liquidity behavior."*

---

## 📊 Overview

MoatYield Quant-Engine is a sophisticated DeFi analytics dashboard that helps LP stakers make data-driven decisions about their Moat positions. By combining real protocol data with a high-performance Rust/WASM calculation engine, users can:

- **Visualize** the true cost/benefit of lock durations
- **Understand** impermanent loss scenarios before they happen
- **Optimize** lock multipliers (1.0x to 5.0x) for maximum yield
- **Evaluate** Early Exit Levy (EEL) penalties before breaking locks
- **Discover** arbitrage opportunities when switching between Moats

---

## ✨ Key Features

### 🔥 Real-Time Quant Engine (Rust/WASM)
High-performance calculations compiled to WebAssembly, running entirely in-browser:
- Impermanent Loss modeling with 381-point stress testing (-80% to +300% price scenarios)
- Dual-interval bisection for precise breakeven analysis
- Net yield calculation accounting for rewards, IL, gas, and opportunity cost

### 📡 Live Protocol Data Integration
Real Moats data powering every simulation:
- Total Value Moated: **$244,320**
- USDC Rewarded: **4,677.55**
- WAVAX Rewarded: **442.07**
- 7 verified Moats on Avalanche v3
- Real-time hCASH price feeds

### 📈 Breakeven Analysis with Interactive Charting
Visual stress testing with Recharts:
- Area chart showing net yield across price scenarios
- Breakeven point annotation
- Max loss/gain summary statistics
- Hover tooltips with detailed metrics

### 🔒 Lock Multiplier Optimization
Real protocol schedule (1.0x to 5.0x):
| Days | Multiplier |
|------|------------|
| 1 | 2.11x |
| 30 | 2.52x |
| 90 | 2.91x |
| 180 | 3.52x |
| 365 | 4.31x |
| 730 | 5.00x |

### ⚡ EEL Penalty Arbitrage Calculator
Emergency End Levy analysis with real penalty schedule:
- Calculate cost of breaking locks early
- 95% burn / 5% protocol fee breakdown
- Compare against alternative Moat yields
- Smart recommendation engine (BREAK / KEEP)

### 🎯 Moat Points & MAPS Score
Integration with Moats API:
- Real-time Moat Points from `moat-api.fortifi.network`
- MAPS Score tracking for connected wallets
- Points formula: `sqrt((Staked × 1) + (Locked × ML) + (Burned × 10))`

### 🔐 Wallet Connection
Full Web3 integration:
- wagmi/viem for Avalanche C-Chain & The Grotto L1
- RainbowKit for seamless wallet connection
- Personalized analytics for connected users

---

## 🌟 How It Helps the Moats Ecosystem

### 1. **Democratizes Complex Math**
The hCASH/wAVAX LP mechanics involve sophisticated calculations (IL, lock multipliers, EEL penalties). MoatYield makes these accessible through an intuitive UI, lowering the barrier to entry for new participants.

### 2. **Encourages Longer Locks**
By visualizing the dramatic difference between 30-day (2.52x) and 365-day (4.31x) multipliers, users are incentivized to commit to longer durations — directly increasing protocol stickiness.

### 3. **Reduces Premature Exits**
The EEL penalty calculator shows the *true cost* of breaking locks early (up to 95% penalty). This transparency helps users make informed decisions and avoid costly mistakes.

### 4. **Uses Real Protocol Data**
Unlike mock dashboards, MoatYield integrates:
- Real factory contract addresses
- Actual lock multiplier schedules from Fortifi Gitbook
- Real EEL penalty schedules from FailSafe audit
- Live Moats API for points/scores

### 5. **Increases User Confidence**
Stress testing across -80% to +300% price scenarios helps users understand their risk exposure before committing capital, leading to more confident participation.

---

## 🛠️ Tech Stack

### Frontend
- **Next.js 15** - React framework with App Router
- **React 19** - UI library
- **TypeScript** - Type safety
- **Tailwind CSS** - Utility-first styling
- **Recharts** - Data visualization
- **shadcn/ui** - Component library

### Quant Engine
- **Rust** - High-performance calculation engine
- **wasm-bindgen** - WASM/JS interop
- **serde** - Serialization
- **wasm-pack** - Build toolchain

### Blockchain
- **Viem** - Ethereum/EVM interactions
- **Wagmi** - React hooks for Ethereum
- **RainbowKit** - Wallet connection UI

### Data Sources
- **Moats API** - `moat-api.fortifi.network` (points, scores, events)
- **Avalanche C-Chain** - On-chain TVL, emissions, user data

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Next.js Frontend                         │
│         Dashboard │ Hooks │ UI Components (TRST Design)     │
└──────────────────────────┬──────────────────────────────────┘
                           │
           ┌───────────────┼───────────────┐
           ▼               ▼               ▼
    ┌──────────────┐ ┌──────────┐ ┌─────────────────┐
    │  Moats API   │ │  Wagmi   │ │   Rust/WASM     │
    │   (REST)     │ │  (Viem)  │ │  Quant Engine   │
    └──────────────┘ └────┬─────┘ └─────────────────┘
                          │
                          ▼
               ┌─────────────────────┐
               │  Avalanche C-Chain  │
               │  The Grotto L1      │
               └─────────────────────┘
```

### Data Flow
1. **User Input** → Sliders adjust price change % and lock duration
2. **WASM Calculation** → Rust engine runs 381-point stress test in ~10ms
3. **Chart Update** → Recharts renders breakeven visualization
4. **Protocol Data** → Real TVL, rewards, and prices from contracts

---

## 🔬 Quantitative Framework

The MoatYield Quant-Engine is a high-performance Rust/WASM calculation engine that runs entirely in-browser, performing real-time financial modeling with sub-millisecond latency. All formulas below are implemented in the Rust core and exposed via WebAssembly bindings.

### Core Formulas

#### 1. Net Yield

The fundamental profitability equation accounting for all cost factors:

$$Net\_Yield = (Rewards_{base} \times Multiplier_{lock}) - (IL + Gas_{tx} + Opportunity\_Cost)$$

Where:
- $Rewards_{base}$: Base emission rewards without lock multiplier
- $Multiplier_{lock}$: Lock duration multiplier (1.0x to 5.0x)
- $IL$: Impermanent loss in USD
- $Gas_{tx}$: Estimated transaction costs
- $Opportunity\_Cost$: Alternative yield foregone

#### 2. Impermanent Loss (IL)

Standard AMM impermanent loss formula for constant product pools:

$$IL = \frac{2\sqrt{r}}{1+r} - 1$$

Where $r$ is the price ratio change ($r = \frac{P_{new}}{P_{original}}$). IL is always negative (representing loss relative to HODL).

#### 3. Base Rewards Calculation

$$Rewards_{base} = Emission\_Rate \times Duration_{seconds} \times User\_Share \times hCASH\_Price$$

Where:
- $Emission\_Rate$: hCASH tokens emitted per second
- $Duration_{seconds}$: Lock duration in seconds
- $User\_Share$: $\frac{LP\_Balance}{TVL}$
- $hCASH\_Price$: Current hCASH price in USD

#### 4. Lock Multiplier Schedule

Real protocol multiplier with linear interpolation between 15 data points:

| Days | Multiplier |
|------|------------|
| 1 | 2.11x |
| 7 | 2.31x |
| 30 | 2.52x |
| 60 | 2.73x |
| 90 | 2.91x |
| 120 | 3.23x |
| 180 | 3.52x |
| 240 | 4.00x |
| 365 | 4.31x |
| 450 | 4.57x |
| 540 | 4.73x |
| 600 | 4.87x |
| 660 | 4.95x |
| 700 | 4.99x |
| 730 | 5.00x |

For durations between points, linear interpolation is applied:

$$Multiplier = M_1 + \frac{(Days - D_1)}{(D_2 - D_1)} \times (M_2 - M_1)$$

#### 5. Emergency Exit Levy (EEL) Penalty

Progressive penalty schedule based on lock completion percentage:

| Lock Completion | EEL Penalty Rate |
|----------------|-----------------|
| < 10% | 95% |
| 10% – 19% | 90% |
| 20% – 29% | 80% |
| 30% – 39% | 70% |
| 40% – 49% | 60% |
| 50% – 59% | 50% |
| 60% – 69% | 40% |
| 70% – 79% | 30% |
| 80% – 89% | 20% |
| 90% – 99% | 10% |
| 100% | 0% |

Penalty distribution:
- 95% burned to `0xDead`
- 5% protocol fee
- Additional 0.5% standard unstaking fee

#### 6. Effective APY

$$Effective\_APY = \frac{Net\_Yield}{LP\_Balance} \times \frac{365}{Lock\_Duration}$$

#### 7. Moat Points

Protocol scoring formula with whale-dampening square root:

$$Moat\_Points = \sqrt{(Staked \times 1) + (Locked \times Multiplier_{lock}) + (Burned \times 10)}$$

Multipliers:
- Staked: 1.0x
- Locked: Variable (from schedule above)
- Burned: 10.0x

#### 8. Breakeven Analysis

Dual-interval bisection method to find price change where $Net\_Yield = 0$:

1. Search downside interval: $[0.2, 1.0]$ (corresponding to -80% to 0%)
2. Search upside interval: $[1.0, 4.0]$ (corresponding to 0% to +300%)
3. Return breakeven closest to price ratio = 1.0 (smallest absolute change)

Bisection iteration:
$$mid = \frac{low + high}{2}$$

Until $|Net\_Yield(mid)| < \epsilon$ (tolerance = $0.01$ USD)

#### 9. Stress Test Range

381-point simulation from -80% to +300% price change:

$$Price\_Ratio = 1 + \frac{Price\_Change}{100}$$

Where $Price\_Change$ is the percentage change (e.g., -80 to +300).

For each point $i \in [-80, -79, ..., 0, ..., 299, 300]$:
- Calculate IL at price ratio
- Calculate Net Yield
- Determine profitability flag

### Variable Reference

| Variable | Symbol | Description | Unit |
|----------|--------|-------------|------|
| TVL | $TVL$ | Total Value Locked in Moat | USD |
| Emission Rate | $\epsilon$ | hCASH tokens emitted per second | hCASH/s |
| LP Balance | $B_{lp}$ | User's LP token position value | USD |
| Lock Duration | $T_{lock}$ | Duration of lock commitment | days |
| Lock Elapsed | $T_{elapsed}$ | Days already passed in lock | days |
| hCASH Price | $P_{hcash}$ | Current market price of hCASH | USD |
| Gas Cost | $C_{gas}$ | Estimated transaction costs | USD |
| Opportunity Cost Rate | $r_{opp}$ | Annual alternative yield rate | decimal |
| Target APY | $APY_{target}$ | Alternative Moat's annual yield | decimal |
| Staked Amount | $A_{stake}$ | Amount in non-locked stake | USD |
| Burned Amount | $A_{burn}$ | Amount permanently burned | USD |

---

## 📡 Live Protocol Data

| Metric | Value |
|--------|-------|
| Total Value Moated | $244,320 |
| USDC Rewarded | 4,677.55 |
| WAVAX Rewarded | 442.07 |
| hCASH Price | $0.85 |
| Verified Moats (Avalanche v3) | 7 |

### Lock Multiplier Schedule (Real Protocol)
- Linear interpolation between 15 data points
- Range: 1.0x (stake only) to 5.0x (730 days)

### EEL Penalty Schedule (Real Protocol)
| Lock Completion | Penalty |
|-----------------|---------|
| <10% | 95% |
| 50% | 50% |
| 90% | 10% |
| 100% | 0% |

---

## 🚀 Getting Started

```bash
# Clone the repository
git clone <repo-url>
cd MoatYield\ Quant-Engine

# Install frontend dependencies
cd frontend
npm install

# Start development server
npm run dev
```

The app will be available at `http://localhost:3000`

### Building WASM (Optional)
```bash
cd quant-engine
wasm-pack build --target web
```

---

## 📸 Screenshots

*Screenshots to be added here:*
- Dashboard Overview with live stats
- Stress Test simulation with sliders
- Breakeven analysis chart
- Penalty arbitrage calculator

---

## 🔗 Supported Chains

| Chain | Chain ID | Factory Address |
|-------|----------|-----------------|
| Avalanche C-Chain | 43114 | `0xD0b5249EA2f93E54B90ff0737B4d78AA13a222BC` |
| The Grotto L1 | 36463 | `0x5CffC369eD14BFcD730031B137FbCEccd0a49560` |

---

## 📄 Smart Contract References

- **Avalanche Factory (V3)**: `0xD0b5249EA2f93E54B90ff0737B4d78AA13a222BC`
- **Grotto Factory (V3)**: `0x5CffC369eD14BFcD730031B137FbCEccd0a49560`

---

## 📚 References

- [Fortifi Gitbook - Moats Technical Info](https://fortifi.gitbook.io/moats/audits-api-and-technical-information/moats-app-api)
- [FailSafe Security Audit (Dec 2025)](https://getfailsafe.com/pdfs/MoatV3-FailSafe-Security-Report.pdf)
- [Fortifi GitHub](https://github.com/0xFortiFi)

---

## 📝 License

MIT License - see LICENSE file for details

---

## 🙏 Acknowledgments

Built for the **HashCash Hashathon** under **"The Moats"** track. Special thanks to the Fortifi team for the comprehensive documentation and public API.

---

<p align="center">
  <strong>Built with ⚡ Rust, 🕸️ WASM, and ▲ Next.js</strong>
</p>
