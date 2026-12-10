// ─────────────────────────────────────────────────────────────────────────────
// rendu-texte.mjs — sorties texte de l'audit : _AUDIT-AUDIO.md et audit-audio.csv
// ─────────────────────────────────────────────────────────────────────────────
import fs from 'node:fs';
import { CODES, GRAVITES, estOuvert } from './vocabulaire.mjs';

const MOMENTS_MATRICE = ['titre', 'intro', 'consigne', 'regle', 'encouragement', 'erreur', 'indice', 'transition', 'victoire', 'etoile'];
const ICONE = { ok: '✅', 'a-revoir': '⚠️', manquant: '❌', faux: '❌', 'sans-objet': '—' };
const RANG = { faux: 4, manquant: 3, 'a-revoir': 2, ok: 1, 'sans-objet': 0 };
const oui = (b) => (b ? '✅' : '❌');
const dit = (ok) => (ok === null ? '?' : ok ? '✅' : '⚠️');
const cellule = (t) => String(t ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ');

function compterGravites(problemes) {
  const n = { P1: 0, P2: 0, P3: 0 };
  for (const p of problemes) if (estOuvert(p) && n[p.gravite] !== undefined) n[p.gravite]++;
  return n;
}

/** Pire verdict d'une langue sur un ensemble de moments. */
function pireVerdict(lignes, lg) {
  let pire = null;
  for (const l of lignes) {
    const v = l.verdict?.[lg];
    if (v && (pire === null || RANG[v] > RANG[pire])) pire = v;
  }
  return pire;
}

function sectionSynthese(d, tous) {
  const g = compterGravites(tous);
  const out = [
    '## Synthèse', '',
    '| | |', '|---|---|',
    `| Portées auditées | **${d.constats.length}** (jeux au menu : ${d.matrice.length}, plus commun et hub) |`,
    `| Jeux au menu sans constat | ${d.matrice.filter((j) => !j.constat).map((j) => j.id).join(', ') || 'aucun'} |`,
    `| Moments recensés | **${d.lignes.length}** |`,
    `| Problèmes relevés | ${tous.length} |`,
    `| Problèmes ouverts | **${g.P1 + g.P2 + g.P3}** — 🔴 P1 ${g.P1} · 🟠 P2 ${g.P2} · 🟡 P3 ${g.P3} (dont ${tous.filter((p) => p.statut === 'attente-mp3').length} n’attendent que leur MP3) |`,
    `| Corrigés · acceptés | ${tous.filter((p) => p.statut === 'corrige').length} · ${tous.filter((p) => p.statut === 'accepte').length} |`,
    `| MP3 du site (hors dino) | ${d.totalMp3}, dont ${d.padding.length} sans padding mesuré, ${d.nonCites.length} cités par aucun constat |`,
    '', '### Par type de problème', '',
    '| Code | Sens | P1 | P2 | P3 | Total |', '|---|---|---|---|---|---|',
  ];
  const parCode = {};
  for (const p of tous.filter(estOuvert)) (parCode[p.code] ||= []).push(p);
  Object.entries(parCode).sort((a, b) => b[1].length - a[1].length).forEach(([code, ps]) => {
    const n = compterGravites(ps);
    out.push(`| \`${code}\` | ${CODES[code] || '?'} | ${n.P1} | ${n.P2} | ${n.P3} | **${ps.length}** |`);
  });
  return out;
}

function sectionMatrice(d) {
  const out = [
    '', '## Matrice par jeu (mesurée, ne dépend d’aucun constat)', '',
    'Titre et règle : le MP3 existe-t-il ? Pack EN : le jeu a-t-il ses chaînes anglaises ?', '',
    '| Jeu | Titre | Titre FR | dit = écrit | Titre EN | dit = écrit | Règle FR | Règle EN | EN titre | EN règle | EN ui | EN voix | P1 | P2 | P3 |',
    '|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|',
  ];
  for (const j of d.matrice) {
    const n = compterGravites(d.lignes.filter((l) => l.portee === j.id).flatMap((l) => l.problemes));
    const nom = j.constat ? j.id : `${j.id} ⚪`;
    out.push(`| ${nom} | ${cellule(j.titre)} | ${oui(j.titre_mp3_fr)} | ${dit(j.titre_dit_fr_ok)} | ${oui(j.titre_mp3_en)} | ${dit(j.titre_dit_en_ok)} | ${oui(j.regle_mp3_fr)} | ${oui(j.regle_mp3_en)} | ${oui(j.en_titre)} | ${oui(j.en_regle)} | ${oui(j.en_ui)} | ${oui(j.en_voix)} | ${n.P1} | ${n.P2} | ${n.P3} |`);
  }
  out.push('', '⚪ = pas encore de constat pour ce jeu. « dit = écrit » : la transcription du MP3 de titre correspond-elle au titre affiché ? (? = pas de transcription).');
  const ecarts = d.matrice.flatMap((j) => [
    j.titre_dit_fr_ok === false ? `| ${j.id} | FR | ${cellule(j.titre)} | ${cellule(j.titre_dit_fr)} |` : null,
    j.titre_dit_en_ok === false ? `| ${j.id} | EN | ${cellule(j.titre_en)} | ${cellule(j.titre_dit_en)} |` : null,
  ]).filter(Boolean);
  if (ecarts.length) out.push('', '### Titres : écrit ≠ entendu (à écouter : souvent une simple variante de transcription)', '', '| Jeu | Lg | Écrit | Entendu |', '|---|---|---|---|', ...ecarts);
  return out;
}

function sectionCouverture(d) {
  const out = [
    '', '## Couverture par moment (pire verdict FR / EN)', '',
    `| Portée | ${MOMENTS_MATRICE.join(' | ')} |`,
    `|---|${MOMENTS_MATRICE.map(() => '---').join('|')}|`,
  ];
  for (const c of d.constats) {
    const lignes = d.lignes.filter((l) => l.portee === c.portee);
    const cases = MOMENTS_MATRICE.map((m) => {
      const ls = lignes.filter((l) => l.moment === m);
      if (!ls.length) return '·';
      return `${ICONE[pireVerdict(ls, 'fr')] || '?'}/${ICONE[pireVerdict(ls, 'en')] || '?'}`;
    });
    out.push(`| ${c.portee} | ${cases.join(' | ')} |`);
  }
  out.push('', '`·` = aucun moment de ce type recensé dans la portée (normal pour certains jeux, à vérifier pour `consigne`, `victoire`).');
  return out;
}

function sectionProblemes(d, gravite, titre) {
  const out = ['', `## ${titre}`, ''];
  const garde = (q) => q.gravite === gravite && estOuvert(q);
  const lignes = d.lignes.filter((l) => l.problemes.some(garde));
  if (!lignes.length) return [...out, 'Aucun.'];
  out.push('| Portée | Clé | Lg | Code | Statut | Ce qui ne va pas | Correction |', '|---|---|---|---|---|---|---|');
  for (const l of lignes) for (const p of l.problemes.filter(garde)) {
    out.push(`| ${l.portee} | \`${l.cle}\` | ${p.langue || ''} | \`${p.code}\` | ${p.statut === 'attente-mp3' ? '⏳ MP3' : 'ouvert'} | ${cellule(p.detail)} | ${cellule(p.correction)} |`);
  }
  return out;
}

function sectionAvancement(d) {
  const out = ['', '## Avancement des corrections, portée par portée', '',
    '| Portée | Relevés | Ouverts P1 | P2 | P3 | ⏳ attente MP3 | ✅ corrigés | accepté |', '|---|---|---|---|---|---|---|---|'];
  for (const c of d.constats) {
    const ps = d.lignes.filter((l) => l.portee === c.portee).flatMap((l) => l.problemes);
    const n = compterGravites(ps);
    const k = (st) => ps.filter((p) => p.statut === st).length;
    out.push(`| ${c.portee} | ${ps.length} | ${n.P1} | ${n.P2} | ${n.P3} | ${k('attente-mp3')} | ${k('corrige')} | ${k('accepte')} |`);
  }
  const faits = d.lignes.flatMap((l) => l.problemes.filter((p) => p.statut === 'accepte').map((p) => `- ${l.portee} \`${l.cle}\` ${p.code} : ${cellule(p.fait)}`));
  if (faits.length) out.push('', '### Acceptés tels quels (raison)', '', ...faits);
  return out;
}

function sectionSyntheses(d) {
  const out = ['', '## Ce que dit l’auditeur, portée par portée', ''];
  for (const c of d.constats) out.push(`- **${c.portee}** (${c.audite_par || '?'}, ${c.audite_le || '?'}) — ${cellule(c.synthese || 'pas de synthèse')}`);
  return out;
}

function sectionAnnexes(d) {
  const out = ['', '## Annexes', ''];
  out.push(`### Erreurs de format des constats (${d.erreurs.length})`, '');
  out.push(...(d.erreurs.length ? d.erreurs.map((e) => `- ${e}`) : ['Aucune.']));
  out.push('', `### MP3 sans padding mesuré, tout le site (${d.padding.length})`, '');
  out.push(d.padding.length ? d.padding.map((p) => `\`${p}\``).join(' · ') : 'Aucun.');
  const parDossier = {};
  for (const r of d.nonCites) (parDossier[r.split('/').slice(0, -1).join('/')] ||= []).push(r.split('/').pop());
  out.push('', `### MP3 qu’aucun constat ne cite (${d.nonCites.length})`, '',
    'Pas forcément orphelins : un son appelé par un chemin construit (slug, pool) peut manquer aux constats. À trancher en `MP3_ORPHELIN` dans le constat concerné, ou à rattacher.', '');
  for (const [dos, fs_] of Object.entries(parDossier).sort()) out.push(`- \`${dos}/\` (${fs_.length}) : ${fs_.join(', ')}`);
  return out;
}

export function ecrireMarkdown(fichier, d) {
  const tous = d.lignes.flatMap((l) => l.problemes.map((p) => ({ ...p, portee: l.portee })));
  const lignes = [
    '# Audit son et texte des mini-jeux — FR / EN', '',
    '> **FICHIER GÉNÉRÉ — ne jamais éditer à la main.**',
    '> Régénérer : `node studio/referentiel/audit-audio/build-audit.mjs` · généré le ' + d.genere_le,
    '> Corriger un constat : `constats/<portee>.json` (format : [`_SCHEMA.md`](_SCHEMA.md)).',
    '> Filtrer, trier, lire sur téléphone : [`audit-audio.html`](audit-audio.html) · tableur : [`audit-audio.csv`](audit-audio.csv).',
    '',
    ...sectionSynthese(d, tous),
    ...sectionAvancement(d),
    ...sectionMatrice(d),
    ...sectionCouverture(d),
    ...sectionProblemes(d, 'P1', '🔴 P1 — l’enfant entend ou voit faux, une autre langue, ou rien'),
    ...sectionProblemes(d, 'P2', '🟠 P2 — ça marche, mais moins bien'),
    ...sectionProblemes(d, 'P3', '🟡 P3 — finition'),
    ...sectionSyntheses(d),
    ...sectionAnnexes(d),
    '',
  ];
  fs.writeFileSync(fichier, lignes.join('\n'));
}

const COLONNES = ['portee', 'cle', 'moment', 'quand', 'langue', 'gravite', 'code', 'statut',
  'fr_ecran', 'fr_parle', 'fr_canal', 'fr_mp3', 'en_ecran', 'en_parle', 'en_canal', 'en_mp3',
  'verdict_fr', 'verdict_en', 'detail', 'correction', 'fait', 'source_fr', 'mesure'];

const champCsv = (v) => {
  const s = String(v ?? '');
  return /[";\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

/** Une ligne par problème ; un moment sans problème a une ligne, code vide. Séparateur « ; » (Excel FR). */
export function ecrireCsv(fichier, d) {
  const rangs = [COLONNES.join(';')];
  const ordre = (p) => GRAVITES.indexOf(p.gravite);
  for (const l of d.lignes) {
    const base = {
      portee: l.portee, cle: l.cle, moment: l.moment, quand: l.quand,
      fr_ecran: l.fr?.ecran, fr_parle: l.fr?.parle, fr_canal: l.fr?.canal, fr_mp3: l.fr?.mp3,
      en_ecran: l.en?.ecran, en_parle: l.en?.parle, en_canal: l.en?.canal, en_mp3: l.en?.mp3,
      verdict_fr: l.verdict?.fr, verdict_en: l.verdict?.en, source_fr: l.fr?.source,
      statut: l.statut || (l.problemes.length ? 'ouvert' : ''),
    };
    const ps = [...l.problemes].sort((a, b) => ordre(a) - ordre(b));
    const sorties = ps.length ? ps.map((p) => ({ ...base, statut: p.statut || 'ouvert', langue: p.langue, gravite: p.gravite, code: p.code, detail: p.detail, correction: p.correction, fait: p.fait, mesure: p.mesure ? 'oui' : '' })) : [base];
    for (const r of sorties) rangs.push(COLONNES.map((c) => champCsv(r[c])).join(';'));
  }
  fs.writeFileSync(fichier, '﻿' + rangs.join('\r\n'));
}
