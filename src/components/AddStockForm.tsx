import { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import type { Exchange, NewStockInput } from '../types';

interface AddStockFormProps {
  onCancel: () => void;
  onSubmit: (input: NewStockInput) => Promise<void>;
}

export function AddStockForm({ onCancel, onSubmit }: AddStockFormProps) {
  const [name, setName] = useState('');
  const [ticker, setTicker] = useState('');
  const [exchange, setExchange] = useState<Exchange>('DE');
  const [threshold, setThreshold] = useState('5');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    const thresholdPercent = Number(threshold.replace(',', '.'));

    if (!name.trim() || !ticker.trim()) {
      setError('Bitte Name und Ticker angeben.');
      return;
    }
    if (
      !Number.isFinite(thresholdPercent) ||
      thresholdPercent <= 0 ||
      thresholdPercent > 100
    ) {
      setError('Bitte einen Prozentwert zwischen 0 und 100 angeben.');
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      await onSubmit({
        name: name.trim(),
        ticker: ticker.trim().toUpperCase(),
        exchange,
        thresholdPercent,
      });
      onCancel();
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : 'Aktie konnte nicht hinzugefügt werden.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Aktie hinzufügen</Text>
      <TextInput
        style={styles.input}
        placeholder="Name, z. B. SAP"
        value={name}
        onChangeText={setName}
        editable={!submitting}
      />
      <TextInput
        style={styles.input}
        placeholder="Ticker, z. B. SAP oder AAPL"
        value={ticker}
        onChangeText={setTicker}
        autoCapitalize="characters"
        editable={!submitting}
      />
      <View style={styles.exchangeRow}>
        {(['DE', 'US'] as Exchange[]).map((option) => (
          <Pressable
            key={option}
            style={[
              styles.exchangeButton,
              exchange === option && styles.exchangeButtonActive,
            ]}
            onPress={() => setExchange(option)}
            disabled={submitting}
          >
            <Text
              style={
                exchange === option
                  ? styles.exchangeTextActive
                  : styles.exchangeText
              }
            >
              {option === 'DE' ? 'Deutschland' : 'USA'}
            </Text>
          </Pressable>
        ))}
      </View>
      <TextInput
        style={styles.input}
        placeholder="Prozent-Schwelle, z. B. 5"
        value={threshold}
        onChangeText={setThreshold}
        keyboardType="decimal-pad"
        editable={!submitting}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <View style={styles.actions}>
        <Pressable style={styles.cancelButton} onPress={onCancel} disabled={submitting}>
          <Text style={styles.cancelText}>Abbrechen</Text>
        </Pressable>
        <Pressable
          style={[styles.submitButton, submitting && styles.disabled]}
          onPress={() => void submit()}
          disabled={submitting}
        >
          {submitting ? (
            <ActivityIndicator color="#ffffff" />
          ) : (
            <Text style={styles.submitText}>Hinzufügen</Text>
          )}
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    backgroundColor: '#ffffff',
    padding: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#dbe1ea',
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
    color: '#172033',
  },
  input: {
    borderWidth: 1,
    borderColor: '#cbd3df',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 10,
    backgroundColor: '#ffffff',
    color: '#172033',
  },
  exchangeRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  exchangeButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#cbd3df',
    alignItems: 'center',
  },
  exchangeButtonActive: {
    backgroundColor: '#1f5eff',
    borderColor: '#1f5eff',
  },
  exchangeText: {
    color: '#172033',
  },
  exchangeTextActive: {
    color: '#ffffff',
    fontWeight: '600',
  },
  error: {
    color: '#b42318',
    marginBottom: 10,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
  },
  cancelButton: {
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  cancelText: {
    color: '#475467',
  },
  submitButton: {
    backgroundColor: '#1f5eff',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    minWidth: 110,
    alignItems: 'center',
  },
  submitText: {
    color: '#ffffff',
    fontWeight: '600',
  },
  disabled: {
    opacity: 0.6,
  },
});
