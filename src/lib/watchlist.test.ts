import { describe, expect, it } from 'vitest';
import type { WatchlistItem } from '../types';
import {
  buildPerformanceMarks,
  evaluatePriceMovement,
  formatPrice,
  toYahooSymbol,
} from './watchlist';

const sap: WatchlistItem = {
  id: 'DE:SAP',
  name: 'SAP',
  ticker: 'SAP',
  exchange: 'DE',
  thresholdPercent: 5,
  anchorPrice: 100,
  currentPrice: 100,
  gains: 0,
  losses: 0,
};

describe('evaluatePriceMovement', () => {
  it('aktualisiert den Kurs ohne Alert innerhalb der Schwelle', () => {
    const result = evaluatePriceMovement(sap, 104);

    expect(result.alert).toBeUndefined();
    expect(result.item.currentPrice).toBe(104);
    expect(result.item.anchorPrice).toBe(100);
    expect(result.item.gains).toBe(0);
    expect(result.item.losses).toBe(0);
  });

  it('zählt einen Gewinn und verwendet den erreichten Kurs als neuen Startwert', () => {
    const first = evaluatePriceMovement(sap, 106);

    expect(first.alert?.direction).toBe('gain');
    expect(first.item.gains).toBe(1);
    expect(first.item.anchorPrice).toBe(106);

    const second = evaluatePriceMovement(first.item, 112);

    expect(second.alert?.direction).toBe('gain');
    expect(second.item.gains).toBe(2);
    expect(second.item.anchorPrice).toBe(112);
  });

  it('zählt einen Verlust und verwendet den erreichten Kurs als neuen Startwert', () => {
    const first = evaluatePriceMovement(sap, 94);

    expect(first.alert?.direction).toBe('loss');
    expect(first.item.losses).toBe(1);
    expect(first.item.anchorPrice).toBe(94);

    const second = evaluatePriceMovement(first.item, 89);

    expect(second.alert?.direction).toBe('loss');
    expect(second.item.losses).toBe(2);
    expect(second.item.anchorPrice).toBe(89);
  });

  it('ignoriert ungültige Kurswerte', () => {
    const result = evaluatePriceMovement(sap, Number.NaN);

    expect(result).toEqual({ item: sap });
  });
});

describe('buildPerformanceMarks', () => {
  it('alterniert Sterne und Apostrophe', () => {
    expect(buildPerformanceMarks(3, 1)).toEqual(['*', "'", '*', '*']);
    expect(buildPerformanceMarks(1, 3)).toEqual(['*', "'", "'", "'"]);
  });

  it('zeigt nur Verluste als Apostrophe', () => {
    expect(buildPerformanceMarks(0, 2)).toEqual(["'", "'"]);
  });
});

describe('formatPrice und toYahooSymbol', () => {
  it('formatiert deutsche und US-Kurse', () => {
    expect(formatPrice(189.7, 'DE')).toBe('189,70 €');
    expect(formatPrice(344.54, 'US')).toBe('344,54 $');
  });

  it('ergänzt das deutsche Börsensuffix', () => {
    expect(toYahooSymbol('SAP', 'DE')).toBe('SAP.DE');
    expect(toYahooSymbol('AAPL', 'US')).toBe('AAPL');
  });
});
