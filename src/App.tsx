"use client"

import { useState, useEffect } from "react"
import { Plus } from "lucide-react"
import { usePortfolioStore } from "./stores/store"
import { PortfolioChart } from "./components/portfolio-chart"
import { WatchlistTable } from "./components/watchlist-table"
import { AddTokenModal } from "./components/add-token-modal"
import { WalletConnectButton } from "./components/wallet-connect-button"
import { fetchTrendingTokens } from "./lib/api"

export default function HomePage() {
  const [isAddTokenModalOpen, setIsAddTokenModalOpen] = useState(false)
  const { watchlist, getPortfolioTotal, lastUpdated, addToWatchlist } = usePortfolioStore()
  const [isLoading, setIsLoading] = useState(true)

  const portfolioTotal = getPortfolioTotal()

  useEffect(() => {
    const loadSampleData = async () => {
      if (watchlist.length === 0) {
        try {
          const trendingTokens = await fetchTrendingTokens()
          if (trendingTokens.length > 0) {
            const sampleTokens = trendingTokens.slice(0, 6).map((token, index) => ({
              ...token,
              holdings: [0.05, 2.5, 2.5, 0.05, 2.5, 15][index] || 0,
            }))

            addToWatchlist(sampleTokens.map(({ holdings, ...token }) => token))

            setTimeout(() => {
              sampleTokens.forEach((token) => {
                usePortfolioStore.getState().updateHoldings(token.id, token.holdings)
              })
            }, 100)
          }
        } catch (error) {
          console.error("Error loading sample data:", error)
        }
      }
      setIsLoading(false)
    }

    loadSampleData()
  }, [])

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-green-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-400">Loading portfolio...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-900">
      {/* Header */}
      <header className="border-b border-gray-700">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center">
                <div className="w-4 h-4 bg-white rounded-sm" />
              </div>
              <h1 className="text-xl font-bold text-white">Token Portfolio</h1>
            </div>
            <WalletConnectButton />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Portfolio Total */}
          <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
            <div className="space-y-4">
              <h2 className="text-sm text-gray-400">Portfolio Total</h2>
              <div className="text-4xl font-bold text-white">
                ${portfolioTotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
              <p className="text-sm text-gray-400">Last updated: {lastUpdated}</p>
            </div>
          </div>

          {/* Portfolio Chart */}
          <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
            <div className="space-y-4">
              <h2 className="text-sm text-gray-400">Portfolio Total</h2>
              <PortfolioChart />
            </div>
          </div>
        </div>

        {/* Watchlist Section */}
        <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <div className="w-5 h-5 text-green-500">★</div>
              <h2 className="text-lg font-semibold text-white">Watchlist</h2>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setIsAddTokenModalOpen(true)}
                className="flex items-center gap-2 px-4 py-2 text-sm bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
              >
                <Plus className="w-4 h-4" />
                Add Token
              </button>
            </div>
          </div>

          <WatchlistTable />

          {/* Pagination */}
          <div className="flex items-center justify-between mt-4">
            <p className="text-sm text-gray-400">
              1 — {Math.min(10, watchlist.length)} of {watchlist.length} results
            </p>
            <div className="flex gap-2">
              <button
                disabled
                className="px-3 py-1 text-sm border border-gray-600 rounded text-gray-500 cursor-not-allowed"
              >
                Prev
              </button>
              <button
                disabled={watchlist.length <= 10}
                className="px-3 py-1 text-sm border border-gray-600 rounded text-gray-500 cursor-not-allowed disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </main>

      <AddTokenModal open={isAddTokenModalOpen} onOpenChange={setIsAddTokenModalOpen} />
    </div>
  )
}
