import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toPct, formatUsdc, formatInr, timeRemaining, getTeamEmoji, formatDate } from '../utils/format'
import { TrendingUp, Clock, ChevronRight } from './Icons'

export default function MarketCard({ market, onTrade, liveScore }) {
  const navigate = useNavigate()
  const yesP = toPct(market.yesPrice)
  const noP  = toPct(market.noPrice)
  const timeLeft = timeRemaining(market.endDate)
  const isLive = market.matchState === 'live'
  const isUpcoming = market.matchState === 'upcoming'

  return (
    <div
      className={`card hover:border-green-600/40 transition-all duration-200 cursor-pointer group overflow-hidden ${isLive ? 'border-red-500/30' : ''}`}
      onClick={() => navigate(`/market/${market.id}`)}
    >
      {/* Status bar */}
      <div className="flex items-center justify-between px-4 pt-3 pb-1">
        <div className="flex items-center gap-2">
          {isLive && (
            <span className="flex items-center gap-1 text-[10px] font-bold text-red-400 bg-red-500/15 px-2 py-0.5 rounded-full">
              <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse inline-block" />
              LIVE
            </span>
          )}
          {isUpcoming && (
            <span className="text-[10px] font-bold text-amber-400 bg-amber-500/15 px-2 py-0.5 rounded-full">
              UPCOMING
            </span>
          )}
          <span className="text-[10px] text-cream/40 font-medium">
            {market.title.toLowerCase().includes('ipl') ? '🏆 IPL 2026' :
             market.title.toLowerCase().includes('icc') || market.title.toLowerCase().includes('world cup') ? '🌍 ICC' :
             market.title.toLowerCase().includes('india') ? '🇮🇳 India' : '🏏 Cricket'}
          </span>
        </div>
        <div className="flex items-center gap-1 text-cream/30 text-[10px]">
          <Clock size={10} />
          <span>{isUpcoming && market.startDate ? formatDate(market.startDate) : timeLeft || 'Active'}</span>
        </div>
      </div>

      {/* Live ESPN score badge */}
      {liveScore && (
        <div className="mx-4 mb-1 bg-pitch-700/70 rounded-lg px-3 py-1.5 flex items-center justify-between">
          <span className="text-[11px] text-green-400 font-bold">{liveScore.home?.abbr} {liveScore.home?.score}</span>
          <span className="text-[10px] text-cream/40">{liveScore.status}</span>
          <span className="text-[11px] text-cream/60 font-bold">{liveScore.away?.abbr} {liveScore.away?.score}</span>
        </div>
      )}

      {/* Teams */}
      {market.teams ? (
        <div className="px-4 py-2 flex items-center justify-between gap-2">
          <div className="flex-1 text-center">
            <div className="text-2xl mb-0.5">{getTeamEmoji(market.teams.home)}</div>
            <div className="text-[11px] font-semibold text-cream/80 leading-tight">{market.teams.home}</div>
          </div>
          <div className="text-pitch-500 text-xs font-bold px-1">VS</div>
          <div className="flex-1 text-center">
            <div className="text-2xl mb-0.5">{getTeamEmoji(market.teams.away)}</div>
            <div className="text-[11px] font-semibold text-cream/80 leading-tight">{market.teams.away}</div>
          </div>
        </div>
      ) : (
        <div className="px-4 py-2">
          <p className="text-sm font-semibold text-cream line-clamp-2 group-hover:text-green-400 transition-colors leading-snug">
            {market.title}
          </p>
        </div>
      )}

      {/* Probability bar */}
      <div className="px-4 pb-1">
        <div className="h-1 bg-pitch-700 rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-green-600 to-green-400 rounded-full transition-all duration-700" style={{width:`${yesP}%`}} />
        </div>
        <div className="flex justify-between text-[10px] text-cream/30 mt-0.5">
          <span>Yes {yesP}%</span><span>No {noP}%</span>
        </div>
      </div>

      {/* Yes / No bet buttons */}
      <div className="px-4 pb-4 pt-1">
        <div className="flex gap-2">
          <button
            className="flex-1 flex flex-col items-center justify-center rounded-xl py-2.5 border bg-green-600/10 border-green-600/30 hover:bg-green-600 hover:border-green-500 hover:text-white text-green-400 transition-all duration-150 active:scale-95"
            onClick={e => { e.stopPropagation(); onTrade?.(market, 'YES') }}
          >
            <span className="text-[10px] font-medium opacity-70 mb-0.5">Yes wins</span>
            <span className="text-base font-bold leading-none">{yesP}¢</span>
            <span className="text-[10px] opacity-50 mt-0.5">{formatInr(market.yesPrice)}</span>
          </button>
          <button
            className="flex-1 flex flex-col items-center justify-center rounded-xl py-2.5 border bg-red-600/10 border-red-600/30 hover:bg-red-600 hover:border-red-500 hover:text-white text-red-400 transition-all duration-150 active:scale-95"
            onClick={e => { e.stopPropagation(); onTrade?.(market, 'NO') }}
          >
            <span className="text-[10px] font-medium opacity-70 mb-0.5">No wins</span>
            <span className="text-base font-bold leading-none">{noP}¢</span>
            <span className="text-[10px] opacity-50 mt-0.5">{formatInr(market.noPrice)}</span>
          </button>
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between px-4 py-2.5 border-t border-pitch-600/50 bg-pitch-700/20">
        <div className="flex items-center gap-3 text-[11px] text-cream/30">
          <span className="flex items-center gap-1"><TrendingUp size={10}/> {formatUsdc(market.volume24h||market.volume)}</span>
          {market.liquidity > 0 && <span>💧 {formatUsdc(market.liquidity)}</span>}
        </div>
        <span className="text-green-500/60 group-hover:text-green-400 text-[11px] flex items-center gap-0.5 transition-colors">
          Details <ChevronRight size={11}/>
        </span>
      </div>
    </div>
  )
}

export function MarketCardSkeleton() {
  return (
    <div className="card overflow-hidden">
      <div className="p-4 space-y-3">
        <div className="flex justify-between"><div className="shimmer h-4 w-16 rounded-full"/><div className="shimmer h-3 w-14 rounded"/></div>
        <div className="flex justify-center gap-8 py-1"><div className="shimmer h-12 w-12 rounded-xl"/><div className="shimmer h-12 w-12 rounded-xl"/></div>
        <div className="shimmer h-1 w-full rounded-full"/>
        <div className="flex gap-2"><div className="shimmer flex-1 h-14 rounded-xl"/><div className="shimmer flex-1 h-14 rounded-xl"/></div>
      </div>
      <div className="border-t border-pitch-600/50 px-4 py-3"><div className="shimmer h-3 w-20 rounded"/></div>
    </div>
  )
}
