import AsyncStorage from '@react-native-async-storage/async-storage';
import type { WatchlistItem } from '../types';

const STORAGE_KEY = '@finwatch/watchlist/v1';

export async function loadWatchlist(): Promise<WatchlistItem[]> {
  const value = await AsyncStorage.getItem(STORAGE_KEY);
  if (!value) {
    return [];
  }

  const parsed: unknown = JSON.parse(value);
  return Array.isArray(parsed) ? (parsed as WatchlistItem[]) : [];
}

export async function saveWatchlist(items: WatchlistItem[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}
