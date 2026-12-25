import { afterEach, describe, expect, it, vi } from 'vitest';
import type { VercelRequest, VercelResponse } from './vercel';
import handler from './quote';

const originalApiKey = process.env.TWELVE_DATA_API_KEY;

function createRequest(query: Record<string, string>): VercelRequest {
  return { method: 'GET', query } as VercelRequest;
}

function createResponse() {
  const json = vi.fn();
  const status = vi.fn().mockReturnValue({ json });
  const setHeader = vi.fn();
  const res = { status, json, setHeader } as unknown as VercelResponse;
  return { res, status, json, setHeader };
}

afterEach(() => {
  vi.unstubAllGlobals();
  if (originalApiKey === undefined) {
    delete process.env.TWELVE_DATA_API_KEY;
  } else {
    process.env.TWELVE_DATA_API_KEY = originalApiKey;
  }
});

describe('quote handler', () => {
  it('liefert einen Twelve-Data-Kurs', async () => {
    process.env.TWELVE_DATA_API_KEY = 'test-key';
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ close: '345.67' }),
    });
    vi.stubGlobal('fetch', fetchMock);
    const { res, status, json } = createResponse();

    await handler(createRequest({ symbol: 'AAPL' }), res);

    expect(status).toHaveBeenCalledWith(200);
    expect(json).toHaveBeenCalledWith({ price: 345.67 });
    const url = fetchMock.mock.calls[0][0] as URL;
    expect(url.searchParams.get('symbol')).toBe('AAPL');
    expect(url.searchParams.get('apikey')).toBe('test-key');
  });

  it('übergibt die Börse für deutsche Aktien', async () => {
    process.env.TWELVE_DATA_API_KEY = 'test-key';
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ close: '189.72' }),
    });
    vi.stubGlobal('fetch', fetchMock);
    const { res } = createResponse();

    await handler(createRequest({ symbol: 'SAP', exchange: 'XETRA' }), res);

    const url = fetchMock.mock.calls[0][0] as URL;
    expect(url.searchParams.get('symbol')).toBe('SAP');
    expect(url.searchParams.get('exchange')).toBe('XETRA');
  });

  it('meldet einen fehlenden API-Schlüssel', async () => {
    delete process.env.TWELVE_DATA_API_KEY;
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    const { res, status, json } = createResponse();

    await handler(createRequest({ symbol: 'AAPL' }), res);

    expect(status).toHaveBeenCalledWith(500);
    expect(json).toHaveBeenCalledWith({
      error: 'TWELVE_DATA_API_KEY ist nicht konfiguriert.',
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('validiert das Aktien-Symbol', async () => {
    process.env.TWELVE_DATA_API_KEY = 'test-key';
    const { res, status } = createResponse();

    await handler(createRequest({ symbol: '<script>' }), res);

    expect(status).toHaveBeenCalledWith(400);
  });
});
