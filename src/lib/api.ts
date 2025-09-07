import type { Token, CoinGeckoResponse } from "./types"

const COINGECKO_API_BASE = "https://api.coingecko.com/api/v3"

export async function fetchTrendingTokens(): Promise<Token[]> {
  try {
    const response = await fetch(`${COINGECKO_API_BASE}/search/trending`)
    const data: CoinGeckoResponse = await response.json()

    // Get detailed info for trending tokens
    const coinIds = data.coins
      .slice(0, 10)
      .map((coin) => coin.item.id)
      .join(",")
    return fetchTokensByIds(coinIds)
  } catch (error) {
    console.error("Error fetching trending tokens:", error)
    return []
  }
}

export async function fetchTokensByIds(ids: string): Promise<Token[]> {
  try {
    const response = await fetch(
      `${COINGECKO_API_BASE}/coins/markets?vs_currency=usd&ids=${ids}&order=market_cap_desc&per_page=100&page=1&sparkline=true&price_change_percentage=24h`,
    )
    return await response.json()
  } catch (error) {
    console.error("Error fetching tokens by IDs:", error)
    return []
  }
}

export async function searchTokens(query: string): Promise<Token[]> {
  try {
    const response = await fetch(
      `${COINGECKO_API_BASE}/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=50&page=1&sparkline=true&price_change_percentage=24h&ids=${query}`,
    )

    if (!response.ok) {
      // If direct ID search fails, try search endpoint
      const searchResponse = await fetch(`${COINGECKO_API_BASE}/search?query=${query}`)
      const searchData = await searchResponse.json()

      if (searchData.coins && searchData.coins.length > 0) {
        const coinIds = searchData.coins
          .slice(0, 20)
          .map((coin: any) => coin.id)
          .join(",")
        return fetchTokensByIds(coinIds)
      }
    }

    return await response.json()
  } catch (error) {
    console.error("Error searching tokens:", error)
    return []
  }
}
