// Orlo & Filo — clienti su commissione e sfida del giorno: richieste generate all'infinito.
import { MODELS } from './data.js';
import { pickTrend, rollRun } from './score.js';

export function hashStr(str) { let h = 2166136261; for (const ch of str) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; }
export function rng(seedStr) {
  let a = hashStr(seedStr);
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const st = str => Object.fromEntries(str.split(' ').map(t => [t[0], +t.slice(1)]));
const bq = str => { const [q, t] = str.split('|'); return { q, t }; };

// occasioni: ognuna ha stile, colori, calore e un insieme di richieste da cui pescarne tre
const OCC = [
  ['💍', 'Matrimonio in campagna', 'Invitata a un matrimonio tra le vigne: elegante, ma mai più della sposa.', 'e2 r2', ['pastello', 'chiari'], 'toni pastello', [2, 14], ['has:cappello|un cappello', 'opt:midi,maxi,plisse|una gonna lunga', 'opt:pochette,mini|una pochette', 'pat:fiori|una fantasia a fiori', 'has:orecchini|gli orecchini']],
  ['🎓', 'Festa di laurea', 'Il giorno della proclamazione: seria in aula, festosa dopo.', 'e2 c1', ['chiari', 'neutri', 'pastello'], 'toni chiari', [3, 16], ['opt:blazer|un blazer', 'opt:decollete,mocassini|scarpe curate', 'has:borsa|una borsa', 'has:collana|una collana', 'opt:tubino,culotte,dritti|una linea pulita']],
  ['🌹', 'Primo appuntamento', 'Cena in trattoria e passeggiata: carina senza sembrare troppo impegnata.', 'r3 c1', ['caldi', 'pastello'], 'colori caldi', [2, 14], ['has:dress|un abito', 'has:orecchini|gli orecchini', 'opt:ballerine,sandali,decollete|scarpe graziose', 'opt:fiocco,fiocchetti|un fiocco', 'fab:seta,chiffon|un tessuto leggero']],
  ['💼', 'Colloquio di lavoro', 'Il colloquio della vita: autorevole e affidabile.', 'e3', ['neutri', 'scuri'], 'toni neutri', [4, 18], ['opt:blazer|un blazer', 'opt:camicia|una camicia', 'opt:tracolla,tote|una borsa capiente', 'opt:mocassini,decollete|scarpe classiche', 'opt:vista|gli occhiali da vista']],
  ['🎤', 'Concerto pop', 'Primo anello, luci e cori: comoda per ballare, stilosa per le foto.', 's2 a2 c1', ['vivaci', 'scuri'], 'colori accesi', [2, 14], ['opt:sneakers,anfibi|scarpe per ballare', 'opt:baseball,bandana|un cappellino o una bandana', 'fab:denim|il denim', 'opt:crop|un top corto', 'pat:stelle,fulmine|stelle o fulmini']],
  ['🏖️', 'Matrimonio in spiaggia', 'Piedi nella sabbia al tramonto: leggera e luminosa.', 'r2 e1 c1', ['chiari', 'pastello'], 'toni chiari', [0, 7], ['fab:lino,chiffon|lino o chiffon', 'opt:sandali,infradito|sandali', 'opt:fiori,paglia|fiori o paglia in testa', 'has:dress|un abito', 'has:bracciale|un bracciale']],
  ['🎂', 'Festa a sorpresa', 'Compleanno della migliore amica: festosa e colorata.', 'a2 g1 c1', ['vivaci', 'pastello'], 'colori festosi', [2, 14], ['pat:pois,cuori,stelle|una fantasia allegra', 'has:orecchini|gli orecchini', 'opt:mini,skater|una gonna corta', 'fab:paillettes,raso|un tessuto che brilla', 'has:cappello|qualcosa tra i capelli']],
  ['🧘', 'Weekend benessere', 'Spa in collina: morbida, comoda, rilassata.', 'c3 s1', ['neutri', 'pastello', 'chiari'], 'toni morbidi', [6, 22], ['fab:maglia,cashmere|maglia o cashmere', 'opt:jogger,culotte|pantaloni comodi', 'opt:cardigan|un cardigan', 'opt:sneakers,mocassini|scarpe comode', 'has:sciarpa|una sciarpa']],
  ['🎬', 'Anteprima al cinema', 'Red carpet di quartiere: glamour con ironia.', 'g3 a1', ['scuri', 'metallici', 'profondi'], 'toni da sera', [2, 16], ['fab:raso,velluto,paillettes|un tessuto da sera', 'opt:decollete,cuissard|i tacchi', 'opt:cateye,aviator|occhiali da diva', 'has:orecchini|gli orecchini', 'opt:pochette|una pochette']],
  ['⛷️', 'Settimana bianca', 'Piste al mattino, cioccolata al pomeriggio.', 's3 c2', ['vivaci', 'chiari'], 'colori accesi sulla neve', [16, 50], ['opt:piumino,piuminolungo|un piumino', 'opt:doposci|i doposci', 'opt:cuffia,paraorecchie|cuffia o paraorecchie', 'opt:muffole,corti|i guanti', 'has:sciarpa|una sciarpa']],
  ['🖌️', 'Mostra d’arte', 'Inaugurazione in galleria: intellettuale e originale.', 'a2 e2', ['scuri', 'neutri', 'vivaci'], 'nero e un colore deciso', [3, 16], ['opt:kimono,blazer|un capospalla particolare', 'opt:monospalla,asimmetrica|un taglio asimmetrico', 'opt:vista,tondi|gli occhiali', 'has:collana|una collana', 'pat:righe,scacchi,diagonali|una fantasia grafica']],
  ['🎄', 'Cena di Natale', 'Tavola imbandita e parenti curiosi: elegante e calda.', 'e2 r2', ['profondi', 'caldi'], 'rosso e toni profondi', [10, 34], ['fab:velluto,cashmere|velluto o cashmere', 'pat:tartan,neve|tartan o fiocchi di neve', 'has:orecchini|gli orecchini', 'opt:stivaletti,decollete|scarpe eleganti', 'opt:fiocco|un fiocco']],
  ['🌾', 'Picnic in campagna', 'Coperta sul prato e cesto di vimini.', 'r2 c2', ['pastello', 'terra'], 'pastello e toni naturali', [1, 10], ['pat:vichy,fiori|vichy o fiori', 'opt:paglia|un cappello di paglia', 'opt:ballerine,sandali|scarpe basse', 'opt:skater,midi|una gonna ampia', 'opt:paglia,tote|un cesto o una shopper']],
  ['🛍️', 'Shopping in centro', 'Pomeriggio di vetrine: pratica ma alla moda.', 'c3 a1', ['neutri', 'vivaci'], 'neutri con un tocco di colore', [3, 18], ['opt:tote,secchiello|una borsa capiente', 'opt:sneakers,mocassini|scarpe comode', 'has:occhiali|gli occhiali', 'fab:denim|il denim', 'opt:trench,corta|un capospalla leggero']],
  ['🎻', 'Serata all’opera', 'Palco centrale e velluto rosso: grande eleganza.', 'e3 g2', ['profondi', 'scuri'], 'toni profondi', [5, 26], ['opt:maxi,sirena|un abito lungo', 'opt:lunghi|i guanti lunghi', 'opt:perle,pendenti|perle o pendenti', 'opt:mantella,cappotto|un capospalla importante', 'fab:velluto,seta,raso|un tessuto prezioso']],
  ['🏃', 'Brunch dopo la corsa', 'Corsa al parco e poi brunch: sporty chic.', 's3 c1', ['vivaci', 'chiari', 'neutri'], 'colori freschi', [3, 14], ['opt:jogger,shorts|pantaloni sportivi', 'opt:sneakers|le sneakers', 'opt:baseball|un cappellino', 'opt:crop|un top corto', 'opt:orologio|un orologio']],
  ['🎃', 'Festa di Halloween', 'Niente costumi: solo un look misterioso.', 'a3 g1', ['scuri', 'profondi'], 'nero e toni profondi', [4, 20], ['fab:pizzo,velluto,pelle|pizzo, velluto o pelle', 'opt:choker|un choker', 'opt:anfibi,cuissard|stivali o anfibi', 'opt:vittoriano|un collo arricciato', 'opt:rete|le calze a rete']],
  ['👶', 'Battesimo della nipotina', 'Cerimonia in chiesa e pranzo in famiglia.', 'e2 r2', ['pastello', 'chiari'], 'toni delicati', [3, 16], ['has:dress|un abito', 'opt:perle|le perle', 'opt:decollete,ballerine|scarpe eleganti', 'opt:cardigan,blazer|una giacca leggera', 'opt:cerchietto,fiocco|un cerchietto o un fiocco']],
  ['📷', 'Servizio fotografico', 'Shooting per una rivista indipendente: osa.', 'a3 g2', ['vivaci', 'metallici', 'scuri'], 'colori che bucano lo schermo', [2, 18], ['pat:animalier,tropicale,losanghe|una fantasia forte', 'opt:cuissard,zeppe|scarpe scenografiche', 'opt:boa,sciarpone|un boa o uno sciarpone', 'opt:tiara,fedora|un copricapo', 'opt:monospalla,halter|spalle scoperte']],
  ['☕', 'Caffè con la nonna', 'Pasticceria storica e chiacchiere: graziosa e composta.', 'r2 e2', ['pastello', 'terra'], 'toni dolci', [5, 20], ['opt:cardigan|un cardigan', 'opt:plisse,midi|una gonna al ginocchio', 'opt:perle|le perle', 'opt:basco|un basco', 'opt:mocassini,ballerine|scarpe basse']],
];
const MUST = [
  'has:dress|un abito', 'not:has:dress|due pezzi, niente abiti', 'not:fam:scuri|niente colori scuri', 'maxacc:2|al massimo 2 accessori', 'minacc:4|almeno 4 accessori',
  'allfam:pastello|solo colori pastello', 'not:pat:animalier,tropicale|niente fantasie animalier o tropicali', 'has:outer|un capospalla', 'opt:sneakers,ballerine,mocassini,sandali,infradito|scarpe basse',
  'fab:seta,raso,velluto|un tessuto prezioso', 'allneutral|solo colori neutri', 'pat:righe,marinara,gessato,diagonali|una fantasia a righe', 'has:cappello|un cappello', 'not:has:occhiali|niente occhiali',
];
const NAMES = ['Giorgia', 'Martina', 'Sara', 'Elena', 'Francesca', 'Alessia', 'Valentina', 'Federica', 'Beatrice', 'Ginevra', 'Ludovica', 'Camilla', 'Noemi', 'Greta', 'Irene', 'Marta', 'Vittoria', 'Nicole', 'Rebecca', 'Arianna', 'Anna', 'Matilde', 'Gaia', 'Emma'];
const pickR = (rand, a) => a[Math.floor(rand() * a.length)];
function shuffled(rand, a) { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }

function build(rand, id, kind) {
  const [emoji, occ, desc, sty, col, colName, warm, pool] = pickR(rand, OCC);
  const bonus = shuffled(rand, pool).slice(0, 3).map(bq);
  const nMust = kind === 'D' || kind === 'W' ? 1 : rand() < 0.45 ? 1 : 0;
  const must = shuffled(rand, MUST).filter(m => !bonus.some(b => b.q === m.split('|')[0])).slice(0, nMust).map(bq);
  const who = pickR(rand, NAMES), model = pickR(rand, MODELS).id;
  return { id, season: kind, emoji, name: occ, desc, st: st(sty), col, colName, warm, bonus, must, who, models: [model], reward: (kind === 'W' ? 200 : kind === 'D' ? 120 : 50) + (must.length ? 20 : 0) };
}
export function newClient(seed = Math.random().toString(36).slice(2, 10) + Date.now().toString(36)) { return { ...build(rng('client-' + seed), 'c_' + seed, 'C'), seed }; }
// manche del torneo: stessa occasione, stessa modella e stesse condizioni di giuria per entrambi
// con lo stesso seme due telefoni generano esattamente la stessa manche
export function duelTheme(n, seed = Math.random().toString(36).slice(2) + Date.now().toString(36)) {
  const r = rng('duel-' + seed), th = build(r, 'x_' + seed.replace(/[^\w]/g, '').slice(0, 24) + (n || ''), 'X');
  return { ...th, who: null, roll: { ...rollRun(r), trend: pickTrend(r) } };
}
export const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
export function daily(date = today()) {
  const r = rng('orlofilo-daily-' + date), th = build(r, 'd_' + date, 'D');
  return { ...th, roll: { ...rollRun(r), trend: pickTrend(r) }, date };
}

// concorso della settimana: stessa occasione per tutti, da lunedì a domenica (settimana ISO)
export function weekId(d = new Date()) {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())), day = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - day);
  const y = t.getUTCFullYear(), w = Math.ceil(((t - Date.UTC(y, 0, 1)) / 864e5 + 1) / 7);
  return y + '-W' + String(w).padStart(2, '0');
}
export const weekLeft = (d = new Date()) => 7 - (d.getDay() || 7);   // giorni che mancano dopo oggi
export function weekly(id = weekId()) {
  const r = rng('orlofilo-week-' + id), th = build(r, 'w_' + id, 'W');
  return { ...th, who: null, roll: { ...rollRun(r), trend: pickTrend(r) }, week: id };
}

// richieste obbligatorie extra compatibili con l'occasione: mai in contrasto con le altre o con il clima
function extraMust(rand, th, n) {
  const out = [], all = () => [...(th.must || []), ...out].map(m => m.q), bon = th.bonus.map(b => b.q).join(' ');
  const has = q => all().some(x => x === q || x.startsWith(q));
  const accBonus = th.bonus.filter(b => /has:(?!dress|outer)|cappell|orecchin|collan|borsa|guant|foulard|pochette|tiara|cintura|occhial|sciarp|testa|boa|gioiell/.test(b.q + b.t)).length;
  const light = th.col.some(c => ['pastello', 'chiari'].includes(c)), colBound = () => all().some(q => /fam:|allneutral/.test(q));
  for (const m of shuffled(rand, MUST)) {
    if (out.length >= n) break; const q = m.split('|')[0];
    if (has(q)) continue;
    if (q === 'has:dress' && (has('not:has:dress') || has('opt:crop'))) continue;
    if (q === 'not:has:dress' && (has('has:dress') || /has:dress/.test(bon))) continue;
    if (q === 'maxacc:2' && (accBonus >= 2 || has('minacc'))) continue;
    if (q === 'minacc:4' && has('maxacc')) continue;
    if (q === 'has:outer' && (th.warm[1] < 9 || has('not:has:outer'))) continue;
    if (q === 'has:cappello' && has('not:has:cappello')) continue;
    if (q === 'not:has:occhiali' && /occhiali|aviator|cateye|maschera/.test(bon)) continue;
    if (q.startsWith('allfam:pastello') && (!light || colBound())) continue;
    if (q === 'allneutral' && (!th.col.some(c => ['neutri', 'chiari', 'scuri'].includes(c)) || colBound())) continue;
    if (q === 'not:fam:scuri' && (th.col.every(c => ['scuri', 'profondi', 'metallici'].includes(c)) || has('allneutral'))) continue;
    if (/^(not:)?pat:/.test(q) && (/pat:/.test(bon) || all().some(x => /pat:/.test(x)))) continue;
    if (q.startsWith('fab:') && (/fab:/.test(bon) || all().some(x => /fab:/.test(x)))) continue;
    if (q.startsWith('opt:sneakers') && (/decollete|stival|anfibi|cuissard|zeppe|doposci|scarpe|sandal/.test(bon) || all().some(x => /ballerine|crop/.test(x)))) continue;
    out.push(bq(m));
  }
  return out;
}
// Edizione Oro: la stessa sfilata della carriera con richieste obbligatorie in più, sempre le stesse
export const GOLD_MIN = 8;
export const goldId = t => 'g_' + t.id;
export function goldTheme(t, models) {
  const extra = extraMust(rng('orlofilo-gold-' + t.id), t, t.must?.length ? 1 : 2);
  return { ...t, id: goldId(t), of: t.id, base: t.season, season: 'G', models, must: [...(t.must || []), ...extra] };
}
// Torre della Moda: piani infiniti, obiettivo che sale; ogni 5 piani c'è un piano speciale
export const isBoss = n => n % 5 === 0;
export const towerTarget = n => Math.round(Math.min(isBoss(n) ? 8.6 : 8.4, 6 + 0.12 * (n - 1) + (isBoss(n) ? 0.2 : 0)) * 10) / 10;
export function towerTheme(seed, n) {
  const r = rng('tower-' + seed + '-' + n), th = build(r, 'k_' + seed + '_' + n, 'K'); th.must = [];
  if (isBoss(n)) th.must = [{ q: 'fresh:50', t: 'almeno metà dei capi mai usati nella torre' }, ...extraMust(r, th, 1)];
  else if (n > 2) th.must = extraMust(r, th, n > 12 ? 2 : 1);
  return { ...th, who: null, floor: n, target: towerTarget(n), reward: 15 + 5 * Math.min(n, 30) + (isBoss(n) ? 60 : 0), roll: { ...rollRun(r), trend: pickTrend(r) } };
}
