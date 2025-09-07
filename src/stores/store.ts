import { create } from "zustand"
import { persist } from "zustand/middleware"
import type { WatchlistToken, Token } from "../lib/types"

interface PortfolioStore {
  watchlist: WatchlistToken[]
  lastUpdated: string

  // Actions
  addToWatchlist: (tokens: Token[]) => void
  removeFromWatchlist: (tokenId: string) => void
  updateHoldings: (tokenId: string, holdings: number) => void
  updatePrices: (tokens: Token[]) => void
  getPortfolioTotal: () => number
}

export const usePortfolioStore = create<PortfolioStore>()(
  persist(
    (set, get) => ({
      watchlist: [],
      lastUpdated: new Date().toLocaleString(),

      addToWatchlist: (tokens: Token[]) => {
        const currentWatchlist = get().watchlist
        const newTokens = tokens
          .filter((token) => !currentWatchlist.find((w) => w.id === token.id))
          .map((token) => ({
            ...token,
            holdings: 0,
            value: 0,
          }))

        set({
          watchlist: [...currentWatchlist, ...newTokens],
          lastUpdated: new Date().toLocaleString(),
        })
      },

      removeFromWatchlist: (tokenId: string) => {
        set((state) => ({
          watchlist: state.watchlist.filter((token) => token.id !== tokenId),
          lastUpdated: new Date().toLocaleString(),
        }))
      },

      updateHoldings: (tokenId: string, holdings: number) => {
        set((state) => ({
          watchlist: state.watchlist.map((token) =>
            token.id === tokenId ? { ...token, holdings, value: holdings * token.current_price } : token,
          ),
          lastUpdated: new Date().toLocaleString(),
        }))
      },

      updatePrices: (tokens: Token[]) => {
        set((state) => ({
          watchlist: state.watchlist.map((watchlistToken) => {
            const updatedToken = tokens.find((t) => t.id === watchlistToken.id)
            if (updatedToken) {
              return {
                ...watchlistToken,
                ...updatedToken,
                value: watchlistToken.holdings * updatedToken.current_price,
              }
            }
            return watchlistToken
          }),
          lastUpdated: new Date().toLocaleString(),
        }))
      },

      getPortfolioTotal: () => {
        const { watchlist } = get()
        return watchlist.reduce((total, token) => total + token.value, 0)
      },
    }),
    {
      name: "portfolio-storage",
      partialize: (state) => ({
        watchlist: state.watchlist,
        lastUpdated: state.lastUpdated,
      }),
    },
  ),
)
