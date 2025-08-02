// src/lib/i18n/index.ts
import { register, init, getLocaleFromNavigator, locale } from 'svelte-i18n';
import { defaultLang } from './config';
import { browser } from '$app/environment';

// Register languages
register('English', () => import('./locales/en.json'));
register('Hindi', () => import('./locales/hi.json'));
register('Tamil', () => import('./locales/ta.json'));
register('Telugu', () => import('./locales/te.json'));
register('Punjabi', () => import('./locales/pa.json'));

// Safe default selection logic
const savedLocale = browser ? localStorage.getItem('lang') : null;

init({
  fallbackLocale: defaultLang,
  initialLocale: savedLocale || defaultLang
});

if (browser) {
  locale.subscribe((value) => {
    if (value) localStorage.setItem('lang', value);
  });
}
