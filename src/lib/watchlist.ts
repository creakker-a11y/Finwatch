import type { Exchange, QuoteUpdate, WatchlistItem } from '../types';

export const MAX_WATCHLIST_ITEMS = 20;

export function toYahooSymbol(ticker: string, exchange: Exchange): string {
  return exchange === 'DE' ? `${ticker}.DE` : ticker;
}

export function formatPrice(price: number, exchange: Exchange): string {
  const value = price.toFixed(2).replace('.', ',');
  return `${value} ${exchange === 'DE' ? '€' : '$'}`;
}

export function buildPerformanceMarks(gains: number, losses: number): string[] {
  const marks: string[] = [];
  const count = Math.max(gains, losses);

  for (let index = 0; index < count; index += 1) {
    if (index < gains) {
      marks.push('*');
    }
    if (index < losses) {
      marks.push("'");
    }
  }

  return marks;
}

export function evaluatePriceMovement(
  item: WatchlistItem,
  currentPrice: number,
): QuoteUpdate {
  if (!Number.isFinite(currentPrice) || currentPrice <= 0) {
    return { item };
  }

  const updatedItem: WatchlistItem = { ...item, currentPrice };
  const threshold = item.thresholdPercent / 100;
  const upperTarget = item.anchorPrice * (1 + threshold);
  const lowerTarget = item.anchorPrice * (1 - threshold);

  if (currentPrice >= upperTarget) {
    const nextItem: WatchlistItem = {
      ...updatedItem,
      anchorPrice: currentPrice,
      gains: item.gains + 1,
    };

    return {
      item: nextItem,
      alert: {
        item: nextItem,
        direction: 'gain',
        price: currentPrice,
        thresholdPercent: item.thresholdPercent,
      },
    };
  }

  if (currentPrice <= lowerTarget) {
    const nextItem: WatchlistItem = {
      ...updatedItem,
      anchorPrice: currentPrice,
      losses: item.losses + 1,
    };

    return {
      item: nextItem,
      alert: {
        item: nextItem,
        direction: 'loss',
        price: currentPrice,
        thresholdPercent: item.thresholdPercent,
      },
    };
  }

  return { item: updatedItem };
}
