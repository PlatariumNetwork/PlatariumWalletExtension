import { messages, DEFAULT_LOCALE, LOCALES, LANGUAGE_LABELS } from './messages.js';

let currentLocale = DEFAULT_LOCALE;

export { LOCALES, DEFAULT_LOCALE, LANGUAGE_LABELS };

export function intlLocaleForLanguage(locale) {
  const map = {
    en: 'en-US',
    uk: 'uk-UA',
    ru: 'ru-RU',
    de: 'de-DE',
    pl: 'pl-PL',
  };
  return map[normalizeLocale(locale)] ?? 'en-US';
}

export function t(key, vars = {}) {
  let str = messages[currentLocale]?.[key] ?? messages[DEFAULT_LOCALE]?.[key] ?? key;
  for (const [k, v] of Object.entries(vars)) {
    str = str.replaceAll(`{${k}}`, String(v));
  }
  return str;
}

export function getLocale() {
  return currentLocale;
}

export function normalizeLocale(locale) {
  return LOCALES.includes(locale) ? locale : DEFAULT_LOCALE;
}

export function setLocale(locale) {
  currentLocale = normalizeLocale(locale);
  if (typeof document !== 'undefined') {
    document.documentElement.lang = currentLocale;
    applyI18n();
  }
}

export function applyI18n(root = document) {
  if (!root) return;
  root.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.dataset.i18n;
    if (key) el.textContent = t(key);
  });
  root.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    const key = el.getAttribute('data-i18n-placeholder');
    if (key) el.placeholder = t(key);
  });
  root.querySelectorAll('[data-i18n-title]').forEach((el) => {
    const key = el.getAttribute('data-i18n-title');
    if (key) el.title = t(key);
  });
  root.querySelectorAll('[data-i18n-aria]').forEach((el) => {
    const key = el.getAttribute('data-i18n-aria');
    if (key) el.setAttribute('aria-label', t(key));
  });
  const titleEl = root.querySelector('title[data-i18n]');
  if (titleEl) titleEl.textContent = t(titleEl.dataset.i18n);
}
