/** Consentement aux contenus tiers, gardé 6 mois dans le navigateur. */
export type Consent = { social: boolean; maps: boolean; at: number };

const KEY = 'ce-consent-v1';
const MAX_AGE = 1000 * 60 * 60 * 24 * 182;

export function getConsent(): Consent | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const c = JSON.parse(raw) as Consent;
    if (Date.now() - c.at > MAX_AGE) return null;
    return c;
  } catch {
    return null;
  }
}

export function setConsent(c: Omit<Consent, 'at'>) {
  const value: Consent = { ...c, at: Date.now() };
  try {
    localStorage.setItem(KEY, JSON.stringify(value));
  } catch {
    /* navigation privée : le choix vaut pour la page en cours */
  }
  window.dispatchEvent(new CustomEvent<Consent>('consent-change', { detail: value }));
}

/** Appelle `cb` dès que le contenu `kind` est autorisé (tout de suite si déjà accepté). */
export function onConsent(kind: 'social' | 'maps', cb: () => void) {
  const c = getConsent();
  if (c?.[kind]) {
    cb();
    return;
  }
  const handler = (e: Event) => {
    const detail = (e as CustomEvent<Consent>).detail;
    if (detail[kind]) {
      window.removeEventListener('consent-change', handler);
      cb();
    }
  };
  window.addEventListener('consent-change', handler);
}
