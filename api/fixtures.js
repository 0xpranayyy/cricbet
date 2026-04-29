export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate')

  try {
    const [iplRes, intlRes] = await Promise.allSettled([
      fetch('https://site.api.espn.com/apis/site/v2/sports/cricket/ipl/schedule', {
        headers: { 'User-Agent': 'Mozilla/5.0' }
      }),
      fetch('https://site.api.espn.com/apis/site/v2/sports/cricket/schedule', {
        headers: { 'User-Agent': 'Mozilla/5.0' }
      })
    ])

    const iplData = iplRes.status === 'fulfilled' && iplRes.value.ok
      ? await iplRes.value.json() : {}
    const intlData = intlRes.status === 'fulfilled' && intlRes.value.ok
      ? await intlRes.value.json() : {}

    const iplEvents = iplData.events || []
    const intlEvents = intlData.events || []

    const now = Date.now()
    const upcoming = [...iplEvents, ...intlEvents]
      .filter(e => new Date(e.date).getTime() > now)
      .sort((a, b) => new Date(a.date) - new Date(b.date))
      .slice(0, 10)
      .map(e => {
        const comp = e.competitions?.[0]
        const competitors = comp?.competitors || []
        const home = competitors[0]
        const away = competitors[1]
        return {
          id: e.id,
          name: e.name,
          date: e.date,
          home: home?.team?.displayName || '',
          away: away?.team?.displayName || '',
          homeAbbr: home?.team?.abbreviation || '',
          awayAbbr: away?.team?.abbreviation || '',
          venue: comp?.venue?.fullName || '',
          league: iplEvents.some(ie => ie.id === e.id) ? 'IPL' : 'International',
        }
      })

    res.status(200).json({ upcoming, total: upcoming.length })
  } catch (err) {
    res.status(500).json({ error: err.message, upcoming: [] })
  }
}
