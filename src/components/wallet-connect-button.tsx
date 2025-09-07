"use client"

import { useState } from "react"
import { Wallet, ChevronDown } from "lucide-react"

export function WalletConnectButton() {
  const [isConnected, setIsConnected] = useState(false)
  const [showDropdown, setShowDropdown] = useState(false)

  const mockAddress = "0x1234...5678"
  const mockBalance = "2.45 ETH"

  const handleConnect = () => {
    setIsConnected(true)
  }

  const handleDisconnect = () => {
    setIsConnected(false)
    setShowDropdown(false)
  }

  if (!isConnected) {
    return (
      <button
        onClick={handleConnect}
        className="flex items-center gap-2 text-xs whitespace-nowrap px-2 py-1 lg:px-4 lg:py-2 bg-[#a9e851] text-black rounded-full hover:bg-green-700 transition-colors"
      >
        <img src="/wallet.png" alt="wallet" />
        Connect Wallet
      </button>
    )
  }

  return (
    <div className="relative">
      <button
        onClick={() => setShowDropdown(!showDropdown)}
        className="flex items-center gap-2 px-4 py-2 bg-gray-700 text-white rounded-md hover:bg-gray-600 transition-colors"
      >
        <Wallet className="w-4 h-4" />
        {mockAddress} ({mockBalance})
        <ChevronDown className="w-4 h-4" />
      </button>

      {showDropdown && (
        <div className="absolute right-0 mt-2 w-48 bg-gray-800 border border-gray-700 rounded-md shadow-lg z-50">
          <div className="p-2">
            <button
              onClick={handleDisconnect}
              className="w-full text-left px-3 py-2 text-sm text-gray-300 hover:bg-gray-700 hover:text-white rounded-sm transition-colors"
            >
              Disconnect
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
