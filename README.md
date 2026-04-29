# 🏏 CricBet.markets

**India's first cricket-only Polymarket frontend.**

Trade IPL, T20 World Cup, and international cricket prediction markets — mobile-first, INR display, Hinglish UI.

Built on the [Polymarket Builder Program](https://builders.polymarket.com) — every trade routed through this app earns builder fees.

---

## ⚡ Quick Start (5 minutes)

### 1. Install dependencies
```bash
npm install
```

### 2. Set up environment variables
```bash
cp .env.example .env
```
Open `.env` and fill in:
- `VITE_BUILDER_CODE` — **Most important.** Get from [polymarket.com/settings?tab=builder](https://polymarket.com/settings?tab=builder)
- `VITE_CRICAPI_KEY` — Free from [cricapi.com](https://cricapi.com) (for live scores)

### 3. Run locally
```bash
npm run dev
```
App runs at http://localhost:5173

---

## 🚀 Deploy to Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Set env vars
vercel env add VITE_BUILDER_CODE
vercel env add VITE_CRICAPI_KEY
```

Or connect GitHub repo at [vercel.com](https://vercel.com) → Import → Add env vars → Deploy.

---

## 🏗️ Architecture

```
CricBet (React + Vite)
├── Gamma API          → Market discovery (cricket filter)
├── CLOB API           → Live prices + order placement  
├── CricAPI            → Live cricket scores
└── MetaMask/Polygon   → Wallet + transaction signing
```

**Key files:**
- `src/utils/polymarket.js` — All Polymarket API calls
- `src/hooks/useMarkets.js` — Market fetching + filtering
- `src/components/TradeModal.jsx` — Order placement UI
- `src/hooks/useWallet.js` — MetaMask wallet connection

---

## 💰 How You Earn

1. **Get your builder code** from Polymarket settings
2. Add it to `.env` as `VITE_BUILDER_CODE`
3. The code is attached to every order placed through your app
4. Polymarket pays you a % of fees from every trade

**Apply for the grant program** at [builders.polymarket.com](https://builders.polymarket.com)

---

## 🔧 Enable Live Trading

The app currently simulates order placement. To enable real trades:

1. Get Polymarket API credentials from [docs.polymarket.com](https://docs.polymarket.com)
2. Install the official CLOB client: `npm install @polymarket/clob-client`
3. Replace the `placeOrder` function in `src/utils/polymarket.js`:

```javascript
import { ClobClient } from '@polymarket/clob-client'

const client = new ClobClient(
  'https://clob.polymarket.com',
  137, // Polygon
  signer, // ethers.js signer from MetaMask
  { apiKey, secret, passphrase }
)

// Place order
const order = await client.createMarketBuyOrder({
  tokenID: tokenId,
  amount: parseFloat(amount),
  feeRateBps: 0, // Builder code handles fee attribution
})
const result = await client.postOrder(order)
```

---

## 📱 PWA Install

Users can install CricBet as a homescreen app:
- iOS: Safari → Share → Add to Home Screen
- Android: Chrome → Menu → Install App

---

## 🏏 Cricket Market Categories

The app auto-detects and categorizes markets:
- **IPL 2026** — All franchise cricket (RCB, MI, CSK, KKR, SRH, DC, GT, LSG, PBKS, RR)
- **ICC / T20 WC** — World Cups, Champions Trophy
- **Team India** — India vs [any team] matches
- **International** — Other cricket markets

Add keywords to `src/utils/polymarket.js` → `CRICKET_KEYWORDS` to expand detection.

---

## 📊 Stack

| Layer | Tech |
|-------|------|
| Frontend | React 18 + Vite 5 |
| Styling | Tailwind CSS 3 |
| Routing | React Router v6 |
| Charts | Recharts |
| Icons | Lucide React |
| Wallet | MetaMask (vanilla ethers.js) |
| PWA | vite-plugin-pwa |
| Deploy | Vercel |

---

## 🐦 Twitter / X

Launch thread template:
```
Introducing CricBet.markets 🏏

India's first cricket-only prediction market.

✅ IPL 2026 markets live
✅ INR price display (₹ alongside $)  
✅ MetaMask + Polygon
✅ Mobile-first PWA
✅ Built on @Polymarket

Bhai, finally ek app jo cricket fans ke liye bana hai 🇮🇳

[link] cc @0xPranayy
```

---

Made with ❤️ for Indian cricket fans. Built on Polymarket.
