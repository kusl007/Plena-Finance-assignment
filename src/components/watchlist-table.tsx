"use client"

import { useState } from "react"
import { MoreHorizontal, Edit, Trash2 } from "lucide-react"
import { usePortfolioStore } from "../stores/store"
import { SparklineChart } from "./sparkline-chart"
import { fetchTokensByIds } from "../lib/api"

export function WatchlistTable() {
  const { watchlist, updateHoldings, removeFromWatchlist, updatePrices } = usePortfolioStore()
  const [editingToken, setEditingToken] = useState<string | null>(null)
  const [editValue, setEditValue] = useState("")
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [openDropdown, setOpenDropdown] = useState<string | null>(null)

  const handleEditHoldings = (tokenId: string, currentHoldings: number) => {
    setEditingToken(tokenId)
    setEditValue(currentHoldings.toString())
    setOpenDropdown(null)
  }

  const handleSaveHoldings = (tokenId: string) => {
    const newHoldings = Number.parseFloat(editValue) || 0
    updateHoldings(tokenId, newHoldings)
    setEditingToken(null)
    setEditValue("")
  }

  const handleRefreshPrices = async () => {
    if (watchlist.length === 0) return

    setIsRefreshing(true)
    try {
      const tokenIds = watchlist.map((token) => token.id).join(",")
      const updatedTokens = await fetchTokensByIds(tokenIds)
      updatePrices(updatedTokens)
    } catch (error) {
      console.error("Error refreshing prices:", error)
    } finally {
      setIsRefreshing(false)
    }
  }

  if (watchlist.length === 0) {
    return (
      <div className="border border-gray-700 rounded-lg">
        <div className="grid grid-cols-6 gap-4 p-4 border-b border-gray-700 bg-gray-800/50">
          <div className="text-sm font-medium text-gray-400">Token</div>
          <div className="text-sm font-medium text-gray-400">Price</div>
          <div className="text-sm font-medium text-gray-400">24h %</div>
          <div className="text-sm font-medium text-gray-400">Sparkline (7d)</div>
          <div className="text-sm font-medium text-gray-400">Holdings</div>
          <div className="text-sm font-medium text-gray-400">Value</div>
        </div>
        <div className="p-8 text-center text-gray-400">No tokens in watchlist. Click "Add Token" to get started.</div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button
          onClick={handleRefreshPrices}
          disabled={isRefreshing}
          className="px-4 py-2 text-sm border border-gray-700 rounded-md bg-transparent text-gray-300 hover:bg-gray-800 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isRefreshing ? "Refreshing..." : "Refresh Prices"}
        </button>
      </div>

      <div className="border border-gray-700 rounded-lg overflow-hidden">
        {/* Desktop Table */}
        <div className="hidden md:block">
          <div className="grid grid-cols-7 gap-4 p-4 border-b border-gray-700 bg-gray-800/50">
            <div className="text-sm font-medium text-gray-400">Token</div>
            <div className="text-sm font-medium text-gray-400">Price</div>
            <div className="text-sm font-medium text-gray-400">24h %</div>
            <div className="text-sm font-medium text-gray-400">Sparkline (7d)</div>
            <div className="text-sm font-medium text-gray-400">Holdings</div>
            <div className="text-sm font-medium text-gray-400">Value</div>
            <div className="text-sm font-medium text-gray-400"></div>
          </div>

          {watchlist.map((token) => (
            <div key={token.id} className="grid grid-cols-7 gap-4 p-4 border-b border-gray-700 last:border-b-0">
              <div className="flex items-center gap-3">
                <img src={token.image || "/placeholder.svg"} alt={token.name} className="w-8 h-8 rounded-full" />
                <div>
                  <div className="font-medium text-white">{token.name}</div>
                  <div className="text-sm text-gray-400">{token.symbol.toUpperCase()}</div>
                </div>
              </div>

              <div className="flex items-center text-white">
                ${token.current_price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>

              <div className="flex items-center">
                <span
                  className={`text-sm font-medium ${
                    token.price_change_percentage_24h >= 0 ? "text-green-400" : "text-red-400"
                  }`}
                >
                  {token.price_change_percentage_24h >= 0 ? "+" : ""}
                  {token.price_change_percentage_24h.toFixed(2)}%
                </span>
              </div>

              <div className="flex items-center">
                <SparklineChart
                  data={token.sparkline_in_7d?.price || []}
                  isPositive={token.price_change_percentage_24h >= 0}
                />
              </div>

              <div className="flex items-center">
                {editingToken === token.id ? (
                  <div className="flex gap-2">
                    <input
                      type="number"
                      value={editValue}
                      onChange={(e) => setEditValue(e.target.value)}
                      className="w-20 h-8 px-2 text-sm bg-gray-800 border border-gray-600 rounded text-white focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      step="0.0001"
                    />
                    <button
                      onClick={() => handleSaveHoldings(token.id)}
                      className="px-3 py-1 text-sm bg-green-600 text-white rounded hover:bg-green-700 transition-colors"
                    >
                      Save
                    </button>
                  </div>
                ) : (
                  <span className="text-white">{token.holdings.toFixed(4)}</span>
                )}
              </div>

              <div className="flex items-center text-white">
                ${token.value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>

              <div className="flex items-center justify-end relative">
                <button
                  onClick={() => setOpenDropdown(openDropdown === token.id ? null : token.id)}
                  className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded transition-colors"
                >
                  <MoreHorizontal className="w-4 h-4" />
                </button>

                {openDropdown === token.id && (
                  <div className="absolute right-0 top-full mt-1 w-48 bg-gray-800 border border-gray-700 rounded-md shadow-lg z-50">
                    <button
                      onClick={() => handleEditHoldings(token.id, token.holdings)}
                      className="w-full flex items-center px-3 py-2 text-sm text-gray-300 hover:bg-gray-700 hover:text-white transition-colors"
                    >
                      <Edit className="w-4 h-4 mr-2" />
                      Edit Holdings
                    </button>
                    <button
                      onClick={() => {
                        removeFromWatchlist(token.id)
                        setOpenDropdown(null)
                      }}
                      className="w-full flex items-center px-3 py-2 text-sm text-red-400 hover:bg-gray-700 hover:text-red-300 transition-colors"
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      Remove
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Mobile Cards */}
        <div className="md:hidden space-y-4 p-4">
          {watchlist.map((token) => (
            <div key={token.id} className="border border-gray-700 rounded-lg p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <img src={token.image || "/placeholder.svg"} alt={token.name} className="w-10 h-10 rounded-full" />
                  <div>
                    <div className="font-medium text-white">{token.name}</div>
                    <div className="text-sm text-gray-400">{token.symbol.toUpperCase()}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-medium text-white">
                    $
                    {token.current_price.toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </div>
                  <div
                    className={`text-sm ${token.price_change_percentage_24h >= 0 ? "text-green-400" : "text-red-400"}`}
                  >
                    {token.price_change_percentage_24h >= 0 ? "+" : ""}
                    {token.price_change_percentage_24h.toFixed(2)}%
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div>
                    <div className="text-xs text-gray-400">Holdings</div>
                    <div className="text-sm text-white">{token.holdings.toFixed(4)}</div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-400">Value</div>
                    <div className="text-sm text-white">
                      ${token.value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </div>
                  </div>
                </div>
                <SparklineChart
                  data={token.sparkline_in_7d?.price || []}
                  isPositive={token.price_change_percentage_24h >= 0}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
