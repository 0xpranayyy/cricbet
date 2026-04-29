export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Cache-Control', 's-maxage=30, stale-while-revalidate')

  try {
    // Fetch from multiple ESPN endpoints in parallel
    const [iplRes, intlRes] = await Promise.allSettled([
      fetch('https://site.api.espn.com/apis/site/v2/sports/cricket/ipl/scoreboard', {
        headers: { 'User-Agent': 'Mozilla/5.0' }
      }),
      fetch('https://site.api.espn.com/apis/site/v2/sports/cricket/scoreboard', {
        headers: { 'User-Agent': 'Mozilla/5.0' }
      })
    ])

    const iplData = iplRes.status === 'fulfilled' && iplRes.value.ok
      ? await iplRes.value.json() : { events: [] }
    const intlData = intlRes.status === 'fulfilled' && intlRes.value.ok
      ? await intlRes.value.json() : { events: [] }

    // Merge and deduplicate events
    const allEvents = [
      ...(iplData.events || []),
      ...(intlData.events || [])
    ]
    const seen = new Set()
    const events = allEvents.filter(e => {
      if (seen.has(e.id)) return false
      seen.add(e.id)
      return true
    })

    // Normalize to our format
    const matches = events.map(e => {
      const comp = e.competitions?.[0]
      const competitors = comp?.competitors || []
      const home = competitors.find(c => c.homeAway === 'home') || competitors[0]
      const away = competitors.find(c => c.homeAway === 'away') || competitors[1]
      const status = e.status?.type

      return {
        id: e.id,
        name: e.name || e.shortName,
        shortName: e.shortName || e.name,
        status: status?.description || '',
        state: status?.state || 'pre', // pre | in | post
        isLive: status?.state === 'in',
        isCompleted: status?.state === 'post',
        home: {
          name: home?.team?.displayName || home?.team?.name || '',
          abbr: home?.team?.abbreviation || '',
          logo: home?.team?.logo || '',
          score: home?.score || '',
        },
        away: {
          name: away?.team?.displayName || away?.team?.name || '',
          abbr: away?.team?.abbreviation || '',
          logo: away?.team?.logo || '',
          score: away?.score || '',
        },
        note: comp?.notes?.[0]?.headline || '',
        venue: comp?.venue?.fullName || '',
        date: e.date,
        league: e.season?.type?.name || 'Cricket',
        leagueSlug: iplData.events?.some(ie => ie.id === e.id) ? 'IPL' : 'International',
      }
    })

    res.status(200).json({ matches, total: matches.length, updated: new Date().toISOString() })
  } catch (err) {
    console.error('scores error:', err)
    res.status(500).json({ error: err.message, matches: [] })
  }
}
