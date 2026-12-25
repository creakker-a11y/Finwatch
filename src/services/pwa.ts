export async function registerPwa(): Promise<void> {
  if (typeof window === 'undefined') {
    return;
  }

  const manifestUrl = new URL('manifest.webmanifest', document.baseURI).href;
  let manifestLink = document.querySelector<HTMLLinkElement>(
    'link[rel="manifest"]',
  );
  if (!manifestLink) {
    manifestLink = document.createElement('link');
    manifestLink.rel = 'manifest';
    document.head.appendChild(manifestLink);
  }
  manifestLink.href = manifestUrl;

  let themeColor = document.querySelector<HTMLMetaElement>(
    'meta[name="theme-color"]',
  );
  if (!themeColor) {
    themeColor = document.createElement('meta');
    themeColor.name = 'theme-color';
    document.head.appendChild(themeColor);
  }
  themeColor.content = '#1f5eff';

  if (!('serviceWorker' in navigator)) {
    return;
  }

  try {
    await navigator.serviceWorker.register(
      new URL('sw.js', document.baseURI).href,
    );
  } catch {
  }
}

export async function showWebNotification(
  title: string,
  body: string,
): Promise<void> {
  if (
    typeof window === 'undefined' ||
    !('Notification' in window) ||
    Notification.permission !== 'granted'
  ) {
    return;
  }

  const icon = new URL('icon-192.png', document.baseURI).href;
  const options: NotificationOptions = { body, icon, badge: icon };

  if ('serviceWorker' in navigator) {
    try {
      const registration = await navigator.serviceWorker.getRegistration();
      if (registration) {
        await registration.showNotification(title, options);
        return;
      }
    } catch {
    }
  }

  new Notification(title, options);
}
