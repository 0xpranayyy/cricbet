import { Link } from 'react-router-dom'
import { ArrowRight, CheckCircle } from '../components/Icons'

const steps = [
  {
    emoji: '🦊',
    title: 'MetaMask install karo',
    en: 'Install MetaMask wallet',
    desc: 'Download MetaMask app on phone ya Chrome extension. Yeh tera crypto wallet hai — bank account jaisa, but decentralized.',
    link: { label: 'MetaMask download karo →', href: 'https://metamask.io/download/' },
  },
  {
    emoji: '💵',
    title: 'USDC lo apne account mein',
    en: 'Get USDC in your wallet',
    desc: 'CoinDCX ya WazirX pe INR se USDC kharido, fir Polygon network pe apne MetaMask address pe bhejo. Min. $5 se shuru kar sakte ho.',
    link: { label: 'CoinDCX pe jaao →', href: 'https://coindcx.com' },
  },
  {
    emoji: '🔗',
    title: 'Wallet connect karo',
    en: 'Connect your wallet',
    desc: "CricBet pe aao, \"Connect Wallet\" button dabaao, MetaMask approve karo. Ek baar connect hua toh trade ready ho!",
  },
  {
    emoji: '🏏',
    title: 'Match select karo',
    en: 'Pick a cricket market',
    desc: 'IPL, T20 WC, Team India — jo match interesting lage usse click karo. Odds dekho, analysis karo.',
  },
  {
    emoji: '💰',
    title: 'Bet lagao — Yes ya No',
    en: 'Place your bet',
    desc: 'Agar lagta hai India jeetega — YES kharido. Agar nahi — NO kharido. Amount daalo, confirm karo. Done!',
  },
  {
    emoji: '🎉',
    title: 'Jeeto aur withdraw karo',
    en: 'Win & withdraw',
    desc: 'Match settle hone ke baad winning USDC automatically tera wallet mein aa jaata hai. Fir wapas INR mein convert kar sakte ho WazirX/CoinDCX pe.',
  },
]

const faqs = [
  {
    q: 'Kya yeh legal hai India mein?',
    a: 'Polymarket ek decentralized prediction market hai jo Polygon blockchain pe chalta hai. Yeh crypto-based contracts hain, traditional gambling nahi. Apne local laws check karo before trading.',
  },
  {
    q: 'Minimum kitna invest karna padega?',
    a: '$1 USDC (approx ₹83) se bhi trade kar sakte ho. Shuruat mein $5-$10 se practice karo.',
  },
  {
    q: 'USDC kaise INR mein convert karein?',
    a: 'Polygon se USDC WazirX ya CoinDCX ke Polygon address pe bhejo, fir INR mein sell karo aur bank account mein withdraw karo. Process 1-2 din leta hai.',
  },
  {
    q: 'Kya funds safe hain?',
    a: 'Tera USDC teri wallet mein rehta hai — CricBet ke paas kabhi nahi jaata. Trades directly Polymarket ke smart contracts se hote hain.',
  },
  {
    q: 'Market resolve kab hogi?',
    a: 'Match khatam hone ke baad Polymarket official result ke basis pe resolve karta hai. Usually match ke 24-48 ghante baad payout milta hai.',
  },
  {
    q: 'Kya yeh Polymarket se alag hai?',
    a: 'CricBet ek builder frontend hai jo Polymarket ke upar bana hai. Same markets, same liquidity — bas India ke liye dedicated UI aur cricket focus.',
  },
]

export default function HowItWorks() {
  return (
    <main className="max-w-2xl mx-auto px-4 py-8">
      {/* Hero */}
      <div className="text-center mb-10">
        <div className="text-5xl mb-4">🏏</div>
        <h1 className="text-3xl font-extrabold text-cream mb-3">Kaise kaam karta hai?</h1>
        <p className="text-cream/50 leading-relaxed">
          CricBet pe cricket prediction markets trade karna bahut simple hai. 
          Yeh guide follow karo aur 10 minute mein ready ho jaao.
        </p>
      </div>

      {/* Steps */}
      <div className="space-y-4 mb-12">
        {steps.map((step, i) => (
          <div key={i} className="card p-5 flex gap-4">
            <div className="flex-shrink-0">
              <div className="w-10 h-10 bg-pitch-700 rounded-xl flex items-center justify-center text-xl">
                {step.emoji}
              </div>
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs text-cream/30 font-mono">Step {i + 1}</span>
              </div>
              <h3 className="font-bold text-cream mb-0.5">{step.title}</h3>
              <p className="text-xs text-cream/40 mb-2">{step.en}</p>
              <p className="text-sm text-cream/60 leading-relaxed">{step.desc}</p>
              {step.link && (
                <a
                  href={step.link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-green-400 text-sm font-medium mt-2 hover:text-green-300 transition-colors"
                >
                  {step.link.label}
                </a>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* INR ↔ USDC converter tip */}
      <div className="card border-green-600/30 bg-green-600/5 p-5 mb-10">
        <h3 className="font-bold text-green-400 mb-3 flex items-center gap-2">
          💱 INR ↔ USDC quick reference
        </h3>
        <div className="grid grid-cols-2 gap-2 text-sm">
          {[
            ['₹83', '$1'],
            ['₹415', '$5'],
            ['₹835', '$10'],
            ['₹4,175', '$50'],
            ['₹8,350', '$100'],
            ['₹83,500', '$1,000'],
          ].map(([inr, usd]) => (
            <div key={inr} className="flex items-center justify-between bg-pitch-700/50 rounded-lg px-3 py-2">
              <span className="text-cream/60">{inr}</span>
              <span className="text-green-400 font-semibold">{usd}</span>
            </div>
          ))}
        </div>
        <p className="text-xs text-cream/30 mt-3">Rate: $1 ≈ ₹83.5. Actual rate varies — check live rate before converting.</p>
      </div>

      {/* FAQ */}
      <div className="mb-10">
        <h2 className="text-xl font-bold text-cream mb-4">Frequently Asked Questions</h2>
        <div className="space-y-3">
          {faqs.map((faq, i) => (
            <details key={i} className="card group">
              <summary className="flex items-center justify-between p-4 cursor-pointer list-none">
                <span className="font-semibold text-cream text-sm pr-3">{faq.q}</span>
                <span className="text-cream/30 group-open:text-green-400 flex-shrink-0 transition-colors text-lg leading-none">+</span>
              </summary>
              <div className="px-4 pb-4 text-sm text-cream/50 leading-relaxed border-t border-pitch-600/50 pt-3">
                {faq.a}
              </div>
            </details>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div className="card bg-green-600/10 border-green-600/30 p-6 text-center">
        <div className="text-3xl mb-3">🚀</div>
        <h3 className="font-bold text-cream text-lg mb-2">Ready? Shuru karo!</h3>
        <p className="text-cream/50 text-sm mb-4">Markets live hain. IPL 2026 chal raha hai. Time waste mat karo.</p>
        <Link to="/" className="btn-primary flex items-center gap-2 justify-center mx-auto w-fit">
          Markets dekho <ArrowRight size={16} />
        </Link>
      </div>

      <div className="h-8" />
    </main>
  )
}
