import type { VercelRequest, VercelResponse } from './vercel';

interface TwelveDataQuote {
  close?: string;
  price?: string;
  status?: string;
  message?: string;
}

const SYMBOL_PATTERN = /^[A-Z0-9.-]{1,20}$/;
const EXCHANGE_PATTERN = /^[A-Z0-9_-]{1,30}$/;

function queryValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function handler(
  req: VercelRequest,
  res: VercelResponse,
): Promise<void> {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    res.status(405).json({ error: 'Methode nicht erlaubt.' });
    return;
  }

  const apiKey = process.env.TWELVE_DATA_API_KEY;
  if (!apiKey) {
    res.status(500).json({ error: 'TWELVE_DATA_API_KEY ist nicht konfiguriert.' });
    return;
  }

  const symbol = queryValue(req.query.symbol)?.trim().toUpperCase();
  const exchange = queryValue(req.query.exchange)?.trim().toUpperCase();

  if (!symbol || !SYMBOL_PATTERN.test(symbol)) {
    res.status(400).json({ error: 'Ungültiges Aktien-Symbol.' });
    return;
  }
  if (exchange && !EXCHANGE_PATTERN.test(exchange)) {
    res.status(400).json({ error: 'Ungültige Börsenangabe.' });
    return;
  }

  const url = new URL('https://api.twelvedata.com/quote');
  url.searchParams.set('symbol', symbol);
  if (exchange) {
    url.searchParams.set('exchange', exchange);
  }
  url.searchParams.set('apikey', apiKey);

  try {
    const response = await fetch(url, {
      headers: { Accept: 'application/json' },
    });
    const data = (await response.json()) as TwelveDataQuote;

    if (!response.ok || data.status === 'error') {
      const status = response.status === 429 ? 429 : 502;
      res.status(status).json({
        error: data.message || 'Twelve Data konnte den Kurs nicht liefern.',
      });
      return;
    }

    const price = Number(data.close ?? data.price);
    if (!Number.isFinite(price) || price <= 0) {
      res.status(502).json({
        error: 'Twelve Data hat keinen gültigen Kurs geliefert.',
      });
      return;
    }

    res.status(200).json({ price });
  } catch {
    res.status(502).json({ error: 'Twelve Data ist nicht erreichbar.' });
  }
}
