/** Language picker. */
import { session } from './session.js';
import { $ } from './dom.js';
import { api } from './api.js';
import { getLocale, setLocale, LOCALES, LANGUAGE_LABELS } from '../i18n/index.js';

export function setLocaleDropdownOpen(open) {
  const trigger = $('locale-select-trigger');
  const list = $('locale-list');
  if (!trigger || !list) return;
  trigger.setAttribute('aria-expanded', open ? 'true' : 'false');
  list.classList.toggle('hidden', !open);
}

export function syncLocaleListSelection(locale) {
  const list = $('locale-list');
  const valueEl = $('locale-select-value');
  if (valueEl) valueEl.textContent = LANGUAGE_LABELS[locale] ?? locale;
  if (!list) return;
  for (const btn of list.querySelectorAll('.locale-option')) {
    const active = btn.dataset.locale === locale;
    btn.classList.toggle('locale-option--active', active);
    btn.setAttribute('aria-selected', active ? 'true' : 'false');
  }
}

export function renderLocaleList() {
  const list = $('locale-list');
  if (!list) return;
  list.replaceChildren();
  for (const code of LOCALES) {
    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'locale-option';
    btn.dataset.locale = code;
    btn.setAttribute('role', 'option');
    btn.setAttribute('aria-selected', 'false');

    const label = document.createElement('span');
    label.className = 'locale-option-label';
    label.textContent = LANGUAGE_LABELS[code] ?? code;

    btn.append(label);
    btn.addEventListener('click', () => void session.selectLocale(code));
    li.appendChild(btn);
    list.appendChild(li);
  }
}

export async function selectLocale(locale) {
  if (locale === getLocale()) {
    session.setLocaleDropdownOpen(false);
    return;
  }
  await api({ method: 'setLocale', params: { locale } });
  setLocale(locale);
  session.syncPickTitle();
  session.syncLocaleListSelection(locale);
  session.setLocaleDropdownOpen(false);
  void session.updateUnlockSubtitle();
  session.updateNetworkPill();
  if (!$('panel-unlock').classList.contains('hidden')) {
    session.renderPinKeypad();
  }
}

export async function initLocale() {
  session.renderLocaleList();
  const s = await api({ method: 'getSettings' });
  setLocale(s.locale || 'en');
  session.syncPickTitle();
  session.syncLocaleListSelection(getLocale());
}
Object.assign(session, {
  setLocaleDropdownOpen,
  syncLocaleListSelection,
  renderLocaleList,
  selectLocale,
  initLocale,
});
