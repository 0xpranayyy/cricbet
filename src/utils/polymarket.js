const GAMMA = 'https://gamma-api.polymarket.com'
const CLOB  = 'https://clob.polymarket.com'

export const BUILDER_CODE = import.meta.env.VITE_BUILDER_CODE || ''

const CRICKET_KW = [
  'cricket','ipl','t20','odi','test match','india vs','vs india',
  'world cup','champions trophy','icc','bcci',
  'rcb','mi ','csk','kkr','srh','dc ','gt ','lsg','pbks','rr ',
  'mumbai indians','chennai super kings','royal challengers',
  'kolkata knight riders','sunrisers','delhi capitals',
  'gujarat titans','lucknow super giants','punjab kings','rajasthan royals',
  'virat kohli','rohit sharma','babar azam','australia cricket',
  'england cricket','pakistan cricket','south africa cricket',
  'west indies','new zealand cricket','bangladesh','sri lanka','afghanistan'
]

function isCricket(ev) {
  const t = `${ev.title||''} ${ev.description||''} ${(ev.tags||[]).map(t=>t.slug||t.label||'').join(' ')}`.toLowerCase()
  return CRICKET_KW.some(k => t.includes(k))
}

function normalizeEvent(ev) {
  const markets = ev.markets || []
  const m0 = markets[0] || {}
  const prices = (() => { try { return JSON.parse(m0.outcomePrices||'[0.5,0.5]') } catch { return [0.5,0.5] } })()
  const yesP = parseFloat(prices[0]) || 0.5
  const teams = extractTeams(ev.title||'')
  const now = Date.now()
  const endTs = ev.endDate ? new Date(ev.endDate).getTime() : null
  const startTs = ev.startDate ? new Date(ev.startDate).getTime() : null
  
  // Determine match state
  let matchState = 'upcoming'
  if (ev.closed || ev.resolved) matchState = 'resolved'
  else if (startTs && startTs <= now && endTs && endTs >= now) matchState = 'live'
  else if (endTs && endTs < now) matchState = 'resolved'
  else if (startTs && startTs <= now) matchState = 'live'

  return {
    id: ev.id, slug: ev.slug,
    title: ev.title||'', description: ev.description||'',
    image: ev.image||null,
    startDate: ev.startDate, endDate: ev.endDate,
    volume: parseFloat(ev.volume||0),
    volume24h: parseFloat(ev.volume24hr||0),
    liquidity: parseFloat(ev.liquidity||0),
    tags: ev.tags||[],
    teams,
    markets: markets.map(m => {
      const mp = (() => { try { return JSON.parse(m.outcomePrices||'[0.5,0.5]') } catch { return [0.5,0.5] } })()
      const tokenIds = (() => { try { return JSON.parse(m.clobTokenIds||'[]') } catch { return [] } })()
      return {
        id: m.id, question: m.question||ev.title,
        conditionId: m.conditionId,
        tokenIds,
        yesTokenId: tokenIds[0]||null,
        noTokenId: tokenIds[1]||null,
        yesPrice: parseFloat(mp[0])||0.5,
        noPrice: parseFloat(mp[1])||0.5,
        active: m.active,
      }
    }),
    yesPrice: yesP,
    noPrice: parseFloat(prices[1])||0.5,
    marketId: m0.id,
    conditionId: m0.conditionId,
    matchState,
    active: ev.active && !ev.closed && !ev.resolved,
  }
}

function extractTeams(title) {
  const m = title.match(/(.+?)\s+(?:vs\.?|v\.?)\s+(.+?)(?:\s*[-–:|?]|$)/i)
  if (m) return { home: m[1].trim(), away: m[2].trim() }
  return null
}

export async function fetchCricketMarkets() {
  try {
    // Fetch with tag_slug for cricket + general active events
    const urls = [
      `${GAMMA}/events?active=true&limit=100&order=volume_24hr&ascending=false&tag_slug=cricket`,
      `${GAMMA}/events?active=true&limit=100&order=volume_24hr&ascending=false&tag_slug=ipl`,
      `${GAMMA}/events?active=true&limit=50&order=start_date&ascending=true&tag_slug=cricket`,
    ]
    const results = await Promise.allSettled(urls.map(u => fetch(u).then(r => r.json())))
    const all = []
    const seen = new Set()
    for (const r of results) {
      if (r.status !== 'fulfilled') continue
      const data = Array.isArray(r.value) ? r.value : []
      for (const ev of data) {
        if (!seen.has(ev.id) && isCricket(ev)) {
          seen.add(ev.id)
          all.push(normalizeEvent(ev))
        }
      }
    }
    return all
  } catch(e) {
    console.error('fetchCricketMarkets:', e)
    return []
  }
}

export async function fetchMarketById(id) {
  try {
    const r = await fetch(`${GAMMA}/events/${id}`)
    if (!r.ok) return null
    return normalizeEvent(await r.json())
  } catch { return null }
}

export async function fetchPriceHistory(tokenId, resolution = '1d') {
  try {
    const end = Math.floor(Date.now()/1000)
    const start = end - 60*60*24*30
    const r = await fetch(`${CLOB}/prices-history?token_id=${tokenId}&resolution=${resolution}&start_ts=${start}&end_ts=${end}`)
    if (!r.ok) return []
    const d = await r.json()
    return (d.history||[]).map(p => ({
      date: new Date(p.t*1000).toLocaleDateString('en-IN',{month:'short',day:'numeric'}),
      price: Math.round(p.p*100)
    }))
  } catch { return [] }
}

export async function fetchPositions(address) {
  try {
    const r = await fetch(`${GAMMA}/positions?user=${address}&limit=50`)
    if (!r.ok) return []
    return await r.json() || []
  } catch { return [] }
}

export async function fetchOrderbook(tokenId) {
  try {
    const r = await fetch(`${CLOB}/book?token_id=${tokenId}`)
    if (!r.ok) return null
    return await r.json()
  } catch { return null }
}
