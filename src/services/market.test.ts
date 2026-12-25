import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchCurrentPrice, fetchNews } from './market';

const originalApiUrl = process.env.EXPO_PUBLIC_API_URL;

beforeEach(() => {
  process.env.EXPO_PUBLIC_API_URL = 'https://backend.example';
});

afterEach(() => {
  vi.unstubAllGlobals();
  if (originalApiUrl === undefined) {
    delete process.env.EXPO_PUBLIC_API_URL;
  } else {
    process.env.EXPO_PUBLIC_API_URL = originalApiUrl;
  }
});

describe('fetchCurrentPrice', () => {
  it('lädt den aktuellen Kurs über das Backend', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ price: 189.72 }),
    });
    vi.stubGlobal('fetch', fetchMock);

    await expect(
      fetchCurrentPrice({ ticker: 'SAP', exchange: 'DE' }),
    ).resolves.toBe(189.72);
    expect(fetchMock.mock.calls[0][0]).toBe(
      'https://backend.example/api/quote?symbol=SAP&exchange=XETRA',
    );
  });

  it('fragt US-Aktien ohne Börsensuffix ab', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ price: 345.67 }),
    });
    vi.stubGlobal('fetch', fetchMock);

    await fetchCurrentPrice({ ticker: 'AAPL', exchange: 'US' });

    expect(fetchMock.mock.calls[0][0]).toBe(
      'https://backend.example/api/quote?symbol=AAPL',
    );
  });

  it('meldet einen fehlenden Kurs', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({}),
      }),
    );

    await expect(
      fetchCurrentPrice({ ticker: 'AAPL', exchange: 'US' }),
    ).rejects.toThrow('Kein aktueller Kurs');
  });
});

describe('fetchNews', () => {
  it('parst RSS-News mit Publisher und Link', async () => {
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
      <rss version="2.0">
        <channel>
          <item>
            <title>Apple News</title>
            <link>https://news.google.com/rss/articles/example</link>
            <pubDate>Thu, 24 Dec 2026 12:00:00 GMT</pubDate>
            <source url="https://publisher.example">Example Publisher</source>
          </item>
        </channel>
      </rss>`;
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        text: async () => xml,
      }),
    );

    const articles = await fetchNews({ ticker: 'AAPL', exchange: 'US' });

    expect(articles).toHaveLength(1);
    expect(articles[0]).toMatchObject({
      ticker: 'AAPL',
      title: 'Apple News',
      publisher: 'Example Publisher',
      url: 'https://news.google.com/rss/articles/example',
    });
  });
});
