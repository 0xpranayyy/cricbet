import { useState, useEffect } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Wallet, Menu, X, TrendingUp, Home, HelpCircle } from './Icons'
import { useWallet } from '../hooks/useWallet'
import { getBalance } from '../utils/clobClient'
import { formatUsdc } from '../utils/format'

export default function Navbar() {
  const { address, shortAddress, isConnected, isConnecting, connect, disconnect, getSigner, isOnPolygon, switchToPolygon } = useWallet()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [balance, setBalance]       = useState(null)
  const [showMenu, setShowMenu]     = useState(false)

  useEffect(() => {
    if (!isConnected) { setBalance(null); return }
    loadBalance()
    const t = setInterval(loadBalance, 30000)
    return () => clearInterval(t)
  }, [isConnected])

  async function loadBalance() {
    try {
      const signer = await getSigner()
      const bal = await getBalance(signer)
      setBalance(bal)
    } catch {}
  }

  const navLinks = [
    { to: '/',             label: 'Markets',      icon: Home },
    { to: '/positions',    label: 'My Bets',      icon: TrendingUp },
    { to: '/how-it-works', label: 'How It Works', icon: HelpCircle },
  ]

  return (
    <nav className="sticky top-0 z-50 border-b border-pitch-600 bg-pitch-900/95 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex items-center justify-between h-15 py-2.5">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center text-sm font-bold group-hover:bg-green-500 transition-colors">🏏</div>
            <div className="leading-none">
              <span className="font-extrabold text-lg text-cream tracking-tight">CricBet</span>
              <span className="text-green-500 text-lg font-extrabold">.markets</span>
            </div>
            <span className="hidden sm:block tag text-[10px]">BETA</span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-0.5">
            {navLinks.map(({ to, label }) => (
              <NavLink key={to} to={to} end={to==='/'}
                className={({ isActive }) => `px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                  isActive ? 'bg-green-600/15 text-green-400' : 'text-cream/50 hover:text-cream hover:bg-pitch-700'
                }`}>
                {label}
              </NavLink>
            ))}
          </div>

          {/* Wallet area */}
          <div className="flex items-center gap-2">
            {isConnected ? (
              <div className="relative">
                <button
                  onClick={() => setShowMenu(!showMenu)}
                  className="flex items-center gap-2 bg-pitch-700 border border-pitch-600 hover:border-green-600/40 rounded-xl px-3 py-2 transition-colors"
                >
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse-slow"/>
                  <div className="hidden sm:block text-left">
                    <div className="text-xs font-mono text-cream/70 leading-none">{shortAddress}</div>
                    {balance !== null && (
                      <div className="text-[10px] text-green-400 font-semibold leading-none mt-0.5">{formatUsdc(balance)} pUSD</div>
                    )}
                  </div>
                </button>
                {showMenu && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setShowMenu(false)}/>
                    <div className="absolute right-0 top-full mt-2 w-48 bg-pitch-800 border border-pitch-600 rounded-xl shadow-xl z-20 overflow-hidden animate-fade-in">
                      {balance !== null && (
                        <div className="px-4 py-3 border-b border-pitch-600/50">
                          <div className="text-[10px] text-cream/40">pUSD Balance</div>
                          <div className="text-sm font-bold text-green-400">{formatUsdc(balance)}</div>
                        </div>
                      )}
                      {!isOnPolygon && (
                        <button onClick={()=>{switchToPolygon();setShowMenu(false)}}
                          className="w-full text-left px-4 py-3 text-sm text-amber-400 hover:bg-pitch-700 transition-colors">
                          ⚠️ Switch to Polygon
                        </button>
                      )}
                      <a href="https://polymarket.com/wallet" target="_blank" rel="noopener noreferrer"
                        className="block px-4 py-3 text-sm text-cream/60 hover:bg-pitch-700 transition-colors border-b border-pitch-600/50">
                        💰 Fund wallet →
                      </a>
                      <button onClick={()=>{disconnect();setShowMenu(false)}}
                        className="w-full text-left px-4 py-3 text-sm text-red-400 hover:bg-pitch-700 transition-colors">
                        Disconnect
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <button onClick={connect} disabled={isConnecting}
                className="btn-primary flex items-center gap-2 text-sm py-2 px-4">
                <Wallet size={14}/>
                {isConnecting ? 'Connecting…' : 'Connect Wallet'}
              </button>
            )}

            <button className="md:hidden text-cream/50 hover:text-cream p-1" onClick={() => setMobileOpen(!mobileOpen)}>
              {mobileOpen ? <X size={22}/> : <Menu size={22}/>}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-pitch-600 bg-pitch-900 px-4 py-3 space-y-1 animate-fade-in">
          {navLinks.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} end={to==='/'} onClick={() => setMobileOpen(false)}
              className={({ isActive }) => `flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium transition-all ${
                isActive ? 'bg-green-600/15 text-green-400' : 'text-cream/50 hover:text-cream hover:bg-pitch-700'
              }`}>
              <Icon size={15}/>{label}
            </NavLink>
          ))}
          {isConnected && balance !== null && (
            <div className="flex items-center justify-between px-3 py-3 border-t border-pitch-600/50 mt-1">
              <span className="text-xs text-cream/40">{shortAddress}</span>
              <span className="text-xs font-bold text-green-400">{formatUsdc(balance)} pUSD</span>
            </div>
          )}
        </div>
      )}
    </nav>
  )
}
