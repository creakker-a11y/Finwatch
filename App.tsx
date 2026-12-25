import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NewsScreen } from './src/components/NewsScreen';
import { WatchlistScreen } from './src/components/WatchlistScreen';
import {
  evaluatePriceMovement,
  MAX_WATCHLIST_ITEMS,
} from './src/lib/watchlist';
import { fetchCurrentPrice } from './src/services/market';
import {
  prepareNotifications,
  sendPriceAlert,
} from './src/services/notifications';
import { registerPwa } from './src/services/pwa';
import { loadWatchlist, saveWatchlist } from './src/services/storage';
import type {
  NewStockInput,
  QuoteUpdate,
  WatchlistItem,
} from './src/types';

type Tab = 'watchlist' | 'news';

export default function App() {
  const [items, setItems] = useState<WatchlistItem[]>([]);
  const itemsRef = useRef<WatchlistItem[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [tab, setTab] = useState<Tab>('watchlist');
  const [selectedTicker, setSelectedTicker] = useState<string | null>(null);

  const updateItems = useCallback((next: WatchlistItem[]) => {
    itemsRef.current = next;
    setItems(next);
  }, []);

  useEffect(() => {
    if (Platform.OS === 'web') {
      void registerPwa();
    }
  }, []);

  useEffect(() => {
    let active = true;

    const restore = async () => {
      try {
        const stored = await loadWatchlist();
        if (active) {
          updateItems(stored);
        }
      } catch {
      } finally {
        if (active) {
          setLoaded(true);
        }
      }
    };

    void restore();
    return () => {
      active = false;
    };
  }, [updateItems]);

  const refreshQuotes = useCallback(async () => {
    const snapshot = itemsRef.current;
    if (snapshot.length === 0) {
      return;
    }

    setRefreshing(true);
    try {
      const results = await Promise.all(
        snapshot.map(async (item): Promise<QuoteUpdate> => {
          try {
            const price = await fetchCurrentPrice(item);
            return evaluatePriceMovement(item, price);
          } catch {
            return { item };
          }
        }),
      );
      const next = results.map((result) => result.item);
      updateItems(next);

      try {
        await saveWatchlist(next);
      } catch {
      }

      for (const result of results) {
        if (result.alert) {
          try {
            await sendPriceAlert(result.alert);
          } catch {
          }
        }
      }
    } finally {
      setRefreshing(false);
    }
  }, [updateItems]);

  useEffect(() => {
    if (loaded) {
      void refreshQuotes();
    }
  }, [loaded, refreshQuotes]);

  const addItem = useCallback(
    async (input: NewStockInput) => {
      if (itemsRef.current.length >= MAX_WATCHLIST_ITEMS) {
        throw new Error('Die Watchlist ist auf 20 Aktien begrenzt.');
      }

      const rawTicker = input.ticker.trim().toUpperCase();
      const ticker =
        input.exchange === 'DE'
          ? rawTicker.replace(/\.DE$/, '')
          : rawTicker.replace(/\.US$/, '');

      if (!ticker || !input.name.trim()) {
        throw new Error('Bitte Name und Ticker angeben.');
      }
      if (
        itemsRef.current.some(
          (item) => item.ticker === ticker && item.exchange === input.exchange,
        )
      ) {
        throw new Error('Diese Aktie ist bereits in der Watchlist.');
      }

      try {
        await prepareNotifications();
      } catch {
      }

      const price = await fetchCurrentPrice({
        ticker,
        exchange: input.exchange,
      });
      const item: WatchlistItem = {
        id: `${input.exchange}:${ticker}`,
        name: input.name.trim(),
        ticker,
        exchange: input.exchange,
        thresholdPercent: input.thresholdPercent,
        anchorPrice: price,
        currentPrice: price,
        gains: 0,
        losses: 0,
      };
      const next = [...itemsRef.current, item];
      updateItems(next);

      try {
        await saveWatchlist(next);
      } catch {
      }
    },
    [updateItems],
  );

  const removeItem = useCallback(
    (id: string) => {
      const next = itemsRef.current.filter((item) => item.id !== id);
      updateItems(next);
      void saveWatchlist(next).catch(() => undefined);
    },
    [updateItems],
  );

  const openNews = useCallback((ticker: string) => {
    setSelectedTicker(ticker);
    setTab('news');
  }, []);

  const changeTab = (nextTab: Tab) => {
    setTab(nextTab);
    if (nextTab === 'news') {
      setSelectedTicker(null);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.appContainer}>
        <StatusBar style="dark" />
        <View style={styles.content}>
          {!loaded ? (
            <View style={styles.centered}>
              <ActivityIndicator size="large" color="#1f5eff" />
            </View>
          ) : tab === 'watchlist' ? (
            <WatchlistScreen
              items={items}
              refreshing={refreshing}
              onAdd={addItem}
              onRefresh={refreshQuotes}
              onOpenNews={openNews}
              onRemove={removeItem}
            />
          ) : (
            <NewsScreen
              items={items}
              selectedTicker={selectedTicker}
              onClearFilter={() => setSelectedTicker(null)}
            />
          )}
        </View>
        <View style={styles.tabBar}>
          <Pressable
            style={[
              styles.tabButton,
              tab === 'watchlist' && styles.tabButtonActive,
            ]}
            onPress={() => changeTab('watchlist')}
            accessibilityRole="button"
            accessibilityState={{ selected: tab === 'watchlist' }}
          >
            <Text
              style={[
                styles.tabText,
                tab === 'watchlist' && styles.tabTextActive,
              ]}
            >
              Watchlist
            </Text>
          </Pressable>
          <Pressable
            style={[styles.tabButton, tab === 'news' && styles.tabButtonActive]}
            onPress={() => changeTab('news')}
            accessibilityRole="button"
            accessibilityState={{ selected: tab === 'news' }}
          >
            <Text
              style={[styles.tabText, tab === 'news' && styles.tabTextActive]}
            >
              News
            </Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f5f7fb',
    alignItems: 'center',
  },
  appContainer: {
    flex: 1,
    width: '100%',
    maxWidth: 960,
    backgroundColor: '#f5f7fb',
  },
  content: {
    flex: 1,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#dbe1ea',
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
  },
  tabButtonActive: {
    backgroundColor: '#eaf0ff',
  },
  tabText: {
    color: '#667085',
    fontWeight: '600',
  },
  tabTextActive: {
    color: '#1f5eff',
  },
});
