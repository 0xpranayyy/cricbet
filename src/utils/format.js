// Format USDC price to INR equivalent
const USD_TO_INR = 83.5 // Update this periodically or fetch from API

export function formatInr(usdc) {
  const inr = parseFloat(usdc) * USD_TO_INR
  if (inr >= 10000000) return `₹${(inr / 10000000).toFixed(1)}Cr`
  if (inr >= 100000) return `₹${(inr / 100000).toFixed(1)}L`
  if (inr >= 1000) return `₹${(inr / 1000).toFixed(1)}K`
  return `₹${inr.toFixed(0)}`
}

export function formatUsdc(amount) {
  if (amount >= 1000000) return `$${(amount / 1000000).toFixed(1)}M`
  if (amount >= 1000) return `$${(amount / 1000).toFixed(1)}K`
  return `$${parseFloat(amount).toFixed(2)}`
}

// Convert price (0-1) to percentage
export function toPct(price) {
  return Math.round(parseFloat(price) * 100)
}

// Format wallet address to short form
export function shortAddr(address) {
  if (!address) return ''
  return `${address.slice(0, 6)}...${address.slice(-4)}`
}

// Format date to readable form
export function formatDate(dateStr) {
  if (!dateStr) return 'TBD'
  const d = new Date(dateStr)
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

// Time remaining until market ends
export function timeRemaining(endDate) {
  if (!endDate) return null
  const now = Date.now()
  const end = new Date(endDate).getTime()
  const diff = end - now
  if (diff <= 0) return 'Ended'
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
  if (days > 0) return `${days}d ${hours}h`
  const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
  if (hours > 0) return `${hours}h ${mins}m`
  return `${mins}m`
}

// Get flag emoji for team name
export function getTeamEmoji(teamName) {
  if (!teamName) return '🏏'
  const name = teamName.toLowerCase()
  const flags = {
    india: '🇮🇳', pakistan: '🇵🇰', australia: '🇦🇺', england: '🏴󠁧󠁢󠁥󠁮󠁧󠁿',
    'new zealand': '🇳🇿', 'south africa': '🇿🇦', 'west indies': '🏝️',
    bangladesh: '🇧🇩', 'sri lanka': '🇱🇰', afghanistan: '🇦🇫',
    zimbabwe: '🇿🇼', ireland: '🇮🇪', scotland: '🏴󠁧󠁢󠁳󠁣󠁴󠁿',
    // IPL teams
    rcb: '🔴', 'royal challengers': '🔴',
    mi: '🔵', 'mumbai indians': '🔵',
    csk: '🟡', 'chennai super kings': '🟡',
    kkr: '🟣', 'kolkata knight riders': '🟣',
    srh: '🟠', 'sunrisers hyderabad': '🟠',
    dc: '🔷', 'delhi capitals': '🔷',
    gt: '🩵', 'gujarat titans': '🩵',
    lsg: '🔵', 'lucknow super giants': '🔵',
    pbks: '🔴', 'punjab kings': '🔴',
    rr: '🩷', 'rajasthan royals': '🩷',
  }
  for (const [key, emoji] of Object.entries(flags)) {
    if (name.includes(key)) return emoji
  }
  return '🏏'
}

// INR conversion for display
export function usdcToInr(usdc) {
  return (parseFloat(usdc) * USD_TO_INR).toFixed(2)
}
