/**
 * Couche d'accès centralisée au LocalStorage.
 * - Accessible uniquement côté client (vérifie `window`).
 * - Toutes les erreurs (navigation privée, quota dépassé, JSON corrompu)
 *   sont capturées et renvoyées sous forme de résultat, jamais levées.
 */

export const STORAGE_KEY = "loup-garou:state";
export const STORAGE_VERSION = 1;

function getStorage() {
  if (typeof window === "undefined") return null;
  try {
    const s = window.localStorage;
    const probe = "__lg_probe__";
    s.setItem(probe, "1");
    s.removeItem(probe);
    return s;
  } catch {
    return null;
  }
}

export function isStorageAvailable() {
  return getStorage() !== null;
}

/** @returns {{ ok: boolean, data: object|null, error?: string }} */
export function loadState() {
  const s = getStorage();
  if (!s) return { ok: false, data: null, error: "LocalStorage indisponible : les données ne seront pas sauvegardées." };
  try {
    const raw = s.getItem(STORAGE_KEY);
    if (!raw) return { ok: true, data: null };
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || !parsed.state) {
      return { ok: false, data: null, error: "Sauvegarde invalide ignorée." };
    }
    return { ok: true, data: parsed.state };
  } catch {
    return { ok: false, data: null, error: "Sauvegarde corrompue : une nouvelle partie a été créée." };
  }
}

/** @returns {{ ok: boolean, error?: string }} */
export function saveState(state) {
  const s = getStorage();
  if (!s) return { ok: false, error: "LocalStorage indisponible." };
  try {
    s.setItem(STORAGE_KEY, JSON.stringify({ version: STORAGE_VERSION, savedAt: Date.now(), state }));
    return { ok: true };
  } catch (e) {
    const quota = e && (e.name === "QuotaExceededError" || e.code === 22);
    return { ok: false, error: quota ? "Espace de stockage plein : sauvegarde impossible." : "Erreur de sauvegarde." };
  }
}

export function clearState() {
  const s = getStorage();
  if (!s) return;
  try {
    s.removeItem(STORAGE_KEY);
  } catch {
    /* ignoré */
  }
}
