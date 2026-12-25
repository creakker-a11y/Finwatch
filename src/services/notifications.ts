import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { formatPrice } from '../lib/watchlist';
import type { PriceAlert } from '../types';
import { showWebNotification } from './pwa';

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
    if (typeof Notification === 'undefined') {
      return false;
    }
    if (Notification.permission === 'granted') {
      return true;
    }
    if (Notification.permission === 'denied') {
      return false;
    }

    const permission = await Notification.requestPermission();
    return permission === 'granted';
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
  const { item, direction, price, thresholdPercent } = alert;
  const movement = direction === 'gain' ? 'Gewinnziel' : 'Verlustziel';
  const title = `Finwatch: ${item.name}`;
  const body = `${movement} um ${thresholdPercent} % erreicht: ${formatPrice(price, item.exchange)}.`;

  if (Platform.OS === 'web') {
    await showWebNotification(title, body);
    return;
  }

  await Notifications.scheduleNotificationAsync({
    content: {
      title,
      body,
      sound: 'default',
      data: { ticker: item.ticker },
    },
    trigger: Platform.OS === 'android' ? { channelId: 'price-alerts' } : null,
  });
}
