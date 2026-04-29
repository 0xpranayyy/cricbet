import { useState, useEffect } from 'react'

function getMock() {
  return [
    { id: 1, shortName: 'RCB vs MI', isLive: true,  state: 'in',   status: 'Live · 14.2 Ov', home: { abbr: 'RCB', score: '142/3' }, away: { abbr: 'MI',  score: '168/7' }, leagueSlug: 'IPL' },
    { id: 2, shortName: 'CSK vs KKR', isLive: false, state: 'post', status: 'CSK won by 6 wkts', home: { abbr: 'CSK', score: '175/4' }, away: { abbr: 'KKR', score: '172/8' }, leagueSlug: 'IPL' },
    { id: 3, shortName: 'India vs England', isLive: false, state: 'pre', status: 'Today 7:30 PM IST', home: { abbr: 'IND', score: '' }, away: { abbr: 'ENG', score: '' }, leagueSlug: 'International' },
    { id: 4, shortName: 'SRH vs DC', isLive: true,  state: 'in',   status: 'Live · 18.4 Ov', home: { abbr: 'SRH', score: '189/5' }, away: { abbr: 'DC',  score: '156/4' }, leagueSlug: 'IPL' },
  ]
}

function MatchChip({ match }) {
  const liveColor = match.isLive ? 'text-green-400 font-semibold' : match.state === 'post' ? 'text-cream/40' : 'text-amber-400'
  return (
    <div className="inline-flex items-center gap-2.5 px-4 border-r border-pitch-600/40 h-10 flex-shrink-0">
      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${match.leagueSlug === 'IPL' ? 'bg-blue-600/25 text-blue-400' : 'bg-green-600/20 text-green-400'}`}>
        {match.leagueSlug || 'CRICKET'}
      </span>
      <span className="text-xs text-cream font-semibold">
        {match.home?.abbr}
        {match.home?.score ? <span className="text-cream/50 font-normal ml-1">{match.home.score}</span> : null}
        <span className="text-pitch-500 mx-1.5">vs</span>
        {match.away?.abbr}
        {match.away?.score ? <span className="text-cream/50 font-normal ml-1">{match.away.score}</span> : null}
      </span>
      <span className={`text-[11px] ${liveColor}`}>
        {match.isLive && <span className="mr-1">●</span>}
        {match.status}
      </span>
    </div>
  )
}

export default function ScoreStrip() {
  const [matches, setMatches] = useState(getMock())
  const [isLive, setIsLive] = useState(false)

  useEffect(() => {
    load()
    const t = setInterval(load, 30000)
    return () => clearInterval(t)
  }, [])

  async function load() {
    try {
      const res = await fetch('/api/scores')
      if (!res.ok) return
      const data = await res.json()
      if (data.matches?.length > 0) {
        setMatches(data.matches)
        setIsLive(data.matches.some(m => m.isLive))
      }
    } catch {}
  }

  const items = [...matches, ...matches]

  return (
    <div className="border-b border-pitch-600 bg-pitch-800/60 overflow-hidden">
      <div className="flex items-center">
        <div className="flex-shrink-0 flex items-center gap-1.5 px-3 border-r border-pitch-600 h-10 min-w-fit">
          {isLive ? (
            <><span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse inline-block" /><span className="text-red-400 text-xs font-bold tracking-widest">LIVE</span></>
          ) : (
            <span className="text-cream/40 text-xs font-semibold tracking-widest">SCORES</span>
          )}
        </div>
        <div className="flex-1 overflow-hidden">
          <div className="score-strip-track flex items-center whitespace-nowrap">
            {items.map((m, i) => <MatchChip key={`${m.id}-${i}`} match={m} />)}
          </div>
        </div>
      </div>
    </div>
  )
}
