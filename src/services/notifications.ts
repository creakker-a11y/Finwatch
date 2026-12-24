import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { formatPrice } from '../lib/watchlist';
import type { PriceAlert } from '../types';

if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

export async function prepareNotifications(): Promise<boolean> {
  if (Platform.OS === 'web') {
    return false;
  }

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('price-alerts', {
      name: 'Kursalerts',
      importance: Notifications.AndroidImportance.HIGH,
      sound: 'default',
    });
  }

  const current = await Notifications.getPermissionsAsync();
  if (current.granted) {
    return true;
  }

  const requested = await Notifications.requestPermissionsAsync();
  return requested.granted;
}

export async function sendPriceAlert(alert: PriceAlert): Promise<void> {
  if (Platform.OS === 'web') {
    return;
  }

  const { item, direction, price, thresholdPercent } = alert;
  const movement = direction === 'gain' ? 'Gewinnziel' : 'Verlustziel';

  await Notifications.scheduleNotificationAsync({
    content: {
      title: `Finwatch: ${item.name}`,
      body: `${movement} um ${thresholdPercent} % erreicht: ${formatPrice(price, item.exchange)}.`,
      sound: 'default',
      data: { ticker: item.ticker },
    },
    trigger: Platform.OS === 'android' ? { channelId: 'price-alerts' } : null,
  });
}
