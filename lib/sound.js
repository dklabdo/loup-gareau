/**
 * Signal sonore généré avec la Web Audio API (aucun fichier audio requis).
 * `unlockAudio` doit être appelé lors d'un geste utilisateur (clic sur Démarrer)
 * pour que les navigateurs mobiles autorisent la lecture ensuite.
 */
let ctx = null;

function getCtx() {
  if (typeof window === "undefined") return null;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  if (!ctx) ctx = new AC();
  return ctx;
}

export function unlockAudio() {
  try {
    const c = getCtx();
    if (c && c.state === "suspended") c.resume();
  } catch {
    /* ignoré */
  }
}

export function playAlarm() {
  try {
    const c = getCtx();
    if (!c) return;
    if (c.state === "suspended") c.resume();
    const now = c.currentTime;
    // Trois bips descendants, timbre « cloche »
    [0, 0.35, 0.7].forEach((offset, i) => {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(880 - i * 110, now + offset);
      gain.gain.setValueAtTime(0.0001, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.5, now + offset + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.32);
      osc.connect(gain).connect(c.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.34);
    });
    if (navigator.vibrate) navigator.vibrate([200, 100, 200, 100, 400]);
  } catch {
    /* ignoré */
  }
}
