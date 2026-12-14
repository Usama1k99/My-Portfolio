/** The page-load decrypt plays once per browser session. */
const KEY = 'su-decrypted';

export const isFirstVisit: boolean = (() => {
  try {
    const seen = sessionStorage.getItem(KEY) === '1';
    sessionStorage.setItem(KEY, '1');
    return !seen;
  } catch {
    return true;
  }
})();

/** Fired by the "decrypt" easter egg; DecryptText and the portrait replay on it. */
export const REPLAY_EVENT = 'su:replay-decrypt';
