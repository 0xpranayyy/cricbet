import { useState, useEffect, useCallback } from 'react'
import { ethers } from 'ethers'
import { shortAddr } from '../utils/format'

const POLYGON = { chainId: '0x89', chainName: 'Polygon Mainnet', rpcUrls: ['https://polygon-rpc.com'], nativeCurrency: { name: 'MATIC', symbol: 'MATIC', decimals: 18 }, blockExplorerUrls: ['https://polygonscan.com'] }

export function useWallet() {
  const [address,      setAddress]      = useState(null)
  const [chainId,      setChainId]      = useState(null)
  const [isConnecting, setIsConnecting] = useState(false)
  const [error,        setError]        = useState(null)

  useEffect(() => {
    checkExisting()
    if (!window.ethereum) return
    window.ethereum.on('accountsChanged', accs => setAddress(accs[0] || null))
    window.ethereum.on('chainChanged',    chain => setChainId(chain))
    return () => {
      window.ethereum?.removeAllListeners?.('accountsChanged')
      window.ethereum?.removeAllListeners?.('chainChanged')
    }
  }, [])

  async function checkExisting() {
    if (!window.ethereum) return
    try {
      const accs  = await window.ethereum.request({ method: 'eth_accounts' })
      const chain = await window.ethereum.request({ method: 'eth_chainId' })
      if (accs.length) { setAddress(accs[0]); setChainId(chain) }
    } catch {}
  }

  const connect = useCallback(async () => {
    if (!window.ethereum) { setError('MetaMask not installed — please install it first.'); return }
    setIsConnecting(true); setError(null)
    try {
      const accs = await window.ethereum.request({ method: 'eth_requestAccounts' })
      setAddress(accs[0])
      const chain = await window.ethereum.request({ method: 'eth_chainId' })
      if (chain !== POLYGON.chainId) await switchToPolygon()
      else setChainId(POLYGON.chainId)
    } catch (e) {
      setError(e.code === 4001 ? 'Connection rejected.' : 'Failed to connect.')
    } finally { setIsConnecting(false) }
  }, [])

  async function switchToPolygon() {
    try {
      await window.ethereum.request({ method: 'wallet_switchEthereumChain', params: [{ chainId: POLYGON.chainId }] })
      setChainId(POLYGON.chainId)
    } catch (e) {
      if (e.code === 4902) {
        await window.ethereum.request({ method: 'wallet_addEthereumChain', params: [POLYGON] })
        setChainId(POLYGON.chainId)
      }
    }
  }

  const disconnect = useCallback(() => { setAddress(null); setChainId(null) }, [])

  // Get ethers signer
  const getSigner = useCallback(async () => {
    if (!window.ethereum) throw new Error('MetaMask not found')
    const provider = new ethers.providers.Web3Provider(window.ethereum)
    return provider.getSigner()
  }, [])

  return {
    address,
    shortAddress: shortAddr(address),
    isConnected: !!address,
    isConnecting,
    isOnPolygon: chainId === POLYGON.chainId,
    error,
    connect,
    disconnect,
    switchToPolygon,
    getSigner,
  }
}
