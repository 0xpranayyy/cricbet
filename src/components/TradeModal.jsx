import { useState, useEffect, useCallback } from 'react'
import { X, AlertCircle, CheckCircle, ExternalLink, Wallet } from './Icons'
import { toPct, formatUsdc, formatInr, getTeamEmoji } from '../utils/format'
import { useWallet } from '../hooks/useWallet'
import { getSigner, placeMarketOrder, getBalance, BUILDER_CODE } from '../utils/clobClient'

const QUICK_AMOUNTS = ['5', '10', '25', '50', '100']

export default function TradeModal({ market, side, onClose }) {
  const { address, isConnected, connect } = useWallet()
  const [amount, setAmount]     = useState('10')
  const [balance, setBalance]   = useState(null)
  const [status, setStatus]     = useState('idle') // idle|signing|placing|success|error
  const [message, setMessage]   = useState('')
  const [orderId, setOrderId]   = useState(null)

  const isYes   = side === 'YES'
  const market0 = market.markets?.[0]
  const tokenId = isYes ? market0?.yesTokenId : market0?.noTokenId
  const price   = isYes ? market.yesPrice : market.noPrice
  const prob    = toPct(price)
  const shares  = amount && price ? (parseFloat(amount) / parseFloat(price)).toFixed(2) : '0'
  const payout  = parseFloat(shares)
  const profit  = (payout - parseFloat(amount || 0)).toFixed(2)

  // Load pUSD balance
  useEffect(() => {
    if (!isConnected) return
    loadBalance()
  }, [isConnected])

  async function loadBalance() {
    try {
      const signer = await getSigner()
      const bal = await getBalance(signer)
      setBalance(bal)
    } catch {}
  }

  // Close on ESC
  useEffect(() => {
    const h = e => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', h)
    return () => document.removeEventListener('keydown', h)
  }, [onClose])

  const handleTrade = useCallback(async () => {
    if (!isConnected) { await connect(); return }
    if (!amount || parseFloat(amount) <= 0) {
      setMessage('Enter a valid amount'); setStatus('error'); return
    }
    if (!tokenId) {
      setMessage('Market token ID not available — try opening on Polymarket directly')
      setStatus('error'); return
    }
    if (balance !== null && parseFloat(amount) > balance) {
      setMessage(`Insufficient pUSD balance. You have ${formatUsdc(balance)}`); setStatus('error'); return
    }

    // Step 1: Sign API credentials
    setStatus('signing')
    setMessage('Sign the message in MetaMask to authenticate…')

    try {
      const signer = await getSigner()

      // Step 2: Place order
      setStatus('placing')
      setMessage('Placing order on Polymarket…')

      const result = await placeMarketOrder({
        tokenId,
        side,
        amount: parseFloat(amount),
        price: parseFloat(price),
        signer,
      })

      if (result.success) {
        setStatus('success')
        setOrderId(result.orderId)
        setMessage(`Order placed! ${shares} ${side} shares for ${formatUsdc(amount)}`)
        loadBalance() // refresh balance
      } else {
        setStatus('error')
        setMessage(result.error || 'Order failed. Please try again.')
      }
    } catch (err) {
      setStatus('error')
      setMessage(err.message?.includes('user rejected') ? 'Transaction rejected.' : err.message || 'Trade failed.')
    }
  }, [isConnected, amount, tokenId, price, side, balance])

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center"
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="absolute inset-0 bg-black/75 backdrop-blur-sm animate-fade-in" />

      <div className="relative w-full sm:max-w-md bg-pitch-800 border border-pitch-600 rounded-t-3xl sm:rounded-2xl p-6 animate-slide-up max-h-[92dvh] overflow-y-auto">

        {/* Header */}
        <div className="flex items-start justify-between mb-5">
          <div>
            <h2 className="font-bold text-lg text-cream">Place Bet</h2>
            <p className="text-xs text-cream/40 mt-0.5 line-clamp-1 max-w-[260px]">{market.title}</p>
          </div>
          <button onClick={onClose} className="text-cream/40 hover:text-cream p-1 transition-colors">
            <X size={20}/>
          </button>
        </div>

        {/* Side toggle display */}
        <div className="flex gap-2 p-1 bg-pitch-900 rounded-xl mb-5">
          <div className={`flex-1 flex items-center justify-center gap-2 rounded-lg py-2.5 font-bold text-sm ${isYes ? 'bg-green-600 text-white' : 'bg-transparent text-cream/30'}`}>
            <span className="text-base">{market.teams ? getTeamEmoji(market.teams.home) : '✅'}</span>
            Yes · {toPct(market.yesPrice)}¢
          </div>
          <div className={`flex-1 flex items-center justify-center gap-2 rounded-lg py-2.5 font-bold text-sm ${!isYes ? 'bg-red-600 text-white' : 'bg-transparent text-cream/30'}`}>
            <span className="text-base">{market.teams ? getTeamEmoji(market.teams.away) : '❌'}</span>
            No · {toPct(market.noPrice)}¢
          </div>
        </div>

        {/* pUSD balance */}
        {balance !== null && (
          <div className="flex items-center justify-between text-xs mb-3">
            <span className="text-cream/40">Your pUSD balance</span>
            <span className={`font-semibold ${balance < parseFloat(amount||0) ? 'text-red-400' : 'text-green-400'}`}>
              {formatUsdc(balance)}
            </span>
          </div>
        )}

        {/* Amount input */}
        <div className="mb-3">
          <label className="text-xs text-cream/40 font-medium mb-1.5 block">Amount (pUSD)</label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-cream/40 font-bold">$</span>
            <input
              type="number" value={amount}
              onChange={e => setAmount(e.target.value)}
              className="input-field pl-8 text-lg font-bold"
              placeholder="10.00" min="1" step="1"
            />
          </div>
          <div className="text-xs text-cream/30 mt-1">≈ {formatInr(amount)} INR</div>
        </div>

        {/* Quick amounts */}
        <div className="flex gap-1.5 mb-5">
          {QUICK_AMOUNTS.map(v => (
            <button key={v} onClick={() => setAmount(v)}
              className={`flex-1 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                amount === v
                  ? 'bg-green-600/25 border-green-600/50 text-green-400'
                  : 'border-pitch-600 text-cream/40 hover:border-pitch-500 hover:text-cream/70'
              }`}>
              ${v}
            </button>
          ))}
        </div>

        {/* Order summary */}
        <div className="bg-pitch-900 rounded-xl p-4 mb-5 space-y-2 text-sm border border-pitch-700">
          <div className="flex justify-between">
            <span className="text-cream/50">You receive</span>
            <span className="font-semibold text-cream">{shares} {side} shares</span>
          </div>
          <div className="flex justify-between">
            <span className="text-cream/50">Avg price</span>
            <span className="text-cream">{prob}¢ per share</span>
          </div>
          <div className="flex justify-between border-t border-pitch-700 pt-2">
            <span className="text-cream/50">Max payout</span>
            <div className="text-right">
              <div className="font-bold text-green-400">{formatUsdc(payout)}</div>
              <div className="text-xs text-cream/30">{formatInr(payout)}</div>
            </div>
          </div>
          <div className="flex justify-between">
            <span className="text-cream/50">Potential profit</span>
            <span className="font-bold text-green-400">+{formatUsdc(profit)} (+{((payout/parseFloat(amount||1)-1)*100).toFixed(0)}%)</span>
          </div>
          {BUILDER_CODE && (
            <div className="flex justify-between border-t border-pitch-700 pt-2">
              <span className="text-cream/30 text-xs">Builder fee</span>
              <span className="text-cream/30 text-xs">Routed via CricBet</span>
            </div>
          )}
        </div>

        {/* Status messages */}
        {status === 'error' && (
          <div className="flex items-start gap-2 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 mb-4 text-sm text-red-400">
            <AlertCircle size={15} className="flex-shrink-0 mt-0.5"/>
            <span>{message}</span>
          </div>
        )}
        {status === 'success' && (
          <div className="flex items-start gap-2 bg-green-500/10 border border-green-500/20 rounded-xl px-4 py-3 mb-4 text-sm text-green-400">
            <CheckCircle size={15} className="flex-shrink-0 mt-0.5"/>
            <span>{message}</span>
          </div>
        )}
        {(status === 'signing' || status === 'placing') && (
          <div className="flex items-center gap-2 bg-amber-500/10 border border-amber-500/20 rounded-xl px-4 py-3 mb-4 text-sm text-amber-400">
            <div className="w-3 h-3 border-2 border-amber-400 border-t-transparent rounded-full animate-spin flex-shrink-0"/>
            <span>{message}</span>
          </div>
        )}

        {/* CTA */}
        {!isConnected ? (
          <button onClick={connect} className="btn-primary w-full flex items-center justify-center gap-2 py-3.5">
            <Wallet size={16}/> Connect Wallet to Trade
          </button>
        ) : status === 'success' ? (
          <div className="space-y-2">
            <button onClick={onClose} className="btn-primary w-full py-3.5">Done ✓</button>
            <a href={`https://polymarket.com/event/${market.slug||market.id}`}
              target="_blank" rel="noopener noreferrer"
              className="btn-ghost w-full flex items-center justify-center gap-1.5 text-sm py-3">
              View on Polymarket <ExternalLink size={13}/>
            </a>
          </div>
        ) : (
          <button onClick={handleTrade}
            disabled={status==='signing'||status==='placing'||!amount}
            className={`w-full font-bold py-3.5 rounded-xl text-white text-base transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed ${
              isYes ? 'bg-green-600 hover:bg-green-500' : 'bg-red-600 hover:bg-red-500'
            }`}>
            {status === 'signing' ? 'Check MetaMask…' :
             status === 'placing' ? 'Placing order…' :
             `Buy ${side} — ${formatUsdc(amount)}`}
          </button>
        )}

        {/* Info note */}
        {!isConnected && (
          <p className="text-[11px] text-cream/25 text-center mt-3 leading-relaxed">
            Need pUSD to trade. Bridge USDC → Polygon → Polymarket to fund your wallet.
          </p>
        )}
      </div>
    </div>
  )
}
