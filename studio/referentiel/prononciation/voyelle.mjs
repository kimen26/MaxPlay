// voyelle.mjs — dit si la dernière voyelle d'un mot est un « u » (tu) ou un « ou » (tout).
// Une transcription ne le dit pas : elle écrit « Diplodocus » dans les deux cas.
// Mesure : énergie 1600-2600 Hz moins énergie 500-1200 Hz, en dB. Étalonnée le 2026-12-26 sur la voix
// narrateur_h : « u » médiane +16, « ou » médiane -13. Pas fiable sur une voix chantée avec orchestre.
import { spawnSync } from 'node:child_process';

const HZ = 16000, FENETRE = 480, PAS = 128, N = 1024;
export const SEUIL_U = 5;    // au-dessus : « u » net
export const SEUIL_OU = -5;  // en dessous : « ou »

export function lirePcm(fichier) {
  const r = spawnSync('ffmpeg', ['-v', 'error', '-i', fichier, '-ac', '1', '-ar', String(HZ), '-f', 'f32le', '-'], { maxBuffer: 1 << 28 });
  if (r.status !== 0) throw new Error(`ffmpeg : ${fichier} : ${r.stderr}`);
  return new Float32Array(r.stdout.buffer, r.stdout.byteOffset, r.stdout.length >> 2);
}

function spectre(pcm, debut) {
  const x = Array.from({ length: FENETRE }, (_, i) => (pcm[debut + i] || 0) * (0.54 - 0.46 * Math.cos(2 * Math.PI * i / (FENETRE - 1))));
  const s = new Float64Array(N / 2);
  for (let k = 6; k < N / 2; k++) {
    const c = 2 * Math.cos(2 * Math.PI * k / N);
    let a = 0, b = 0;
    for (const v of x) { const y = v + c * a - b; b = a; a = y; }
    s[k] = a * a + b * b - c * a * b;
  }
  return s;
}
const bande = (s, de, a) => { let e = 1e-9; for (let k = Math.ceil(de * N / HZ); k < Math.min(s.length, a * N / HZ); k++) e += s[k]; return e; };

/** Score en dB de la dernière voyelle entre `debut` et `fin` (secondes), ou null si aucune voyelle trouvée. */
export function scoreVoyelle(pcm, debut, fin) {
  const trames = [];
  for (let i = Math.max(0, Math.round(debut * HZ)); i < Math.min(pcm.length, (fin + 0.1) * HZ) - FENETRE; i += PAS) {
    const s = spectre(pcm, i);
    trames.push({ s, grave: bande(s, 100, 1000), souffle: bande(s, 3500, 8000) / bande(s, 100, 8000), total: bande(s, 100, 8000) });
  }
  const max = Math.max(...trames.map((t) => t.grave));
  const voisee = trames.map((t) => t.grave > 0.02 * max && t.souffle < 0.3);
  let f = voisee.length - 1, d = f;
  while (f >= 0) {
    while (f >= 0 && !voisee[f]) f--;
    d = f;
    while (d >= 0 && voisee[d]) d--;
    if (f - d >= 4) break;
    f = d;
  }
  if (f < 4) return null;
  const seg = trames.slice(Math.max(d + 1, f - 12), f + 1);
  const milieu = seg.slice(seg.length >> 2, seg.length - Math.floor(seg.length / 5));
  const somme = (de, a) => milieu.reduce((e, t) => e + bande(t.s, de, a) / t.total, 0);
  return Math.round(100 * Math.log10(somme(1600, 2600) / somme(500, 1200))) / 10;
}
