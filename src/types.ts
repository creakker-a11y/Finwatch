export type Exchange = 'DE' | 'US';

export type AlertDirection = 'gain' | 'loss';

export interface WatchlistItem {
  id: string;
  name: string;
  ticker: string;
  exchange: Exchange;
  thresholdPercent: number;
  anchorPrice: number;
  currentPrice: number;
  gains: number;
  losses: number;
}

export interface NewStockInput {
  name: string;
  ticker: string;
  exchange: Exchange;
  thresholdPercent: number;
}

export interface PriceAlert {
  item: WatchlistItem;
  direction: AlertDirection;
  price: number;
  thresholdPercent: number;
}

export interface QuoteUpdate {
  item: WatchlistItem;
  alert?: PriceAlert;
}

export interface NewsArticle {
  id: string;
  ticker: string;
  title: string;
  publisher: string;
  publishedAt: string;
  url: string;
}
