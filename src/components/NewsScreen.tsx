import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Linking,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { fetchNews } from '../services/market';
import type { NewsArticle, WatchlistItem } from '../types';

interface NewsScreenProps {
  items: WatchlistItem[];
  selectedTicker: string | null;
  onClearFilter: () => void;
}

function formatNewsDate(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleString('de-DE');
}

export function NewsScreen({
  items,
  selectedTicker,
  onClearFilter,
}: NewsScreenProps) {
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const { width } = useWindowDimensions();
  const columns = width >= 800 ? 2 : 1;

  useEffect(() => {
    let active = true;

    const load = async () => {
      if (items.length === 0) {
        setArticles([]);
        setLoading(false);
        setError(null);
        return;
      }

      setLoading(true);
      setError(null);
      const results = await Promise.allSettled(items.map((item) => fetchNews(item)));
      if (!active) {
        return;
      }

      setArticles(
        results.flatMap((result) =>
          result.status === 'fulfilled' ? result.value : [],
        ),
      );
      setLoading(false);
      if (results.every((result) => result.status === 'rejected')) {
        setError('News konnten nicht geladen werden.');
      }
    };

    void load();
    return () => {
      active = false;
    };
  }, [items, reloadKey]);

  const visibleArticles = articles
    .filter((article) => !selectedTicker || article.ticker === selectedTicker)
    .sort(
      (first, second) =>
        Date.parse(second.publishedAt) - Date.parse(first.publishedAt),
    );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={styles.title}>News</Text>
          {selectedTicker ? (
            <Text style={styles.filter}>Filter: {selectedTicker}</Text>
          ) : null}
        </View>
        {selectedTicker ? (
          <Pressable onPress={onClearFilter} style={styles.action}>
            <Text style={styles.actionText}>Alle</Text>
          </Pressable>
        ) : null}
        <Pressable
          onPress={() => setReloadKey((key) => key + 1)}
          style={styles.action}
        >
          <Text style={styles.actionText}>Aktualisieren</Text>
        </Pressable>
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <FlatList
        key={columns}
        data={visibleArticles}
        keyExtractor={(article) => article.id}
        numColumns={columns}
        columnWrapperStyle={columns > 1 ? styles.columnWrapper : undefined}
        renderItem={({ item }) => (
          <Pressable
            style={[styles.article, columns > 1 && styles.articleColumn]}
            onPress={() => {
              Linking.openURL(item.url).catch(() => {
                setError('Der News-Link konnte nicht geöffnet werden.');
              });
            }}
          >
            <Text style={styles.articleTitle}>{item.title}</Text>
            <Text style={styles.meta}>
              {item.publisher}
              {formatNewsDate(item.publishedAt)
                ? ` · ${formatNewsDate(item.publishedAt)}`
                : ''}
            </Text>
          </Pressable>
        )}
        ListEmptyComponent={
          loading ? (
            <ActivityIndicator style={styles.loader} />
          ) : (
            <Text style={styles.empty}>
              {items.length === 0
                ? 'Füge zuerst Aktien zur Watchlist hinzu.'
                : 'Keine News gefunden.'}
            </Text>
          )
        }
        contentContainerStyle={
          visibleArticles.length === 0 ? styles.emptyList : undefined
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: '#ffffff',
    gap: 12,
  },
  headerText: {
    flex: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#172033',
  },
  filter: {
    color: '#667085',
    marginTop: 2,
  },
  action: {
    paddingVertical: 6,
  },
  actionText: {
    color: '#1f5eff',
    fontWeight: '600',
  },
  error: {
    color: '#b42318',
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  article: {
    backgroundColor: '#ffffff',
    marginHorizontal: 8,
    marginVertical: 6,
    padding: 16,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#dbe1ea',
  },
  articleColumn: {
    flex: 1,
  },
  columnWrapper: {
    alignItems: 'stretch',
  },
  articleTitle: {
    fontSize: 16,
    lineHeight: 22,
    color: '#172033',
    fontWeight: '600',
  },
  meta: {
    color: '#667085',
    marginTop: 6,
  },
  loader: {
    marginTop: 32,
  },
  empty: {
    textAlign: 'center',
    color: '#667085',
    marginTop: 32,
  },
  emptyList: {
    flexGrow: 1,
  },
});
