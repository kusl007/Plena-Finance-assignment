"use client"

import { useState, useEffect } from "react"
import { Search, TrendingUp, X } from "lucide-react"
import { usePortfolioStore } from "../stores/store"
import { fetchTrendingTokens, searchTokens } from "../lib/api"
import type { Token } from "../lib/types"

interface AddTokenModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function AddTokenModal({ open, onOpenChange }: AddTokenModalProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [trendingTokens, setTrendingTokens] = useState<Token[]>([])
  const [searchResults, setSearchResults] = useState<Token[]>([])
  const [selectedTokens, setSelectedTokens] = useState<Set<string>>(new Set())
  const [isLoading, setIsLoading] = useState(false)
  const [isSearching, setIsSearching] = useState(false)

  const { addToWatchlist, watchlist } = usePortfolioStore()

  // Load trending tokens on mount
  useEffect(() => {
    const loadTrending = async () => {
      setIsLoading(true)
      try {
        const trending = await fetchTrendingTokens()
        setTrendingTokens(trending)
      } catch (error) {
        console.error("Error loading trending tokens:", error)
      } finally {
        setIsLoading(false)
      }
    }

    if (open) {
      loadTrending()
    }
  }, [open])

  // Search tokens when query changes
  useEffect(() => {
    const searchDebounced = setTimeout(async () => {
      if (searchQuery.trim()) {
        setIsSearching(true)
        try {
          const results = await searchTokens(searchQuery)
          setSearchResults(results)
        } catch (error) {
          console.error("Error searching tokens:", error)
          setSearchResults([])
        } finally {
          setIsSearching(false)
        }
      } else {
        setSearchResults([])
      }
    }, 300)

    return () => clearTimeout(searchDebounced)
  }, [searchQuery])

  const handleTokenSelect = (tokenId: string, checked: boolean) => {
    const newSelected = new Set(selectedTokens)
    if (checked) {
      newSelected.add(tokenId)
    } else {
      newSelected.delete(tokenId)
    }
    setSelectedTokens(newSelected)
  }

  const handleAddToWatchlist = () => {
    const tokensToAdd = [...trendingTokens, ...searchResults].filter((token) => selectedTokens.has(token.id))

    if (tokensToAdd.length > 0) {
      addToWatchlist(tokensToAdd)
      setSelectedTokens(new Set())
      setSearchQuery("")
      setSearchResults([])
      onOpenChange(false)
    }
  }

  const displayTokens = searchQuery.trim() ? searchResults : trendingTokens
  const isTokenInWatchlist = (tokenId: string) => watchlist.some((token) => token.id === tokenId)

  if (!open) return null

  return (
    <>
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <div className="bg-gray-900 border border-gray-700 rounded-lg max-w-2xl w-full max-h-[80vh] flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-700">
            <h2 className="text-lg font-semibold text-white">Add Token</h2>
            <button onClick={() => onOpenChange(false)} className="text-gray-400 hover:text-white transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 overflow-hidden flex flex-col p-6">
            {/* Search Input */}
            <div className="relative mb-6">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search tokens (e.g., ETH, SOL)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-gray-800 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto">
              {!searchQuery.trim() && (
                <div className="mb-4">
                  <div className="flex items-center gap-2 mb-3">
                    <TrendingUp className="w-4 h-4 text-gray-400" />
                    <h3 className="text-sm font-medium text-gray-400">Trending</h3>
                  </div>
                </div>
              )}

              {isLoading || isSearching ? (
                <div className="flex items-center justify-center py-8">
                  <div className="w-6 h-6 border-2 border-green-500 border-t-transparent rounded-full animate-spin" />
                </div>
              ) : displayTokens.length === 0 ? (
                <div className="text-center py-8 text-gray-400">
                  {searchQuery.trim() ? "No tokens found" : "No trending tokens available"}
                </div>
              ) : (
                <div className="space-y-2">
                  {displayTokens.map((token) => {
                    const isInWatchlist = isTokenInWatchlist(token.id)
                    const isSelected = selectedTokens.has(token.id)

                    return (
                      <div
                        key={token.id}
                        className={`flex items-center justify-between p-3 rounded-lg border transition-colors ${
                          isSelected ? "border-green-500 bg-green-500/10" : "border-gray-700 hover:border-gray-600"
                        } ${isInWatchlist ? "opacity-50" : ""}`}
                      >
                        <div className="flex items-center gap-3 flex-1">
                          <img
                            src={token.image || "/placeholder.svg"}
                            alt={token.name}
                            className="w-10 h-10 rounded-full"
                          />
                          <div className="flex-1">
                            <div className="font-medium text-white">{token.name}</div>
                            <div className="text-sm text-gray-400">
                              {token.symbol.toUpperCase()}
                              {token.market_cap_rank && ` • Rank #${token.market_cap_rank}`}
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="font-medium text-white">
                              $
                              {token.current_price.toLocaleString(undefined, {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 6,
                              })}
                            </div>
                            {token.price_change_percentage_24h !== undefined && (
                              <div
                                className={`text-sm ${
                                  token.price_change_percentage_24h >= 0 ? "text-green-400" : "text-red-400"
                                }`}
                              >
                                {token.price_change_percentage_24h >= 0 ? "+" : ""}
                                {token.price_change_percentage_24h.toFixed(2)}%
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="ml-4">
                          {isInWatchlist ? (
                            <div className="w-5 h-5 rounded-full bg-green-500 flex items-center justify-center">
                              <div className="w-2 h-2 bg-white rounded-full" />
                            </div>
                          ) : (
                            <div className="flex items-center space-x-2">
                              <input
                                type="checkbox"
                                id={token.id}
                                checked={isSelected}
                                onChange={(e) => handleTokenSelect(token.id, e.target.checked)}
                                className="w-4 h-4 rounded border border-gray-600 bg-gray-800 text-green-500 focus:ring-2 focus:ring-green-500 focus:ring-offset-2 focus:ring-offset-gray-900"
                              />
                              <label htmlFor={token.id} className="sr-only">
                                Select {token.name}
                              </label>
                            </div>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="flex justify-end gap-3 p-6 border-t border-gray-700">
            <button
              onClick={() => onOpenChange(false)}
              className="px-4 py-2 text-sm border border-gray-600 rounded-md text-gray-300 hover:bg-gray-800 hover:text-white transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleAddToWatchlist}
              disabled={selectedTokens.size === 0}
              className="px-4 py-2 text-sm bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Add to Watchlist ({selectedTokens.size})
            </button>
          </div>
        </div>
      </div>
    </>
  )
}
