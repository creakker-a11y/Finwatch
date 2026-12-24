import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchCurrentPrice, fetchNews } from './market';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('fetchCurrentPrice', () => {
  it('lädt den aktuellen Kurs für eine deutsche Aktie', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        chart: {
          result: [{ meta: { regularMarketPrice: 189.72 } }],
        },
      }),
    });
    vi.stubGlobal('fetch', fetchMock);

    await expect(
      fetchCurrentPrice({ ticker: 'SAP', exchange: 'DE' }),
    ).resolves.toBe(189.72);
    expect(fetchMock.mock.calls[0][0]).toContain('SAP.DE');
  });

  it('meldet einen fehlenden Kurs', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ chart: { result: [] } }),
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
