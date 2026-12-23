// Orlo & Filo — regali e premi giornalieri: regalo del giorno, indovinelli di moda, prove.
import { rng } from './clients.js';

export const DAILY_FREE = 60;

// giorni speciali: regalo grande
const SPECIAL = { '12-24': 300, '12-25': 500, '12-31': 300, '01-01': 300, '01-06': 200, '02-14': 300, '03-08': 300 };
export function giftOf(date) {
  const sp = SPECIAL[date.slice(5)];
  if (sp) return { amount: sp, special: true };
  const r = rng('gift-' + date);
  return { amount: [40, 50, 60, 80, 100, 120, 150][Math.floor(r() * 7)], special: false };
}

// indovinelli: la prima risposta è quella giusta, l'ordine si mescola al momento
const RIDDLES = [
  ['Quale tessuto si ottiene dal bozzolo del baco?', 'La seta', 'Il lino', 'La lana'],
  ['Il pied-de-poule ricorda l’impronta di…', 'una gallina', 'un gatto', 'un cavallo'],
  ['Chi ha reso famoso il “tubino nero”?', 'Coco Chanel', 'Giorgio Armani', 'Miuccia Prada'],
  ['Il tartan è tipico di…', 'Scozia', 'Irlanda', 'Norvegia'],
  ['Le décolleté sono…', 'scarpe con tacco e collo del piede scoperto', 'un tipo di gonna', 'una collana corta'],
  ['La parola “jeans” viene dal nome francese di quale città?', 'Genova', 'Dublino', 'Jena'],
  ['E il “denim” prende il nome da…', 'Nîmes', 'Genova', 'Lione'],
  ['Quale capo nasce per i soldati nelle trincee?', 'Il trench', 'Lo smoking', 'Il kimono'],
  ['In quale città c’è la Fashion Week italiana?', 'Milano', 'Roma', 'Firenze'],
  ['Il cashmere viene da…', 'una capra', 'una pecora', 'un coniglio'],
  ['Che cos’è il plissé?', 'Pieghe fisse e regolari', 'Un ricamo a punto croce', 'Un tipo di bottone'],
  ['Chi lanciò lo smoking da donna nel 1966?', 'Yves Saint Laurent', 'Valentino', 'Christian Dior'],
  ['Il “New Look” del 1947 porta la firma di…', 'Christian Dior', 'Coco Chanel', 'Balenciaga'],
  ['La minaudière è…', 'una piccola borsa rigida da sera', 'un cappellino', 'uno scialle'],
  ['Il velluto si riconosce per…', 'il pelo corto e morbido', 'la trama a righe', 'la lucentezza a specchio'],
  ['La stola è…', 'uno scialle lungo da sera', 'uno stivale alto', 'una spilla'],
  ['Quale di queste fibre è naturale?', 'Il lino', 'Il nylon', 'Il poliestere'],
  ['Il kimono è l’abito tradizionale di…', 'Giappone', 'Cina', 'Corea'],
  ['Le espadrillas hanno la suola in…', 'corda intrecciata', 'gomma', 'legno'],
  ['Lo chignon è…', 'un’acconciatura raccolta', 'un tessuto', 'un tipo di tacco'],
  ['Il tie-dye si ottiene…', 'legando e tingendo il tessuto', 'ricamando', 'stampando al computer'],
  ['Il colore complementare del rosso (nella ruota dei pittori) è…', 'il verde', 'il blu', 'il giallo'],
  ['Una gonna a ruota è…', 'molto ampia, a cerchio', 'stretta al ginocchio', 'corta e dritta'],
  ['Cosa indica la sigla “A/I” in una collezione?', 'Autunno/Inverno', 'Arte/Industria', 'Alta/Ingresso'],
  ['In Orlo & Filo, quanti accessori preferisce la giuria?', 'da 3 a 5', 'uno solo', 'più di 7'],
  ['In Orlo & Filo, cosa non sopporta Madame Colette?', 'l’animalier', 'le perle', 'il cashmere'],
  ['In Orlo & Filo, cosa adora Rico Fantasia?', 'paillettes e pelle', 'i mocassini', 'il total beige'],
  ['In Orlo & Filo, con i gioielli conviene…', 'usare un solo metallo', 'mescolare oro e argento', 'non metterne mai'],
  ['In Orlo & Filo, quando si apre la Gran Sfilata?', 'dopo le 5 sfilate della città', 'al livello 50', 'comprando 10 capi'],
  ['In Orlo & Filo, cosa fa perdere punti di “Stile”?', 'capi di stili che non c’entrano tra loro', 'usare un solo colore', 'indossare un cappello'],
];
export function riddlesOf(date) {
  const r = rng('riddle-' + date), idx = [];
  while (idx.length < 3) { const i = Math.floor(r() * RIDDLES.length); if (!idx.includes(i)) idx.push(i); }
  return idx.map(i => { const [q, ok, ...no] = RIDDLES[i], opts = [ok, ...no].sort(() => r() - 0.5); return { id: 'r' + i, q, opts, ok }; });
}
export const RIDDLE_PRIZE = 30;

// prove del giorno: si misurano con i contatori della giornata (S.day)
const TASKS = [
  { id: 'design2', t: 'Disegna 2 capi nuovi', k: 'designed', n: 2 },
  { id: 'walk2', t: 'Fai sfilare 2 look', k: 'walks', n: 2 },
  { id: 'avg85', t: 'Ottieni almeno 8.5 con un look', k: 'maxAvg', n: 8.5 },
  { id: 'acc4', t: 'Fai sfilare un look con 4 accessori', k: 'maxAcc', n: 4 },
  { id: 'client1', t: 'Accontenta una cliente', k: 'clients', n: 1 },
  { id: 'rico9', t: 'Strappa almeno 9 a Rico Fantasia', k: 'maxRico', n: 9 },
  { id: 'trend1', t: 'Segui la tendenza del momento in un look', k: 'trends', n: 1 },
  { id: 'lux1', t: 'Fai sfilare un look in seta, raso o velluto', k: 'lux', n: 1 },
  { id: 'salon1', t: 'Cambia qualcosa a una modella nel salone', k: 'salon', n: 1 },
  { id: 'duel1', t: 'Gioca una sfida contro qualcuno', k: 'duels', n: 1 },
  { id: 'colette9', t: 'Strappa almeno 9 a Madame Colette', k: 'maxColette', n: 9 },
  { id: 'back1', t: 'Guarda un look di schiena in camerino', k: 'turns', n: 1 },
];
export function tasksOf(date) {
  const r = rng('tasks-' + date), out = [];
  while (out.length < 3) { const t = TASKS[Math.floor(r() * TASKS.length)]; if (!out.includes(t)) out.push(t); }
  return out;
}
export const TASK_PRIZE = 60;
