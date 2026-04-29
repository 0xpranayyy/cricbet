import { useState, useEffect } from 'react'
import { RefreshCw, Search, Trophy, TrendingUp } from '../components/Icons'
import MarketCard, { MarketCardSkeleton } from '../components/MarketCard'
import TradeModal from '../components/TradeModal'
import ScoreStrip from '../components/ScoreStrip'
import { useMarkets, TABS } from '../hooks/useMarkets'
import { formatUsdc } from '../utils/format'

export default function Home() {
  const { markets, all, loading, error, tab, setTab, search, setSearch, counts, refresh } = useMarkets()
  const [tradeTarget, setTradeTarget] = useState(null)
  const [espnScores, setEspnScores] = useState([])

  // Fetch ESPN scores to overlay on live markets
  useEffect(() => {
    fetch('/api/scores').then(r=>r.json()).then(d => setEspnScores(d.matches||[])).catch(()=>{})
  }, [])

  // Try to match ESPN score to a Polymarket market
  function getMatchScore(market) {
    if (!market.teams) return null
    return espnScores.find(s => {
      const h = (s.home?.abbr||s.home?.name||'').toLowerCase()
      const a = (s.away?.abbr||s.away?.name||'').toLowerCase()
      const mh = market.teams.home.toLowerCase()
      const ma = market.teams.away.toLowerCase()
      return (mh.includes(h)||h.includes(mh.split(' ')[0])) ||
             (ma.includes(a)||a.includes(ma.split(' ')[0]))
    })
  }

  const totalVolume = all.reduce((s,m) => s+(m.volume||0), 0)

  return (
    <>
      <ScoreStrip />

      <main className="max-w-6xl mx-auto px-4 py-5">

        {/* Stats row */}
        <div className="flex items-center gap-3 mb-5 overflow-x-auto pb-1 scrollbar-hide">
          <div className="flex-shrink-0 flex items-center gap-2 bg-pitch-800 border border-pitch-600 rounded-xl px-3 py-2">
            <Trophy size={13} className="text-amber-400"/>
            <div>
              <div className="text-[10px] text-cream/40">Total volume</div>
              <div className="text-sm font-bold text-cream">{formatUsdc(totalVolume)}</div>
            </div>
          </div>
          <div className="flex-shrink-0 flex items-center gap-2 bg-pitch-800 border border-pitch-600 rounded-xl px-3 py-2">
            <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse"/>
            <div>
              <div className="text-[10px] text-cream/40">Live now</div>
              <div className="text-sm font-bold text-red-400">{counts.live} markets</div>
            </div>
          </div>
          <div className="flex-shrink-0 bg-green-600/15 border border-green-600/30 rounded-xl px-3 py-2">
            <div className="text-[10px] text-green-400 font-semibold">🇮🇳 India's #1 cricket</div>
            <div className="text-[10px] text-green-500 font-bold">prediction market</div>
          </div>
        </div>

        {/* LIVE / UPCOMING / ALL tabs */}
        <div className="flex items-center gap-2 mb-4">
          {TABS.map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-all duration-150 ${
                tab === t.id
                  ? t.id === 'live'
                    ? 'bg-red-500 text-white'
                    : t.id === 'upcoming'
                    ? 'bg-amber-500 text-white'
                    : 'bg-green-600 text-white'
                  : 'bg-pitch-800 border border-pitch-600 text-cream/60 hover:text-cream hover:border-pitch-500'
              }`}
            >
              <span>{t.label}</span>
              <span className={`text-xs px-1.5 py-0.5 rounded-full font-bold ${
                tab === t.id ? 'bg-white/20' : 'bg-pitch-600'
              }`}>
                {counts[t.id]}
              </span>
            </button>
          ))}

          <div className="ml-auto flex items-center gap-2">
            <div className="relative">
              <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-cream/30"/>
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search…"
                className="input-field pl-8 text-sm h-9 py-0 w-36 sm:w-48"
              />
            </div>
            <button onClick={refresh} className="btn-ghost h-9 w-9 flex items-center justify-center p-0">
              <RefreshCw size={14}/>
            </button>
          </div>
        </div>

        {/* Section header */}
        {!loading && (
          <div className="text-xs text-cream/40 mb-4">
            {tab === 'live' && `${markets.length} live market${markets.length!==1?'s':''} — bet now while match is in progress`}
            {tab === 'upcoming' && `${markets.length} upcoming match${markets.length!==1?'es':''} — sorted by start date`}
            {tab === 'all' && `${markets.length} active market${markets.length!==1?'s':''}`}
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="card border-red-500/30 bg-red-500/5 p-6 text-center mb-4">
            <p className="text-red-400 text-sm">{error}</p>
            <button onClick={refresh} className="btn-primary mt-3 text-sm">Retry</button>
          </div>
        )}

        {/* Markets grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {loading
            ? Array.from({length:6}).map((_,i) => <MarketCardSkeleton key={i}/>)
            : markets.map(m => (
                <MarketCard
                  key={m.id}
                  market={m}
                  liveScore={getMatchScore(m)}
                  onTrade={(mkt, side) => setTradeTarget({market:mkt, side})}
                />
              ))
          }
        </div>

        {/* Empty states */}
        {!loading && !error && markets.length === 0 && (
          <div className="text-center py-20">
            <div className="text-5xl mb-4">
              {tab==='live' ? '⏳' : tab==='upcoming' ? '📅' : '🏏'}
            </div>
            <h3 className="text-lg font-semibold text-cream mb-2">
              {tab==='live' ? 'No live markets right now' :
               tab==='upcoming' ? 'No upcoming markets found' :
               'No markets found'}
            </h3>
            <p className="text-cream/40 text-sm mb-4">
              {tab==='live'
                ? 'No matches are live right now. Check upcoming matches.'
                : search
                ? `No results for "${search}"`
                : 'Try another tab or refresh.'}
            </p>
            {tab==='live' && (
              <button onClick={()=>setTab('upcoming')} className="btn-primary text-sm">View upcoming →</button>
            )}
          </div>
        )}

        <div className="h-10"/>
      </main>

      {tradeTarget && (
        <TradeModal
          market={tradeTarget.market}
          side={tradeTarget.side}
          onClose={() => setTradeTarget(null)}
        />
      )}
    </>
  )
}
