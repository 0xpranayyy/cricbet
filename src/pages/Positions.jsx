import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ExternalLink, TrendingUp, TrendingDown, RefreshCw } from '../components/Icons'
import { useWallet } from '../hooks/useWallet'
import { fetchPositions } from '../utils/polymarket'
import { getOpenOrders, getTrades, cancelOrder } from '../utils/clobClient'
import { formatUsdc, formatInr, toPct, formatDate, shortAddr } from '../utils/format'

export default function Positions() {
  const { address, isConnected, connect, getSigner } = useWallet()
  const [positions,   setPositions]   = useState([])
  const [openOrders,  setOpenOrders]  = useState([])
  const [trades,      setTrades]      = useState([])
  const [activeTab,   setActiveTab]   = useState('positions')
  const [loading,     setLoading]     = useState(false)
  const [cancellingId,setCancellingId]= useState(null)

  useEffect(() => { if (isConnected && address) load() }, [isConnected, address])

  async function load() {
    setLoading(true)
    try {
      const signer = await getSigner()
      const [pos, orders, tradeList] = await Promise.allSettled([
        fetchPositions(address),
        getOpenOrders(signer),
        getTrades(signer),
      ])
      setPositions(pos.status === 'fulfilled' ? pos.value : [])
      setOpenOrders(orders.status === 'fulfilled' ? orders.value : [])
      setTrades(tradeList.status === 'fulfilled' ? tradeList.value : [])
    } catch {}
    setLoading(false)
  }

  async function handleCancel(orderId) {
    setCancellingId(orderId)
    try {
      const signer = await getSigner()
      await cancelOrder(orderId, signer)
      setOpenOrders(prev => prev.filter(o => o.id !== orderId))
    } catch {}
    setCancellingId(null)
  }

  // Summary stats
  const totalValue = positions.reduce((s,p) => s + (parseFloat(p.size||0) * parseFloat(p.curPrice||0)), 0)
  const totalCost  = positions.reduce((s,p) => s + Math.abs(parseFloat(p.cashBalanceDelta||0)), 0)
  const totalPnl   = totalValue - totalCost
  const winCount   = positions.filter(p => p.resolved && parseFloat(p.curPrice||0) >= 0.99).length

  if (!isConnected) return (
    <main className="max-w-2xl mx-auto px-4 py-16 text-center">
      <div className="text-6xl mb-5">🏏</div>
      <h2 className="text-2xl font-bold text-cream mb-3">Connect your wallet</h2>
      <p className="text-cream/40 mb-8 text-sm leading-relaxed">
        Connect MetaMask to view your bets, open orders, and full trade history.
      </p>
      <button onClick={connect} className="btn-primary flex items-center gap-2 mx-auto">
        Connect Wallet
      </button>
      <p className="text-xs text-cream/25 mt-4">Polygon network · MetaMask required</p>
    </main>
  )

  return (
    <main className="max-w-2xl mx-auto px-4 py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-2xl font-bold text-cream">My Bets</h1>
          <p className="text-xs text-cream/30 mt-0.5 font-mono">{shortAddr(address)}</p>
        </div>
        <button onClick={load} disabled={loading} className="btn-ghost flex items-center gap-1.5 text-sm h-9">
          <RefreshCw size={13} className={loading ? 'animate-spin' : ''}/>
          Refresh
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-4 gap-2 mb-6">
        {[
          { label: 'Portfolio', value: formatUsdc(totalValue), sub: formatInr(totalValue), color: '' },
          { label: 'Total P&L', value: `${totalPnl>=0?'+':''}${formatUsdc(totalPnl)}`, sub: totalPnl>=0?'profit':'loss', color: totalPnl>=0?'text-green-400':'text-red-400' },
          { label: 'Open bets', value: positions.filter(p=>!p.resolved).length, sub: 'active', color: '' },
          { label: 'Wins', value: winCount, sub: 'resolved', color: 'text-green-400' },
        ].map((s,i) => (
          <div key={i} className="card p-3 text-center">
            <div className="text-[10px] text-cream/40 mb-1">{s.label}</div>
            <div className={`font-bold text-sm ${s.color||'text-cream'}`}>{s.value}</div>
            {s.sub && <div className="text-[10px] text-cream/30 mt-0.5">{s.sub}</div>}
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-pitch-800 p-1 rounded-xl mb-5">
        {[
          { id: 'positions', label: `Positions (${positions.length})` },
          { id: 'orders',    label: `Open Orders (${openOrders.length})` },
          { id: 'history',   label: `History (${trades.length})` },
        ].map(t => (
          <button key={t.id} onClick={()=>setActiveTab(t.id)}
            className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-all ${
              activeTab===t.id ? 'bg-pitch-600 text-cream' : 'text-cream/40 hover:text-cream'
            }`}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Loading */}
      {loading && (
        <div className="space-y-3">
          {[1,2,3].map(i => (
            <div key={i} className="card p-4 space-y-2">
              <div className="shimmer h-4 w-3/4 rounded"/>
              <div className="shimmer h-3 w-1/2 rounded"/>
              <div className="flex gap-2 mt-2"><div className="shimmer h-8 flex-1 rounded-lg"/><div className="shimmer h-8 flex-1 rounded-lg"/></div>
            </div>
          ))}
        </div>
      )}

      {/* POSITIONS TAB */}
      {!loading && activeTab === 'positions' && (
        <>
          {positions.length === 0 ? (
            <EmptyState
              icon="📭"
              title="No positions yet"
              desc="Place your first bet on a cricket market to see it here."
              action={<Link to="/" className="btn-primary text-sm">Browse markets</Link>}
            />
          ) : (
            <div className="space-y-3">
              {positions.map((p, i) => {
                const cur    = parseFloat(p.curPrice || 0.5)
                const entry  = parseFloat(p.avgPrice || p.initAveragePrice || 0.5)
                const size   = parseFloat(p.size || 0)
                const value  = size * cur
                const cost   = size * entry
                const pnl    = value - cost
                const pnlPct = cost > 0 ? ((pnl/cost)*100).toFixed(1) : '0'
                const isWin  = pnl >= 0
                const outcome = p.outcome || 'YES'

                return (
                  <div key={i} className={`card p-4 transition-colors hover:border-pitch-500 ${p.resolved ? 'opacity-70' : ''}`}>
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-cream line-clamp-2 leading-snug mb-1.5">
                          {p.title || p.market?.question || 'Cricket Market'}
                        </p>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className={outcome==='YES'?'pill-yes':'pill-no'}>{outcome}</span>
                          {p.resolved
                            ? <span className="text-[10px] bg-pitch-700 text-cream/40 px-2 py-0.5 rounded-full">Resolved</span>
                            : <span className="text-[10px] bg-green-600/15 text-green-400 px-2 py-0.5 rounded-full">● Open</span>
                          }
                        </div>
                      </div>
                      <a href={`https://polymarket.com/event/${p.market?.slug||''}`}
                        target="_blank" rel="noopener noreferrer"
                        className="text-cream/25 hover:text-cream/60 flex-shrink-0 transition-colors">
                        <ExternalLink size={13}/>
                      </a>
                    </div>

                    <div className="grid grid-cols-4 gap-2 text-center mb-3">
                      {[
                        { l:'Shares', v: size.toFixed(1) },
                        { l:'Entry',  v: `${Math.round(entry*100)}¢` },
                        { l:'Now',    v: `${Math.round(cur*100)}¢` },
                        { l:'P&L',    v: `${isWin?'+':''}${pnlPct}%`, color: isWin?'text-green-400':'text-red-400', icon: isWin?'↑':'↓' },
                      ].map((s,j) => (
                        <div key={j} className={`rounded-xl p-2 ${j===3 ? (isWin?'bg-green-600/15':'bg-red-600/15') : 'bg-pitch-700/50'}`}>
                          <div className="text-[9px] text-cream/40 mb-0.5">{s.l}</div>
                          <div className={`text-xs font-bold ${s.color||'text-cream'}`}>{s.icon||''}{s.v}</div>
                        </div>
                      ))}
                    </div>

                    <div className="flex justify-between items-center pt-2 border-t border-pitch-600/40 text-xs">
                      <span className="text-cream/30">
                        Value: <span className="text-cream">{formatUsdc(value)}</span>
                        <span className="text-cream/25 ml-1">({formatInr(value)})</span>
                      </span>
                      <span className={`font-bold ${isWin?'text-green-400':'text-red-400'}`}>
                        {isWin?'+':''}{formatUsdc(pnl)}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </>
      )}

      {/* OPEN ORDERS TAB */}
      {!loading && activeTab === 'orders' && (
        <>
          {openOrders.length === 0 ? (
            <EmptyState icon="📋" title="No open orders" desc="Limit orders you've placed that haven't filled yet will appear here."/>
          ) : (
            <div className="space-y-3">
              {openOrders.map(o => (
                <div key={o.id} className="card p-4">
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div>
                      <p className="text-sm font-semibold text-cream line-clamp-1">{o.asset_id || o.token_id || 'Unknown market'}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className={o.side==='BUY'?'pill-yes':'pill-no'}>{o.side}</span>
                        <span className="text-xs text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full">Pending</span>
                      </div>
                    </div>
                    <button
                      onClick={() => handleCancel(o.id)}
                      disabled={cancellingId === o.id}
                      className="text-xs border border-red-500/30 text-red-400 hover:bg-red-500/10 rounded-lg px-3 py-1.5 transition-all disabled:opacity-50"
                    >
                      {cancellingId===o.id ? 'Cancelling…' : 'Cancel'}
                    </button>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-center">
                    {[
                      { l:'Price',  v:`${Math.round(parseFloat(o.price||0)*100)}¢` },
                      { l:'Size',   v:parseFloat(o.original_size||0).toFixed(2) },
                      { l:'Filled', v:`${parseFloat(o.size_matched||0).toFixed(2)}` },
                    ].map((s,i)=>(
                      <div key={i} className="bg-pitch-700/50 rounded-lg p-2">
                        <div className="text-[9px] text-cream/40 mb-0.5">{s.l}</div>
                        <div className="text-xs font-bold text-cream">{s.v}</div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* HISTORY TAB */}
      {!loading && activeTab === 'history' && (
        <>
          {trades.length === 0 ? (
            <EmptyState icon="📜" title="No trade history" desc="Your completed trades will appear here."/>
          ) : (
            <div className="space-y-2">
              {trades.slice(0,30).map((t,i) => {
                const isBuy  = t.side === 'BUY'
                const price  = parseFloat(t.price || 0)
                const size   = parseFloat(t.size  || 0)
                const cost   = price * size
                return (
                  <div key={i} className="flex items-center justify-between p-3.5 card hover:border-pitch-500 transition-colors">
                    <div className="flex items-center gap-3">
                      <span className={isBuy?'pill-yes':'pill-no'}>{isBuy?'BUY':'SELL'}</span>
                      <div>
                        <p className="text-xs font-semibold text-cream line-clamp-1 max-w-[160px]">
                          {t.market_slug || t.asset_id?.slice(0,16) || 'Market'}
                        </p>
                        <p className="text-[10px] text-cream/30 mt-0.5">{t.timestamp ? new Date(t.timestamp).toLocaleDateString('en-IN') : ''}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-bold text-cream">{Math.round(price*100)}¢ × {size.toFixed(1)}</p>
                      <p className="text-[10px] text-cream/40">{formatUsdc(cost)}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </>
      )}

      <div className="h-10"/>
    </main>
  )
}

function EmptyState({ icon, title, desc, action }) {
  return (
    <div className="text-center py-16">
      <div className="text-5xl mb-4">{icon}</div>
      <h3 className="text-base font-semibold text-cream mb-2">{title}</h3>
      <p className="text-cream/40 text-sm mb-5 max-w-xs mx-auto">{desc}</p>
      {action}
    </div>
  )
}
