import { useEffect } from 'react';
import { Platform } from 'react-native';

function canUseDom() {
  return typeof document !== 'undefined' && typeof window !== 'undefined';
}

function upsertMeta(name: string, content: string, attribute: 'name' | 'property' = 'name') {
  const selector = `meta[${attribute}="${name}"]`;
  let element = document.head.querySelector<HTMLMetaElement>(selector);

  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribute, name);
    document.head.appendChild(element);
  }

  element.setAttribute('content', content);
}

function upsertLink(rel: string, href: string, attributes: Record<string, string> = {}) {
  let element = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);

  if (!element) {
    element = document.createElement('link');
    element.setAttribute('rel', rel);
    document.head.appendChild(element);
  }

  element.setAttribute('href', href);

  Object.entries(attributes).forEach(([key, value]) => {
    if (element) {
      element.setAttribute(key, value);
    }
  });
}

function isIosSafari() {
  if (typeof navigator === 'undefined') {
    return false;
  }

  const userAgent = navigator.userAgent;
  const isIosDevice =
    /iPad|iPhone|iPod/.test(userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isSafari = /Safari/.test(userAgent) && !/CriOS|FxiOS|EdgiOS|OPiOS/.test(userAgent);

  return isIosDevice && isSafari;
}

function unregisterServiceWorkers() {
  if (
    typeof navigator === 'undefined' ||
    !('serviceWorker' in navigator) ||
    typeof navigator.serviceWorker.getRegistrations !== 'function'
  ) {
    return;
  }

  navigator.serviceWorker
    .getRegistrations()
    .then((registrations) => {
      registrations.forEach((registration) => {
        registration.unregister().catch(() => undefined);
      });
    })
    .catch(() => undefined);

  if (typeof caches !== 'undefined') {
    caches
      .keys()
      .then((keys) => {
        keys
          .filter((key) => key.startsWith('hamma-journey-'))
          .forEach((key) => {
            caches.delete(key).catch(() => undefined);
          });
      })
      .catch(() => undefined);
  }
}

function registerServiceWorker() {
  if (
    typeof navigator === 'undefined' ||
    typeof window === 'undefined' ||
    !('serviceWorker' in navigator) ||
    window.location.protocol !== 'https:'
  ) {
    return;
  }

  if (isIosSafari()) {
    unregisterServiceWorkers();
    return;
  }

  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/sw.js', {
        updateViaCache: 'none',
      })
      .then((registration) => registration.update().catch(() => undefined))
      .catch(() => undefined);
  });
}

export function WebPwaHead() {
  useEffect(() => {
    if (Platform.OS !== 'web' || !canUseDom()) {
      return;
    }

    try {
      document.documentElement.lang = 'fr';
      document.title = 'Hamma Journey';

      upsertMeta(
        'description',
        'Application personnelle de finances, dettes, épargne, gym et prières.',
      );
      upsertMeta('viewport', 'width=device-width, initial-scale=1, viewport-fit=cover');
      upsertMeta('theme-color', '#000000');
      upsertMeta('apple-mobile-web-app-capable', 'yes');
      upsertMeta('apple-mobile-web-app-title', 'Hamma Journey');
      upsertMeta('apple-mobile-web-app-status-bar-style', 'black-translucent');
      upsertMeta('mobile-web-app-capable', 'yes');
      upsertMeta('og:title', 'Hamma Journey', 'property');
      upsertMeta(
        'og:description',
        'Suivi personnel en TND, épargne, dettes, gym et prières.',
        'property',
      );
      upsertMeta('og:type', 'website', 'property');

      upsertLink('manifest', '/manifest.json');
      upsertLink('apple-touch-icon', '/apple-touch-icon.png', {
        sizes: '180x180',
      });
      upsertLink('icon', '/favicon.png', {
        type: 'image/png',
      });

      registerServiceWorker();
    } catch {
      // Rendering the app matters more than optional PWA head tags.
    }
  }, []);

  return null;
}
