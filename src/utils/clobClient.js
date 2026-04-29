/**
 * Polymarket CLOB V2 — Real order placement
 * Builder code attached to every order automatically
 */
import { ethers } from 'ethers'

const HOST         = 'https://clob.polymarket.com'
const CHAIN_ID     = 137
export const BUILDER_CODE = import.meta.env.VITE_BUILDER_CODE || ''

function getProvider() {
  if (!window.ethereum) throw new Error('MetaMask not found')
  return new ethers.providers.Web3Provider(window.ethereum)
}

export async function getSigner() {
  const provider = getProvider()
  await provider.send('eth_requestAccounts', [])
  return provider.getSigner()
}

// Cache creds in sessionStorage so user signs only once per session
export async function getOrCreateCreds(signer) {
  const address = (await signer.getAddress()).toLowerCase()
  const key = `pm_creds_${address}`
  const cached = sessionStorage.getItem(key)
  if (cached) { try { return JSON.parse(cached) } catch {} }
  const { ClobClient } = await import('@polymarket/clob-client-v2')
  const client = new ClobClient({ host: HOST, chain: CHAIN_ID, signer })
  const creds  = await client.createOrDeriveApiKey()
  sessionStorage.setItem(key, JSON.stringify(creds))
  return creds
}

async function makeClient(signer) {
  const { ClobClient } = await import('@polymarket/clob-client-v2')
  const creds   = await getOrCreateCreds(signer)
  const address = await signer.getAddress()
  return new ClobClient({
    host: HOST, chain: CHAIN_ID, signer, creds,
    signatureType: 0,
    funderAddress: address,
  })
}

// Place market buy order — YES token or NO token
export async function placeMarketOrder({ tokenId, side, amount, price, signer }) {
  try {
    const { Side, OrderType } = await import('@polymarket/clob-client-v2')
    const client = await makeClient(signer)

    // Tick size lookup
    let tickSize = '0.01', negRisk = false
    try {
      const info = await client.getClobMarketInfo(tokenId)
      tickSize = info?.tick_size || '0.01'
      negRisk  = info?.neg_risk  || false
    } catch {}

    const resp = await client.createAndPostMarketOrder(
      {
        tokenID:      tokenId,
        side:         Side.BUY,          // always BUY the outcome token (YES or NO)
        amount:       parseFloat(amount),
        price:        parseFloat(price),
        builderCode:  BUILDER_CODE,       // ← your fee attribution
      },
      { tickSize, negRisk },
      OrderType.FOK,
    )

    return { success: true, orderId: resp.orderID, status: resp.status }
  } catch (err) {
    return { success: false, error: err?.reason || err?.message || 'Order failed' }
  }
}

// Get pUSD (USDC on Polygon) balance
export async function getBalance(signer) {
  try {
    const client = await makeClient(signer)
    const bal    = await client.getBalanceAllowance({ asset_type: 'USDC' })
    return parseFloat(bal?.balance || 0)
  } catch { return 0 }
}

// Get open orders for connected wallet
export async function getOpenOrders(signer) {
  try {
    const client = await makeClient(signer)
    return await client.getOpenOrders() || []
  } catch { return [] }
}

// Get trade history
export async function getTrades(signer) {
  try {
    const client = await makeClient(signer)
    return await client.getTrades() || []
  } catch { return [] }
}

// Cancel a specific order
export async function cancelOrder(orderId, signer) {
  try {
    const client = await makeClient(signer)
    return await client.cancelOrder(orderId)
  } catch (err) {
    return { success: false, error: err.message }
  }
}
