import { useState } from 'react';
import {
  Alert,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  buildPerformanceMarks,
  formatPrice,
  MAX_WATCHLIST_ITEMS,
} from '../lib/watchlist';
import type { NewStockInput, WatchlistItem } from '../types';
import { AddStockForm } from './AddStockForm';

interface WatchlistScreenProps {
  items: WatchlistItem[];
  refreshing: boolean;
  onAdd: (input: NewStockInput) => Promise<void>;
  onRefresh: () => Promise<void>;
  onOpenNews: (ticker: string) => void;
  onRemove: (id: string) => void;
}

export function WatchlistScreen({
  items,
  refreshing,
  onAdd,
  onRefresh,
  onOpenNews,
  onRemove,
}: WatchlistScreenProps) {
  const [showForm, setShowForm] = useState(false);

  const confirmRemove = (item: WatchlistItem) => {
    Alert.alert(
      'Aktie entfernen',
      `${item.name} aus der Watchlist entfernen?`,
      [
        { text: 'Abbrechen', style: 'cancel' },
        {
          text: 'Entfernen',
          style: 'destructive',
          onPress: () => onRemove(item.id),
        },
      ],
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Watchlist</Text>
          <Text style={styles.count}>
            {items.length}/{MAX_WATCHLIST_ITEMS}
          </Text>
        </View>
        <Pressable
          style={styles.addButton}
          onPress={() => setShowForm((visible) => !visible)}
          disabled={items.length >= MAX_WATCHLIST_ITEMS && !showForm}
        >
          <Text style={styles.addButtonText}>
            {showForm
              ? 'Schließen'
              : items.length >= MAX_WATCHLIST_ITEMS
                ? 'Maximum erreicht'
                : 'Aktie hinzufügen'}
          </Text>
        </Pressable>
      </View>
      {showForm ? (
        <AddStockForm
          onCancel={() => setShowForm(false)}
          onSubmit={onAdd}
        />
      ) : null}
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              void onRefresh();
            }}
          />
        }
        renderItem={({ item }) => (
          <Pressable
            style={styles.row}
            onPress={() => onOpenNews(item.ticker)}
            onLongPress={() => confirmRemove(item)}
          >
            <Text style={styles.name}>{item.name}</Text>
            <Text style={styles.price}>
              {formatPrice(item.currentPrice, item.exchange)}
            </Text>
            <Text style={styles.marks}>
              {buildPerformanceMarks(item.gains, item.losses).join(' ')}
            </Text>
          </Pressable>
        )}
        ListEmptyComponent={
          <Text style={styles.empty}>Noch keine Aktien hinzugefügt.</Text>
        }
        contentContainerStyle={items.length === 0 ? styles.emptyList : undefined}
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
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: '#ffffff',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#172033',
  },
  count: {
    color: '#667085',
    marginTop: 2,
  },
  addButton: {
    backgroundColor: '#1f5eff',
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 8,
  },
  addButtonText: {
    color: '#ffffff',
    fontWeight: '600',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: '#ffffff',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#dbe1ea',
  },
  name: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#172033',
  },
  price: {
    width: 92,
    textAlign: 'right',
    fontSize: 16,
    color: '#172033',
  },
  marks: {
    width: 96,
    marginLeft: 10,
    textAlign: 'right',
    fontSize: 18,
    color: '#1f5eff',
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
