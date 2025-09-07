export interface Token {
  id: string
  symbol: string
  name: string
  image: string
  current_price: number
  price_change_percentage_24h: number
  sparkline_in_7d?: {
    price: number[]
  }
  market_cap_rank?: number
}

export interface WatchlistToken extends Token {
  holdings: number
  value: number
}

export interface PortfolioData {
  total: number
  lastUpdated: string
  tokens: WatchlistToken[]
}

export interface TrendingToken {
  item: {
    id: string
    coin_id: number
    name: string
    symbol: string
    market_cap_rank: number
    thumb: string
    small: string
    large: string
    slug: string
    price_btc: number
    score: number
  }
}

export interface CoinGeckoResponse {
  coins: TrendingToken[]
}
