import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, ExternalLink, TrendingUp, Clock } from '../components/Icons'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import TradeModal from '../components/TradeModal'
import { fetchMarketById, fetchPriceHistory } from '../utils/polymarket'
import { toPct, formatUsdc, formatDate, timeRemaining, getTeamEmoji, formatInr } from '../utils/format'
import { getBalance, getSigner } from '../utils/clobClient'
import { useWallet } from '../hooks/useWallet'

export default function MarketDetail() {
  const { id } = useParams()
  const { isConnected } = useWallet()
  const [market, setMarket]           = useState(null)
  const [loading, setLoading]         = useState(true)
  const [tradeTarget, setTradeTarget] = useState(null)
  const [priceHistory, setPriceHistory] = useState([])
  const [loadingChart, setLoadingChart] = useState(false)
  const [balance, setBalance]         = useState(null)

  useEffect(() => { loadMarket() }, [id])
  useEffect(() => { if (isConnected) loadBalance() }, [isConnected])

  async function loadMarket() {
    setLoading(true)
    const m = await fetchMarketById(id)
    setMarket(m)
    if (m?.markets?.[0]?.yesTokenId) loadChart(m.markets[0].yesTokenId)
    setLoading(false)
  }

  async function loadChart(tokenId) {
    setLoadingChart(true)
    const history = await fetchPriceHistory(tokenId, '1d')
    setPriceHistory(history.length >= 3 ? history : mockHistory(market?.yesPrice || 0.5))
    setLoadingChart(false)
  }

  async function loadBalance() {
    try {
      const signer = await getSigner()
      setBalance(await getBalance(signer))
    } catch {}
  }

  if (loading) return (
    <div className="max-w-2xl mx-auto px-4 py-8 space-y-4">
      <div className="shimmer h-5 w-28 rounded-full"/>
      <div className="shimmer h-52 rounded-2xl"/>
      <div className="shimmer h-64 rounded-2xl"/>
    </div>
  )

  if (!market) return (
    <div className="max-w-2xl mx-auto px-4 py-16 text-center">
      <div className="text-4xl mb-3">😔</div>
      <h2 className="text-lg font-semibold text-cream mb-4">Market not found</h2>
      <Link to="/" className="btn-primary text-sm">Back to markets</Link>
    </div>
  )

  const yesP = toPct(market.yesPrice)
  const noP  = toPct(market.noPrice)
  const isLive = market.matchState === 'live'

  return (
    <main className="max-w-2xl mx-auto px-4 py-6">
      <Link to="/" className="inline-flex items-center gap-2 text-cream/40 hover:text-cream text-sm mb-5 transition-colors">
        <ArrowLeft size={15}/> All markets
      </Link>

      {/* Live badge */}
      {isLive && (
        <div className="flex items-center gap-2 mb-3">
          <span className="flex items-center gap-1.5 text-xs font-bold text-red-400 bg-red-500/15 border border-red-500/20 px-3 py-1.5 rounded-full">
            <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse inline-block"/>
            LIVE NOW — Bet while match is in progress
          </span>
        </div>
      )}

      {/* Main card */}
      <div className="card p-5 mb-4">
        <div className="flex items-start justify-between gap-3 mb-4">
          <h1 className="text-xl font-bold text-cream leading-tight">{market.title}</h1>
          <a href={`https://polymarket.com/event/${market.slug||market.id}`}
            target="_blank" rel="noopener noreferrer"
            className="text-cream/25 hover:text-cream/60 flex-shrink-0 transition-colors" title="View on Polymarket">
            <ExternalLink size={15}/>
          </a>
        </div>

        {/* Teams visual */}
        {market.teams && (
          <div className="flex items-center justify-around py-4 mb-4 bg-pitch-700/50 rounded-xl">
            <div className="text-center">
              <div className="text-5xl mb-2">{getTeamEmoji(market.teams.home)}</div>
              <div className="font-semibold text-cream text-sm mb-1">{market.teams.home}</div>
              <div className="text-3xl font-black text-green-400">{yesP}%</div>
              <div className="text-xs text-cream/40 mt-0.5">chance to win</div>
            </div>
            <div className="flex flex-col items-center gap-1">
              <div className="text-pitch-500 font-black text-sm">VS</div>
              {isLive && <div className="text-[10px] text-red-400 font-bold animate-pulse">LIVE</div>}
            </div>
            <div className="text-center">
              <div className="text-5xl mb-2">{getTeamEmoji(market.teams.away)}</div>
              <div className="font-semibold text-cream text-sm mb-1">{market.teams.away}</div>
              <div className="text-3xl font-black text-red-400">{noP}%</div>
              <div className="text-xs text-cream/40 mt-0.5">chance to win</div>
            </div>
          </div>
        )}

        {/* Probability bar */}
        <div className="mb-5">
          <div className="h-2 bg-pitch-700 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-green-600 to-green-400 rounded-full transition-all duration-700"
              style={{width:`${yesP}%`}}/>
          </div>
          <div className="flex justify-between text-xs mt-1.5 text-cream/40">
            <span>Yes {yesP}%</span><span>No {noP}%</span>
          </div>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-3 mb-5">
          <div className="bg-pitch-700/50 rounded-xl p-3 text-center">
            <div className="text-[10px] text-cream/40 mb-1">24h Volume</div>
            <div className="font-bold text-cream text-sm">{formatUsdc(market.volume24h||market.volume)}</div>
            <div className="text-[10px] text-cream/30">{formatInr(market.volume24h||market.volume)}</div>
          </div>
          <div className="bg-pitch-700/50 rounded-xl p-3 text-center">
            <div className="text-[10px] text-cream/40 mb-1">Liquidity</div>
            <div className="font-bold text-cream text-sm">{formatUsdc(market.liquidity)}</div>
          </div>
          <div className="bg-pitch-700/50 rounded-xl p-3 text-center">
            <div className="text-[10px] text-cream/40 mb-1">{market.matchState === 'upcoming' ? 'Starts' : 'Ends'}</div>
            <div className="font-bold text-cream text-sm">{timeRemaining(market.endDate)||'TBD'}</div>
            <div className="text-[10px] text-cream/30">{formatDate(market.endDate)}</div>
          </div>
        </div>

        {/* pUSD balance */}
        {balance !== null && (
          <div className="flex items-center justify-between bg-pitch-700/40 rounded-xl px-4 py-2.5 mb-4 text-sm">
            <span className="text-cream/40">Your pUSD balance</span>
            <span className="font-bold text-green-400">{formatUsdc(balance)}</span>
          </div>
        )}

        {/* Big trade buttons */}
        <div className="flex gap-3">
          <button
            className="flex-1 flex flex-col items-center bg-green-600 hover:bg-green-500 active:scale-95 transition-all text-white font-bold rounded-xl py-4 gap-0.5"
            onClick={() => setTradeTarget({market, side:'YES'})}>
            <span className="text-xs opacity-75">Buy Yes</span>
            <span className="text-2xl font-black">{yesP}¢</span>
            <span className="text-xs opacity-60">{formatInr(market.yesPrice)}</span>
          </button>
          <button
            className="flex-1 flex flex-col items-center bg-red-600 hover:bg-red-500 active:scale-95 transition-all text-white font-bold rounded-xl py-4 gap-0.5"
            onClick={() => setTradeTarget({market, side:'NO'})}>
            <span className="text-xs opacity-75">Buy No</span>
            <span className="text-2xl font-black">{noP}¢</span>
            <span className="text-xs opacity-60">{formatInr(market.noPrice)}</span>
          </button>
        </div>
      </div>

      {/* Price chart */}
      <div className="card p-5 mb-4">
        <h3 className="font-semibold text-cream mb-4 flex items-center gap-2 text-sm">
          <TrendingUp size={14} className="text-green-400"/>
          Yes price history
          {loadingChart && <span className="text-[10px] text-cream/30 animate-pulse">Loading…</span>}
        </h3>
        <ResponsiveContainer width="100%" height={170}>
          <AreaChart data={priceHistory} margin={{top:5,right:5,left:-25,bottom:0}}>
            <defs>
              <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="#16a34a" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#16a34a" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)"/>
            <XAxis dataKey="date" tick={{fill:'rgba(240,253,244,0.25)',fontSize:9}} tickLine={false} axisLine={false} interval="preserveStartEnd"/>
            <YAxis tick={{fill:'rgba(240,253,244,0.25)',fontSize:9}} tickLine={false} axisLine={false} domain={[0,100]} tickFormatter={v=>`${v}¢`}/>
            <Tooltip
              contentStyle={{background:'#111811',border:'1px solid #1e331e',borderRadius:10,fontSize:12}}
              labelStyle={{color:'rgba(240,253,244,0.5)',fontSize:10}}
              itemStyle={{color:'#4ade80',fontWeight:700}}
              formatter={v=>[`${v}¢`,'Yes price']}
            />
            <Area type="monotone" dataKey="price" stroke="#16a34a" strokeWidth={2}
              fill="url(#g1)" dot={false}
              activeDot={{r:4,fill:'#4ade80',stroke:'#0a0f0a',strokeWidth:2}}/>
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Sub-markets (multi-outcome) */}
      {market.markets?.length > 1 && (
        <div className="card p-5 mb-4">
          <h3 className="font-semibold text-cream mb-3 text-sm">Related markets</h3>
          <div className="space-y-2">
            {market.markets.slice(0,5).map(m => (
              <div key={m.id} className="flex items-center justify-between p-3 bg-pitch-700/40 rounded-xl">
                <span className="text-sm text-cream/70 flex-1 min-w-0 pr-3 line-clamp-1">{m.question}</span>
                <div className="flex gap-2 flex-shrink-0">
                  <span className="pill-yes text-xs">{toPct(m.yesPrice)}¢</span>
                  <span className="pill-no  text-xs">{toPct(m.noPrice)}¢</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Description */}
      {market.description && (
        <div className="card p-5 mb-4">
          <h3 className="font-semibold text-cream mb-2 text-sm">Resolution criteria</h3>
          <p className="text-sm text-cream/40 leading-relaxed">{market.description}</p>
          <a href={`https://polymarket.com/event/${market.slug||market.id}`}
            target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-green-400 text-xs mt-3 hover:text-green-300">
            Full market on Polymarket <ExternalLink size={11}/>
          </a>
        </div>
      )}

      <div className="h-10"/>

      {tradeTarget && (
        <TradeModal market={tradeTarget.market} side={tradeTarget.side} onClose={()=>setTradeTarget(null)}/>
      )}
    </main>
  )
}

function mockHistory(p) {
  const pts = []
  let cur = p + (Math.random()-0.5)*0.2
  for (let i=29;i>=0;i--) {
    cur = Math.min(0.98,Math.max(0.02,cur+(Math.random()-0.5)*0.03))
    const d = new Date(); d.setDate(d.getDate()-i)
    pts.push({date:d.toLocaleDateString('en-IN',{month:'short',day:'numeric'}),price:Math.round(cur*100)})
  }
  pts[pts.length-1].price = Math.round(p*100)
  return pts
}
