import { useState, useEffect, useCallback, useMemo } from 'react'
import { fetchCricketMarkets } from '../utils/polymarket'

export const TABS = [
  { id: 'live',     label: '🔴 Live',     desc: 'Matches happening now' },
  { id: 'upcoming', label: '📅 Upcoming',  desc: 'Future matches' },
  { id: 'all',      label: '🏏 All',      desc: 'All active markets' },
]

export function useMarkets() {
  const [all, setAll]     = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [tab, setTab]     = useState('live')
  const [search, setSearch] = useState('')

  const load = useCallback(async () => {
    setLoading(true); setError(null)
    try {
      const data = await fetchCricketMarkets()
      setAll(data)
    } catch {
      setError('Failed to load markets.')
    } finally {
      setLoading(false) }
  }, [])

  useEffect(() => { load() }, [load])

  const filtered = useMemo(() => {
    let res = [...all]
    // Tab filter
    if (tab === 'live')     res = res.filter(m => m.matchState === 'live')
    if (tab === 'upcoming') res = res.filter(m => m.matchState === 'upcoming')
    if (tab === 'all')      res = res.filter(m => m.active)
    // Search
    if (search.trim()) {
      const q = search.toLowerCase()
      res = res.filter(m => m.title.toLowerCase().includes(q))
    }
    // Sort: live by volume, upcoming by start date
    if (tab === 'upcoming') {
      res.sort((a,b) => {
        if (!a.startDate) return 1
        if (!b.startDate) return -1
        return new Date(a.startDate) - new Date(b.startDate)
      })
    } else {
      res.sort((a,b) => (b.volume24h||b.volume||0) - (a.volume24h||a.volume||0))
    }
    return res
  }, [all, tab, search])

  const counts = useMemo(() => ({
    live:     all.filter(m => m.matchState === 'live').length,
    upcoming: all.filter(m => m.matchState === 'upcoming').length,
    all:      all.filter(m => m.active).length,
  }), [all])

  return { markets: filtered, all, loading, error, tab, setTab, search, setSearch, counts, refresh: load }
}
