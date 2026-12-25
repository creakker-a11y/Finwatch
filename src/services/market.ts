import { XMLParser } from 'fast-xml-parser';
import type { NewsArticle, WatchlistItem } from '../types';

interface QuoteResponse {
  price?: number | string;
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
  const apiBaseUrl = (process.env.EXPO_PUBLIC_API_URL ?? '').replace(/\/$/, '');
  const query = `symbol=${encodeURIComponent(item.ticker)}${
    item.exchange === 'DE' ? '&exchange=XETRA' : ''
  }`;
  const response = await fetch(`${apiBaseUrl}/api/quote?${query}`, {
    headers: { Accept: 'application/json' },
  });

  if (!response.ok) {
    throw new Error(`Kursabfrage fehlgeschlagen (HTTP ${response.status}).`);
  }

  const data = (await response.json()) as QuoteResponse;
  const price = Number(data.price);

  if (!Number.isFinite(price) || price <= 0) {
    throw new Error(`Kein aktueller Kurs für ${item.ticker} gefunden.`);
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
