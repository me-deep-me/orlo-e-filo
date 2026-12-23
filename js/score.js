// Orlo & Filo — giuria. Il voto dipende dal look e dal tema (parte stabile) più tre variabili
// che cambiano a ogni uscita: l'umore dei giudici, la tendenza del momento e i gusti personali.
import { CATS, JUDGES, PALETTES, hsl, fabric, pattern, findOpt } from './data.js';

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const MAIN = ['top', 'bottom', 'dress', 'outer', 'shoes'];
export const ACC = ['calze', 'cappello', 'occhiali', 'orecchini', 'collana', 'sciarpa', 'borsa', 'cintura', 'guanti', 'bracciale'];
const PAL = id => PALETTES.find(p => p.id === id).colors;
const METAL = PAL('metallici');
const GOLD = ['#d4af37', '#b8860b', '#e0a526', '#f1e3b0', '#b87333', '#c9a15a'], SILVER = ['#c0c0c8', '#8f9aa8', '#c9ccd3', '#e8e4dc'];

const FAM = {
  pastello: ([h, s, l]) => l > 0.74 && s > 0.12,
  chiari: ([h, s, l]) => l > 0.72,
  scuri: ([h, s, l]) => l < 0.36,
  profondi: ([h, s, l]) => l < 0.42 && s > 0.3,
  vivaci: ([h, s, l]) => s > 0.55 && l > 0.38 && l < 0.72,
  caldi: ([h, s, l]) => s > 0.25 && (h < 65 || h > 320),
  freddi: ([h, s, l]) => s > 0.2 && h > 160 && h < 290,
  terra: ([h, s, l]) => h > 12 && h < 75 && s > 0.2 && s < 0.8 && l < 0.75,
  neutri: ([h, s, l]) => s < 0.22,
};
export const FAM_NAMES = { pastello: 'pastello', chiari: 'toni chiari', scuri: 'toni scuri', profondi: 'toni profondi', vivaci: 'colori vivaci', caldi: 'colori caldi', freddi: 'colori freddi', terra: 'toni terra', neutri: 'neutri', metallici: 'metallici' };
export const inFam = (fam, hex) => fam === 'metallici' ? METAL.includes(hex) : FAM[fam]?.(hsl(hex));

export function itemStats(it) {
  const cat = CATS[it.cat], st = {};
  let w = 0;
  const add = (v, k = 1) => { for (const key in v) st[key] = (st[key] || 0) + v[key] * k; };
  for (const g of cat.groups) { const op = findOpt(it.cat, g.k, it.o[g.k]); if (op) { w += op.w; add(op.st); } }
  if (cat.fab && it.fab) { const f = fabric(it.fab); if (f) { w += f.w * cat.cover; add(f.st, 1.2); } }
  if (cat.pat && it.pat) { const p = pattern(it.pat); if (p) add(p.st); }
  return { w, st };
}

function harmony(colors) {
  const hues = [];
  for (const c of colors) { const [h, s, l] = hsl(c); if (s > 0.18 && l > 0.14 && l < 0.92) hues.push(h); }
  const dist = (a, b) => Math.min(Math.abs(a - b), 360 - Math.abs(a - b));
  const clusters = [];
  for (const h of hues) { if (!clusters.some(c => dist(c, h) < 32)) clusters.push(h); }
  if (clusters.length <= 1) return 0.95;
  if (clusters.length === 2) { const d = dist(clusters[0], clusters[1]); return d <= 60 ? 1 : d >= 150 ? 0.95 : 0.74; }
  if (clusters.length === 3) return 0.58;
  return 0.35;
}

const seed = str => { let h = 2166136261; for (const ch of str) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return ((h >>> 0) % 1000) / 1000; };
export const sig = it => it.cat + '|' + Object.values(it.o).join('.') + '|' + it.c1;
const mainCols = look => MAIN.map(k => look[k]?.c1).filter(Boolean);

// Linguaggio delle richieste: has:slot, opt:id, fab:id, pat:id, fam:famiglia, allfam:famiglia, pal:palette,
// maxacc:n, minacc:n, not:<richiesta>, e alcune parole speciali usate dai gusti dei giudici.
export function matchQ(look, q, ctx = {}) {
  if (q.startsWith('not:')) return !matchQ(look, q.slice(4), ctx);
  const i = q.indexOf(':'), kind = i < 0 ? q : q.slice(0, i), vals = i < 0 ? [] : q.slice(i + 1).split(',');
  const items = Object.values(look).filter(Boolean), cols = mainCols(look), nAcc = ACC.filter(k => look[k]).length;
  switch (kind) {
    case 'has': return vals.some(v => look[v]);
    case 'opt': return items.some(it => Object.values(it.o).some(v => vals.includes(v)));
    case 'fab': return items.some(it => vals.includes(it.fab));
    case 'pat': return items.some(it => vals.includes(it.pat));
    case 'fam': return cols.some(c => vals.some(f => inFam(f, c)));
    case 'allfam': return cols.length > 0 && cols.every(c => vals.some(f => inFam(f, c)));
    case 'pal': return cols.some(c => vals.some(p => PAL(p).includes(c)));
    case 'maxacc': return nAcc <= +vals[0];
    case 'minacc': return nAcc >= +vals[0];
    case 'allneutral': return cols.length > 0 && cols.every(c => hsl(c)[1] < 0.22);
    case 'noacc': return nAcc === 0;
    case 'bonusall': return !!ctx.allBonus;
    case 'toomanypat': return MAIN.filter(k => look[k]?.pat && look[k].pat !== 'unita').length >= 3;
    case 'fresh': return ctx.unique == null || ctx.unique * 100 >= +vals[0];
    case 'repeat': return ctx.unique != null && ctx.unique < 0.5;
  }
  return false;
}

// Coerenza: quanto i capi parlano lo stesso stile (coseno tra ogni capo e lo stile medio del look)
function coherence(items) {
  const vecs = items.map(it => itemStats(it).st).filter(v => Object.keys(v).length);
  if (vecs.length < 2) return 0.7;
  const keys = 'ecsgra', norm = v => { const n = Math.sqrt([...keys].reduce((a, k) => a + (v[k] || 0) ** 2, 0)) || 1; return Object.fromEntries([...keys].map(k => [k, (v[k] || 0) / n])); };
  const nv = vecs.map(norm), mean = {};
  for (const k of keys) mean[k] = nv.reduce((a, v) => a + v[k], 0) / nv.length;
  const mn = norm(mean);
  const avg = nv.reduce((a, v) => a + [...keys].reduce((s, k) => s + v[k] * mn[k], 0), 0) / nv.length;
  return clamp((avg - 0.42) / 0.45);
}

// opts: others (look già usati nella stagione), mood {giudice: ±0.35}, trend {q, t}, nonce (cambia a ogni uscita)
export function judgeLook(look, theme, others = [], opts = {}) {
  const items = Object.values(look).filter(Boolean);
  const dressed = !!(look.dress || (look.top && look.bottom)), shod = !!look.shoes;
  let W = 0; const vec = {};
  for (const it of items) { const { w, st } = itemStats(it); W += w; for (const k in st) vec[k] = (vec[k] || 0) + st[k] * CATS[it.cat].wt; }
  const [lo, hi] = theme.warm;
  const stagione = clamp(1 - (W < lo ? lo - W : W > hi ? W - hi : 0) / 6);
  let dot = 0, na = 0, nb = 0;
  for (const k of 'ecsgra') { const a = vec[k] || 0, b = theme.st[k] || 0; dot += a * b; na += a * a; nb += b * b; }
  const tema = clamp(((na && nb ? dot / Math.sqrt(na * nb) : 0) - 0.25) / 0.6);
  // colori: armonia delle tinte, adesione alla palette del tema, metalli coerenti tra i gioielli
  const cols = mainCols(look), allCols = [];
  for (const k of MAIN) { const it = look[k]; if (!it) continue; allCols.push(it.c1); if (it.pat && it.pat !== 'unita') allCols.push(it.c2); }
  const colMatch = cols.length ? cols.filter(c => theme.col.some(f => inFam(f, c))).length / cols.length : 0;
  const jewels = ['orecchini', 'collana', 'bracciale', 'cintura'].map(k => look[k]?.c1).filter(Boolean);
  const metalClash = jewels.some(c => GOLD.includes(c)) && jewels.some(c => SILVER.includes(c));
  const armonia = clamp(0.62 * harmony(allCols) + 0.38 * colMatch - (metalClash ? 0.12 : 0));
  const nAcc = ACC.filter(k => look[k]).length;
  const accessori = [0.42, 0.66, 0.85, 1, 1, 0.95, 0.82, 0.7][Math.min(nAcc, 7)] ?? 0.6;
  const nPat = MAIN.filter(k => look[k]?.pat && look[k].pat !== 'unita').length;
  const nFx = new Set(MAIN.map(k => look[k] && fabric(look[k].fab)?.fx).filter(Boolean)).size;
  const mine = items.map(sig), seen = new Set(others.flatMap(l => Object.values(l || {}).filter(Boolean).map(sig)));
  const unique = mine.length ? mine.filter(x => !seen.has(x)).length / mine.length : 0;
  const det = items.filter(it => (it.o.det && it.o.det !== 'none') || (it.o.collo && it.o.collo !== 'none') || (it.o.stampa && it.o.stampa !== 'none')).length;
  const creativita = clamp(0.2 + 0.15 * Math.min(nPat, 2) + 0.1 * Math.min(nFx, 2) + 0.06 * Math.min(det, 2) + 0.04 * Math.min(nAcc, 4) - (nPat > 2 ? 0.15 : 0) + 0.22 * unique);
  const coerenza = coherence(items);
  const hits = theme.bonus.map(bn => ({ ...bn, ok: matchQ(look, bn.q) }));
  const bonus = 0.9 * hits.filter(x => x.ok).length / hits.length;
  const must = (theme.must || []).map(m => ({ ...m, ok: matchQ(look, m.q, { unique }) }));
  const mustFail = must.filter(m => !m.ok).length;
  const trendHit = opts.trend ? matchQ(look, opts.trend.q) : false;
  const ctx = { allBonus: hits.every(h => h.ok), unique };

  const parts = { armonia, tema, stagione, accessori, creativita, coerenza };
  const mult = (dressed ? 1 : 0.5) * (shod ? 1 : 0.82) * (mustFail ? 0.8 ** mustFail : 1);
  const key = theme.id + mine.slice().sort().join(';') + (opts.nonce || '');
  const judges = JUDGES.map(j => {
    let raw = 0; for (const k in j.w) raw += j.w[k] * parts[k];
    const love = j.love.find(x => matchQ(look, x.q, ctx)), hate = j.hate.find(x => matchQ(look, x.q, ctx));
    const taste = (love ? 0.45 : 0) - (hate ? 0.6 : 0);
    const mood = opts.mood?.[j.id] || 0, jitter = (seed(j.id + key) - 0.5) * 0.3;
    const score = Math.round(clamp((raw * 8.8 + bonus) * mult + taste + mood + (trendHit ? 0.3 : 0) + jitter, 1, 10) * 10) / 10;
    let comment;
    if (!dressed) comment = 'Ma… è uscita a metà! Manca il look.';
    else if (!shod) comment = 'Scalza in passerella? Le scarpe, per favore!';
    else if (mustFail) comment = `Avevamo chiesto ${must.find(m => !m.ok).t}. Non ci siamo.`;
    else if (hate && seed(key + j.id + 'h') < 0.75) comment = hate.t;
    else if (love && score >= 7 && seed(key + j.id + 'l') < 0.6) comment = love.t;
    else {
      const good = score >= 7.8, ks = Object.keys(j.w);
      const pick = ks.reduce((best, k) => { const v = good ? j.w[k] * parts[k] : j.w[k] * (1 - parts[k]); return v > best[1] ? [k, v] : best; }, [ks[0], -1])[0];
      const pool = (good ? j.good : j.bad)[pick];
      comment = pool[Math.floor(seed(key + j.id + 'c') * pool.length)];
    }
    return { id: j.id, score, comment, love: !!love, hate: !!hate, mood };
  });
  const avg = Math.round(judges.reduce((a, j) => a + j.score, 0) / judges.length * 10) / 10;
  return { parts, judges, avg, hits, must, trendHit, warmth: W, dressed, shod, metalClash, nAcc, nPat };
}

export const starsFor = avg => avg >= 8.8 ? 3 : avg >= 7.5 ? 2 : avg >= 6 ? 1 : 0;

export function hintFor(res, theme) {
  if (!res.dressed) return 'Servono un abito, oppure top + gonna/pantaloni.';
  if (!res.shod) return 'Mancano le scarpe!';
  const miss = res.must?.find(m => !m.ok);
  if (miss) return `Richiesta obbligatoria: ${miss.t}.`;
  const [lo, hi] = theme.warm;
  if (res.warmth < lo) return 'Troppo leggero per questa occasione: aggiungi strati o tessuti caldi.';
  if (res.warmth > hi) return 'Troppo pesante: alleggerisci tessuti o strati.';
  if (res.metalClash) return 'Oro e argento insieme: scegli un metallo solo per i gioielli.';
  if (res.nPat > 2) return 'Troppe fantasie insieme: tienine al massimo due.';
  const p = res.parts, worst = Object.keys(p).reduce((a, k) => p[k] < p[a] ? k : a, 'tema');
  if (p[worst] > 0.8) return 'Look pronto per la passerella ✨';
  return { tema: 'Lo stile non è ancora quello dell’occasione.', armonia: `Lavora sui colori: qui piacciono ${theme.colName}.`, accessori: res.nAcc > 5 ? 'Troppi accessori: togline qualcuno.' : 'Gioca con gli accessori (3–5 sono l’ideale).', creativita: 'Osa di più: una fantasia, un tessuto speciale, un dettaglio.', stagione: 'Controlla i tessuti per la stagione.', coerenza: 'I capi raccontano stili diversi: scegli una direzione.' }[worst];
}

export function judgeCollection(looks, avgs) {
  const mean = avgs.reduce((a, b) => a + b, 0) / (avgs.length || 1);
  const forms = new Set();
  for (const l of looks) { for (const k of ['dress', 'bottom', 'outer']) { const it = l?.[k]; if (it) forms.add(k + (it.o.forma || it.o.gonna)); } }
  const variety = clamp(forms.size / 12) * 0.5;
  const score = Math.round(clamp(mean + variety, 1, 10) * 10) / 10;
  const rank = score >= 9.2 ? 'Regina della passerella' : score >= 8.4 ? 'Stilista dell’anno' : score >= 7.4 ? 'Talento da copertina' : score >= 6.2 ? 'Promessa della moda' : 'Apprendista stilista';
  return { score, mean: Math.round(mean * 10) / 10, variety: Math.round(variety * 10) / 10, rank, nForms: forms.size };
}

/* ---------- variabili di ogni uscita ---------- */
export const TRENDS = [
  { q: 'fam:pastello', t: 'i colori pastello' }, { q: 'fam:vivaci', t: 'i colori accesi' }, { q: 'fam:terra', t: 'i toni terra' }, { q: 'fam:metallici', t: 'il metallizzato' },
  { q: 'allneutral', t: 'il total neutral' }, { q: 'pat:righe,marinara', t: 'le righe' }, { q: 'pat:pois', t: 'i pois' }, { q: 'pat:fiori,tropicale', t: 'le fantasie botaniche' },
  { q: 'pat:animalier', t: 'l’animalier' }, { q: 'pat:tartan,vichy,scacchi', t: 'i quadri' }, { q: 'fab:denim', t: 'il denim' }, { q: 'fab:pelle', t: 'la pelle' },
  { q: 'fab:velluto', t: 'il velluto' }, { q: 'fab:paillettes', t: 'le paillettes' }, { q: 'fab:pizzo,tulle', t: 'pizzo e tulle' }, { q: 'opt:baggy,palazzo,zampa', t: 'i pantaloni ampi' },
  { q: 'opt:mini,shorts', t: 'il corto' }, { q: 'opt:maxi,sirena', t: 'il lungo' }, { q: 'opt:monospalla,asimmetrica', t: 'l’asimmetria' }, { q: 'opt:fiocco,fiocchetti', t: 'i fiocchi' },
  { q: 'opt:perle,cerchiperla', t: 'le perle' }, { q: 'opt:cuffie', t: 'le cuffie come accessorio' }, { q: 'opt:stivali,cuissard', t: 'gli stivali alti' }, { q: 'has:cintura', t: 'la vita segnata' },
];
export function rollRun(rand = Math.random) {
  const mood = Object.fromEntries(JUDGES.map(j => [j.id, Math.round((rand() - 0.5) * 0.7 * 100) / 100]));
  return { mood, nonce: Math.floor(rand() * 1e6).toString(36) };
}
export const pickTrend = (rand = Math.random) => TRENDS[Math.floor(rand() * TRENDS.length)];
