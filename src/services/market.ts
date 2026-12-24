import { XMLParser } from 'fast-xml-parser';
import { toYahooSymbol } from '../lib/watchlist';
import type { NewsArticle, WatchlistItem } from '../types';

interface YahooChartResponse {
  chart?: {
    result?: Array<{
      meta?: {
        regularMarketPrice?: number;
      };
    }>;
  };
}

interface RssSource {
  '#text'?: string;
}

interface RssItem {
  title?: string;
  link?: string;
  pubDate?: string;
  source?: string | RssSource;
}

interface RssResponse {
  rss?: {
    channel?: {
      item?: RssItem | RssItem[];
    };
  };
}

export async function fetchCurrentPrice(
  item: Pick<WatchlistItem, 'ticker' | 'exchange'>,
): Promise<number> {
  const symbol = toYahooSymbol(item.ticker, item.exchange);
  const url = `https://query2.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?interval=1d&range=1d`;
  const response = await fetch(url, {
    headers: { Accept: 'application/json' },
  });

  if (!response.ok) {
    throw new Error(`Kursabfrage fehlgeschlagen (HTTP ${response.status}).`);
  }

  const data = (await response.json()) as YahooChartResponse;
  const price = data.chart?.result?.[0]?.meta?.regularMarketPrice;

  if (typeof price !== 'number' || !Number.isFinite(price)) {
    throw new Error(`Kein aktueller Kurs für ${symbol} gefunden.`);
  }

  return price;
}

export async function fetchNews(
  item: Pick<WatchlistItem, 'ticker' | 'exchange'>,
): Promise<NewsArticle[]> {
  const query = `${item.ticker} ${item.exchange === 'DE' ? 'Xetra' : 'Aktie'}`;
  const url = `https://news.google.com/rss/search?q=${encodeURIComponent(query)}&hl=de&gl=DE&ceid=DE:de`;
  const response = await fetch(url, {
    headers: { Accept: 'application/rss+xml, application/xml, text/xml' },
  });

  if (!response.ok) {
    throw new Error(`Newsabfrage fehlgeschlagen (HTTP ${response.status}).`);
  }

  const xml = await response.text();
  const parser = new XMLParser({ ignoreAttributes: false });
  const data = parser.parse(xml) as RssResponse;
  const channelItems = data.rss?.channel?.item;
  const entries = Array.isArray(channelItems)
    ? channelItems
    : channelItems
      ? [channelItems]
      : [];

  return entries.flatMap((entry, index) => {
    const title = typeof entry.title === 'string' ? entry.title : '';
    const link = typeof entry.link === 'string' ? entry.link : '';
    if (!title || !link) {
      return [];
    }

    const publisher =
      typeof entry.source === 'string'
        ? entry.source
        : entry.source?.['#text'];

    return [
      {
        id: `${item.exchange}-${item.ticker}-${index}`,
        ticker: item.ticker,
        title,
        publisher: publisher || 'Google News',
        publishedAt: entry.pubDate ?? '',
        url: link,
      },
    ];
  });
}
