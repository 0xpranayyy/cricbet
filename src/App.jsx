import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import MarketDetail from './pages/MarketDetail'
import Positions from './pages/Positions'
import HowItWorks from './pages/HowItWorks'

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-dvh bg-pitch-900 bg-seam">
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/market/:id" element={<MarketDetail />} />
          <Route path="/positions" element={<Positions />} />
          <Route path="/how-it-works" element={<HowItWorks />} />
        </Routes>
      </div>
    </BrowserRouter>
  )
}
