// Orlo & Filo — stato di gioco, schermate e interazioni.
import { CATS, SLOTS, FABRICS, PATTERNS, PALETTES, MODELS, THEMES, SEASONS, CHAPTERS, JUDGES, STARTER, NO_SHOULDER, TITLES,
  HAIR_STYLES, HAIR_COLORS, EYE_COLORS, LIP_COLORS, SHADOW_COLORS, modelsFor, fabric, findOpt } from './data.js';
import { modelSVG, faceSVG, thumbSVG, swatchSVG, fxSwatchSVG, FX_DEFS } from './render.js';
import { judgeLook, starsFor, hintFor, judgeCollection, rollRun, pickTrend, ACC } from './score.js';
import { GOALS, isDone, levelOf } from './goals.js';
import { newClient, daily, today, duelTheme, hashStr, weekly, weekId, weekLeft, goldTheme, goldId, GOLD_MIN, towerTheme, towerTarget, isBoss } from './clients.js';
import { sfx, soundOn, toggleSound, music } from './sfx.js';
import * as NETW from './online.js';
import * as CLOUDAPI from './cloud.js';
import { COLLECTIONS, COLOF, colOf } from './collections.js';
import { skySVG } from './sky.js';
const SCENE = { P: 1, N: 1, T: 1, L: 1, M: 1, V: 1, S: 1, A: 1, R: 1 };
import { DAILY_FREE, giftOf, riddlesOf, RIDDLE_PRIZE, tasksOf, TASK_PRIZE } from './gifts.js';

const $ = s => document.querySelector(s);
const app = $('#app');
$('#fxdefs defs').innerHTML = FX_DEFS;
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---------- profili e salvataggio ---------- */
// ogni profilo ha la sua partita; prima di sceglierne uno si parte da un ospite, che non viene salvato
const GUEST = { id: 'ospite', name: 'Ospite' };
const keyOf = id => 'orlofilo_v1_' + id;
const ACCKEY = 'orlofilo_accounts';
const slug = n => String(n || '').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 24);
function accounts() {
  let list = []; try { list = JSON.parse(localStorage.getItem(ACCKEY)) || []; } catch { /* registro illeggibile */ }
  return list.filter(x => x && typeof x.id === 'string' && typeof x.name === 'string');
}
function saveAccount(acc) { const list = accounts().filter(x => x.id !== acc.id); list.unshift(acc); try { localStorage.setItem(ACCKEY, JSON.stringify(list)); } catch { /* memoria piena */ } }
function forgetAccount(id) { try { localStorage.setItem(ACCKEY, JSON.stringify(accounts().filter(x => x.id !== id))); } catch { /* memoria piena */ } }
const curAcc = () => accounts().find(x => x.id === profile.id);
let KEY = keyOf(GUEST.id), profile = GUEST;
const peek = id => { try { const s = JSON.parse(localStorage.getItem(keyOf(id))); return s && s.v === 1 ? s : null; } catch { return null; } };
const fresh = () => ({ v: 1, created: new Date().toISOString(), coins: 200, xp: 0, ward: structuredClone(STARTER), unl: {}, ev: {}, side: {}, fin: {}, free: {}, intro: false, stats: {}, goals: {}, seen: {},
  beauty: {}, album: [], clients: [], daily: {}, streak: { last: '', n: 0, best: 0 }, tips: {} });

// capi salvati con versioni precedenti: si completano le scelte che allora non esistevano
function normItem(it) {
  if (!it || !CATS[it.cat]) return it;
  if (it.o.det === 'stampa') { it.o.det = 'none'; it.o.stampa = it.o.stampa || 'cuore'; }
  if (it.cat === 'top' && !it.o.vita) it.o.vita = it.o.lung === 'lungo' ? 'fuori' : 'dentro';
  for (const g of CATS[it.cat].groups) if (it.o[g.k] == null || !g.opts.some(o => o.id === it.o[g.k])) it.o[g.k] = g.opts[0].id;
  return it;
}
// Protezione dei progressi: prima di sovrascrivere un salvataggio con uno che ha molti meno progressi
// ne conserva una copia, e ogni giorno tiene la fotografia del giorno prima.
const progressOf = s => !s ? 0 : (s.xp || 0) + 50 * Object.values(s.ev || {}).filter(e => e?.done).length + 5 * (s.ward?.length || 0);
const SAFE = id => 'orlofilo_safe_' + id, SNAP = id => 'orlofilo_snap_' + id;
let allowDrop = false;
function guardWrite(json) {
  try {
    const prev = localStorage.getItem(KEY);
    if (prev && !allowDrop) {
      let old = null; try { old = JSON.parse(prev); } catch { localStorage.setItem('orlofilo_corrupt_' + profile.id, prev); }
      const lean = o => JSON.stringify({ ...o, album: [] });
      if (old && progressOf(old) > progressOf(JSON.parse(json)) + 50) localStorage.setItem(SAFE(profile.id), lean(old));
      // la fotografia del giorno non viene mai sostituita da una partita con meno progressi
      let snap = null; try { snap = JSON.parse(localStorage.getItem(SNAP(profile.id))); } catch { /* copia illeggibile */ }
      if (old && old.snapDay !== today() && progressOf(old) >= progressOf(snap)) localStorage.setItem(SNAP(profile.id), lean(old));
    }
  } catch { /* la copia di sicurezza è un aiuto in più: se non riesce si salva lo stesso */ }
  allowDrop = false;
  localStorage.setItem(KEY, json);
}
function findSafety(id) {
  let best = null;
  for (const k of [SAFE(id), SNAP(id), 'orlofilo_corrupt_' + id]) { try { const s = JSON.parse(localStorage.getItem(k)); if (s?.v === 1 && (!best || progressOf(s) > progressOf(best.s))) best = { k, s }; } catch { /* copia non leggibile */ } }
  return best;
}
function load() {
  let s = null;
  try { const raw = JSON.parse(localStorage.getItem(KEY)); if (raw && raw.v === 1) s = { ...fresh(), ...raw }; } catch { try { localStorage.setItem('orlofilo_corrupt_' + profile.id, localStorage.getItem(KEY)); } catch { /* niente da salvare */ } }
  s ||= fresh();
  s.ward.forEach(normItem);
  for (const e of [...Object.values(s.ev), ...Object.values(s.side)]) for (const l of Object.values(e.looks || {})) Object.values(l).forEach(normItem);
  for (const l of Object.values(s.free)) Object.values(l).forEach(normItem);
  if (s.album.some(x => x.key?.length > 60 || Object.values(x.look || {}).some(it => it?.name))) s.album = s.album.slice(0, 200).map(x => { const slim = slimLook(x.look || {}); return { ...x, look: slim, key: x.m + ':' + hashStr(JSON.stringify(slim)).toString(36) }; });
  while (s.clients.length < 3) s.clients.push(newClient());
  return s;
}
let S = load();
const lsKeys = () => { const out = []; for (let i = 0; i < localStorage.length; i++) out.push(localStorage.key(i)); return out; };
function freeSpace(step) {
  const ks = lsKeys();
  if (step === 0) ks.filter(k => k.startsWith('orlofilo_corrupt_')).forEach(k => localStorage.removeItem(k));
  if (step === 1) ks.filter(k => (k.startsWith('orlofilo_safe_') || k.startsWith('orlofilo_snap_')) && !k.endsWith('_' + profile.id)).forEach(k => localStorage.removeItem(k));
  if (step === 2) [SAFE(profile.id), SNAP(profile.id)].forEach(k => localStorage.removeItem(k));
  if (step === 3) S.album = S.album.slice(0, 40);
  if (step === 4) S.album = [];
}
const save = () => {
  S.snapDay = today(); S.savedAt = new Date().toISOString(); S.created ||= S.savedAt; scheduleSync();
  for (let step = -1; step <= 4; step++) {
    try {
      if (step >= 0) freeSpace(step);
      const json = JSON.stringify(S);
      if (step < 0) guardWrite(json); else localStorage.setItem(KEY, json);
      if (localStorage.getItem(KEY)?.length !== json.length) throw new Error('scrittura non riuscita');
      if (ui.saveErr) { ui.saveErr = false; document.querySelector('.saveerr')?.remove(); }
      if (step >= 3) toast('Memoria piena: ho alleggerito l’album per salvare la partita.');
      return true;
    } catch { /* si prova a liberare spazio e a riscrivere */ }
  }
  if (!ui.saveErr) { ui.saveErr = true; document.body.insertAdjacentHTML('beforeend', '<div class="saveerr">⚠️ Il telefono non riesce a salvare la partita. Fai un Backup da ⚙️, così non perdi niente.</div>'); }
  return false;
};
const ui = { screen: 'profiles', ch: 'E', ev: null, th: null, model: MODELS[0].id, slot: 'dress', edit: null, run: null, shopTab: 'fab', albumN: 18, salonM: MODELS[0].id, helpTab: 0 };

/* ---------- torneo ---------- */
const TKEY = 'orlofilo_torneo';
// un torneo lasciato a metà da più di 12 ore si chiude da solo
const tFresh = t => { if (t?.cur && !(Date.now() - (t.cur.started || 0) < 12 * 3600e3)) t.cur = null; return t; };
const tLoad0 = () => { try { const t = JSON.parse(localStorage.getItem(TKEY)); if (t?.record) return t; } catch { /* torneo illeggibile */ } return { record: {}, cur: null }; };
const tLoad = () => tFresh(tLoad0());
let T = tLoad();
const tSave = () => { try { localStorage.setItem(TKEY, JSON.stringify(T)); } catch { /* memoria piena */ } };
// chi si sfida: i due profili della partita in corso, altrimenti quelli scelti, altrimenti i due più recenti
function duo() {
  if (T.cur?.duo) return T.cur.duo;
  const ids = accounts().map(x => x.id), out = (T.duo || []).filter(id => ids.includes(id));
  for (const id of ids) if (out.length < 2 && !out.includes(id)) out.push(id);
  return out.slice(0, 2);
}
const other = id => duo().find(x => x !== id);
const pName = id => (accounts().find(p => p.id === id) || { name: id }).name;
const tScore = (w, [a, b] = duo()) => `${pName(a)} ${w[a] || 0} – ${w[b] || 0} ${pName(b)}`;
function usePlayer(id) { if (profile.id === id && S) return; profile = { id, name: pName(id) }; KEY = keyOf(id); S = load(); }
// modifica il salvataggio di un profilo anche quando non è quello in uso
function editSave(id, fn) {
  if (id === profile.id) { fn(S); save(); return; }
  let s = peek(id); if (!s) { const keep = [KEY, S, profile]; usePlayer(id); s = S; [KEY, S, profile] = keep; }
  s.album ||= []; s.stats ||= {}; fn(s);
  try { localStorage.setItem(keyOf(id), JSON.stringify(s)); } catch { /* memoria piena */ }
}
const lookOf = (id, th) => { const s = id === profile.id ? S : peek(id); return s?.side?.[th.id]?.looks?.[th.models[0]] || {}; };
const readyOf = l => !!((l.dress || (l.top && l.bottom)) && l.shoes);

/* ---------- condivisione: codici compatti e dati in arrivo sempre ripuliti ---------- */
const b64u = bytes => { let s = ''; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const unb64u = str => { const s = atob(str.replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(s, c => c.charCodeAt(0)); };
async function pack(obj) {
  const raw = new TextEncoder().encode(JSON.stringify(obj));
  if (typeof CompressionStream === 'undefined') return 'A0' + b64u(raw);
  const z = new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer());
  return 'A1' + b64u(z);
}
async function unpack(code) {
  code = String(code || '').trim().replace(/^.*[#&](sfida|esito)=/, '');
  const kind = code.slice(0, 2), bytes = unb64u(code.slice(2));
  if (kind === 'A0') return JSON.parse(new TextDecoder().decode(bytes));
  if (kind === 'A1') return JSON.parse(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text());
  throw new Error('codice non valido');
}
const hex = (v, d = null) => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v : d;
const str = (v, n) => typeof v === 'string' ? v.replace(/[<>&"]/g, '').slice(0, n) : '';
const num = (v, a, b, d = 0) => Number.isFinite(+v) ? Math.max(a, Math.min(b, +v)) : d;
function cleanItem(it, keepMeta = true) {
  if (!it || typeof it !== 'object' || !CATS[it.cat]) return null;
  const C = CATS[it.cat], out = { id: keepMeta && typeof it.id === 'string' ? it.id.replace(/[^\w]/g, '').slice(0, 40) || uid() : uid(), cat: it.cat, o: {},
    c1: hex(it.c1, '#cccccc'), c2: hex(it.c2, '#ffffff'), fab: C.fab ? (FABRICS.some(f => f.id === it.fab) ? it.fab : 'cotone') : null, pat: C.pat ? (PATTERNS.some(p => p.id === it.pat) ? it.pat : 'unita') : null };
  for (const g of C.groups) out.o[g.k] = g.opts.some(x => x.id === it.o?.[g.k]) ? it.o[g.k] : g.opts[0].id;
  out.name = keepMeta && it.name ? str(it.name, 60) : nameOf(out);
  if (keepMeta && it.cname) out.cname = str(it.cname, 40); if (keepMeta && it.fav) out.fav = true;
  return out;
}
function cleanLook(l, keepMeta = true) { const out = {}; if (l && typeof l === 'object') for (const k of SLOTS) { const it = cleanItem(l[k], keepMeta); if (it && it.cat === k) out[k] = it; } return out; }
function slimLook(l) { return Object.fromEntries(Object.entries(l || {}).filter(([, it]) => it && it.cat).map(([k, it]) => [k, { cat: it.cat, o: it.o, c1: it.c1, c2: it.c2, fab: it.fab, pat: it.pat }])); }
async function shareLink(url, text) {
  if (navigator.share) { try { await navigator.share({ title: 'Orlo & Filo', text, url }); return; } catch (e) { if (e?.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(url); toast('Link copiato: incollalo in chat 📋'); }
  catch { ask(`<h3>Copia questo link</h3><input class="inp" value="${esc(url)}" readonly onfocus="this.select()" aria-label="Link">`, 'Fatto'); }
}
let incoming = null;
function installHint() {
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent), standalone = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
  let off = false; try { off = !!localStorage.getItem('orlofilo_nohint'); } catch { /* nessun problema */ }
  return ios && !standalone && !off ? '<p class="inbox">📲 Per giocare a schermo intero: tocca <b>Condividi</b> e poi <b>«Aggiungi alla schermata Home»</b> <button class="link" data-a="noHint">✕</button></p>' : '';
}

/* ---------- helper di gioco ---------- */
const isCareer = id => THEMES.some(t => t.id === id);
const chapterThemes = c => THEMES.filter(t => t.season === c);
const modelOf = id => ({ ...MODELS.find(m => m.id === id), ...(S.beauty[id] || {}) });
const curModel = () => { if (!ui.ev) return modelOf(ui.model || MODELS[0].id); const l = modelsOf(ui.th); return l.find(x => x.id === ui.model) || l[0]; };
const modelsOf = th => th.models ? th.models.map(id => ({ ...modelOf(id), name: th.who || modelOf(id).name, bio: th.name })) : modelsFor(th).map(m => modelOf(m.id));
const evSt = id => isCareer(id) ? (S.ev[id] ||= { looks: {}, scores: {}, best: 0, stars: 0, done: false }) : (S.side[id] ||= { looks: {}, scores: {}, best: 0, stars: 0, done: false });
const chapterOpen = c => { const i = CHAPTERS.indexOf(c); return i <= 0 || chapterThemes(CHAPTERS[i - 1]).filter(t => S.ev[t.id]?.done).length >= 3; };
const evOpen = t => { const l = chapterThemes(t.season), i = l.indexOf(t); return chapterOpen(t.season) && (i === 0 || !!S.ev[l[i - 1].id]?.done); };
const chapterDone = c => chapterThemes(c).every(t => S.ev[t.id]?.done);
const sideOpen = () => THEMES.some(t => S.ev[t.id]?.done);
const curLook = () => ui.ev ? (evSt(ui.ev).looks[ui.model] ||= {}) : (S.free[ui.model] ||= {});
const othersOf = (th, mId) => th.season === 'K' ? (S.tower?.run?.used || []) : th.season === 'G' ? Object.values(S.ev[th.of]?.looks || {}) : isCareer(th.id) ? chapterThemes(th.season).flatMap(t => Object.entries(S.ev[t.id]?.looks || {}).filter(([m]) => !(t.id === th.id && m === mId)).map(([, l]) => l)) : [];
const goldOf = t => goldTheme(t, modelsFor(t).map(m => m.id));
const crowns = (c = null) => THEMES.filter(t => (!c || t.season === c) && S.gold?.[t.id]?.crown).length;
const nextGold = () => THEMES.find(t => chapterDone(t.season) && !S.gold?.[t.id]?.crown);
const TOWER_NEED = 5, towerOpen = () => THEMES.filter(t => S.ev[t.id]?.done).length >= TOWER_NEED;
const tower = () => (S.tower ||= { best: 0, runs: 0, run: null });
const soloMode = () => { ui.tourMode = false; ui.remoteMode = false; ui.onlineMode = false; };
const totalStars = () => THEMES.reduce((a, t) => a + (S.ev[t.id]?.stars || 0), 0);
const unlocked = (key, price) => COLOF[key] ? !!S.unl['col:' + COLOF[key]] : !price || !!S.unl[key];
const colsReady = () => COLLECTIONS.filter(c => !S.unl['col:' + c.id] && (([x, y]) => x >= y)(c.p(S))).length;
const uid = () => 'w' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36);
const pick = a => a[Math.floor(Math.random() * a.length)];
const level = () => levelOf(S);
const xpFor = lv => 12 * (lv - 1) ** 2;
const title = () => TITLES[Math.min(TITLES.length - 1, Math.floor((level() - 1) / 5))];
const coinsHTML = () => `<span class="coins">🪙 <b class="cnum">${S.coins}</b></span>`;
const starsHTML = n => `<span class="stars">${'★'.repeat(n)}<i>${'★'.repeat(3 - n)}</i></span>`;
const itemName = it => it.cname || it.name;
const warmText = th => th.warm[0] >= 8 ? 'Fa freddo: strati, maglie e tessuti caldi.' : th.warm[1] <= 9 ? 'Fa caldo: tessuti leggeri e pochi strati.' : 'Mezza stagione: uno strato leggero può servire.';
const moodFace = v => v > 0.15 ? '😊' : v < -0.15 ? '😒' : '😐';

function wear(look, it) {
  const l = { ...look, [it.cat]: structuredClone(it) };
  if (it.cat === 'dress') { delete l.top; delete l.bottom; }
  if (it.cat === 'top' || it.cat === 'bottom') delete l.dress;
  return l;
}
function setLook(l) { if (ui.ev) evSt(ui.ev).looks[ui.model] = l; else S.free[ui.model] = l; save(); }
// condizioni dell'uscita (umore dei giudici e tendenza): restano fisse finché non si sfila, poi cambiano
function rollOf(th) {
  if (th.roll) return th.roll;
  const st = evSt(th.id);
  if (!st.roll) { st.roll = { ...rollRun(), trend: pickTrend() }; save(); }
  return st.roll;
}

/* ---------- capi ---------- */
const freeColors = () => PALETTES.filter(p => unlocked('pal:' + p.id, p.price)).flatMap(p => p.colors);
function newItem(cat, random = false) {
  const C = CATS[cat], it = { id: null, cat, o: {}, c1: '#f08bb4', c2: '#ffffff', fab: C.fab ? 'cotone' : null, pat: C.pat ? 'unita' : null };
  for (const g of C.groups) { const ok = g.opts.filter(o => unlocked('o:' + o.id, o.price)); it.o[g.k] = random && !['stampa', 'pos', 'orlo'].includes(g.k) ? pick(ok).id : ok[0].id; }
  if (random) {
    const cols = freeColors(); it.c1 = pick(cols); it.c2 = pick(cols);
    if (C.fab) it.fab = pick(FABRICS.filter(f => unlocked('fab:' + f.id, f.price))).id;
    if (C.pat) it.pat = Math.random() < 0.55 ? 'unita' : pick(PATTERNS.filter(p => unlocked('pat:' + p.id, p.price))).id;
  } else if (cat === 'top') it.o.maniche = 'corte';
  else if (['orecchini', 'collana', 'bracciale', 'cintura'].includes(cat)) it.c1 = '#d4af37';
  else if (cat === 'occhiali') { it.c1 = '#1d1d24'; it.c2 = '#1d1d24'; }
  return it;
}
function nameOf(it) {
  const C = CATS[it.cat], g = it.cat === 'dress' ? 'gonna' : it.cat === 'top' ? 'scollo' : 'forma';
  const base = findOpt(it.cat, g, it.o[g])?.name || C.name;
  const pre = it.cat === 'dress' ? 'Abito ' + base.toLowerCase() : it.cat === 'top' ? 'Top ' + base.toLowerCase() : it.cat === 'bottom' && !findOpt('bottom', 'forma', it.o.forma)?.pants ? 'Gonna ' + base.toLowerCase() : base;
  return pre + (it.fab ? ' in ' + fabric(it.fab).name.toLowerCase() : '');
}
const sortedWard = cat => S.ward.filter(it => it.cat === cat).sort((a, b) => (b.fav ? 1 : 0) - (a.fav ? 1 : 0) || S.ward.indexOf(b) - S.ward.indexOf(a));

/* ---------- modali, toast, consigli ---------- */
function ask(html, yes = 'OK', no = '', cls = '') {
  return new Promise(res => {
    const m = $('#modal');
    m.innerHTML = `<div class="sheet ${cls}">${html}<div class="row">${no ? `<button class="btn ghost" data-r="0">${no}</button>` : ''}<button class="btn" data-r="1">${yes}</button></div></div>`;
    m.classList.add('on');
    m.onclick = e => { const b = e.target.closest('[data-r]'); if (!b) return; const v = m.querySelector('input')?.value; m.classList.remove('on'); m.innerHTML = ''; res(b.dataset.r === '1' ? (v ?? true) : false); };
  });
}
const modalOpen = () => $('#modal').classList.contains('on');
let toastT;
function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 2600); }
async function buy(key, price, name) {
  price = +price;
  if (S.coins < price) { toast(`Ti servono ${price - S.coins} 🪙 in più: sfila, accontenta clienti o fai la sfida del giorno!`); return false; }
  if (!await ask(`<h3>Sbloccare «${esc(name)}»?</h3><p>Costa <b>${price} 🪙</b> · ne hai ${S.coins}.</p>`, 'Sblocca', 'Annulla')) return false;
  S.coins -= price; S.unl[key] = 1; save(); sfx.coin(); toast(`«${name}» sbloccato ✨`); setTimeout(checkGoals, 2700); return true;
}
const TIPS = {
  map: ['La carriera', CHAPTERS.length + ' tappe, cinque sfilate ciascuna. Ogni sfilata superata (almeno 6.0) apre la successiva; con 3 sfilate superate si apre la città dopo. Quando le hai superate tutte e cinque, parte la <b>Gran Sfilata</b> con le dieci modelle.'],
  brief: ['Il briefing', 'Qui leggi cosa vuole la giuria: le <b>richieste</b> del tema, i <b>colori</b> giusti, il <b>clima</b>, la <b>tendenza del momento</b> e l’umore dei giudici. Umore e tendenza cambiano a ogni uscita in passerella.'],
  dress: ['Il camerino', 'Scegli una categoria in alto e tocca un capo per indossarlo. Con <b>＋ Disegna</b> crei un capo nuovo. Il suggerimento in basso a sinistra ti dice cosa migliorare; ↻ gira la modella per vederla di schiena, 📸 fa la foto del look, 💾 lo salva nell’album.'],
  editor: ['L’atelier', 'Componi il capo: forma, tessuto, colori, fantasia e dettagli. I lucchetti si sbloccano con le monete. Per i top puoi scegliere se portarli <b>dentro o fuori</b>, per i pantaloni se vanno <b>dentro gli stivali</b>.'],
  result: ['Come vota la giuria', 'Ogni giudice pesa sei criteri in modo diverso: colori, tema, stagione, accessori, creatività e coerenza dello stile. In più ha <b>gusti personali</b> (💖 ama, 💢 detesta) e un umore che cambia ogni volta.'],
  clients: ['Le clienti', 'Richieste sempre nuove, infinite: ogni cliente ha un’occasione e a volte una <b>richiesta obbligatoria</b>. Se la ignori il voto cala molto. Accontentarle fa guadagnare monete ed esperienza.'],
  salon: ['Il salone', 'Taglio, colore dei capelli, occhi, rossetto, ombretto e lentiggini per ogni modella. Le modifiche valgono ovunque nel gioco.'],
  album: ['L’album', 'Ogni look che sfila finisce qui con il suo voto. Toccane uno per la foto da condividere.'],
};
function tip(screen) {
  if (!TIPS[screen] || S.tips[screen]) return;
  if (NET && ['dress', 'editor'].includes(screen)) return;
  S.tips[screen] = 1; save();
  setTimeout(() => { if (!modalOpen() && ui.screen === screen) ask(`<p class="over">Consiglio</p><h3>${TIPS[screen][0]}</h3><p>${TIPS[screen][1]}</p>`, 'Ho capito'); }, 450);
}

function restore(raw) {
  const s = fresh(), r = raw || {};
  s.coins = num(r.coins, 0, 1e7, 200); s.xp = num(r.xp, 0, 1e8); s.intro = true;
  s.ward = (Array.isArray(r.ward) ? r.ward : []).map(it => cleanItem(it)).filter(Boolean); if (!s.ward.length) s.ward = structuredClone(STARTER).map(normItem);
  const okKey = k => /^(fab|pat|pal|o|hair|col):[\w]+$/.test(k);
  for (const k of Object.keys(r.unl || {})) if (okKey(k)) s.unl[k] = 1;
  for (const t of THEMES) { const e = r.ev?.[t.id]; if (!e) continue;
    s.ev[t.id] = { looks: Object.fromEntries(Object.entries(e.looks || {}).filter(([m]) => MODELS.some(x => x.id === m)).map(([m, l]) => [m, cleanLook(l)])),
      scores: Object.fromEntries(Object.entries(e.scores || {}).filter(([m]) => MODELS.some(x => x.id === m)).map(([m, v]) => [m, num(v, 0, 10)])), best: num(e.best, 0, 10), stars: num(e.stars, 0, 3), done: !!e.done }; }
  for (const c of CHAPTERS) { const f = r.fin?.[c]; if (f) s.fin[c] = { score: num(f.score, 0, 10), rank: str(f.rank, 40) }; }
  for (const [m, l] of Object.entries(r.free || {})) if (MODELS.some(x => x.id === m)) s.free[m] = cleanLook(l);
  for (const [k, v] of Object.entries(r.stats || {})) if (k === 'cats') s.stats.cats = Object.fromEntries(Object.keys(v || {}).filter(c => CATS[c]).map(c => [c, 1])); else if (/^\w+$/.test(k)) s.stats[k] = num(v, 0, 1e7);
  for (const g of GOALS) { if (r.goals?.[g.id]) s.goals[g.id] = 1; if (r.seen?.[g.id]) s.seen[g.id] = 1; }
  for (const [m, b] of Object.entries(r.beauty || {})) if (MODELS.some(x => x.id === m) && b) s.beauty[m] = Object.fromEntries(Object.entries({ style: HAIR_STYLES.some(h => h.id === b.style) ? b.style : null, hair: hex(b.hair), eyes: hex(b.eyes), lips: hex(b.lips), shadow: hex(b.shadow), freckles: b.freckles == null ? null : b.freckles ? 1 : 0 }).filter(([, v]) => v != null));
  s.album = (Array.isArray(r.album) ? r.album : []).slice(0, 300).filter(a => a && MODELS.some(x => x.id === a.m)).map(a => ({ id: uid(), key: str(a.key, 4000), m: a.m, name: str(a.name, 30), look: cleanLook(a.look), title: str(a.title, 60), avg: num(a.avg, 0, 10), date: str(a.date, 10) }));
  for (const [d, v] of Object.entries(r.daily || {})) if (/^\d{4}-\d\d-\d\d$/.test(d)) s.daily[d] = { stars: num(v?.stars, 0, 3), avg: num(v?.avg, 0, 10) };
  s.streak = { last: /^\d{4}-\d\d-\d\d$/.test(r.streak?.last || '') ? r.streak.last : '', n: num(r.streak?.n, 0, 1e4), best: num(r.streak?.best, 0, 1e4) };
  for (const k of Object.keys(r.tips || {})) if (TIPS[k]) s.tips[k] = 1;
  const dstr = v => typeof v === 'string' && /^[\d\-T:.Z+]+$/.test(v) ? v : undefined;
  for (const k of ['created', 'savedAt', 'cloudAt', 'resetAt']) if (dstr(r[k])) s[k] = r[k];
  for (const k of ['lastLogin', 'lastBackup', 'snapDay']) if (/^\d{4}-\d\d-\d\d$/.test(r[k] || '')) s[k] = r[k];
  s.loginN = num(r.loginN, 0, 1e5);
  if (r.gifts && typeof r.gifts === 'object') for (const [d, g] of Object.entries(r.gifts)) if (/^\d{4}-\d\d-\d\d$/.test(d) && g && typeof g === 'object') s.gifts = { ...(s.gifts || {}), [d]: Object.fromEntries(Object.entries(g).filter(([k]) => /^[\w]+$/.test(k)).map(([k, v]) => [k, k === 'riddles' && v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([q, x]) => [str(q, 8), str(x, 80)])) : v ? 1 : 0])) };
  if (r.day && /^\d{4}-\d\d-\d\d$/.test(r.day.date || '')) s.day = Object.fromEntries(Object.entries(r.day).map(([k, v]) => [k, k === 'date' ? r.day.date : num(v, 0, 1e6)]));
  if (r.rseen && typeof r.rseen === 'object') s.rseen = Object.fromEntries(Object.keys(r.rseen).slice(0, 500).map(k => [str(k, 40), 1]));
  // i clienti si ricostruiscono dal loro seme: restano gli stessi anche passando dall'online o da un backup
  s.clients = (Array.isArray(r.clients) ? r.clients : []).filter(c => c && /^[a-z0-9]{6,40}$/.test(c.seed || '')).slice(0, 3).map(c => newClient(c.seed));
  while (s.clients.length < 3) s.clients.push(newClient());
  // look in corso per clienti e sfida del giorno
  const keepSide = new Set([...s.clients.map(c => c.id), 'd_' + today(), 'w_' + weekId()]);
  // Edizione Oro e Torre
  for (const t of THEMES) { const g = r.gold?.[t.id]; if (g) (s.gold ||= {})[t.id] = { best: num(g.best, 0, 10), crown: g.crown ? 1 : 0 }; keepSide.add('g_' + t.id); }
  if (r.tower && typeof r.tower === 'object') { const u = r.tower.run, ok = u && /^[a-z0-9]{4,24}$/.test(u.seed || '');
    s.tower = { best: Math.floor(num(r.tower.best, 0, 999)), runs: num(r.tower.runs, 0, 1e5), run: ok ? { seed: u.seed, n: Math.floor(num(u.n, 1, 999, 1)), hearts: Math.floor(num(u.hearts, 1, 3, 3)), used: (Array.isArray(u.used) ? u.used : []).slice(-8).map(l => slimLook(cleanLook(l, false))) } : null };
    if (ok) keepSide.add('k_' + u.seed + '_' + s.tower.run.n); }
  for (const [w, v] of Object.entries(r.weekly || {})) if (/^\d{4}-W\d\d$/.test(w) && v) (s.weekly ||= {})[w] = { avg: num(v.avg, 0, 10), stars: num(v.stars, 0, 3), m: MODELS.some(x => x.id === v.m) ? v.m : MODELS[0].id, look: slimLook(cleanLook(v.look, false)) };
  for (const [id, e] of Object.entries(r.side || {})) if (keepSide.has(id) && e) s.side[id] = { looks: Object.fromEntries(Object.entries(e.looks || {}).filter(([m]) => MODELS.some(x => x.id === m)).map(([m, l]) => [m, cleanLook(l)])),
    scores: Object.fromEntries(Object.entries(e.scores || {}).filter(([m]) => MODELS.some(x => x.id === m)).map(([m, v]) => [m, num(v, 0, 10)])), best: num(e.best, 0, 10), stars: num(e.stars, 0, 3), done: !!e.done };
  for (const c of COLLECTIONS) if (r.colSeen?.[c.id]) (s.colSeen ||= {})[c.id] = 1;
  if (dstr(r.safeSeen)) s.safeSeen = r.safeSeen;
  return s;
}
// premi della sfida a distanza: una volta sola per sfida e per profilo
function remoteReward(seed, won, tie, th, look, avg) {
  S.rseen ||= {}; if (S.rseen[seed]) return; S.rseen[seed] = 1;
  const gain = won ? 100 : tie ? 60 : 30; dayStat('duels'); S.coins += gain; S.stats.remote = (S.stats.remote || 0) + 1;
  const m = modelOf(th.models[0]); addAlbum(m, look, 'Sfida a distanza · ' + th.name, avg); save();
  setTimeout(() => toast(`+${gain} 🪙 per la sfida`), 900);
}
function openIncoming(inc) {
  const th = duelTheme(0, inc.seed);
  if (inc.type === 'sfida') { ui.remote = { role: 'guest', seed: inc.seed, th, from: inc.from, look: inc.look }; ui.remoteMode = true; return go('remote'); }
  const a = { key: 'a', name: inc.a.n, look: inc.a.l, res: judgeLook(inc.a.l, th, [], th.roll) }, b = { key: 'b', name: inc.b.n, look: inc.b.l, res: judgeLook(inc.b.l, th, [], th.roll) };
  const diff = a.res.avg - b.res.avg, win = Math.abs(diff) < 0.05 ? 'pari' : diff > 0 ? 'a' : 'b';
  if (inc.a.n === profile.name) remoteReward(inc.seed, win === 'a', win === 'pari', th, a.look, a.res.avg);
  ui.duel = { th, sides: [a, b], win, msg: win === 'pari' ? 'Pareggio!' : `Vince ${win === 'a' ? a.name : b.name}!`, nextA: 'switchProfile', nextL: 'Fine ›' };
  go('duel');
}
async function readHash() {
  const m = location.hash.match(/^#(sfida|esito)=(.+)$/); if (!m) return;
  history.replaceState(null, '', location.pathname + location.search);
  try {
    const d = await unpack(m[2]), seed = str(d.s, 40);
    if (!seed) throw new Error('vuoto');
    incoming = m[1] === 'sfida' ? { type: 'sfida', seed, from: str(d.n, 20) || 'Avversaria', look: cleanLook(d.l, false) }
      : { type: 'esito', seed, a: { n: str(d.a?.n, 20), l: cleanLook(d.a?.l, false) }, b: { n: str(d.b?.n, 20), l: cleanLook(d.b?.l, false) } };
    if (ui.screen === 'profiles') render();
  } catch { toast('Il link della sfida non è valido.'); }
}

function dayStat(k, v = 1, mode = 'add') {
  const t = today(); if (S.day?.date !== t) S.day = { date: t };
  S.day[k] = mode === 'max' ? Math.max(S.day[k] || 0, v) : (S.day[k] || 0) + v;
}
const dayVal = k => (S.day?.date === today() ? S.day[k] || 0 : 0);
const giftsToClaim = () => { const t = today(), g = S.gifts?.[t] || {}; return (g.gift ? 0 : 1) + tasksOf(t).filter(x => !g['t_' + x.id] && dayVal(x.k) >= x.n).length + riddlesOf(t).filter(r => !(r.id in (g.riddles || {}))).length; };
// prossima sfilata da giocare: la prima non superata in una città aperta
function nextShow() {
  for (const c of CHAPTERS) { if (!chapterOpen(c)) break; const l = chapterThemes(c), i = l.findIndex(t => !S.ev[t.id]?.done); if (i >= 0) return { t: l[i], i, done: l.filter(t => S.ev[t.id]?.done).length }; }
  return null;
}
const backupDue = () => progressOf(S) > 100 && (!S.lastBackup || (Date.now() - Date.parse(S.lastBackup)) > 7 * 864e5);
function loginBonus() {
  const t = today(); if (S.lastLogin === t) return 0;
  const y = new Date(Date.now() - 864e5), yd = `${y.getFullYear()}-${String(y.getMonth() + 1).padStart(2, '0')}-${String(y.getDate()).padStart(2, '0')}`;
  S.loginN = S.lastLogin === yd ? (S.loginN || 0) + 1 : 1; S.lastLogin = t;
  const b = DAILY_FREE; S.coins += b; save(); return b;
}

/* ---------- modella girevole in 3D: fronte e schiena su due facce, si trascina col dito ---------- */
function turntable(m, look, vb) {
  const o = vb ? { vb } : {};
  return `<div class="t3"><div class="t3s"><div class="t3d ${ui.backView ? 'isb' : ''}" style="--a:${ui.backView ? 180 : 0}deg"><div class="t3f">${modelSVG(m, look, { ...o, lite: liteMode() || !!ui.backView })}</div><div class="t3f t3b">${modelSVG(m, look, { ...o, back: true, lite: liteMode() || !ui.backView })}</div></div></div><i class="t3shade"></i></div>`;
}
let drag = null;
app.addEventListener('pointerdown', e => {
  const t = e.target.closest('.t3d'); if (!t) return;
  drag = { el: t, x: e.clientX, a0: ui.backView ? 180 : 0, a: ui.backView ? 180 : 0 }; t.classList.add('drag'); t.setPointerCapture?.(e.pointerId);
});
app.addEventListener('pointermove', e => {
  if (!drag) return;
  drag.a = drag.a0 + (e.clientX - drag.x) * 1.1; drag.el.style.setProperty('--a', drag.a + 'deg'); drag.el.classList.toggle('isb', Math.cos(drag.a * Math.PI / 180) < 0);
  const sh = drag.el.closest('.t3')?.querySelector('.t3shade'); if (sh) sh.style.opacity = Math.abs(Math.sin(drag.a * Math.PI / 180)) * 0.5;
});
const endDrag = () => {
  if (!drag) return;
  const d = drag; drag = null; d.el.classList.remove('drag');
  const snap = Math.round(d.a / 180) * 180; d.el.style.setProperty('--a', snap + 'deg'); d.el.classList.toggle('isb', Math.cos(snap * Math.PI / 180) < 0);
  const sh = d.el.closest('.t3')?.querySelector('.t3shade'); if (sh) sh.style.opacity = 0;
  const back = ((snap / 180) % 2 + 2) % 2 === 1;
  if (back !== !!ui.backView) { ui.backView = back; const tag = document.querySelector('.dress .nameTag'); if (tag && ui.screen === 'dress') tag.textContent = tag.textContent.replace(' · di schiena', '') + (back ? ' · di schiena' : ''); }
};
app.addEventListener('pointerup', endDrag); app.addEventListener('pointercancel', endDrag);

/* ---------- sfilata online ---------- */
let NET = null;
const PTS = [3, 2, 1, 0];
function netPlayers() { return NET.players.map(p => ({ id: p.id, name: p.name, ready: !!p.ready, pts: p.pts || 0 })); }
const netRender = () => { if (['online', 'arena', 'podium'].includes(ui.screen)) render(); else if (ui.screen === 'dress' && ui.onlineMode) render(); };
function netError(e) {
  const m = String(e?.message || e);
  toast(m === 'stanza' ? 'Stanza non trovata: controlla il codice.' : m === 'tempo' ? 'Nessuna risposta dalla stanza: riprova.' : m === 'libreria' ? 'Non riesco a caricare il gioco online: serve internet.' : 'Connessione non riuscita: controlla internet e riprova.');
}
function scoreRound(entries) {
  const th = NET.th;
  const rows = entries.filter(e => readyOf(e.look)).map(e => ({ ...e, res: judgeLook(e.look, th, [], th.roll) })).sort((a, b) => b.res.avg - a.res.avg);
  rows.forEach((r, i) => { r.rank = i && Math.abs(r.res.avg - rows[i - 1].res.avg) < 0.05 ? rows[i - 1].rank : i + 1; r.gain = PTS[r.rank - 1] ?? 0; });
  return rows;
}
function showRound(n, entries, players) {
  const rows = scoreRound(entries); NET.players = players; NET.phase = 'result'; NET.lastRows = rows;
  const me = rows.find(r => r.id === NET.myId); if (me) { addAlbum(modelOf(NET.th.models[0]), me.look, 'Online · ' + NET.th.name, me.res.avg); dayStat('duels'); save(); }
  ui.arena = { th: NET.th, n, rows, final: n >= NET.rounds, msg: rows.length ? (rows[0].id === NET.myId ? 'Hai vinto la manche!' : `Manche a ${rows[0].name}!`) : 'Nessun look in passerella' };
  clearTimeout(NET.autoT); go('arena'); sfx.win();
}
function showEnd(players) {
  const rows = players.slice().sort((a, b) => b.pts - a.pts);
  rows.forEach((r, i) => { r.rank = i && r.pts === rows[i - 1].pts ? rows[i - 1].rank : i + 1; r.me = r.id === NET.myId; });
  const me = rows.find(r => r.me), gain = !me ? 0 : me.rank === 1 ? 200 : me.rank === 2 ? 100 : 50;
  if (!NET.paid) { NET.paid = 1; S.coins += gain; S.stats.online = (S.stats.online || 0) + 1; save(); }
  ui.podium = { rows, gain }; NET.phase = 'end'; go('podium'); sfx.level();
}
function startLocalRound(n, seed, ms) {
  NET.round = n; NET.seed = seed; NET.th = duelTheme(n, seed); NET.deadline = Date.now() + ms; NET.phase = 'dress'; NET.sent = false;
  NET.players.forEach(p => { p.ready = false; });
  clearTimeout(NET.autoT); NET.autoT = setTimeout(() => { if (NET?.phase === 'dress' && !NET.sent) ACT.onReady(true); }, Math.max(0, ms - 1500));
  ui.onlineMode = true; ui.tourMode = false; ui.remoteMode = false; go('online'); sfx.level(); toast(`Manche ${n}: vesti la modella!`);
}
// chi ha creato la stanza fa da arbitro: raccoglie i look e manda a tutte lo stesso risultato
function hostMsg(id, d) {
  if (!NET || !d || typeof d !== 'object') return;
  if (d.t === 'hello') {
    if (NET.phase !== 'lobby' || NET.players.length >= 4) { NETW.toOne(id, { t: 'full' }); return setTimeout(() => NETW.kick(id), 500); }
    if (!NET.players.some(p => p.id === id)) NET.players.push({ id, name: str(d.name, 16) || 'Giocatrice', pts: 0 });
    NETW.toAll({ t: 'lobby', players: netPlayers(), rounds: NET.rounds }); netRender();
  } else if (d.t === 'look' && NET.phase === 'dress') {
    NET.entries[id] = cleanLook(d.look, false); const p = NET.players.find(x => x.id === id); if (p) p.ready = true;
    NETW.toAll({ t: 'status', players: netPlayers() }); netRender(); hostCheck();
  }
}
function hostEvt(type, id) {
  if (!NET) return;
  if (type === 'leave') { NET.players = NET.players.filter(p => p.id !== id); delete NET.entries?.[id]; NETW.toAll({ t: NET.phase === 'lobby' ? 'lobby' : 'status', players: netPlayers(), rounds: NET.rounds }); netRender(); hostCheck(); }
}
function hostCheck() { if (NET?.phase === 'dress' && NET.players.every(p => p.ready)) setTimeout(hostFinish, 600); }
function hostRound() {
  const n = (NET.round || 0) + 1, seed = Math.random().toString(36).slice(2, 10) + Date.now().toString(36), ms = NET.mins * 60000;
  NET.entries = {}; NETW.toAll({ t: 'round', n, seed, ms, rounds: NET.rounds });
  startLocalRound(n, seed, ms);
  clearTimeout(NET.hostT); NET.hostT = setTimeout(hostFinish, ms + 3500);
}
function hostFinish() {
  if (!NET || NET.phase !== 'dress') return;
  clearTimeout(NET.hostT);
  const entries = NET.players.filter(p => NET.entries[p.id]).map(p => ({ id: p.id, name: p.name, look: NET.entries[p.id] }));
  const rows = scoreRound(entries); for (const r of rows) { const p = NET.players.find(x => x.id === r.id); if (p) p.pts = (p.pts || 0) + r.gain; }
  const players = netPlayers();
  NETW.toAll({ t: 'result', n: NET.round, entries: entries.map(e => ({ ...e, look: slimLook(e.look) })), players });
  showRound(NET.round, entries, players);
}
function guestMsg(from, d) {
  if (!NET || !d || typeof d !== 'object') return;
  const players = Array.isArray(d.players) ? d.players.slice(0, 4).map(p => ({ id: str(p.id, 60), name: str(p.name, 16) || 'Giocatrice', ready: !!p.ready, pts: num(p.pts, 0, 99) })) : null;
  if (d.t === 'full') { toast('La stanza è piena o la partita è già iniziata.'); return ACT.onLeave(); }
  if (d.t === 'lobby' && players) { NET.players = players; NET.rounds = num(d.rounds, 1, 5, 3); netRender(); }
  else if (d.t === 'status' && players) { NET.players = players; netRender(); }
  else if (d.t === 'round') { NET.rounds = num(d.rounds, 1, 5, 3); startLocalRound(num(d.n, 1, 5, 1), str(d.s ?? d.seed, 40), num(d.ms, 30000, 600000, 240000)); }
  else if (d.t === 'result' && players) {
    const entries = (Array.isArray(d.entries) ? d.entries.slice(0, 4) : []).map(e => ({ id: str(e.id, 60), name: str(e.name, 16), look: cleanLook(e.look, false) }));
    showRound(num(d.n, 1, 5, 1), entries, players);
  } else if (d.t === 'end' && players) showEnd(players);
}
function guestEvt(type) { if (type === 'leave' && NET) { toast('La stanza è stata chiusa.'); NETW.leave(); NET = null; ui.onlineMode = false; if (['online', 'arena', 'dress'].includes(ui.screen)) go('online'); } }
// cronometro visibile in camerino e nella stanza
setInterval(() => {
  if (NET?.phase !== 'dress') return;
  const s = Math.max(0, Math.round((NET.deadline - Date.now()) / 1000)), txt = `⏱ ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  document.querySelectorAll('.otimer').forEach(el => { el.textContent = txt; el.classList.toggle('late', s < 30); });
}, 500);

// passerella disegnata in prospettiva (in SVG, così è uguale in tutti i browser)
const LANE = (() => {
  const W = 217, H = 70, xl = y => 96 - 36 * (y / H), xr = y => 121 + 36 * (y / H), ys = Array.from({ length: 16 }, (_, i) => +(H * (i / 15) ** 1.7).toFixed(2));
  let bulbs = '', seams = '';
  for (const y of ys) { const rr = (0.3 + 1.3 * y / H).toFixed(2); bulbs += `<circle cx="${(xl(y) - 2.2 - 2 * y / H).toFixed(1)}" cy="${y}" r="${rr}"/><circle cx="${(xr(y) + 2.2 + 2 * y / H).toFixed(1)}" cy="${y}" r="${rr}"/>`; seams += `<path d="M${xl(y).toFixed(1)},${y}H${xr(y).toFixed(1)}"/>`; }
  return `<svg class="lanesvg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><defs>
    <linearGradient id="ln-x" x1="0" x2="1"><stop offset="0" stop-color="#d8c4dc"/><stop offset=".5" stop-color="#fff8fb"/><stop offset="1" stop-color="#d8c4dc"/></linearGradient>
    <linearGradient id="ln-y" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1b2e" stop-opacity=".55"/><stop offset=".35" stop-color="#2a1b2e" stop-opacity="0"/></linearGradient>
    <radialGradient id="ln-b"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#ffe2a8"/><stop offset="1" stop-color="#ffcf7a" stop-opacity="0"/></radialGradient>
    <linearGradient id="ln-s" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
    <path d="M96,0 L121,0 L157,${H} L60,${H}Z" fill="url(#ln-x)"/><path d="M104,0 L113,0 L124,${H} L93,${H}Z" fill="url(#ln-s)" opacity=".55"/>
    <g stroke="#2a1b2e" stroke-opacity=".08" stroke-width=".25">${seams}</g><path d="M96,0 L121,0 L157,${H} L60,${H}Z" fill="url(#ln-y)"/>
    <path d="M96,0 L60,${H} M121,0 L157,${H}" stroke="#c9a15a" stroke-width=".9"/><g class="bulbs" fill="url(#ln-b)">${bulbs}</g></svg>`;
})();

/* ---------- salvataggio online automatico ---------- */
let syncT = null, syncing = false;
ui.sync = '';
function scheduleSync(ms = 3500) {
  const acc = curAcc(); if (!acc || acc.pin == null || !CLOUDAPI.cloudOn()) return;
  clearTimeout(syncT); syncT = setTimeout(syncNow, ms); setSync('wait');
}
function setSync(st) { ui.sync = st; document.querySelectorAll('.syncpill').forEach(el => { el.dataset.st = st; el.textContent = SYNC_TXT[st] || '☁️'; }); }
const SYNC_TXT = { ok: '☁️ ✓', wait: '☁️ …', err: '☁️ !', off: '☁️ ✕' };
async function syncNow() {
  const acc = curAcc(); if (!acc || acc.pin == null || !CLOUDAPI.cloudOn() || syncing) return;
  clearTimeout(syncT); syncing = true; setSync('wait');
  try {
    const r = await CLOUDAPI.push(acc.name, acc.pin, S);
    if (r?.ok) { S.cloudAt = r.updated_at; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* memoria piena */ } setSync('ok'); }
    else { setSync('err'); if (r?.err === 'bad' || r?.err === 'nouser') toast('Salvataggio online rifiutato: rientra nell’account.'); }
  } catch { setSync('off'); syncT = setTimeout(syncNow, 30000); }
  syncing = false;
}
document.addEventListener('visibilitychange', () => { if (document.hidden && ui.sync === 'wait') syncNow(); });
window.addEventListener('online', () => { if (ui.sync === 'off' || ui.sync === 'wait') syncNow(); });
// all'apertura dell'account: si prende la versione più recente tra telefono e online
async function syncPull() {
  const acc = curAcc(); if (!acc || acc.pin == null || !CLOUDAPI.cloudOn()) return;
  setSync('wait');
  try {
    const r = await CLOUDAPI.login(acc.name, acc.pin);
    if (!r?.ok) { setSync('err'); if (r?.err) toast(CLOUDAPI.ERR[r.err] || 'Accesso online non riuscito.'); return; }
    const cloud = r.data && r.data.v === 1 ? r.data : null, cT = Date.parse(cloud?.savedAt || r.updated_at || 0), lT = Date.parse(S.savedAt || 0);
    if (cloud && cloud.savedAt && cloud.savedAt === S.savedAt) { S.cloudAt = r.updated_at; setSync('ok'); }           // stessa identica partita: niente da fare
    else if (cloud && S.cloudAt && S.cloudAt === r.updated_at) syncNow();                                               // online c'è ancora il mio ultimo invio: mando le novità
    else if (cloud && cT > lT + 2000 && progressOf(cloud) + 50 >= progressOf(S)) { S = restore(cloud); S.cloudAt = r.updated_at; allowDrop = true; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* memoria piena */ } setSync('ok'); if (ui.screen === 'home') render(); else if (!['profiles', 'login'].includes(ui.screen)) go('home'); toast('☁️ Partita aggiornata dall’online'); }
    else if (!cloud || lT > cT + 2000 || progressOf(S) > progressOf(cloud) + 50) syncNow();
    else setSync('ok');
  } catch { setSync('off'); }
}

/* ---------- vetrina in home ---------- */
const DEMO = [
  { dress: 'Abito a fiori', shoes: 'Sandali cuoio', borsa: 'Shopper' },
  { top: 'Crop tee lilla', bottom: 'Jeans baggy chiari', shoes: 'Sneakers bianche', occhiali: 'Occhiali da sole' },
  { top: 'Maglione panna', bottom: 'Gonna skater rosa', shoes: 'Stivali neri', outer: 'Cappotto cammello' },
  { top: 'T-shirt bianca', bottom: 'Jeans dritti', shoes: 'Sneakers bianche', borsa: 'Shopper' },
].map(l => Object.fromEntries(Object.entries(l).map(([k, n]) => [k, normItem(structuredClone(STARTER.find(x => x.name === n)))])));
function showcase() {
  const out = S.album.slice(0, 4).map(a => [modelOf(a.m), a.look]);
  for (let i = 0; out.length < 4; i++) out.push([modelOf(MODELS[[0, 1, 3, 6][i]].id), DEMO[i]]);
  return out;
}
const bar = (titleHTML, right = coinsHTML()) => `<header class="bar"><button class="ic" data-a="back" aria-label="Indietro">‹</button><h2>${titleHTML}</h2><div class="bar-r">${right}</div></header>`;
const PART = { armonia: 'Colori', tema: 'Tema', stagione: 'Clima', accessori: 'Accessori', creativita: 'Creatività', coerenza: 'Stile' };
const SNOW = `<div class="snow">${Array.from({ length: 26 }, (_, i) => `<i style="left:${(i * 41) % 100}%;animation-delay:${-(i * 0.47) % 6}s;animation-duration:${4 + (i % 5)}s"></i>`).join('')}</div>`;
const COLD = th => th.warm[0] >= 8;

/* ---------- schermate ---------- */
const SCREENS = {
  profiles() {
    const accs = accounts(), cloud = CLOUDAPI.cloudOn();
    const cards = accs.map(p => {
      const s = peek(p.id), st = s ? THEMES.reduce((t, x) => t + (s.ev?.[x.id]?.stars || 0), 0) : 0;
      return `<div class="pcw"><button class="pcard" data-a="profile" data-id="${esc(p.id)}"><span class="mono">${esc(p.name[0] || '?')}</span><b>${esc(p.name)}${p.pin != null ? ' <i class="cl">☁️</i>' : ''}</b><small>${s ? `Livello ${levelOf(s)} · 🪙 ${s.coins} · ★ ${st}/${THEMES.length * 3}` : 'Nuova partita'}</small></button></div>`;
    }).join('');
    return `<section class="profiles"><p class="over">Maison de mode</p><h1 class="logo">ORLO<em>&amp;</em>filo</h1><p class="tag">Chi gioca?</p>${installHint()}${incoming ? `<p class="inbox">${incoming.type === 'sfida' ? `📩 <b>${esc(incoming.from)}</b> ti ha mandato una sfida: scegli chi risponde` : `📩 È arrivato l’esito della sfida con <b>${esc(incoming.b.n)}</b>: scegli il tuo profilo`}</p>` : ''}
      <div class="pcards">${cards}<button class="pcard add" data-a="loginGo"><span class="mono">＋</span><b>${cloud ? 'Entra o crea' : 'Nuovo profilo'}</b><small>${cloud ? 'account con salvataggio online' : 'su questo dispositivo'}</small></button></div>
      ${accs.length > 1 ? '<button class="btn ghost duelbtn" data-a="tourGo">⚔️ Torneo tra due profili' + (T.cur ? ' · in corso' : '') + '</button>' : ''}</section>`;
  },
  login() {
    const cloud = CLOUDAPI.cloudOn();
    return bar('<span class="ser">' + (cloud ? 'Il tuo account' : 'Nuovo profilo') + '</span>', '') + `<section class="login"><div class="tcard">
      <p class="over">${cloud ? 'Accedi o crea un account' : 'Profilo su questo dispositivo'}</p>
      <label class="lbl" for="lgname">Nome</label><input id="lgname" class="inp" maxlength="24" autocomplete="username" autocapitalize="words" placeholder="Es. Stella">
      ${cloud ? '<label class="lbl" for="lgpin">Password</label><input id="lgpin" class="inp" type="password" maxlength="64" autocomplete="current-password" placeholder="Almeno 8 caratteri">' : ''}
      <div class="row">${cloud ? '<button class="btn ghost" data-a="doRegister">Crea account</button><button class="btn" data-a="doLogin">Entra</button>' : '<button class="btn" data-a="doLocal">Gioca</button>'}</div>
      ${cloud ? '<button class="lnk" data-a="doLocal">Gioca senza account (solo su questo telefono)</button>' : ''}
      <p class="desc sm">${cloud ? 'Scegli una password di almeno 8 caratteri, diversa da quelle che usi altrove. La partita si salva online da sola: entri da qualsiasi telefono o computer e ritrovi tutto. Se su questo telefono c’è già una partita con lo stesso nome, creando l’account viene portata online così com’è.' : 'La partita resta su questo dispositivo: non serve nessun account.'}</p>
    </div></section>`;
  },
  home() {
    const sc = showcase(), d = ([m, l], i) => `<div class="hd hd${i}"><i class="spot"></i>${modelSVG(m, l)}</div>`, lv = level(), side = sideOpen();
    const pct = Math.min(100, Math.round((S.xp - xpFor(lv)) / (xpFor(lv + 1) - xpFor(lv)) * 100));
    const wDone = S.weekly?.[weekId()], dl = daily(), dDone = S.daily[dl.date], nx = nextShow(), gifts = giftsToClaim(), goals = toClaim();
    const ng = nx ? null : nextGold(), nc = CHAPTERS.filter(chapterDone).length * 5;
    const hero = nx ? ['openEv', `data-id="${nx.t.id}"`, nx.t.emoji, `${SEASONS[nx.t.season].emoji} ${SEASONS[nx.t.season].name} · sfilata ${nx.i + 1} di 5`, nx.t.name, nx.done / 5 * 100]
      : ng ? ['openGold', `data-id="${ng.id}"`, '👑', `Edizione Oro · ${crowns()} corone su ${nc}`, ng.name, crowns() / nc * 100]
      : ['towerGo', '', '🗼', 'Hai vinto tutto: resta la vetta', 'La Torre della Moda', 100];
    const dock = (a, icon, label, extra = '', badge = '', lock = false) => `<button class="dk ${lock ? 'lock' : ''}" data-a="${a}" ${extra}><span>${icon}</span><b>${label}</b>${badge ? `<i class="badge">${badge}</i>` : ''}</button>`;
    const card = (a, icon, title, sub, extra = '', hot = false, lock = false) => `<button class="hc ${hot ? 'hot' : ''} ${lock ? 'lock' : ''}" data-a="${a}" ${extra}><span>${icon}</span><div><b>${title}</b><small>${sub}</small></div></button>`;
    return `<section class="home2">
      <header class="htop">
        <button class="who" data-a="switchProfile" aria-label="Cambia profilo"><span class="mono">${esc(profile.name[0])}</span><div><b>${esc(profile.name)}</b><small>Liv. ${lv} · ${title()}</small><i><u style="width:${pct}%"></u></i></div></button>
        <div class="pills">${curAcc()?.pin != null && CLOUDAPI.cloudOn() ? `<button class="pill syncpill" data-a="syncTap" data-st="${ui.sync}">${SYNC_TXT[ui.sync] || '☁️'}</button>` : ''}<span class="pill">🪙 <b class="cnum">${S.coins}</b></span><span class="pill">★ ${totalStars()}<small>/${THEMES.length * 3}</small></span><span class="pill">🏆 ${Object.keys(S.fin).length}<small>/${CHAPTERS.length}</small></span>${S.streak.n ? `<span class="pill">🔥 ${S.streak.n}</span>` : ''}
          <button class="pill gear ${backupDue() ? 'due' : ''}" data-a="menuT" aria-label="Impostazioni">⚙️</button></div>
        ${ui.menu ? `<div class="hmenu"><button data-a="mute">${soundOn() ? '🔊 Effetti attivi' : '🔇 Effetti spenti'}</button><button data-a="musicT">${music.on() ? '🎵 Musica attiva' : '🔇 Musica spenta'}</button>
          <button data-a="backupGo" class="${backupDue() ? 'due' : ''}">💾 Backup${backupDue() ? ' — da fare!' : ''}</button><button data-a="liteT">${liteMode() ? '🪶 Grafica leggera' : '✨ Grafica piena (3D)'}</button>${CLOUDAPI.pushOn() ? `<button data-a="notifT">${S.notif ? '🔔 Promemoria attivi' : '🔕 Attiva i promemoria'}</button>` : ''}<button data-a="switchProfile">👤 Cambia profilo</button>${curAcc()?.pin != null ? '<button data-a="forgetMe">🚪 Esci da questo telefono</button>' : ''}<button data-a="go" data-s="help">📖 Guida</button></div>` : ''}
      </header>
      <div class="hbody">
        <div class="hdolls">${d(sc[0], 0)}${d(sc[1], 1)}</div>
        <div class="hcenter">
          <h1 class="logo">ORLO<em>&amp;</em>filo</h1><p class="tag">Maison de mode</p>
          <button class="hero" data-a="${hero[0]}" ${hero[1]}>
            <span class="hemo">${hero[2]}</span>
            <div><small>${hero[3]}</small><b>${hero[4]}</b>
              <i class="cprog"><u style="width:${hero[5]}%"></u></i></div><span class="go">▶</span></button>
          <div class="hcards">
            ${card('dailyGo', '📅', 'Sfida', side ? (dDone ? `Fatta: ${'★'.repeat(dDone.stars)}` : dl.name) : 'Supera la prima sfilata', '', side && !dDone, !side)}
            ${card('go', '💌', 'Clienti', side ? `${S.clients.length} in attesa` : 'Supera la prima sfilata', 'data-s="clients"', false, !side)}
            ${card('weekGo', '🏆', 'Concorso', side ? (wDone ? `Record ${wDone.avg.toFixed(1)}` : 'Settimanale') : 'Supera la prima sfilata', '', side && !wDone, !side)}
            ${card('go', '🎁', 'Regali', gifts ? `${gifts} da ritirare` : 'Torna domani', 'data-s="gifts"', gifts > 0)}
          </div>
        </div>
        <div class="hdolls">${d(sc[2], 2)}${d(sc[3], 3)}</div>
      </div>
      <nav class="dock">
        ${dock('go', '🗺️', 'Carriera', 'data-s="map"')}${dock('towerGo', '🗼', 'Torre', '', '', !towerOpen())}${dock('free', '✂️', 'Atelier')}${dock('go', '💇', 'Salone', 'data-s="salon"')}${dock('go', '📸', 'Album', 'data-s="album"')}
        ${dock('go', '🛍️', 'Boutique', 'data-s="shop"')}${dock('go', '💎', 'Collezioni', 'data-s="cols"', colsReady() || '')}${dock('go', '🎯', 'Obiettivi', 'data-s="goals"', goals || '')}${dock('go', '🌐', 'Online', 'data-s="online"')}${dock('tourGo', '⚔️', 'Torneo')}
      </nav></section>`;
  },
  map() {
    const c = ui.ch, list = chapterThemes(c);
    const tabs = `<div class="chaps" data-keep="chaps">${CHAPTERS.map(k => { const n = chapterThemes(k).reduce((a, t) => a + (S.ev[t.id]?.stars || 0), 0);
      return `<button class="${c === k ? 'on' : ''} ${chapterOpen(k) ? '' : 'lock'}" data-a="chapter" data-s="${k}">${SEASONS[k].emoji} ${SEASONS[k].name}${chapterOpen(k) ? `<small>★ ${n}/15</small>` : '<small>🔒</small>'}</button>`; }).join('')}</div>`;
    const cards = list.map((t, i) => {
      const st = S.ev[t.id], open = evOpen(t), ms = modelsFor(t).map(m => modelOf(m.id));
      return `<button class="ev ${open ? '' : 'locked'} ${st?.done ? 'done' : ''}" data-a="${open ? 'openEv' : 'lockedEv'}" data-id="${t.id}">
        <span class="ev-n">Sfilata ${i + 1}</span><span class="ev-e">${open ? t.emoji : '🔒'}</span><b>${t.name}</b>
        <span class="ev-m">${ms.map(m => `<i>${faceSVG(m, st?.looks?.[m.id] || {})}</i>`).join('')}</span>
        ${starsHTML(st?.stars || 0)}<span class="ev-s">${st?.best ? 'Record ' + st.best.toFixed(1) : open ? 'Da sfilare' : 'Bloccata'}</span></button>`;
    }).join('');
    const fin = S.fin[c], canFin = chapterDone(c), gold = canFin && ui.gold;
    const sw = canFin ? `<button class="goldt ${gold ? 'on' : ''}" data-a="goldT">👑 Edizione Oro <small>${crowns(c)}/5</small></button>` : '';
    if (gold) {
      const gc = list.map(t => { const g = S.gold?.[t.id], th = goldOf(t);
        return `<button class="ev gold ${g?.crown ? 'done' : ''}" data-a="openGold" data-id="${t.id}"><span class="ev-n">Oro</span><span class="ev-e">${g?.crown ? '👑' : t.emoji}</span><b>${t.name}</b>
          <span class="gmust">${th.must.map(m => `<em>${m.t}</em>`).join('')}</span><span class="ev-s">${g?.crown ? 'Corona · ' + g.best.toFixed(1) : g?.best ? 'Record ' + g.best.toFixed(1) + ' · serve ' + GOLD_MIN.toFixed(1) : 'Serve ' + GOLD_MIN.toFixed(1)}</span></button>`; }).join('');
      return bar(`<span class="ser">${SEASONS[c].sub}</span>`, sw + coinsHTML()) + tabs + `<div class="events" data-keep="ev${c}">${gc}</div>`;
    }
    const finale = `<button class="ev fin ${canFin ? '' : 'locked'}" data-a="${canFin ? 'finale' : 'lockedFin'}"><span class="ev-n">Gran finale</span><span class="ev-e">${canFin ? '🏆' : '🔒'}</span><b>Gran Sfilata ${SEASONS[c].name}</b>
      <span class="ev-s">${fin ? fin.rank + ' · ' + fin.score.toFixed(1) : canFin ? 'Tutte e 10 le modelle in passerella' : 'Completa le 5 sfilate'}</span></button>`;
    return bar(`<span class="ser">${SEASONS[c].sub}</span>`, sw + coinsHTML()) + tabs + `<div class="events" data-keep="ev${c}">${cards}${finale}</div>`;
  },
  brief() {
    const th = ui.th, st = evSt(th.id), ms = modelsOf(th), roll = rollOf(th);
    const res = ms.map(m => judgeLook(st.looks[m.id] || {}, th)), ready = res.every(r => r.dressed && r.shod);
    const cards = ms.map((m, i) => `<div class="mcard"><div class="mdoll">${modelSVG(m, st.looks[m.id] || {})}</div>
      <div class="minfo"><b>${esc(m.name)}</b><span class="state ${res[i].dressed && res[i].shod ? 'ok' : ''}">${res[i].dressed && res[i].shod ? '✓ Pronta' : 'Da vestire'}</span>
      <button class="btn sm" data-a="dressModel" data-m="${m.id}">${res[i].dressed ? 'Modifica' : 'Vesti'}</button></div></div>`).join('');
    const head = th.season === 'C' ? `${th.emoji} <span class="ser">${esc(th.who)} · ${th.name}</span>` : th.season === 'D' ? `📅 <span class="ser">Sfida del giorno · ${th.name}</span>` : th.season === 'W' ? `🏆 <span class="ser">Concorso della settimana · ${th.name}</span>` : th.season === 'G' ? `👑 <span class="ser">Edizione Oro · ${th.name}</span>` : th.season === 'K' ? `🗼 <span class="ser">Piano ${th.floor} · ${th.name}</span>` : `${th.emoji} <span class="ser">${th.name}</span>`;
    return bar(head) + `<div class="brief ${ms.length === 1 ? 'one' : ''}"><div class="bcard" data-keep="bcard">
        <p class="over">${SEASONS[th.season].sub}</p><p class="desc">${th.desc}</p>
        ${th.season === 'K' ? `<p class="goalp">Obiettivo <b>${th.target.toFixed(1)}</b> · ${'❤️'.repeat(S.tower?.run?.hearts || 0)}</p>` : th.season === 'G' ? `<p class="goalp">Corona da <b>${GOLD_MIN.toFixed(1)}</b> 👑 con tutte le richieste obbligatorie</p>` : ''}
        ${th.must?.length ? `<p class="lbl">Obbligatorio</p><ul class="loves must">${th.must.map(m => `<li>${m.t}</li>`).join('')}</ul>` : ''}
        <p class="lbl">La giuria ama</p><ul class="loves">${th.bonus.map(b => `<li>${b.t}</li>`).join('')}<li>${th.colName}</li></ul>
        <p class="lbl">Clima</p><p class="desc sm">${warmText(th)}</p>
        <p class="lbl">Tendenza del momento</p><ul class="loves trend"><li>📈 ${roll.trend.t}</li></ul>
        <p class="lbl">Umore della giuria</p><p class="moods">${JUDGES.map(j => `<span>${j.face} ${moodFace(roll.mood[j.id])}</span>`).join('')}</p>
        ${st.best ? `<p class="rec">Record ${st.best.toFixed(1)} ${starsHTML(st.stars)}</p>` : ''}</div>
      <div class="bmodels">${cards}</div>
      <button class="btn big go ${ready ? '' : 'off'}" data-a="runway">🎬<br>Sfila</button></div>`;
  },
  dress() {
    const m = curModel(), look = curLook(), th = ui.ev && ui.th, slot = ui.slot, C = CATS[slot];
    const res = th && judgeLook(look, th, othersOf(th, m.id), { trend: rollOf(th).trend });
    const tabs = SLOTS.map(k => `<button class="tab ${k === slot ? 'on' : ''} ${look[k] ? 'has' : ''}" data-a="slot" data-k="${k}" aria-label="${CATS[k].name}">${CATS[k].icon}</button>`).join('');
    const items = sortedWard(slot);
    const tiles = `<button class="tile new" data-a="newItem"><span class="plus">＋</span><span>Disegna</span></button>` + items.map(it => `<button class="tile ${look[slot]?.id === it.id ? 'on' : ''}" data-a="wear" data-id="${it.id}">${it.fav ? '<em class="fav">★</em>' : ''}${thumbSVG(it)}<span>${esc(itemName(it))}</span></button>`).join('');
    const worn = look[slot], inWard = worn && S.ward.find(x => x.id === worn.id);
    const acts = worn ? `<button class="mini" data-a="editItem">✎ Modifica</button><button class="mini" data-a="dupItem">⧉ Duplica</button>${inWard ? `<button class="mini" data-a="renItem">Aa</button><button class="mini" data-a="favItem">${inWard.fav ? '★' : '☆'}</button>` : ''}<button class="mini" data-a="unwear">Togli</button>${inWard ? '<button class="mini warn" data-a="delItem">🗑</button>' : ''}` : `<span class="muted">${items.length ? `${items.length} capi · tocca per indossare` : 'Nessun capo: disegnane uno!'}</span>`;
    const chips = th ? [...(th.must || []).map((x, i) => `<span class="${res.must[i].ok ? 'ok' : 'no'}">${res.must[i].ok ? '✓' : '!'} ${x.t}</span>`), ...res.hits.map(h => `<span class="${h.ok ? 'ok' : ''}">${h.ok ? '✓' : '○'} ${h.t}</span>`), `<span class="${res.trendHit ? 'ok' : ''}">📈 ${rollOf(th).trend.t}</span>`].join('') : '';
    const strip = th ? `<div class="strip">${ui.onlineMode ? '<span class="otimer">⏱</span>' : ''}${th.emoji || '📅'} <b>${th.name}</b> ${chips}</div>` : `<div class="strip">✂️ <b>Atelier libero</b> <span>prova tutto quello che vuoi</span></div>`;
    return `<section class="dress"><div class="stage">
        <button class="ic float" data-a="back" aria-label="Indietro">‹</button>
        ${ui.ev ? '' : `<button class="ic float l2" data-a="swapModel" data-d="-1" aria-label="Modella precedente">◂</button><button class="ic float r2" data-a="swapModel" data-d="1" aria-label="Modella successiva">▸</button>`}
        <div class="sacts"><button class="ic" data-a="turn" aria-label="Gira la modella">↻</button><button class="ic" data-a="copyLook" aria-label="Copia il look">📋</button>${ui.clip ? '<button class="ic" data-a="pasteLook" aria-label="Incolla il look">📥</button>' : ''}<button class="ic" data-a="saveAlbum" aria-label="Salva nell’album">💾</button><button class="ic" data-a="photo" aria-label="Foto del look">📸</button></div>
        <div class="dollwrap" id="stage">${turntable(m, look)}</div><div class="nameTag">${esc(m.name)}${ui.backView ? ' · di schiena' : ''}</div>
        ${th ? `<div class="hint">${hintFor(res, th)}</div>` : ''}</div>
      <div class="panel">${strip}<div class="tabs" data-keep="tabs">${tabs}</div>
        <div class="phead"><b>${C.name}</b><div class="acts">${acts}</div>${ui.onlineMode ? `<button class="btn sm" data-a="onReady">${NET?.sent ? '✓ Inviato' : '✓ Pronta!'}</button>` : '<button class="btn sm" data-a="back">✓ Fatto</button>'}</div>
        <div class="grid" data-keep="grid-${slot}">${tiles}</div></div></section>`;
  },
  editor() {
    const { it } = ui.edit, C = CATS[it.cat], m = curModel(), look = wear(curLook(), it);
    const vb = ['cappello', 'occhiali', 'orecchini', 'collana', 'sciarpa'].includes(it.cat) ? '28 -30 144 196' : ['shoes', 'calze'].includes(it.cat) ? '30 246 140 232' : it.cat === 'top' ? '14 -26 172 300' : it.cat === 'bottom' ? '14 130 172 340' : undefined;
    const chip = (kind, o, cur, g = '') => {
      const key = (kind === 'opt' ? 'o:' : kind + ':') + o.id, lock = !unlocked(key, o.price);
      const sw = kind === 'fab' ? fxSwatchSVG(o.fx, it.c1) : kind === 'pat' ? swatchSVG(o.id, it.c1, it.c2) : '';
      return `<button class="chip ${cur === o.id ? 'on' : ''} ${lock ? 'lock' : ''}" data-a="${lock ? (COLOF[key] ? 'colInfo' : 'buyOpt') : 'set'}" data-kind="${kind}" data-g="${g}" data-v="${o.id}" data-key="${key}" data-price="${o.price}" data-name="${o.name}">${sw}${o.name}${lock ? (COLOF[key] ? `<i>${colOf(COLOF[key]).emoji}</i>` : `<i>🔒 ${o.price}</i>`) : ''}</button>`;
    };
    const grp = (label, html) => `<div class="grp"><p class="lbl">${label}</p><div class="chips">${html}</div></div>`;
    const sw = (which, cur) => PALETTES.map(p => unlocked('pal:' + p.id, p.price)
      ? p.colors.map(c => `<button class="sw ${cur === c ? 'on' : ''}" style="background:${c}" data-a="set" data-kind="${which}" data-v="${c}" aria-label="${c}"></button>`).join('')
      : COLOF['pal:' + p.id] ? `<button class="chip lock" data-a="colInfo" data-key="pal:${p.id}">${p.colors.slice(0, 4).map(c => `<u style="background:${c}"></u>`).join('')} ${p.name}<i>${colOf(p.col).emoji}</i></button>`
      : `<button class="chip lock" data-a="buyOpt" data-kind="pal" data-key="pal:${p.id}" data-price="${p.price}" data-name="Colori ${p.name}">${p.colors.slice(0, 4).map(c => `<u style="background:${c}"></u>`).join('')} ${p.name}<i>🔒 ${p.price}</i></button>`).join('');
    const pants = it.cat === 'bottom' && !!findOpt('bottom', 'forma', it.o.forma)?.pants;
    const hide = g => (g.k === 'maniche' && NO_SHOULDER.includes(it.o.scollo)) || (g.k === 'pos' && it.o.stampa === 'none') || (g.k === 'vita' && it.o.lung === 'crop') || (g.k === 'orlo' && !pants);
    let groups = '';
    for (const g of C.groups) if (!hide(g)) groups += grp(g.label, g.opts.map(o => chip('opt', o, it.o[g.k], g.k)).join(''));
    if (C.fab) groups += grp('Tessuto', FABRICS.map(f => chip('fab', f, it.fab)).join(''));
    groups += grp(it.cat === 'occhiali' ? 'Colore lenti' : 'Colore', `<div class="sws">${sw('c1', it.c1)}</div>`);
    if (C.pat) groups += grp('Fantasia', PATTERNS.map(p => chip('pat', p, it.pat)).join(''));
    groups += grp(it.cat === 'occhiali' ? 'Colore montatura' : 'Colore di dettagli, stampa e fantasia', `<div class="sws">${sw('c2', it.c2)}</div>`);
    return `<section class="dress editor"><div class="stage"><button class="ic float" data-a="back" aria-label="Indietro">‹</button>
        <button class="ic float r1" data-a="turn" aria-label="Gira la modella">↻</button><div class="dollwrap" id="stage">${turntable(m, look, vb)}</div><div class="nameTag">${esc(it.cname || nameOf(it))}</div></div>
      <div class="panel"><div class="phead"><b>${C.icon} Atelier · ${C.name}</b><div class="acts">${coinsHTML()}${ui.edit.hist?.length ? '<button class="mini" data-a="undo">↶ Annulla</button>' : ''}<button class="mini" data-a="rnd">🎲 Sorprendimi</button></div><button class="btn sm" data-a="saveItem">✓ Salva</button></div>
        <div class="opts" data-keep="opts-${it.cat}">${groups}</div></div></section>`;
  },
  runway() {
    const r = ui.run, th = ui.th, m = r.models[r.i], res = r.res[r.i], look = evSt(th.id).looks[m.id] || {};
    const jury = r.phase === 'jury' ? `<div class="jury">${res.judges.map((j, i) => { const J = JUDGES[i]; return `<div class="jcard" style="animation-delay:${i * 0.55}s"><span class="jface">${J.face}</span><div><b>${J.name}</b>${j.love ? '<em title="Gusto personale">💖</em>' : ''}${j.hate ? '<em title="Non le piace">💢</em>' : ''}<small>${J.role}</small><p>“${j.comment}”</p></div><span class="jscore" data-v="${j.score}" data-d="${i * 550 + 300}">–</span></div>`; }).join('')}
      <div class="meters">${Object.entries(res.parts).map(([k, v]) => `<span><i><u style="width:${Math.round(v * 100)}%"></u></i>${PART[k]}</span>`).join('')}</div>
      <div class="jfoot"><span>Media <b>${res.avg.toFixed(1)}</b>${res.trendHit ? ' <small>📈 di tendenza</small>' : ''}</span><button class="btn" data-a="nextWalk">${r.i < r.models.length - 1 ? 'Prossima modella ›' : 'Verdetto finale ›'}</button></div></div>` : '';
    const sc = th.season === 'G' ? th.base : 'DCWK'.includes(th.season) ? (COLD(th) ? 'I' : 'E') : th.season, lk = r.looks?.[r.i] || look;
    // pubblico: teste e spalle in file sfalsate, qualche telefono acceso
    const seats = side => Array.from({ length: 26 }, (_, i) => { const row = Math.floor(i / 9), col = i % 9;
      return `<i style="left:${col * 11 + (row % 2) * 5 + (side ? 2 : 0)}%;bottom:${row * 22}%;--s:${1 - row * 0.16};--c:${['#2b1d33', '#3a2640', '#241829', '#43304a'][(i + side) % 4]}">${(i * 7 + side * 3) % 9 === 0 ? '<b></b>' : ''}</i>`; }).join('');
    return `<section class="runway rw2 s${sc} ${r.phase}" data-a="${r.phase === 'walk' ? 'skipWalk' : ''}">
      <div class="backdrop">${skySVG(sc)}<div class="brand">ORLO<em>&amp;</em>filo</div><div class="led"></div></div>
      ${LANE}
      <div class="stands l">${seats(0)}</div><div class="stands r">${seats(1)}</div>
      <div class="beam b1"></div><div class="beam b2"></div>${COLD(th) ? SNOW : ''}
      <div class="flashes">${Array.from({ length: 16 }, (_, i) => `<i style="left:${i % 2 ? 72 + (i * 13) % 24 : 2 + (i * 17) % 24}%;top:${46 + (i * 29) % 40}%;animation-delay:${(i * 0.41) % 2.6}s"></i>`).join('')}</div>
      <div class="rtitle"><span>${th.emoji || '📅'} ${th.name}</span><b>${esc(m.name)}</b></div>
      <div class="walker"><i class="floorspot"></i>
        <div class="bob"><div class="fr">${modelSVG(m, lk, { lite: liteMode() })}</div>${r.phase === 'walk' ? `<div class="bk">${modelSVG(m, lk, { back: true, lite: liteMode() })}</div>` : ''}</div>
        <div class="refl">${modelSVG(m, lk, { lite: true })}</div></div>${jury}
      ${r.phase === 'walk' ? '<p class="skip">Tocca per saltare</p>' : ''}</section>`;
  },
  result() {
    const r = ui.run, th = ui.th, K = th.season === 'K', G = th.season === 'G', stars = starsFor(r.avg), win = K ? r.pass : G ? r.crown || stars > 0 : stars > 0;
    const dolls = r.models.map((m, i) => `<div class="rdoll">${modelSVG(m, r.looks[i])}<span>${esc(m.name)} · <b>${r.res[i].avg.toFixed(1)}</b></span></div>`).join('');
    const hits = r.res.flatMap(x => x.hits), nOk = hits.filter(h => h.ok).length;
    const career = isCareer(th.id), next = career && chapterThemes(th.season)[+th.id[1]];
    const nextLbl = career ? (stars && next && !r.wasDone ? 'Prossima sfilata ›' : 'Continua ›') : th.season === 'C' ? 'Altre clienti ›' : K ? (r.pass ? 'Sali ancora ›' : 'Torna alla torre ›') : G ? 'Torna alla carriera ›' : th.season === 'W' ? 'Classifica ›' : 'Torna alla home ›';
    const verdict = K ? (r.pass ? `Piano ${th.floor} superato! Serviva ${th.target.toFixed(1)}.${r.heart ? ' Hai recuperato un cuore ❤️' : ''}` : r.over ? `Serviva ${th.target.toFixed(1)}: la scalata finisce al piano ${th.floor}.` : `Serviva ${th.target.toFixed(1)}: perdi un cuore, ma puoi riprovare.`)
      : G ? (r.crown ? 'Corona d’Oro conquistata! 👑' : r.res.some(x => x.must.some(m => !m.ok)) ? 'Manca una richiesta obbligatoria: per la corona servono tutte, su entrambe le modelle.' : `Per la corona serve almeno ${GOLD_MIN.toFixed(1)}.`) : null;
    return `<section class="result ${win ? 'win' : ''}">${win ? `<div class="confetti">${Array.from({ length: 28 }, (_, i) => `<i style="left:${(i * 29) % 100}%;background:hsl(${i * 47},80%,65%);animation-delay:${(i % 9) * 0.18}s"></i>`).join('')}</div>` : ''}
      <div class="rdolls">${dolls}</div>${win ? `<div class="sparks">${Array.from({ length: 12 }, (_, i) => `<i style="left:${50 + 44 * Math.cos(i * 0.52)}%;top:${48 + 44 * Math.sin(i * 0.52)}%;animation-delay:${(i % 6) * 0.22}s">✦</i>`).join('')}</div>` : ''}
      <div class="rcard"><p class="over">${th.emoji || '📅'} ${th.name}</p><div class="big">${r.avg.toFixed(1)}</div>${starsHTML(stars)}
        <p class="desc">${verdict ? verdict : stars === 3 ? 'Standing ovation! La stampa impazzisce per Orlo & Filo.' : stars === 2 ? 'Applausi convinti: un’ottima uscita.' : stars === 1 ? 'Promossa. Puoi fare ancora meglio!' : 'La giuria non è convinta… serve almeno 6.0.'}</p>
        <p class="desc sm">Richieste centrate: ${nOk}/${hits.length}${r.record ? ' · <b>Nuovo record!</b>' : ''}</p>
        <p class="gain">+${r.gain} 🪙 · +${r.xp} XP${r.lvUp ? ` · <b>Livello ${r.lvUp}!</b>` : ''}</p>
        <div class="row">${K && (r.pass || r.over) ? '' : '<button class="btn ghost" data-a="retry">Riprova</button>'}<button class="btn" data-a="afterResult">${nextLbl}</button></div></div></section>`;
  },
  finale() {
    const c = ui.ch, f = ui.fin, all = chapterThemes(c).flatMap(t => modelsFor(t).map(m => [modelOf(m.id), S.ev[t.id].looks[m.id] || {}]));
    return `<section class="finale s${c === 'I' || c === 'L' ? 'I' : 'E'}"><div class="beam b1"></div><div class="beam b2"></div>
      <div class="parade">${all.map(([m, l], i) => `<div class="pd" style="animation-delay:${i * 0.28}s">${modelSVG(m, l, { lite: true })}<span>${esc(m.name)}</span></div>`).join('')}</div>
      <div class="fcard"><div><p class="over">Gran Sfilata · ${SEASONS[c].sub}</p><h3 class="ser">${f.rank}</h3>
        <p class="desc sm">Media dei look ${f.mean.toFixed(1)} · varietà della collezione +${f.variety.toFixed(1)} (${f.nForms} modelli diversi)</p></div>
        <div class="big">${f.score.toFixed(1)}</div><div class="col"><p class="gain">${f.gain ? `+${f.gain} 🪙` : '🏆'}</p><button class="btn" data-a="go" data-s="map">Continua ›</button></div></div></section>`;
  },
  clients() {
    const cards = S.clients.map(c => { const m = modelOf(c.models[0]);
      return `<button class="ccard" data-a="openClient" data-id="${c.id}"><span class="cface">${faceSVG(m, S.side[c.id]?.looks?.[m.id] || {})}</span>
        <span class="ctxt"><b>${esc(c.who)}</b><span class="cocc">${c.emoji} ${c.name}</span><small>${c.desc}</small>${c.must.length ? `<span class="cmust">! ${c.must[0].t}</span>` : ''}</span>
        <span class="crew">🪙 ${c.reward}+</span></button>`; }).join('');
    return bar(`<span class="ser">Clienti</span> <small class="muted">${S.stats.clients || 0} accontentate</small>`) + `<div class="clients">${cards}</div>
      <p class="cfoot"><button class="link" data-a="rerollClients">🔄 Cambia le richieste (20 🪙)</button></p>`;
  },
  salon() {
    const id = ui.salonM, m = modelOf(id), b = S.beauty[id] || {}, base = MODELS.find(x => x.id === id);
    const faces = MODELS.map(x => `<button class="sface ${x.id === id ? 'on' : ''}" data-a="salonM" data-id="${x.id}">${faceSVG(modelOf(x.id))}</button>`).join('');
    const chip = h => { const key = 'hair:' + h.id, lock = !unlocked(key, h.price); return `<button class="chip ${m.style === h.id ? 'on' : ''} ${lock ? 'lock' : ''}" data-a="${lock ? 'buyHair' : 'beauty'}" data-k="style" data-v="${h.id}" data-key="${key}" data-price="${h.price}" data-name="${h.name}">${h.name}${lock ? `<i>🔒 ${h.price}</i>` : ''}</button>`; };
    const sws = (k, list, cur) => list.map(c => `<button class="sw ${cur === c ? 'on' : ''} ${c ? '' : 'none'}" style="background:${c || '#fff'}" data-a="beauty" data-k="${k}" data-v="${c}" aria-label="${c || 'nessuno'}">${c ? '' : '∅'}</button>`).join('');
    const grp = (label, html) => `<div class="grp"><p class="lbl">${label}</p><div class="chips">${html}</div></div>`;
    return bar(`<span class="ser">Salone di bellezza</span>`) + `<section class="salon"><div class="sstage">${modelSVG(m, {}, { vb: '40 -24 120 230' })}<div class="nameTag">${m.name}</div></div>
      <div class="panel"><div class="sfaces" data-keep="sfaces">${faces}</div><div class="opts" data-keep="sopts">
        ${grp('Taglio', HAIR_STYLES.map(chip).join(''))}
        ${grp('Colore dei capelli', `<div class="sws">${sws('hair', HAIR_COLORS, m.hair)}</div>`)}
        ${grp('Occhi', `<div class="sws">${sws('eyes', EYE_COLORS, m.eyes)}</div>`)}
        ${grp('Rossetto', `<div class="sws">${sws('lips', LIP_COLORS, m.lips)}</div>`)}
        ${grp('Ombretto', `<div class="sws">${sws('shadow', SHADOW_COLORS, m.shadow || '')}</div>`)}
        ${grp('Lentiggini', `<button class="chip ${m.freckles ? 'on' : ''}" data-a="beauty" data-k="freckles" data-v="1">Sì</button><button class="chip ${m.freckles ? '' : 'on'}" data-a="beauty" data-k="freckles" data-v="">No</button>`)}
        ${Object.keys(b).length ? `<p><button class="link" data-a="beautyReset">↺ Torna all’aspetto originale di ${base.name}</button></p>` : ''}
      </div></div></section>`;
  },
  album() {
    const list = S.album.slice(0, ui.albumN);
    const cards = list.map(a => `<div class="acard"><button class="adoll" data-a="albumPhoto" data-id="${a.id}">${modelSVG(modelOf(a.m), a.look, { lite: true })}</button>
      <b>${esc(a.title)}</b><small>${esc(a.name)}${a.avg ? ` · ${a.avg.toFixed(1)}` : ''}</small><button class="adel" data-a="albumDel" data-id="${a.id}" aria-label="Elimina">✕</button></div>`).join('');
    return bar(`<span class="ser">Album</span> <small class="muted">${S.album.length} look</small>`) + (S.album.length ? `<div class="album" data-keep="album">${cards}
      ${S.album.length > ui.albumN ? `<button class="acard more" data-a="albumMore">Mostra altri ${Math.min(18, S.album.length - ui.albumN)}</button>` : ''}</div>` : `<p class="empty">Ancora vuoto: i look che sfilano arrivano qui da soli. Puoi anche salvarli dal camerino con 💾.</p>`);
  },
  tour() {
    const c = T.cur, rec = T.record, accs = accounts(), [pa, pb] = duo();
    const head = pb ? `<div class="trec"><span>${esc(pName(pa))} <b>${rec[pa] || 0}</b></span><i>tornei vinti</i><span><b>${rec[pb] || 0}</b> ${esc(pName(pb))}</span></div>` : '';
    const choose = accs.length > 2 ? `<div class="chips">${accs.map(x => `<button class="chip ${[pa, pb].includes(x.id) ? 'on' : ''}" data-a="tourPick" data-id="${esc(x.id)}">${esc(x.name)}</button>`).join('')}</div>` : '';
    if (!c) return bar('<span class="ser">Torneo</span>', '') + `<section class="tour">${head}
      <div class="tcard"><p class="over">${pb ? `${esc(pName(pa))} contro ${esc(pName(pb))}` : 'Due profili, un telefono'}</p><h3 class="ser">Tre manche, una corona</h3>
      <p class="desc sm">A ogni manche esce un’occasione a sorpresa e una modella. Vestite la stessa modella a turno, con il vostro armadio, senza sbirciare. Poi sfilano insieme e la giuria sceglie. Vince chi prende due manche.</p>
      <p class="desc sm">Premio: 150 🪙 a chi vince, 50 🪙 a chi perde.</p>${choose}${pb ? '<button class="btn big" data-a="tourNew">Sullo stesso telefono</button>' : '<button class="btn big" data-a="loginGo">Aggiungi un secondo profilo</button>'}</div>
      <div class="tcard"><p class="over">Ognuno sul suo telefono</p><h3 class="ser">📲 Sfida a distanza</h3>
      <p class="desc sm">Vesti la modella dell’occasione e manda il link (WhatsApp, messaggi…). Chi lo apre veste la stessa modella con le stesse condizioni di giuria, poi sfilate una contro l’altra e il risultato torna indietro con un altro link.</p>
      <button class="btn big" data-a="remoteNew">Crea una sfida</button></div></section>`;
    const th = c.th, m = modelOf(th.models[0]), la = lookOf(pa, th), lm = lookOf(pb, th);
    const pc = id => { const l = id === pa ? la : lm, ok = readyOf(l);
      return `<div class="tplayer ${ok ? 'ok' : ''}"><span class="mono">${esc(pName(id)[0])}</span><b>${esc(pName(id))}</b><span class="state ${ok ? 'ok' : ''}">${ok ? '✓ Look pronto' : 'Da vestire'}</span>
        <button class="btn sm" data-a="tourDress" data-p="${esc(id)}">${ok ? 'Modifica' : 'Vesti'}</button></div>`; };
    const both = readyOf(la) && readyOf(lm);
    return bar(`<span class="ser">Torneo · manche ${c.round}</span>`, `<span class="coins">${esc(tScore(c.wins))}</span><button class="btn ghost sm" data-a="tourClose">Chiudi torneo</button>`) + `<section class="tour">
      <div class="tcard"><p class="over">${th.emoji} Occasione</p><h3 class="ser">${th.name}</h3><p class="desc sm">${th.desc}</p>
        ${th.must.length ? `<ul class="loves must">${th.must.map(x => `<li>${x.t}</li>`).join('')}</ul>` : ''}<ul class="loves">${th.bonus.map(x => `<li>${x.t}</li>`).join('')}<li>${th.colName}</li></ul>
        <ul class="loves trend"><li>📈 ${th.roll.trend.t}</li></ul><p class="desc sm">${warmText(th)} Modella: <b>${m.name}</b></p></div>
      <div class="tplayers">${pc(pa)}${pc(pb)}</div>
      <button class="btn big go ${both ? '' : 'off'}" data-a="tourDuel">⚔️<br>Sfida</button></section>`;
  },
  remote() {
    const r = ui.remote, th = r.th, m = modelOf(th.models[0]), mine = cleanLook(S.side[th.id]?.looks?.[m.id] || {}), ok = readyOf(mine);
    const host = r.role === 'host';
    return bar(`<span class="ser">📲 Sfida a distanza</span>`, '') + `<section class="tour">
      <div class="tcard"><p class="over">${th.emoji} Occasione</p><h3 class="ser">${th.name}</h3><p class="desc sm">${th.desc}</p>
        ${th.must.length ? `<ul class="loves must">${th.must.map(x => `<li>${x.t}</li>`).join('')}</ul>` : ''}<ul class="loves">${th.bonus.map(x => `<li>${x.t}</li>`).join('')}<li>${th.colName}</li></ul>
        <ul class="loves trend"><li>📈 ${th.roll.trend.t}</li></ul><p class="desc sm">${warmText(th)} Modella: <b>${m.name}</b></p></div>
      <div class="tplayers">
        <div class="tplayer ${ok ? 'ok' : ''}"><span class="mono">${esc(profile.name[0])}</span><b>${esc(profile.name)}</b><span class="state ${ok ? 'ok' : ''}">${ok ? '✓ Look pronto' : 'Da vestire'}</span><button class="btn sm" data-a="remoteDress">${ok ? 'Modifica' : 'Vesti'}</button></div>
        <div class="tplayer ${host ? '' : 'ok'}"><span class="mono">${host ? '?' : esc(r.from[0] || '?')}</span><b>${host ? 'Avversaria' : esc(r.from)}</b><span class="state ${host ? '' : 'ok'}">${host ? 'Riceverà il tuo link' : '✓ Look pronto (segreto)'}</span></div>
      </div>
      <button class="btn big go ${ok ? '' : 'off'}" data-a="${host ? 'remoteSend' : 'remoteDuel'}">${host ? '📤<br>Invia' : '⚔️<br>Sfila'}</button></section>`;
  },
  duel() {
    const d = ui.duel, th = d.th, m = modelOf(th.models[0]);
    const side = sd => `<div class="dside ${d.win === sd.key ? 'win' : ''}"><div class="ddoll">${d.win === sd.key ? '<span class="crown">👑</span>' : ''}${modelSVG(m, sd.look)}</div>
        <b>${esc(sd.name)}</b><div class="dj">${sd.res.judges.map((j, i) => `<span>${JUDGES[i].face} ${j.score.toFixed(1)}${j.love ? '💖' : ''}${j.hate ? '💢' : ''}</span>`).join('')}</div><div class="davg">${sd.res.avg.toFixed(1)}</div></div>`;
    return `<section class="duel s${COLD(th) ? 'I' : 'E'}"><div class="beam b1"></div><div class="beam b2"></div><div class="crowd"></div>
      ${side(d.sides[0])}<div class="dmid"><p class="over">${th.emoji} ${th.name}</p><h3 class="ser">${esc(d.msg)}</h3>${d.score ? `<p class="dscore">${esc(d.score)}</p>` : ''}
        ${d.extraA ? `<button class="btn ghost" data-a="${d.extraA}">${d.extraL}</button>` : ''}<button class="btn" data-a="${d.nextA}">${d.nextL}</button></div>${side(d.sides[1])}</section>`;
  },
  champ() {
    const w = ui.champ;
    return `<section class="result win"><div class="confetti">${Array.from({ length: 28 }, (_, i) => `<i style="left:${(i * 29) % 100}%;background:hsl(${i * 47},80%,65%);animation-delay:${(i % 9) * 0.18}s"></i>`).join('')}</div>
      <div class="rcard champ"><p class="over">Torneo</p><div class="big">👑</div><h3 class="ser">${esc(pName(w))} vince il torneo!</h3>
        <p class="desc">${esc(pName(w))} +150 🪙 · ${esc(pName(other(w)))} +50 🪙</p><p class="desc sm">Tornei vinti: ${esc(tScore(T.record))}</p>
        <div class="row"><button class="btn ghost" data-a="switchProfile">Profili</button><button class="btn" data-a="tourGo">Rivincita ›</button></div></div></section>`;
  },
  recover() {
    const rows = lsKeys().filter(k => /^orlofilo_(v1_|safe_|snap_|corrupt_)/.test(k)).map(k => {
      let s = null; const raw = localStorage.getItem(k) || ''; try { s = JSON.parse(raw); } catch { /* copia illeggibile */ }
      const who = k.replace(/^orlofilo_(v1_|safe_|snap_|corrupt_)/, ''), kind = k.startsWith('orlofilo_v1_') ? 'partita' : k.startsWith('orlofilo_snap_') ? 'copia del giorno prima' : k.startsWith('orlofilo_safe_') ? 'copia di sicurezza' : 'copia danneggiata';
      const done = s ? Object.values(s.ev || {}).filter(e => e?.done).length : 0, last = THEMES.filter(t => s?.ev?.[t.id]?.done).at(-1);
      return { k, who, kind, s, kb: Math.round(raw.length / 1024), done, last, when: s?.savedAt ? new Date(s.savedAt).toLocaleString('it-IT', { dateStyle: 'short', timeStyle: 'short' }) : '—' };
    }).sort((x, y) => x.who.localeCompare(y.who) || y.done - x.done);
    const tot = lsKeys().reduce((t, k) => t + (localStorage.getItem(k)?.length || 0) + k.length, 0);
    return bar('<span class="ser">Recupera una partita</span>', '') + `<section class="recover"><p class="desc sm">Memoria usata dal gioco su questo dispositivo: <b>${Math.round(tot / 1024)} KB</b> (il limite è circa 5000 KB). Qui sotto ci sono tutte le partite e le copie che il telefono conserva: se una ha più progressi, puoi riprenderla.</p>
      <div class="rlist">${rows.map(x => `<div class="rrow ${x.k === KEY ? 'cur' : ''}"><div><b>${esc(x.who)}</b> · <small>${x.kind}${x.k === KEY ? ' (in uso)' : ''}</small><br><small>${x.s ? `${x.done} sfilate superate${x.last ? ' · ultima: ' + x.last.name : ''} · 🪙 ${x.s.coins ?? '—'} · ${Object.keys(x.s.unl || {}).length} acquisti · salvata ${x.when}` : 'non leggibile'} · ${x.kb} KB</small></div>
        ${x.s && x.k !== KEY ? `<button class="btn sm" data-a="recoverUse" data-k="${esc(x.k)}">Usa per ${esc(profile.name)}</button>` : ''}</div>`).join('')}</div></section>`;
  },
  backup() {
    return bar(`<span class="ser">Backup di ${esc(profile.name)}</span>`, '') + `<section class="tour bk">
      <div class="tcard"><p class="over">Salva</p><h3 class="ser">Esporta la partita</h3>
        <p class="desc sm">Crea un codice con tutta la partita di ${esc(profile.name)}: armadio, monete, livello, album, salone. Conservalo (in Note, in chat con te stessa…) o usalo su un altro telefono.</p>
        ${ui.code ? `<textarea class="inp code" readonly onfocus="this.select()" aria-label="Codice del backup">${ui.code}</textarea><div class="row"><button class="btn ghost" data-a="backupCopy">📋 Copia</button><button class="btn" data-a="backupFile">📤 Salva file</button></div>` : '<button class="btn big" data-a="backupExport">Crea il codice</button>'}</div>
      <div class="tcard"><p class="over">Ripristina</p><h3 class="ser">Importa una partita</h3>
        <p class="desc sm">Incolla il codice o scegli il file del backup. La partita attuale di ${esc(profile.name)} viene sostituita.</p>
        <textarea id="imp" class="inp code" placeholder="Incolla qui il codice…" aria-label="Codice da importare"></textarea>
        <div class="row"><label class="btn ghost">📁 File<input id="impf" type="file" accept=".txt,text/plain" hidden></label><button class="btn" data-a="backupImport">Carica</button></div>
        <p class="desc sm diag">Su questo dispositivo: partita iniziata il ${new Date(S.created || Date.now()).toLocaleDateString('it-IT')} · ultimo salvataggio ${S.savedAt ? new Date(S.savedAt).toLocaleString('it-IT', { dateStyle: 'short', timeStyle: 'short' }) : '—'} · ${Object.values(S.ev).filter(e => e.done).length} sfilate superate · ultimo backup ${S.lastBackup || 'mai'}${S.resetAt ? ' · ricominciata il ' + new Date(S.resetAt).toLocaleDateString('it-IT') : ''}</p>
        <p class="desc sm"><button class="link" data-a="go" data-s="recover">🛟 Recupera una partita da una copia nel telefono</button></p>
        <p class="desc sm">Vuoi cancellare tutto e ripartire? <button class="link" data-a="reset">Ricomincia da capo</button></p></div></section>`;
  },
  tower() {
    const T = tower(), u = T.run, n = u?.n || 1, th = u && towerTheme(u.seed, n), m = th && modelOf(th.models[0]), end = !u && ui.towerEnd;
    const base = Math.max(1, n - 2), floors = Array.from({ length: 7 }, (_, i) => base + 6 - i).map(f => `<i class="${u && f < n ? 'ok' : u && f === n ? 'now' : ''} ${isBoss(f) ? 'boss' : ''}"><b>${isBoss(f) ? '⚡' : ''}${f}</b><span>${f === T.best ? '🏅' : ''}${towerTarget(f).toFixed(1)}</span></i>`).join('');
    return bar('<span class="ser">🗼 La Torre della Moda</span>') + `<section class="tour towr">
      <div class="tcard">${u ? `<p class="over">Piano ${n}${isBoss(n) ? ' · piano speciale ⚡' : ''} · ${'❤️'.repeat(u.hearts)}${'🤍'.repeat(3 - u.hearts)}</p><h3 class="ser">${th.emoji} ${th.name}</h3>
          <p class="desc sm">${th.desc} Veste <b>${m.name}</b>.</p>${th.must.length ? `<ul class="loves must">${th.must.map(x => `<li>${x.t}</li>`).join('')}</ul>` : ''}
          <p class="desc sm">Obiettivo: <b>${th.target.toFixed(1)}</b> · premio 🪙 ${th.reward}</p>
          <button class="btn big" data-a="towerPlay">Sali al piano ${n} ›</button><button class="lnk" data-a="towerQuit">Abbandona la scalata</button>`
        : `<p class="over">${end ? 'Scalata finita' : 'Sfida senza fine'}</p><h3 class="ser">${end ? `Sei arrivata al piano ${end}` : 'Fin dove arrivi?'}</h3>
          <p class="desc sm">Ogni piano è un’occasione nuova e la giuria pretende un voto sempre più alto. Hai <b>3 cuori</b>: ne perdi uno quando non raggiungi l’obiettivo.</p>
          <p class="desc sm">I capi già usati negli ultimi 8 piani valgono meno. Ogni 5 piani c’è un <b>piano speciale ⚡</b>, più difficile: superarlo ridà un cuore.</p>
          <button class="btn big" data-a="towerNew">${T.runs ? 'Nuova scalata ›' : 'Inizia la scalata ›'}</button>`}</div>
      <div class="tcard trk"><p class="over">Record</p><div class="big">${T.best || '–'}</div><p class="desc sm">${T.best ? 'piano più alto superato' : 'nessun piano superato'}</p><p class="desc sm">Scalate: ${T.runs}</p></div>
      <div class="floors" aria-hidden="true"><em>▲</em>${floors}</div></section>`;
  },
  week() {
    const wk = ui.week?.id || weekId(), th = weekly(wk), mine = S.weekly?.[wk], top = ui.week?.top, acc = curAcc(), left = weekLeft(), m = modelOf(th.models[0]);
    const meName = (acc?.name || profile.name).toLowerCase(), rows = Array.isArray(top) ? top : [];
    const lead = rows[0] || (mine ? { name: profile.name, score: mine.avg, m: mine.m, look: mine.look } : null);
    const list = top == null ? '<p class="desc sm wwait">Carico la classifica…</p>'
      : top === 'off' ? `<p class="desc sm">${!CLOUDAPI.cloudOn() ? 'La classifica online non è configurata: il tuo punteggio migliore resta salvato qui.' : acc?.pin == null ? 'Per entrare in classifica serve un account online: dalla schermata iniziale tocca «＋ Entra o crea».' : 'La classifica online non è raggiungibile in questo momento: il tuo punteggio resta salvato qui.'}</p>${mine ? `<ol class="podl"><li class="me"><span>⭐</span><b>${esc(profile.name)}</b><i>${mine.avg.toFixed(1)}</i></li></ol>` : ''}`
      : rows.length ? `<ol class="podl wlist">${rows.map((r, i) => `<li class="${r.name.toLowerCase() === meName ? 'me' : ''}"><span>${['🥇', '🥈', '🥉'][i] || (i + 1) + '°'}</span><em class="wface">${faceSVG(modelOf(r.m), r.look)}</em><b>${esc(r.name)}</b><i>${r.score.toFixed(1)}</i></li>`).join('')}</ol>${acc?.pin == null ? '<p class="desc sm">Per comparire anche tu serve un account online («＋ Entra o crea»).</p>' : ''}`
      : '<p class="desc sm">Nessuno ha ancora sfilato questa settimana: il primo posto è libero!</p>';
    return bar('<span class="ser">🏆 Concorso della settimana</span>') + `<section class="tour week">
      <div class="tcard"><p class="over">${left ? (left === 1 ? 'Manca 1 giorno' : 'Mancano ' + left + ' giorni') : 'Ultimo giorno!'} · stessa occasione per tutti</p><h3 class="ser">${th.emoji} ${th.name}</h3>
        <p class="desc sm">${th.desc} Veste <b>${m.name}</b>. Vale il tuo punteggio migliore: puoi riprovare quante volte vuoi fino a domenica.</p>
        <p class="desc sm">${mine ? `Il tuo record: <b>${mine.avg.toFixed(1)}</b> ${'★'.repeat(mine.stars)}` : `Premio: 🪙 ${th.reward} + 50 per ogni stella`}</p>
        <button class="btn big" data-a="weekPlay">${mine ? 'Riprova e migliora ›' : 'Partecipa ›'}</button></div>
      <div class="tcard"><p class="over">Classifica</p>${list}</div>
      ${lead ? `<div class="wlead"><span class="crown">👑</span>${modelSVG(modelOf(lead.m), lead.look, { lite: true })}<small>${esc(lead.name)} · ${lead.score.toFixed(1)}</small></div>` : ''}</section>`;
  },
  online() {
    if (!NETW.roomsOn()) return bar('<span class="ser">🌐 Sfilata online</span>', '') + `<section class="tour">
      <div class="tcard"><p class="over">Facoltativo</p><h3 class="ser">Le stanze online sono spente</h3>
        <p class="desc sm">Questa copia del gioco è pensata per giocare in solitaria. Chi la pubblica può accendere le stanze in <b>js/config.js</b>: le istruzioni sono nel README.</p></div>
      <div class="tcard"><p class="over">Già pronta</p><h3 class="ser">📲 Sfida a distanza</h3>
        <p class="desc sm">Senza server: vesti la modella e manda un link, chi lo apre risponde con il suo look.</p>
        <button class="btn big" data-a="remoteNew">Crea una sfida</button></div></section>`;
    if (!NET) return bar('<span class="ser">🌐 Sfilata online</span>', '') + `<section class="tour">
      <div class="tcard"><p class="over">Crea</p><h3 class="ser">Apri una stanza</h3>
        <p class="desc sm">Ricevi un codice di 4 lettere da dire alle altre (fino a 4 giocatrici). Ognuna gioca sul suo telefono o computer, tutte nello stesso momento: stessa occasione, stessa modella, un tempo limite, poi la giuria fa la classifica.</p>
        <button class="btn big" data-a="onCreate">Crea la stanza</button></div>
      <div class="tcard"><p class="over">Entra</p><h3 class="ser">Hai un codice?</h3>
        <input id="oncode" class="inp codein" maxlength="4" placeholder="ABCD" autocapitalize="characters" autocomplete="off" aria-label="Codice della stanza">
        <button class="btn big" data-a="onJoin">Entra</button><p class="desc sm">Serve la connessione a internet. Giochi come <b>${esc(profile.name)}</b>.</p></div></section>`;
    const n = NET, host = n.role === 'host', pl = n.players.map(p => `<span class="opl ${p.ready ? 'ok' : ''}">${p.id === n.myId ? '⭐ ' : ''}${esc(p.name)}${n.phase === 'dress' ? (p.ready ? ' ✓' : ' …') : ''}${n.round ? ` · ${p.pts} pt` : ''}</span>`).join('');
    if (n.phase === 'lobby') return bar(`<span class="ser">Stanza ${n.code}</span>`, '<button class="btn ghost sm" data-a="onLeave">Esci</button>') + `<section class="tour">
      <div class="tcard"><p class="over">Codice della stanza</p><div class="bigcode">${n.code}</div><p class="desc sm">Dillo alle altre: dal menu 🌐 Online → Entra.</p><div class="opls">${pl}</div></div>
      <div class="tcard">${host ? `<p class="over">Manche</p><div class="row">${[1, 3, 5].map(k => `<button class="chip ${n.rounds === k ? 'on' : ''}" data-a="onRounds" data-v="${k}">${k}</button>`).join('')}</div>
        <p class="over">Tempo per vestire</p><div class="row">${[2, 4, 6].map(k => `<button class="chip ${n.mins === k ? 'on' : ''}" data-a="onMins" data-v="${k}">${k} min</button>`).join('')}</div>
        <button class="btn big ${n.players.length > 1 ? '' : 'off'}" data-a="onStart">Inizia</button><p class="desc sm">${n.players.length > 1 ? 'Tutte dentro? Si parte!' : 'Aspetta che entri almeno un’altra giocatrice.'}</p>`
        : '<p class="over">In attesa</p><h3 class="ser">La stanza è pronta</h3><p class="desc sm">Quando chi ha creato la stanza preme “Inizia”, parte la prima manche.</p>'}</div></section>`;
    const th = n.th, m = modelOf(th.models[0]), mine = cleanLook(S.side[th.id]?.looks?.[m.id] || {});
    return bar(`<span class="ser">Manche ${n.round}/${n.rounds}</span> <span class="otimer"></span>`, '<button class="btn ghost sm" data-a="onLeave">Esci</button>') + `<section class="tour">
      <div class="tcard"><p class="over">${th.emoji} Occasione</p><h3 class="ser">${th.name}</h3><p class="desc sm">${th.desc}</p>
        ${th.must.length ? `<ul class="loves must">${th.must.map(x => `<li>${x.t}</li>`).join('')}</ul>` : ''}<ul class="loves">${th.bonus.map(x => `<li>${x.t}</li>`).join('')}<li>${th.colName}</li></ul>
        <ul class="loves trend"><li>📈 ${th.roll.trend.t}</li></ul><p class="desc sm">${warmText(th)} Modella: <b>${m.name}</b></p></div>
      <div class="tcard"><p class="over">Giocatrici</p><div class="opls">${pl}</div>
        ${n.phase === 'dress' ? `<button class="btn big" data-a="onDress">${readyOf(mine) ? 'Modifica il look' : 'Vesti la modella'}</button>${n.sent ? '<p class="desc sm">✓ Look inviato. Puoi ancora cambiarlo e reinviarlo finché c’è tempo.</p>' : '<p class="desc sm">Quando hai finito premi “✓ Pronta!” in camerino. Allo scadere del tempo il look parte da solo.</p>'}`
          : '<p class="desc sm">La giuria sta valutando…</p>'}</div></section>`;
  },
  arena() {
    const a = ui.arena, th = a.th, m = modelOf(th.models[0]), host = NET?.role === 'host';
    const cards = a.rows.map(r => `<div class="aside ${r.rank === 1 ? 'win' : ''}"><div class="ddoll">${r.rank === 1 ? '<span class="crown">👑</span>' : ''}${modelSVG(m, r.look, { lite: a.rows.length > 2 })}</div>
      <b>${r.rank}° · ${esc(r.name)}</b><div class="dj">${r.res.judges.map((j, i) => `<span>${JUDGES[i].face} ${j.score.toFixed(1)}</span>`).join('')}</div><div class="davg">${r.res.avg.toFixed(1)} <small>+${r.gain} pt</small></div></div>`).join('');
    const last = a.final;
    return `<section class="arena s${COLD(th) ? 'I' : 'E'}"><div class="beam b1"></div><div class="beam b2"></div><div class="crowd"></div>
      <div class="atop"><p class="over">${th.emoji} ${th.name} · manche ${a.n}</p><h3 class="ser">${esc(a.msg)}</h3></div>
      <div class="arow" style="--n:${a.rows.length}">${cards}</div>
      <div class="abot">${host ? `<button class="btn" data-a="onNext">${last ? 'Classifica finale ›' : 'Prossima manche ›'}</button>` : `<span class="desc sm">${last ? 'Tra poco la classifica finale…' : 'Aspetta la prossima manche…'}</span>`}</div></section>`;
  },
  podium() {
    const p = ui.podium;
    return `<section class="result win"><div class="confetti">${Array.from({ length: 28 }, (_, i) => `<i style="left:${(i * 29) % 100}%;background:hsl(${i * 47},80%,65%);animation-delay:${(i % 9) * 0.18}s"></i>`).join('')}</div>
      <div class="rcard champ"><p class="over">Sfilata online · classifica finale</p>
        <ol class="podl">${p.rows.map(r => `<li class="${r.me ? 'me' : ''}"><span>${['🥇', '🥈', '🥉'][r.rank - 1] || r.rank + '°'}</span><b>${esc(r.name)}</b><i>${r.pts} pt</i></li>`).join('')}</ol>
        <p class="gain">+${p.gain} 🪙 per te</p><div class="row"><button class="btn" data-a="onLeave">Fine ›</button></div></div></section>`;
  },
  cols() {
    const cards = COLLECTIONS.map(c => {
      const [x, y] = c.p(S), own = !!S.unl['col:' + c.id], ready = !own && x >= y;
      const thumbs = c.gifts.map(g => `<span class="cth">${thumbSVG(normItem({ ...structuredClone(g), id: 'p' }))}</span>`).join('');
      return `<div class="colc ${own ? 'own' : ready ? 'ready' : ''}"><div class="colh"><span class="cole">${c.emoji}</span><div><b>${c.name}</b><small>${c.desc}</small></div></div>
        <div class="colt">${thumbs}</div>
        ${own ? '<span class="owned">✓ Sbloccata: capi nell’armadio, colori e fantasie nell’atelier</span>' : ready ? `<button class="btn" data-a="colClaim" data-id="${c.id}">🎁 Sblocca la collezione</button>`
          : `<div class="gt"><small>🔒 ${c.req}</small><div class="gbar"><u style="width:${Math.min(100, x / y * 100)}%"></u></div><small>${Math.min(x, y)}/${y}</small></div>`}</div>`;
    }).join('');
    return bar(`<span class="ser">Collezioni</span> <small class="muted">${COLLECTIONS.filter(c => S.unl['col:' + c.id]).length}/${COLLECTIONS.length}</small>`) + `<section class="cols" data-keep="cols">${cards}</section>`;
  },
  gifts() {
    const t = today(), G = (S.gifts ||= {})[t] ||= {}, gift = giftOf(t), rd = riddlesOf(t), tk = tasksOf(t);
    const giftCard = `<div class="gcard gift ${gift.special ? 'special' : ''}"><p class="over">Regalo del giorno</p>
      ${G.gift ? `<div class="box open">🎉<i class="burst">${Array.from({ length: 10 }, (_, i) => `<b style="--r:${i * 36}deg">✦</b>`).join('')}</i></div><b>+${gift.amount} 🪙 ritirati</b><small>Torna domani per un nuovo regalo</small>`
        : `<button class="box" data-a="openGift" aria-label="Apri il regalo">🎁</button><b>${gift.special ? `Oggi regalo speciale: ${gift.amount} 🪙!` : 'Tocca il pacco per aprirlo'}</b><small>Ogni giorno un regalo diverso</small>`}</div>`;
    const rid = rd.map(r => { const ans = G.riddles?.[r.id];
      return `<div class="riddle"><p>${r.q}</p><div class="ropts">${r.opts.map(o => `<button class="chip ${ans != null ? (o === r.ok ? 'ok' : o === ans ? 'ko' : '') : ''}" ${ans != null ? 'disabled' : `data-a="answer" data-id="${r.id}" data-v="${esc(o)}"`}>${o}</button>`).join('')}</div></div>`; }).join('');
    const tasks = tk.map(x => { const v = dayVal(x.k), ok = v >= x.n, got = G['t_' + x.id];
      return `<div class="goal ${got ? 'got' : ok ? 'ready' : ''}"><span class="gi">${got ? '✅' : ok ? '🎯' : '⏳'}</span><div class="gt"><b>${x.t}</b><div class="gbar"><u style="width:${Math.min(100, v / x.n * 100)}%"></u></div></div>
        ${got ? '<span class="owned">✓</span>' : ok ? `<button class="btn sm" data-a="claimTask" data-id="${x.id}">Ritira ${TASK_PRIZE} 🪙</button>` : `<span class="gp">${TASK_PRIZE} 🪙</span>`}</div>`; }).join('');
    return bar('<span class="ser">Regali e premi</span>') + `<section class="gifts" data-keep="gifts">${giftCard}
      <div class="gcard"><p class="over">Indovinelli di moda · ${RIDDLE_PRIZE} 🪙 l’uno</p>${rid}</div>
      <div class="gcard"><p class="over">Prove di oggi</p>${tasks}<small class="muted">Le prove cambiano ogni giorno a mezzanotte.</small></div></section>`;
  },
  goals() {
    const list = GOALS.map(g => ({ g, got: !!S.goals[g.id], ok: isDone(g, S) })).sort((a, b) => (b.ok && !b.got) - (a.ok && !a.got) || a.got - b.got);
    const cards = list.map(({ g, got, ok }) => {
      const [a, b] = g.p(S);
      return `<div class="goal ${got ? 'got' : ok ? 'ready' : ''}"><span class="gi">${g.icon}</span><div class="gt"><b>${g.name}</b><small>${g.desc}</small>
        <div class="gbar"><u style="width:${Math.min(100, a / b * 100)}%"></u></div></div>
        ${got ? '<span class="owned">✓</span>' : ok ? `<button class="btn sm" data-a="claim" data-id="${g.id}">Ritira ${g.reward} 🪙</button>` : `<span class="gp">${b > 1 ? Math.min(a, b) + '/' + b + ' · ' : ''}${g.reward} 🪙</span>`}</div>`;
    }).join('');
    const n = GOALS.filter(g => S.goals[g.id]).length;
    return bar(`<span class="ser">Obiettivi</span> <small class="muted">${n}/${GOALS.length}</small>`) + `<div class="goals" data-keep="goals">${cards}</div>`;
  },
  shop() {
    const tabs = [['fab', 'Tessuti'], ['pat', 'Fantasie'], ['pal', 'Colori'], ['opt', 'Modelli'], ['hair', 'Acconciature']];
    let cards = [];
    const card = (key, price, name, vis) => { const own = unlocked(key, price); return `<div class="scard ${own ? 'own' : ''}"><div class="svis">${vis}</div><b>${name}</b>${own ? '<span class="owned">✓ Tuo</span>' : `<button class="btn sm" data-a="buyShop" data-key="${key}" data-price="${price}" data-name="${name}">🪙 ${price}</button>`}</div>`; };
    if (ui.shopTab === 'fab') cards = FABRICS.filter(f => f.price).map(f => card('fab:' + f.id, f.price, f.name, thumbSVG({ ...newItem('dress'), o: { scollo: 'v', maniche: 'none', gonna: 'midi', det: 'none' }, c1: '#b23a5e', fab: f.id })));
    if (ui.shopTab === 'pat') cards = PATTERNS.filter(p => p.price).map(p => card('pat:' + p.id, p.price, p.name, swatchSVG(p.id, '#f9cfe8', '#7a1f5c')));
    if (ui.shopTab === 'pal') cards = PALETTES.filter(p => p.price).map(p => card('pal:' + p.id, p.price, 'Colori ' + p.name, `<div class="pal">${p.colors.map(c => `<u style="background:${c}"></u>`).join('')}</div>`));
    if (ui.shopTab === 'opt') { const seen = new Set(); for (const cat of SLOTS) for (const g of CATS[cat].groups) for (const o of g.opts) { if (!o.price || seen.has(o.id)) continue; seen.add(o.id); const it = newItem(cat); it.o[g.k] = o.id; if (g.k === 'collo') it.o.forma = 'cappotto'; if (g.k === 'stampa') it.o.pos = 'centro'; it.c1 = cat === 'occhiali' ? '#1d1d24' : '#e8a0b4'; it.c2 = '#7a1f5c'; cards.push(card('o:' + o.id, o.price, o.name, thumbSVG(it))); } }
    if (ui.shopTab === 'hair') cards = HAIR_STYLES.filter(h => h.price).map(h => card('hair:' + h.id, h.price, h.name, faceSVG({ ...modelOf('giulia'), style: h.id })));
    return bar('<span class="ser">Boutique</span>', `<div class="seg" data-keep="seg">${tabs.map(([k, n]) => `<button class="${ui.shopTab === k ? 'on' : ''}" data-a="shopTab" data-t="${k}">${n}</button>`).join('')}</div>` + coinsHTML()) + `<div class="shop" data-keep="shop-${ui.shopTab}">${cards.join('')}</div>`;
  },
  help() {
    const T = [
      ['Come si gioca', `<p>Sei la stilista di <b>Orlo &amp; Filo</b>. Disegni i capi, vesti le modelle e le porti in passerella davanti a tre giudici.</p>
        <p><b>Carriera</b>: ${CHAPTERS.length} tappe (${CHAPTERS.map(c => SEASONS[c].name).join(', ')}), 5 sfilate ciascuna più la Gran Sfilata. Servono almeno 6.0 per passare, 7.5 per due stelle, 8.8 per tre.</p>
        <p><b>Edizione Oro</b>: finita una città, le sue sfilate tornano con richieste obbligatorie in più; con almeno 8.0 vinci la corona. <b>Torre della Moda</b>: piani infiniti, 3 cuori, voto richiesto sempre più alto.</p>
        <p><b>Clienti</b>: richieste infinite, una modella alla volta. <b>Sfida del giorno</b>: una nuova ogni giorno, con premio doppio e serie di giorni consecutivi.</p>
        <p>Monete ed esperienza servono a sbloccare tessuti, fantasie, colori, modelli e acconciature, e a salire di livello fino al 50.</p>`],
      ['La giuria', `<p>Ogni look viene valutato su sei criteri:</p><ul>
        <li><b>Colori</b>: tinte in armonia, palette del tema, un solo metallo per i gioielli.</li>
        <li><b>Tema</b>: lo stile dei capi rispetto all’occasione.</li><li><b>Clima</b>: tessuti e strati adatti alla temperatura.</li>
        <li><b>Accessori</b>: da 3 a 5 è l’ideale, troppi pesano.</li><li><b>Creatività</b>: fantasie, tessuti speciali, dettagli, capi mai usati prima.</li>
        <li><b>Stile</b>: coerenza tra i capi; un abito da sera con le sneakers stona.</li></ul>
        <p>Ogni giudice dà pesi diversi, ha <b>gusti personali</b> (💖/💢) e un <b>umore</b> che cambia a ogni uscita. La <b>tendenza del momento</b> regala punti extra.</p>`],
      ['Giudici', JUDGES.map(j => `<p><b>${j.face} ${j.name}</b> · ${j.role}<br>Ama: ${j.love.map(x => x.t.split(/[.:!]/)[0]).join(' · ')}<br>Detesta: ${j.hate.map(x => x.t.split(/[.:!?]/)[0]).join(' · ')}</p>`).join('')],
      ['Trucchi da atelier', `<ul><li>Per i <b>top</b> scegli “In vita: dentro/fuori” per infilarli o lasciarli sopra la gonna.</li>
        <li>Per i <b>pantaloni</b> scegli “Con gli stivali: dentro” per infilarli negli stivali alti.</li>
        <li>Lo <b>spacco</b> si aggiunge da Dettagli su gonne e abiti; la <b>stampa</b> sui top si posiziona sul petto, al centro o in basso.</li>
        <li><b>Duplica</b> un capo per farne varianti di colore; ★ lo mette in cima all’armadio.</li>
        <li>Lo stesso capo usato in più sfilate della stessa città vale meno creatività: varia!</li></ul>`],
    ];
    return bar('<span class="ser">Guida</span>', '') + `<div class="help"><nav>${T.map(([t], i) => `<button class="${ui.helpTab === i ? 'on' : ''}" data-a="helpTab" data-i="${i}">${t}</button>`).join('')}</nav><article data-keep="help">${T[ui.helpTab][1]}</article></div>`;
  },
};

function render() {
  const keep = {};
  document.querySelectorAll('[data-keep]').forEach(e => { keep[e.dataset.keep] = [e.scrollLeft, e.scrollTop]; });
  app.className = 'scr-' + ui.screen;
  app.innerHTML = SCREENS[ui.screen]();
  document.querySelectorAll('[data-keep]').forEach(e => { const k = keep[e.dataset.keep]; if (k) { e.scrollLeft = k[0]; e.scrollTop = k[1]; } });
  if (ui.screen === 'map') { const on = document.querySelector('.chaps .on'), box = on?.parentElement; if (box) box.scrollLeft = Math.max(0, on.offsetLeft - box.offsetLeft - (box.clientWidth - on.offsetWidth) / 2); }
  if (ui.screen === 'runway') afterRunway();
  countCoins();
}
let shownCoins = null, shownFor = null;
// qualità grafica: piena (luce 3D) o leggera; se il dispositivo fatica in passerella si passa da soli alla leggera
const LITEK = 'orlofilo_lite';
const liteMode = () => { try { return localStorage.getItem(LITEK) === '1'; } catch { return false; } };
function setLite(on) { try { localStorage.setItem(LITEK, on ? '1' : '0'); } catch { /* vale per questa sessione */ } }
function watchFps() {
  if (liteMode() || localStorage.getItem(LITEK) === '0') return;
  let n = 0; const t0 = performance.now();
  const f = now => { n++; if (now - t0 < 1500) requestAnimationFrame(f); else if (n / 1.5 < 26) { setLite(true); toast('Grafica alleggerita per questo dispositivo (puoi cambiarla da ⚙️)'); } };
  requestAnimationFrame(f);
}
function countCoins() {
  const els = document.querySelectorAll('.cnum'); if (!els.length || !S) return;
  if (shownFor !== profile.id) { shownFor = profile.id; shownCoins = null; }
  const from = shownCoins, to = S.coins; shownCoins = to;
  if (from == null || from === to || Math.abs(to - from) > 5000) return;
  const t0 = performance.now(), dur = 700;
  els.forEach(el => { el.textContent = from; el.closest('.pill, .coins')?.classList.add(to > from ? 'gain' : 'spend'); });
  const tick = now => { const k = Math.min(1, (now - t0) / dur), v = Math.round(from + (to - from) * (1 - (1 - k) ** 3)); els.forEach(el => { if (el.isConnected) el.textContent = v; }); if (k < 1) requestAnimationFrame(tick); else els.forEach(el => el.closest('.pill, .coins')?.classList.remove('gain', 'spend')); };
  requestAnimationFrame(tick);
}
function go(s) {
  ui.menu = false; ui.screen = s; render(); app.classList.remove('enter'); void app.offsetWidth; app.classList.add('enter');
  music.play(['runway', 'finale', 'result', 'duel', 'champ', 'arena', 'podium'].includes(s) ? 'runway' : 'lounge');
  tip(s);
}

/* ---------- sfilata ---------- */
function afterRunway() {
  const r = ui.run, alive = tok => ui.run === r && r.tok === tok && r.phase === 'walk' && ui.screen === 'runway';
  if (r.phase === 'walk') { const tok = ++r.tok; if (r.i === 0) watchFps(); [400, 1100, 1900, 2700, 3500].forEach(d => setTimeout(() => { if (alive(tok)) sfx.flash(); }, d)); setTimeout(() => { if (alive(tok)) { r.phase = 'jury'; render(); } }, 5400); }
  else document.querySelectorAll('.jscore').forEach(el => {
    const v = +el.dataset.v; setTimeout(() => { const t0 = performance.now(); const tick = now => { const k = Math.min(1, (now - t0) / 700); el.textContent = (v * k).toFixed(1); if (k < 1 && el.isConnected) requestAnimationFrame(tick); else { el.classList.add('done'); el.closest('.jcard')?.classList.add(v >= 8 ? 'hit' : v < 6 ? 'boo' : 'meh'); sfx.score(); } }; requestAnimationFrame(tick); }, +el.dataset.d);
  });
}
function startRunway() {
  const th = ui.th, st = evSt(th.id), ms = modelsOf(th), roll = rollOf(th);
  const looks = ms.map(m => structuredClone(st.looks[m.id] || {}));
  const res = ms.map((m, i) => judgeLook(looks[i], th, othersOf(th, m.id), roll));
  if (!res.every(r => r.dressed && r.shod)) { toast(ms.length > 1 ? 'Prima vesti entrambe le modelle: look completo e scarpe!' : 'Prima vesti la cliente: look completo e scarpe!'); return; }
  ui.run = { i: 0, phase: 'walk', models: ms, res, looks, tok: 0 };
  go('runway');
}
function addXP(n) {
  const before = level(); S.xp = (S.xp || 0) + n; const after = level();
  if (after > before) { const bonus = 10 * after; S.coins += bonus; setTimeout(() => { sfx.level(); toast(`🎉 Livello ${after}: ${title()}! +${bonus} 🪙`); }, 1200); return after; }
  return 0;
}
function addAlbum(m, look, ttl, avg) {
  const slim = slimLook(look), key = m.id + ':' + hashStr(JSON.stringify(slim)).toString(36);
  const ex = S.album.find(a => a.key === key);
  if (ex) { ex.avg = Math.max(ex.avg || 0, avg || 0); return false; }
  S.album.unshift({ id: uid(), key, m: m.id, name: m.name, look: slim, title: ttl, avg: avg || 0, date: today() });
  if (S.album.length > 200) S.album.length = 200;
  return true;
}
// concorso della settimana: invio del punteggio migliore e lettura della classifica
async function weekSend(wk) {
  const acc = curAcc(), w = S.weekly?.[wk]; if (!w || acc?.pin == null || !CLOUDAPI.cloudOn()) return;
  try { await CLOUDAPI.weekSubmit(acc.name, acc.pin, wk, w.avg, w.m, w.look); } catch { /* classifica non attiva o senza rete: resta il punteggio sul telefono */ }
}
async function weekLoad() {
  const wk = ui.week?.id; if (!wk) return; let top = 'off';
  if (CLOUDAPI.cloudOn()) { try { await weekSend(wk); const r = await CLOUDAPI.weekTop(wk); if (Array.isArray(r)) top = r.slice(0, 30).map(x => ({ name: str(x?.name, 24), score: num(x?.score, 0, 10), m: MODELS.some(m => m.id === x?.model) ? x.model : MODELS[0].id, look: cleanLook(x?.look, false) })); } catch { top = 'off'; } }
  if (ui.week?.id === wk) { ui.week.top = top; if (ui.screen === 'week') render(); }
}
function finishRunway() {
  const r = ui.run, th = ui.th, st = evSt(th.id), kind = th.season;
  r.avg = Math.round(r.res.reduce((a, x) => a + x.avg, 0) / r.res.length * 10) / 10;
  const stars = starsFor(r.avg), prevStars = st.stars;
  r.wasDone = st.done; r.record = r.avg > st.best && st.best > 0;
  if (r.avg >= st.best) { st.best = r.avg; r.models.forEach((m, i) => { st.scores[m.id] = r.res[i].avg; }); }
  st.stars = Math.max(st.stars, stars); st.done ||= stars > 0;
  if (kind === 'C') {
    r.gain = stars ? th.reward + stars * 25 : 10;
    if (stars) { dayStat('clients'); S.stats.clients = (S.stats.clients || 0) + 1; if (stars === 3) S.stats.client3 = 1; S.clients = S.clients.filter(c => c.id !== th.id); S.clients.push(newClient()); delete S.side[th.id]; }
  } else if (kind === 'D') {
    const prev = S.daily[th.date];
    r.gain = stars && !prev ? th.reward + stars * 40 : stars > (prev?.stars || 0) ? (stars - (prev?.stars || 0)) * 40 : 10;
    if (stars) {
      S.daily[th.date] = { stars: Math.max(stars, prev?.stars || 0), avg: Math.max(r.avg, prev?.avg || 0) };
      if (!prev) { const y = new Date(Date.now() - 864e5), yd = `${y.getFullYear()}-${String(y.getMonth() + 1).padStart(2, '0')}-${String(y.getDate()).padStart(2, '0')}`;
        S.streak.n = S.streak.last === yd ? S.streak.n + 1 : 1; S.streak.last = th.date; S.streak.best = Math.max(S.streak.best || 0, S.streak.n); }
    }
  } else if (kind === 'G') {
    const Gd = (S.gold ||= {}), prev = Gd[th.of], ok = r.res.every(x => x.must.every(m => m.ok));
    r.crown = ok && r.avg >= GOLD_MIN; r.gain = r.crown && !prev?.crown ? 180 : stars ? 25 : 10; r.record = !!prev && r.avg > prev.best;
    Gd[th.of] = { best: Math.max(r.avg, prev?.best || 0), crown: r.crown || prev?.crown ? 1 : 0 };
    if (r.crown) delete S.side[th.id];
  } else if (kind === 'K') {
    const T = tower(), u = T.run; r.pass = r.avg >= th.target; r.record = false;
    if (r.pass) {
      r.gain = th.reward; if (th.floor > T.best) { T.best = th.floor; r.record = true; }
      if (isBoss(th.floor) && u.hearts < 3) { u.hearts++; r.heart = true; }
      u.used.push(slimLook(r.looks[0])); u.used = u.used.slice(-8); u.n = th.floor + 1; delete S.side[th.id];
    } else { r.gain = 5; u.hearts--; if (u.hearts <= 0) { r.over = true; ui.towerEnd = th.floor; T.run = null; delete S.side[th.id]; } }
  } else if (kind === 'W') {
    const W = (S.weekly ||= {}), prev = W[th.week];
    r.gain = stars && !prev?.stars ? th.reward + stars * 50 : stars > (prev?.stars || 0) ? (stars - (prev?.stars || 0)) * 50 : 10;
    if (!prev || r.avg > prev.avg) { W[th.week] = { avg: r.avg, stars: Math.max(stars, prev?.stars || 0), m: r.models[0].id, look: slimLook(r.looks[0]) }; S.stats.weekly = Object.keys(W).length; weekSend(th.week); }
    for (const k of Object.keys(W).sort().slice(0, -12)) delete W[k];
  } else r.gain = !r.wasDone && stars ? 60 + stars * 30 : stars > prevStars ? (stars - prevStars) * 30 : 15;
  if (!th.roll) delete st.roll;
  r.models.forEach((m, i) => addAlbum(m, r.looks[i], th.season === 'C' ? `${th.name}` : th.season === 'D' ? `Sfida · ${th.name}` : th.season === 'W' ? `Concorso · ${th.name}` : th.season === 'G' ? `Oro · ${th.name}` : th.season === 'K' ? `Torre, piano ${th.floor} · ${th.name}` : th.name, r.res[i].avg));
  r.xp = Math.round(r.avg * 8 * r.models.length / 2 + (stars ? 10 : 0)); r.lvUp = addXP(r.xp);
  trackShow(r); S.coins += r.gain; save(); go('result'); if (kind === 'K' ? r.pass : stars) sfx.win(); else sfx.lose(); setTimeout(checkGoals, r.lvUp ? 3800 : 900);
}
function openFinale() {
  const c = ui.ch, looks = [], avgs = [];
  for (const t of chapterThemes(c)) for (const m of modelsFor(t)) { looks.push(S.ev[t.id].looks[m.id]); avgs.push(S.ev[t.id].scores?.[m.id] ?? S.ev[t.id].best); }
  const f = judgeCollection(looks, avgs), prev = S.fin[c];
  f.gain = prev ? 0 : 300;
  if (!prev || f.score >= prev.score) S.fin[c] = { score: f.score, rank: f.rank };
  S.coins += f.gain; const up = addXP(prev ? 20 : 150); save(); ui.fin = f; go('finale'); sfx.win(); setTimeout(checkGoals, up ? 3800 : 1500);
}

/* ---------- foto ---------- */
async function photo(m, look, line1, line2) {
  const serif = "Didot, 'Bodoni 72', 'Bodoni MT', Georgia, serif";
  const doll = modelSVG(m, look).replace('class="doll "', 'x="90" y="150" width="900" height="1060"');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350"><defs>${FX_DEFS}<radialGradient id="bg" cx=".5" cy="0" r="1.2"><stop offset="0" stop-color="#fffaf6"/><stop offset="1" stop-color="#f3c9d6"/></radialGradient></defs>
    <rect width="1080" height="1350" fill="url(#bg)"/><rect x="30" y="30" width="1020" height="1290" rx="36" fill="none" stroke="#c9a15a" stroke-width="3"/>
    <text x="540" y="128" text-anchor="middle" font-family="${serif}" font-size="86" letter-spacing="6" fill="#2a1b2e">ORLO<tspan fill="#e8a0b4" font-style="italic">&amp;</tspan>filo</text>${doll}
    <text x="540" y="1250" text-anchor="middle" font-family="${serif}" font-size="46" fill="#2a1b2e">${esc(line1)}</text>
    <text x="540" y="1292" text-anchor="middle" font-family="Avenir Next, Avenir, Segoe UI, sans-serif" font-size="21" letter-spacing="8" fill="#8a7a8c">${esc(line2).toUpperCase()}</text></svg>`;
  try {
    const img = new Image();
    await new Promise((ok, ko) => { img.onload = ok; img.onerror = ko; img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); });
    const cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1350; cv.getContext('2d').drawImage(img, 0, 0, 1080, 1350);
    const blob = await new Promise(r => cv.toBlob(r, 'image/png'));
    if (!blob) throw new Error('immagine vuota');
    const url = URL.createObjectURL(blob), file = new File([blob], `orlofilo-${m.id}.png`, { type: 'image/png' });
    const share = !!navigator.canShare?.({ files: [file] });
    if (await ask(`<img class="shot" src="${url}" alt="Foto del look">`, share ? 'Condividi' : 'Scarica', 'Chiudi', 'photo')) {
      if (share) await navigator.share({ files: [file], title: 'Orlo & Filo' }).catch(() => {});
      else { const a = document.createElement('a'); a.href = url; a.download = file.name; a.click(); }
    }
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  } catch (e) { console.error(e); toast('Non riesco a creare la foto su questo dispositivo.'); }
}

/* ---------- obiettivi e statistiche ---------- */
const toClaim = () => GOALS.filter(g => !S.goals[g.id] && isDone(g, S)).length;
function trackShow(r) {
  const T = S.stats; T.shows = (T.shows || 0) + 1;
  r.models.forEach((m, i) => { const x = r.res[i], l = r.looks[i]; dayStat('walks'); dayStat('maxAvg', x.avg, 'max'); dayStat('maxAcc', ACC.filter(k => l[k]).length, 'max');
    dayStat('maxRico', x.judges[1].score, 'max'); dayStat('maxColette', x.judges[0].score, 'max'); if (x.trendHit) dayStat('trends');
    if (Object.values(l).some(it => ['seta', 'raso', 'velluto'].includes(it?.fab))) dayStat('lux'); });
  r.models.forEach((m, i) => {
    const x = r.res[i], l = r.looks[i];
    T.maxAvg = Math.max(T.maxAvg || 0, x.avg); T.maxJudge = Math.max(T.maxJudge || 0, ...x.judges.map(j => j.score));
    if (x.judges.every(j => j.score >= 8)) T.unanimi = 1;
    if (x.hits.every(h => h.ok)) T.enplein = 1;
    if (x.judges.every(j => j.love)) T.love3 = 1;
    if (x.trendHit) T.trends = (T.trends || 0) + 1;
    T.maxAcc = Math.max(T.maxAcc || 0, ACC.filter(k => l[k]).length);
    T.maxPat = Math.max(T.maxPat || 0, new Set(Object.values(l).filter(it => it && it.pat && it.pat !== 'unita').map(it => it.pat)).size);
  });
}
// avvisa una sola volta quando un obiettivo viene raggiunto; il premio si ritira nella schermata Obiettivi
function checkCols() { S.colSeen ||= {}; const nw = COLLECTIONS.filter(c => !S.unl['col:' + c.id] && !S.colSeen[c.id] && (([x, y]) => x >= y)(c.p(S))); if (!nw.length) return; nw.forEach(c => { S.colSeen[c.id] = 1; }); save(); setTimeout(() => toast(`${nw[0].emoji} Collezione ${nw[0].name} pronta da sbloccare: vai in Collezioni!`), 3200); }
function checkGoals() {
  checkCols();
  const nw = GOALS.filter(g => !S.seen[g.id] && isDone(g, S));
  if (!nw.length) return false;
  nw.forEach(g => { S.seen[g.id] = 1; }); save();
  toast(`🎯 Obiettivo raggiunto: ${nw.slice(0, 3).map(g => g.name).join(', ')}${nw.length > 3 ? ' e altri ' + (nw.length - 3) : ''}`);
  return true;
}

/* ---------- azioni ---------- */
const BACK = { tower: 'home', week: 'home', recover: 'backup', cols: 'home', login: 'profiles', arena: 'online', podium: 'home', gifts: 'home', online: 'home', remote: 'tour', backup: 'home', tour: 'profiles', duel: 'tour', champ: 'profiles', map: 'home', goals: 'home', brief: 'map', shop: 'home', result: 'map', finale: 'map', runway: 'brief', clients: 'home', salon: 'home', album: 'home', help: 'home' };
const wornItem = () => curLook()[ui.slot];
const ACT = {
  go: d => { if ((d.s === 'clients') && !sideOpen()) return toast('Supera la prima sfilata della carriera per aprire le commissioni.'); go(d.s); },
  back() {
    if (ui.screen === 'editor') { ui.edit = null; return go('dress'); }
    if (ui.screen === 'dress') return go(ui.onlineMode ? 'online' : ui.remoteMode ? 'remote' : ui.tourMode ? 'tour' : ui.ev ? 'brief' : 'home');
    if (ui.screen === 'brief') return go(ui.th.season === 'C' ? 'clients' : ui.th.season === 'D' ? 'home' : ui.th.season === 'W' ? 'week' : ui.th.season === 'K' ? 'tower' : 'map');
    if (ui.screen === 'result' && ui.th && !isCareer(ui.th.id)) return ui.th.season === 'W' ? ACT.weekGo() : ui.th.season === 'K' ? go('tower') : ui.th.season === 'G' ? go('map') : go(ui.th.season === 'C' ? 'clients' : 'home');
    go(BACK[ui.screen] || 'home');
  },
  chapter: d => { if (!chapterOpen(d.s)) { const i = CHAPTERS.indexOf(d.s); return toast(`${SEASONS[d.s].name} si apre dopo 3 sfilate superate a ${SEASONS[CHAPTERS[i - 1]].name}.`); } ui.ch = d.s; render(); },
  openEv: d => { if (!THEMES.some(t => t.id === d.id)) return; ui.tourMode = false; ui.remoteMode = false; ui.onlineMode = false; ui.ev = d.id; ui.th = THEMES.find(t => t.id === d.id); ui.ch = ui.th.season; ui.gold = false; go('brief'); },
  openClient: d => { const c = S.clients.find(x => x.id === d.id); if (!c) return; soloMode(); ui.ev = c.id; ui.th = c; go('brief'); },
  goldT() { ui.gold = !ui.gold; render(); },
  openGold(d) { const t = THEMES.find(x => x.id === d.id); if (!t || !chapterDone(t.season)) return; soloMode(); ui.ch = t.season; ui.gold = true; const th = goldOf(t); ui.ev = th.id; ui.th = th; go('brief'); },
  towerGo() { if (!towerOpen()) return toast(`La Torre si apre dopo ${TOWER_NEED} sfilate superate in carriera.`); go('tower'); },
  towerNew() { const T = tower(); T.run = { seed: Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4), n: 1, hearts: 3, used: [] }; T.runs++; ui.towerEnd = 0; for (const k of Object.keys(S.side)) if (k.startsWith('k_')) delete S.side[k]; save(); ACT.towerPlay(); },
  towerPlay() { const u = tower().run; if (!u) return go('tower'); soloMode(); const th = towerTheme(u.seed, u.n); ui.ev = th.id; ui.th = th; go('brief'); },
  async towerQuit() { const T = tower(); if (!T.run || !await ask(`<h3>Abbandonare la scalata?</h3><p>Sei al piano ${T.run.n}. Il tuo record resta ${T.best}, ma la prossima volta riparti dal piano 1.</p>`, 'Abbandona', 'Continua a salire')) return; delete S.side['k_' + T.run.seed + '_' + T.run.n]; T.run = null; save(); render(); },
  weekGo() { if (!sideOpen()) return toast('Supera la prima sfilata della carriera per aprire il concorso.'); ui.week = { id: weekId(), top: null }; go('week'); weekLoad(); },
  weekPlay() { soloMode(); const th = weekly(); ui.ev = th.id; ui.th = th; go('brief'); },
  dailyGo: () => { if (!sideOpen()) return toast('Supera la prima sfilata della carriera per aprire la sfida del giorno.'); soloMode(); const th = daily(); ui.ev = th.id; ui.th = th; go('brief'); },
  async rerollClients() { if (S.coins < 20) return toast('Ti servono 20 🪙.'); if (!await ask('<h3>Nuove richieste?</h3><p>Le tre clienti attuali vengono sostituite. Costa 20 🪙.</p>', 'Cambia', 'Annulla')) return; S.coins -= 20; S.clients.forEach(c => delete S.side[c.id]); S.clients = [newClient(), newClient(), newClient()]; save(); render(); },
  lockedEv: () => toast('Supera la sfilata precedente (almeno 6.0) per sbloccarla.'),
  lockedFin: () => toast('Supera tutte e 5 le sfilate della città.'),
  dressModel: d => { ui.model = d.m; ui.slot = curLook().top ? 'top' : 'dress'; go('dress'); },
  free: () => { ui.tourMode = false; ui.remoteMode = false; ui.onlineMode = false; ui.ev = null; ui.th = null; ui.slot = 'dress'; go('dress'); },
  swapModel: d => { const i = MODELS.findIndex(m => m.id === ui.model); ui.model = MODELS[(i + +d.d + MODELS.length) % MODELS.length].id; render(); },
  slot: d => { ui.slot = d.k; render(); },
  wear: d => { const it = S.ward.find(x => x.id === d.id), look = curLook(); if (!it) return; if (look[it.cat]?.id === it.id) { const l = { ...look }; delete l[it.cat]; setLook(l); } else { setLook(wear(look, it)); sfx.wear(); } render(); $('#stage')?.classList.add('pop'); },
  unwear: () => { const l = { ...curLook() }; delete l[ui.slot]; setLook(l); render(); },
  newItem: () => { ui.edit = { it: newItem(ui.slot), isNew: true }; go('editor'); },
  editItem: () => { const w = wornItem(); if (!w) return; ui.edit = { it: normItem(structuredClone(S.ward.find(x => x.id === w.id) || w)), isNew: false }; go('editor'); },
  dupItem() { const w = wornItem(); if (!w) return; const c = structuredClone(S.ward.find(x => x.id === w.id) || w); c.id = uid(); c.fav = false; if (c.cname) c.cname += ' (copia)'; else c.name += ' (copia)'; S.ward.push(c); setLook(wear(curLook(), c)); save(); toast('Copia creata: ora modificala ✎'); render(); },
  async renItem() {
    const w = wornItem(), it = w && S.ward.find(x => x.id === w.id); if (!it) return;
    const v = await ask(`<h3>Nome del capo</h3><input class="inp" maxlength="40" value="${esc(itemName(it))}" aria-label="Nome del capo">`, 'Salva', 'Annulla');
    if (typeof v !== 'string') return; it.cname = v.trim() || null; const l = curLook(); if (l[it.cat]?.id === it.id) l[it.cat].cname = it.cname; save(); render();
  },
  favItem() { const w = wornItem(), it = w && S.ward.find(x => x.id === w.id); if (!it) return; it.fav = !it.fav; save(); render(); },
  async delItem() {
    const w = wornItem(); if (!w) return;
    if (!await ask(`<h3>Eliminare «${esc(itemName(w))}»?</h3><p>Sparirà dall’armadio. I look già salvati e l’album non cambiano.</p>`, 'Elimina', 'Annulla')) return;
    S.ward = S.ward.filter(x => x.id !== w.id); const l = { ...curLook() }; delete l[ui.slot]; setLook(l); render();
  },
  set(d) { (ui.edit.hist ||= []).push(structuredClone(ui.edit.it)); if (ui.edit.hist.length > 40) ui.edit.hist.shift(); const it = ui.edit.it; if (d.kind === 'opt') it.o[d.g] = d.v; else it[d.kind] = d.v; render(); },
  async buyOpt(d) { if (await buy(d.key, d.price, d.name)) { if (d.kind !== 'pal') ACT.set(d); else render(); } },
  async buyShop(d) { if (await buy(d.key, d.price, d.name)) render(); },
  undo() { const h = ui.edit.hist; if (h?.length) { ui.edit.it = h.pop(); render(); } },
  rnd: () => { const old = ui.edit.it; (ui.edit.hist ||= []).push(structuredClone(old)); ui.edit.it = { ...newItem(old.cat, true), id: old.id, cname: old.cname, fav: old.fav }; render(); },
  saveItem() {
    const { it } = ui.edit; it.name = nameOf(it);
    const i = it.id ? S.ward.findIndex(x => x.id === it.id) : -1;
    if (i >= 0) S.ward[i] = structuredClone(it); else { it.id = uid(); S.ward.push(structuredClone(it)); S.stats.designed = (S.stats.designed || 0) + 1; dayStat('designed'); (S.stats.cats ||= {})[it.cat] = 1; }
    sfx.save(); ui.slot = it.cat; setLook(wear(curLook(), it)); ui.edit = null; go('dress'); if (!checkGoals()) toast(`«${itemName(it)}» è nell’armadio`);
  },
  saveAlbum() {
    const m = curModel(), l = curLook();
    if (!(l.dress || (l.top && l.bottom))) return toast('Prima completa il look.');
    toast(addAlbum(m, l, ui.th ? ui.th.name : 'Atelier', 0) ? '💾 Salvato nell’album' : 'È già nell’album'); save(); checkGoals();
  },
  photo() { const m = curModel(); photo(m, curLook(), m.name + (ui.th ? ' · ' + ui.th.name : ''), ui.th ? SEASONS[ui.th.season].sub : 'Atelier'); },
  albumPhoto: d => { const a = S.album.find(x => x.id === d.id); if (a) photo(modelOf(a.m), a.look, `${a.name} · ${a.title}`, a.avg ? `Voto ${a.avg.toFixed(1)} · ${a.date}` : a.date); },
  async albumDel(d) { if (!await ask('<h3>Togliere questo look dall’album?</h3>', 'Togli', 'Annulla')) return; S.album = S.album.filter(a => a.id !== d.id); save(); render(); },
  albumMore: () => { ui.albumN += 18; render(); },
  salonM: d => { ui.salonM = d.id; render(); },
  beauty(d) { dayStat('salon'); const b = S.beauty[ui.salonM] ||= {}; b[d.k] = d.k === 'freckles' ? (d.v ? 1 : 0) : d.v; save(); sfx.wear(); render(); checkGoals(); },
  async buyHair(d) { if (await buy(d.key, d.price, d.name)) ACT.beauty(d); },
  beautyReset() { delete S.beauty[ui.salonM]; save(); render(); },
  runway: () => startRunway(),
  copyLook() { const l = curLook(); if (!Object.keys(l).length) return toast('Il look è vuoto.'); ui.clip = structuredClone(l); toast('📋 Look copiato: aprilo su un’altra modella e premi 📥'); render(); },
  pasteLook() { if (!ui.clip) return; setLook(structuredClone(ui.clip)); sfx.wear(); toast('📥 Look incollato'); render(); },
  noHint() { try { localStorage.setItem('orlofilo_nohint', '1'); } catch { /* nessun problema */ } render(); },
  turn() {
    ui.backView = !ui.backView; dayStat('turns'); save(); const t = $('.t3d'); if (!t) return render();
    const cur = parseFloat(getComputedStyle(t).getPropertyValue('--a')) || 0; t.style.setProperty('--a', (cur + 180) + 'deg'); setTimeout(() => t.classList.toggle('isb', ui.backView), 300);
    const tag = document.querySelector('.dress:not(.editor) .nameTag'); if (tag) tag.textContent = tag.textContent.replace(' · di schiena', '') + (ui.backView ? ' · di schiena' : '');
  },
  tourGo() { ui.tourMode = false; ui.remoteMode = false; T = tLoad(); go('tour'); },
  async tourClose() { if (!T.cur || !await ask('<h3>Chiudere il torneo?</h3><p>La partita in corso viene annullata: nessun premio e nessun punto in classifica.</p>', 'Chiudi', 'Continua a giocare')) return; for (const p of duo()) editSave(p, s => { if (s.side) delete s.side[T.cur.th.id]; }); T.cur = null; tSave(); toast('Torneo chiuso'); render(); },
  tourPick(d) { const [a, b] = duo(); if (d.id !== a && d.id !== b) T.duo = [b, d.id]; tSave(); render(); },
  tourNew() { const p = duo(); if (p.length < 2) return go('login'); T.cur = { started: Date.now(), duo: p, round: 1, wins: { [p[0]]: 0, [p[1]]: 0 }, th: duelTheme(1) }; tSave(); render(); },
  async tourDress(d) {
    const p = d.p, th = T.cur.th;
    if (profile.id !== p || ui.screen !== 'tour' || ui.lastP !== p) await ask(`<p class="over">Torneo</p><h3>Passa il telefono a ${esc(pName(p))}</h3><p>${esc(pName(other(p)))}, niente sbirciate 👀</p>`, `Sono ${esc(pName(p))}`);
    usePlayer(p); ui.lastP = p; ui.tourMode = true; ui.ev = th.id; ui.th = th; ui.model = th.models[0]; ui.slot = curLook().top ? 'top' : 'dress'; go('dress');
  },
  tourDuel() {
    const c = T.cur, th = c.th, ps = duo(), [pa, pb] = ps, looks = Object.fromEntries(ps.map(p => [p, structuredClone(lookOf(p, th))]));
    if (!ps.every(p => readyOf(looks[p]))) return toast('Servono due look completi, scarpe comprese.');
    const res = Object.fromEntries(ps.map(p => [p, judgeLook(looks[p], th, [], th.roll)]));
    const diff = res[pa].avg - res[pb].avg, tie = Math.abs(diff) < 0.05, win = tie ? null : diff > 0 ? pa : pb;
    const m = modelOf(th.models[0]);
    dayStat('duels'); for (const p of ps) editSave(p, s => { s.album.unshift({ id: uid(), key: 'x' + th.id + p, m: m.id, name: m.name, look: looks[p], title: 'Torneo · ' + th.name, avg: res[p].avg, date: today() }); if (s.side) delete s.side[th.id]; s.stats.duels = (s.stats.duels || 0) + 1; });
    if (!tie) c.wins[win]++;
    const over = ps.some(p => c.wins[p] >= 2);
    ui.duel = { th, win, over, final: { ...c.wins }, sides: ps.map(k => ({ key: k, name: pName(k), look: looks[k], res: res[k] })),
      msg: tie ? 'Pareggio: la manche si rigioca.' : `Manche a ${pName(win)}!`, score: tScore(c.wins), nextA: 'tourAfter', nextL: over ? 'Verdetto finale ›' : 'Prossima manche ›' };
    if (!over) { c.round += tie ? 0 : 1; c.th = duelTheme(c.round); }
    tSave(); go('duel'); sfx.win();
  },
  remoteNew() { const seed = Math.random().toString(36).slice(2, 10) + Date.now().toString(36); ui.remote = { role: 'host', seed, th: duelTheme(0, seed) }; ui.remoteMode = true; go('remote'); },
  remoteDress() { const th = ui.remote.th; ui.remoteMode = true; ui.tourMode = false; ui.ev = th.id; ui.th = th; ui.model = th.models[0]; ui.slot = curLook().top ? 'top' : 'dress'; go('dress'); },
  async remoteSend() {
    const r = ui.remote, look = cleanLook(S.side[r.th.id]?.looks?.[r.th.models[0]] || {});
    if (!readyOf(look)) return toast('Prima completa il look, scarpe comprese.');
    const code = await pack({ v: 1, s: r.seed, n: profile.name, l: slimLook(look) });
    await shareLink(`${location.origin}${location.pathname}#sfida=${code}`, `${profile.name} ti sfida su Orlo & Filo: «${r.th.name}». Apri il link e vesti la tua modella!`);
  },
  async remoteDuel() {
    const r = ui.remote, th = r.th, mine = cleanLook(S.side[th.id]?.looks?.[th.models[0]] || {});
    if (!readyOf(mine)) return toast('Prima completa il look, scarpe comprese.');
    const a = { key: 'a', name: r.from, look: r.look, res: judgeLook(r.look, th, [], th.roll) }, b = { key: 'b', name: profile.name, look: mine, res: judgeLook(mine, th, [], th.roll) };
    const diff = a.res.avg - b.res.avg, win = Math.abs(diff) < 0.05 ? 'pari' : diff > 0 ? 'a' : 'b';
    remoteReward(r.seed, win === 'b', win === 'pari', th, mine, b.res.avg);
    r.result = { a, b, win };
    ui.duel = { th, sides: [a, b], win, msg: win === 'pari' ? 'Pareggio!' : `Vince ${win === 'a' ? r.from : profile.name}!`, extraA: 'remoteBack', extraL: '📤 Rimanda l’esito', nextA: 'switchProfile', nextL: 'Fine ›' };
    go('duel'); sfx.win();
  },
  async remoteBack() {
    const r = ui.remote, res = r.result;
    const code = await pack({ v: 1, s: r.seed, a: { n: r.from, l: slimLook(res.a.look) }, b: { n: profile.name, l: slimLook(res.b.look) } });
    await shareLink(`${location.origin}${location.pathname}#esito=${code}`, `Ecco com’è andata la sfida «${r.th.name}» su Orlo & Filo!`);
  },
  tourAfter() {
    if (!ui.duel.over) return go('tour');
    const ps = duo(), f = ui.duel.final, w = f[ps[0]] > f[ps[1]] ? ps[0] : ps[1], lose = ps.find(p => p !== w);
    T.record[w] = (T.record[w] || 0) + 1; T.duo = ps; T.cur = null; tSave();
    editSave(w, s => { s.coins += 150; s.stats.tourWins = (s.stats.tourWins || 0) + 1; }); editSave(lose, s => { s.coins += 50; });
    ui.champ = w; ui.tourMode = false; go('champ'); sfx.level();
  },
  profile: d => {
    const acc = accounts().find(p => p.id === d.id); if (!acc) return go('login'); profile = { id: acc.id, name: acc.name }; KEY = keyOf(profile.id); S = load(); setSync(acc.pin != null && CLOUDAPI.cloudOn() ? 'wait' : ''); syncPull();
    const safe = findSafety(profile.id);
    if (safe && progressOf(safe.s) > progressOf(S) + 50 && S.safeSeen !== (safe.s.savedAt || safe.k)) {
      const n = Object.values(safe.s.ev || {}).filter(e => e?.done).length;
      ask(`<p class="over">Copia di sicurezza</p><h3>Ho trovato progressi salvati</h3><p>Nella memoria c’è una copia della partita di <b>${esc(profile.name)}</b> con <b>${n} sfilate superate</b> e livello ${levelOf(safe.s)}. La partita attuale ne ha meno. Vuoi riprenderla?</p>`, 'Riprendi la copia', 'No, tengo questa')
        .then(ok => { if (!ok) { S.safeSeen = safe.s.savedAt || safe.k; save(); return; } S = restore(safe.s); allowDrop = true; save(); toast('Progressi ripristinati ✨'); go('home'); });
    }
    const bonus = loginBonus();
    if (incoming) { const inc = incoming; incoming = null; S.intro = true; save(); return openIncoming(inc); }
    go('home'); if (!S.intro) intro(); else if (bonus) setTimeout(() => { sfx.coin(); toast(`🎁 ${DAILY_FREE} monete gratis di oggi! Altri premi nella pagina Regali`); }, 500);
  },
  async backupExport() { const code = await pack({ v: 1, app: 'orlofilo', p: profile.id, s: S }); ui.code = code; render(); },
  async backupCopy() { try { await navigator.clipboard.writeText(ui.code); S.lastBackup = today(); save(); toast('Codice copiato 📋'); } catch { toast('Seleziona il codice e copialo a mano.'); } },
  backupFile() {
    S.lastBackup = today(); save();
    const blob = new Blob([ui.code], { type: 'text/plain' }), file = new File([blob], `orlofilo-${profile.id}-${today()}.txt`, { type: 'text/plain' });
    if (navigator.canShare?.({ files: [file] })) navigator.share({ files: [file], title: 'Backup Orlo & Filo' }).catch(() => {});
    else { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 30000); }
  },
  async backupImport() {
    const txt = $('#imp')?.value; if (!txt?.trim()) return toast('Incolla prima il codice del backup.');
    let data; try { data = await unpack(txt); } catch { return toast('Codice non valido o incompleto.'); }
    if (data?.app !== 'orlofilo' || !data.s) return toast('Questo non è un backup di Orlo & Filo.');
    if (!await ask(`<h3>Caricare il backup?</h3><p>Sostituisce la partita di <b>${esc(profile.name)}</b> su questo telefono. Non si può annullare.</p>`, 'Carica', 'Annulla')) return;
    S = restore(data.s); allowDrop = true; save(); toast('Backup caricato ✨'); go('home');
  },
  async backupPick(d) { const f = $('#impf')?.files?.[0]; if (!f) return; $('#imp').value = (await f.text()).trim(); },
  switchProfile: () => { ui.tourMode = false; go('profiles'); },
  mute: () => { toggleSound(); render(); },
  musicT: () => { music.toggle(); render(); },
  skipWalk: () => { const r = ui.run; if (r?.phase === 'walk') { r.phase = 'jury'; render(); } },
  nextWalk: () => { const r = ui.run; if (r.i < r.models.length - 1) { r.i++; r.phase = 'walk'; render(); } else finishRunway(); },
  retry() { const th = ui.th; if (th.season === 'C' && !S.clients.some(c => c.id === th.id)) return go('clients'); go('brief'); },
  afterResult() {
    const th = ui.th, r = ui.run;
    if (th.season === 'C') return go('clients');
    if (th.season === 'D') return go('home');
    if (th.season === 'W') return ACT.weekGo();
    if (th.season === 'G') return go('map');
    if (th.season === 'K') return r.pass ? ACT.towerPlay() : go('tower');
    const next = chapterThemes(th.season)[+th.id[1]];
    if (r.avg >= 6 && next && !r.wasDone) { ui.ev = next.id; ui.th = next; go('brief'); } else go('map');
  },
  finale: () => openFinale(),
  claim: d => { const g = GOALS.find(x => x.id === d.id); if (!g || S.goals[g.id] || !isDone(g, S)) return; S.goals[g.id] = 1; S.coins += g.reward; save(); sfx.coin(); toast(`${g.icon} ${g.name}: +${g.reward} 🪙`); render(); },
  shopTab: d => { ui.shopTab = d.t; render(); },
  async recoverUse(d) {
    let s = null; try { s = JSON.parse(localStorage.getItem(d.k)); } catch { /* copia illeggibile */ } if (!s) return toast('Copia non leggibile.');
    const n = Object.values(s.ev || {}).filter(e => e?.done).length;
    if (!await ask(`<h3>Riprendere questa copia?</h3><p>La partita di <b>${esc(profile.name)}</b> diventa quella della copia (${n} sfilate superate, 🪙 ${s.coins ?? 0}). La partita attuale resta salvata come copia di sicurezza.</p>`, 'Riprendi', 'Annulla')) return;
    try { localStorage.setItem(SAFE(profile.id), JSON.stringify({ ...S, album: [] })); } catch { /* spazio */ }
    S = restore(s); allowDrop = true; save(); toast('Partita ripresa ✨'); go('home');
  },
  colInfo: d => { const c = colOf(COLOF[d.key]); if (c) toast(`${c.emoji} Fa parte della collezione ${c.name}: ${c.req.toLowerCase()} per sbloccarla.`); },
  colClaim(d) {
    const c = colOf(d.id); if (!c || S.unl['col:' + c.id]) return; const [x, y] = c.p(S); if (x < y) return;
    S.unl['col:' + c.id] = 1;
    for (const g of c.gifts) { const it = normItem({ ...structuredClone(g), id: uid() }); it.name = g.name; S.ward.push(it); }
    save(); sfx.level(); toast(`${c.emoji} Collezione ${c.name} sbloccata: ${c.gifts.length} capi nuovi nell’armadio!`); render();
  },
  loginGo: () => go('login'),
  async doLogin() {
    const name = $('#lgname')?.value.trim(), pin = $('#lgpin')?.value ?? ''; if (!name) return toast('Scrivi il tuo nome.');
    toast('Entro…'); let r; try { r = await CLOUDAPI.login(name, pin); } catch { return toast('Nessuna connessione: riprova quando sei online.'); }
    if (!r?.ok) return toast(CLOUDAPI.ERR[r?.err] || 'Accesso non riuscito.');
    const id = slug(r.name) || slug(name), local = peek(id), cloud = r.data?.v === 1 ? r.data : null;
    saveAccount({ id, name: r.name, pin });
    profile = { id, name: r.name }; KEY = keyOf(id);
    if (cloud && (!local || progressOf(cloud) + 50 >= progressOf(local))) { S = restore(cloud); allowDrop = true; save(); }
    else { S = load(); if (local && cloud && !await ask(`<h3>Due partite diverse</h3><p>Su questo telefono la partita di <b>${esc(r.name)}</b> è più avanti di quella online. Tengo quella del telefono e la porto online?</p>`, 'Sì, tengo questa', 'No, uso quella online')) { S = restore(cloud); allowDrop = true; } save(); syncNow(); }
    loginBonus(); go('home'); toast(`☁️ Ciao ${r.name}!`);
  },
  async doRegister() {
    const name = $('#lgname')?.value.trim(), pin = $('#lgpin')?.value ?? ''; if (!name) return toast('Scrivi il tuo nome.');
    const id = slug(name) || 'utente'; profile = { id, name }; KEY = keyOf(id); S = load();
    toast('Creo l’account…'); let r; try { r = await CLOUDAPI.register(name, pin, S); } catch { return toast('Nessuna connessione: riprova quando sei online.'); }
    if (!r?.ok) return toast(CLOUDAPI.ERR[r?.err] || 'Creazione non riuscita.');
    saveAccount({ id, name: r.name || name, pin }); profile.name = r.name || name; S.cloudAt = r.updated_at; save(); setSync('ok');
    go('home'); if (!S.intro) intro(); toast(progressOf(S) > 0 ? '☁️ Account creato: i tuoi progressi sono al sicuro online' : '☁️ Account creato!');
  },
  doLocal() { const name = $('#lgname')?.value.trim(); if (!name) return toast('Scrivi il tuo nome.'); const id = slug(name) || 'utente'; if (!accounts().some(x => x.id === id)) saveAccount({ id, name }); ACT.profile({ id }); },
  async forgetMe() { if (!await ask(`<h3>Uscire da ${esc(profile.name)} su questo telefono?</h3><p>La partita resta salvata online: rientri con nome e password.</p>`, 'Esci', 'Annulla')) return; await syncNow(); forgetAccount(profile.id); go('profiles'); },
  async notifT() {
    const acc = curAcc(), ios = /iPhone|iPad|iPod/.test(navigator.userAgent), standalone = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
    if (S.notif) { try { const reg = await navigator.serviceWorker?.ready; const sub = await reg?.pushManager?.getSubscription(); if (sub) { await CLOUDAPI.unsubscribe(acc.name, acc.pin, sub.endpoint).catch(() => {}); await sub.unsubscribe(); } } catch { /* già disattivati */ } S.notif = 0; save(); toast('🔕 Promemoria spenti'); return render(); }
    if (acc?.pin == null || !CLOUDAPI.pushOn()) return toast('I promemoria funzionano con un account online: entra o crea l’account.');
    if (ios && !standalone) return toast('Su iPhone i promemoria funzionano solo aprendo il gioco dall’icona sulla schermata Home.');
    if (!('Notification' in window) || !('serviceWorker' in navigator) || !('PushManager' in window)) return toast('Questo dispositivo non supporta i promemoria.');
    if (await Notification.requestPermission() !== 'granted') return toast('Permesso negato: puoi riattivarlo dalle impostazioni del telefono.');
    try {
      const reg = await navigator.serviceWorker.ready, key = CLOUDAPI.vapid().replace(/-/g, '+').replace(/_/g, '/');
      const raw = Uint8Array.from(atob(key + '='.repeat((4 - key.length % 4) % 4)), ch => ch.charCodeAt(0));
      const sub = (await reg.pushManager.getSubscription()) || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: raw });
      const res = await CLOUDAPI.subscribe(acc.name, acc.pin, sub.toJSON());
      if (!res?.ok) return toast('Non riesco ad attivare i promemoria: riprova più tardi.');
      S.notif = 1; save(); toast('🔔 Promemoria attivi: al massimo 2 al giorno, mattina e sera'); render();
    } catch { toast('Non riesco ad attivare i promemoria su questo dispositivo.'); }
  },
  liteT() { setLite(!liteMode()); toast(liteMode() ? '🪶 Grafica leggera: più fluida' : '✨ Grafica piena con luce 3D'); render(); },
  syncTap() { const acc = curAcc(); if (acc?.pin == null) return toast('Questo profilo è solo su questo dispositivo.'); syncNow(); toast(ui.sync === 'off' ? 'Senza connessione: salvo appena torni online.' : '☁️ Salvo online…'); },
  menuT() { ui.menu = !ui.menu; render(); },
  async onCreate() {
    if (NET) return;
    toast('Apro la stanza…');
    try { const code = await NETW.hostRoom(hostMsg, hostEvt); NET = { role: 'host', code, myId: 'host', players: [{ id: 'host', name: profile.name, pts: 0 }], rounds: 3, mins: 4, round: 0, phase: 'lobby', entries: {} }; render(); }
    catch (e) { netError(e); }
  },
  async onJoin() {
    if (NET) return;
    const code = NETW.cleanCode($('#oncode')?.value); if (code.length !== 4) return toast('Il codice ha 4 caratteri.');
    toast('Mi collego alla stanza ' + code + '…');
    try { const myId = await NETW.joinRoom(code, guestMsg, guestEvt); NET = { role: 'guest', code, myId, players: [], rounds: 3, round: 0, phase: 'lobby' }; NETW.toHost({ t: 'hello', name: profile.name }); render(); }
    catch (e) { netError(e); }
  },
  onRounds: d => { NET.rounds = +d.v; NETW.toAll({ t: 'lobby', players: netPlayers(), rounds: NET.rounds }); render(); },
  onMins: d => { NET.mins = +d.v; render(); },
  onStart() { if (NET?.role !== 'host' || NET.players.length < 2) return toast('Serve almeno un’altra giocatrice.'); NET.players.forEach(p => { p.pts = 0; }); NET.round = 0; hostRound(); },
  onDress() { const th = NET.th; ui.onlineMode = true; ui.ev = th.id; ui.th = th; ui.model = th.models[0]; ui.slot = curLook().top ? 'top' : 'dress'; go('dress'); },
  onReady(auto) {
    if (!NET || NET.phase !== 'dress') return;
    const look = cleanLook(S.side[NET.th.id]?.looks?.[NET.th.models[0]] || {});
    if (!readyOf(look)) { if (auto !== true) toast('Prima completa il look, scarpe comprese.'); return; }
    NET.sent = true;
    if (NET.role === 'host') { NET.entries.host = look; NET.players.find(p => p.id === 'host').ready = true; NETW.toAll({ t: 'status', players: netPlayers() }); hostCheck(); }
    else { NETW.toHost({ t: 'look', look: slimLook(look) }); const me = NET.players.find(p => p.id === NET.myId); if (me) me.ready = true; }
    if (auto !== true) { toast('✓ Look inviato!'); go('online'); }
  },
  onNext() {
    if (NET?.role !== 'host') return;
    if (NET.round >= NET.rounds) { const players = netPlayers(); NETW.toAll({ t: 'end', players }); return showEnd(players); }
    hostRound();
  },
  onLeave() { NETW.leave(); clearTimeout(NET?.autoT); clearTimeout(NET?.hostT); NET = null; ui.onlineMode = false; go('home'); },
  async openGift() { const t = today(), G = (S.gifts ||= {})[t] ||= {}; if (G.gift || ui.opening) return; ui.opening = true; document.querySelector('.box')?.classList.add('opening'); await new Promise(res => setTimeout(res, 750)); ui.opening = false; const g = giftOf(t); G.gift = 1; S.coins += g.amount; save(); sfx.level(); toast(`🎁 +${g.amount} 🪙`); render(); },
  answer(d) {
    const t = today(), G = (S.gifts ||= {})[t] ||= {}, r = riddlesOf(t).find(x => x.id === d.id); if (!r || (G.riddles ||= {})[r.id] != null) return;
    G.riddles[r.id] = d.v; if (d.v === r.ok) { S.coins += RIDDLE_PRIZE; sfx.coin(); toast(`Esatto! +${RIDDLE_PRIZE} 🪙`); } else { sfx.lose(); toast(`Era «${r.ok}». Domani altri indovinelli!`); }
    save(); render();
  },
  claimTask(d) { const t = today(), G = (S.gifts ||= {})[t] ||= {}, x = tasksOf(t).find(y => y.id === d.id); if (!x || G['t_' + x.id] || dayVal(x.k) < x.n) return; G['t_' + x.id] = 1; S.coins += TASK_PRIZE; save(); sfx.coin(); toast(`Prova superata: +${TASK_PRIZE} 🪙`); render(); },
  backupGo: () => { ui.code = ''; go('backup'); },
  helpTab: d => { ui.helpTab = +d.i; render(); },
  async reset() { if (await ask(`<h3>Ricominciare da capo?</h3><p>Il profilo di ${esc(profile.name)} perderà armadio, monete, livello, album e progressi. Non si può annullare.</p>`, 'Ricomincia', 'Annulla') && await ask(`<h3>Confermi?</h3><p>Ultima conferma: la partita di ${esc(profile.name)} verrà cancellata.</p>`, 'Sì, cancella tutto', 'No, torna indietro')) { allowDrop = true; for (const k of [SAFE(profile.id), SNAP(profile.id), 'orlofilo_corrupt_' + profile.id]) localStorage.removeItem(k); S = fresh(); S.resetAt = new Date().toISOString(); S.clients = [newClient(), newClient(), newClient()]; S.intro = true; save(); render(); } },
};
app.addEventListener('click', e => {
  const el = e.target.closest('[data-a]');
  if (!el || !el.dataset.a) return;
  const fn = ACT[el.dataset.a];
  if (fn) { if (!['wear', 'saveItem', 'claim', 'skipWalk', 'beauty'].includes(el.dataset.a)) sfx.tap(); fn(el.dataset); }
});
app.addEventListener('change', e => { if (e.target.id === 'impf') ACT.backupPick(); });
// la prima interazione sblocca l'audio su iPhone
document.addEventListener('pointerdown', () => { if (ui.screen !== 'profiles') music.play(['runway', 'finale', 'result'].includes(ui.screen) ? 'runway' : 'lounge'); }, { once: false, passive: true });

/* ---------- avvio ---------- */
navigator.storage?.persist?.().catch(() => {});
render();
readHash();
window.addEventListener('hashchange', () => { readHash().then(() => { if (incoming && ui.screen !== 'profiles') go('profiles'); }); });
function intro() {
  ask(`<p class="over">Maison de mode</p><h3 class="ser">${esc(profile.name)}, ti diamo il benvenuto in Orlo &amp; Filo</h3>
    <p>Sei la stilista della maison: ${CHAPTERS.length} tappe, ${THEMES.length} sfilate, dieci modelle, clienti che chiedono sempre qualcosa di nuovo e una sfida ogni giorno.</p>
    <p><b>Disegna</b> i capi nell’atelier, <b>vesti</b> le modelle e conquista la <b>giuria</b>: tre giudici, tre gusti diversi. In home trovi la <b>Guida</b> se ti serve.</p>`, 'Iniziamo ✨')
    .then(() => { S.intro = true; save(); });
}
if ('serviceWorker' in navigator && !['localhost', '127.0.0.1'].includes(location.hostname)) navigator.serviceWorker.register('sw.js').catch(() => {});
