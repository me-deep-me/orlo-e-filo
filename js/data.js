// Orlo & Filo — dati di gioco: colori, tessuti, fantasie, categorie, modelle, temi, giuria.

/* ---------- colori ---------- */
export const hex2rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
export function shade(h, a) {
  const c = hex2rgb(h).map(v => Math.round(a < 0 ? v * (1 + a) : v + (255 - v) * a));
  return '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
}
export function hsl(h) {
  const [r, g, b] = hex2rgb(h).map(v => v / 255);
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  let H = 0, S = 0;
  if (d) {
    S = d / (1 - Math.abs(2 * l - 1));
    H = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    H = (H * 60 + 360) % 360;
  }
  return [H, S, l];
}

// stili: e=elegante c=casual s=sportivo g=glam r=romantico a=audace
export const STYLE_NAMES = { e: 'elegante', c: 'casual', s: 'sportivo', g: 'glam', r: 'romantico', a: 'audace' };
const s = str => Object.fromEntries((str || '').split(' ').filter(Boolean).map(t => [t[0], +t.slice(1)]));
const o = (id, name, w = 0, st = '', price = 0, extra = {}) => ({ id, name, w, st: s(st), price, ...extra });

export const PALETTES = [
  { id: 'base', name: 'Essenziali', price: 0, colors: ['#ffffff', '#f3ead9', '#d9b38c', '#8b5a3c', '#1d1d24', '#6b6f7a', '#c9ccd3', '#e23b4e', '#f08bb4', '#f2a33a', '#f6d34f', '#3f9e6b', '#2f6fd1', '#1f2f5c', '#8a4fc2'] },
  { id: 'pastello', name: 'Pastello', price: 0, colors: ['#ffd6e0', '#ffe5c2', '#fff3b8', '#d4f0c4', '#c5ecec', '#cfe0ff', '#e3d2fb', '#f9cfe8'] },
  { id: 'terra', name: 'Terre', price: 70, colors: ['#c2703d', '#a0522d', '#d2a679', '#6b7a3a', '#8c6e4a', '#e6c9a8', '#5a3e2b', '#b5651d'] },
  { id: 'gioiello', name: 'Gioiello', price: 90, colors: ['#9b1b30', '#0f6e5c', '#153e8a', '#5b2a86', '#b8860b', '#0d5c75', '#7a1f5c', '#234d20'] },
  { id: 'metallici', name: 'Metallici', price: 120, colors: ['#d4af37', '#c0c0c8', '#b87333', '#e8c6c0', '#8f9aa8', '#f1e3b0'] },
  { id: 'neon', name: 'Pop', price: 90, colors: ['#ff2e93', '#c6ff3d', '#00d9f5', '#ff6a00', '#b14cff', '#fff01f'] },
  { id: 'autunno', name: 'Autunno', price: 150, colors: ['#7b3f00', '#c1440e', '#e0a526', '#556b2f', '#8b2500', '#deb887'] },
  { id: 'mare', name: 'Mare', price: 150, colors: ['#003f5c', '#2a9d8f', '#8ecae6', '#e9f5f9', '#f4a261', '#264653'] },
  { id: 'confetto', name: 'Confetto', price: 200, colors: ['#ffb3c6', '#bde0fe', '#caffbf', '#fdffb6', '#ffc6ff', '#a0c4ff'] },
  { id: 'notte', name: 'Notte', price: 250, colors: ['#0b132b', '#1c2541', '#3a506b', '#5c2a9d', '#240046', '#c77dff'] },
  { id: 'natale', name: 'Natale', price: 0, col: 'natale', colors: ['#b3001b', '#0b6623', '#d4af37', '#fdfaf2', '#7a0012', '#2e8b57'] },
  { id: 'sposa', name: 'Sposa', price: 0, col: 'sposa', colors: ['#fffdf7', '#f7e7ce', '#f4d6cc', '#e8dccb', '#c9b38a', '#faf0f5'] },
  { id: 'y2k', name: 'Y2K', price: 0, col: 'y2k', colors: ['#ff69b4', '#a7e3ff', '#c6ff3d', '#e0e0f0', '#b388ff', '#ffd1f0'] },
  { id: 'gotico', name: 'Gotico', price: 0, col: 'gotico', colors: ['#120c14', '#3b0d1f', '#4b2c5e', '#6e6e73', '#8b0000', '#2a2a2e'] },
  { id: 'venezia', name: 'Venezia', price: 0, col: 'venezia', colors: ['#7b1e3a', '#1f4e5f', '#cfa75b', '#efe6d5', '#5a7d8c', '#3c2a4d'] },
  { id: 'seoul', name: 'Seoul', price: 0, col: 'seoul', colors: ['#c9d6ff', '#ff8fc7', '#7cf5d6', '#b9b9c6', '#6c5ce7', '#17171f'] },
  { id: 'marrakech', name: 'Marrakech', price: 0, col: 'marrakech', colors: ['#d9772b', '#1f3fd1', '#c44536', '#e8b04a', '#e9c9ad', '#2c7a6b'] },
  { id: 'rio', name: 'Rio', price: 0, col: 'rio', colors: ['#00a859', '#ffd400', '#ff5e3a', '#00b5e2', '#e6007e', '#7a2fbf'] },
];

export const FABRICS = [
  o('cotone', 'Cotone', 1, 'c1'),
  o('lino', 'Lino', 0, 'c1 r1'),
  o('jersey', 'Jersey', 1, 's2 c1'),
  o('denim', 'Denim', 2, 'c2 a1', 0, { fx: 'denim' }),
  o('lana', 'Lana', 3, 'e1 c1', 0, { fx: 'wool' }),
  o('maglia', 'Maglia', 3, 'c2 r1', 0, { fx: 'knit' }),
  o('nylon', 'Nylon imbottito', 3.5, 's2 c1', 0, { fx: 'sheen' }),
  o('chiffon', 'Chiffon', 0, 'r2 e1', 0, { fx: 'sheer' }),
  o('raso', 'Raso', 1, 'g2 e1', 40, { fx: 'sheen' }),
  o('seta', 'Seta', 0.5, 'e2 g1', 60, { fx: 'sheen' }),
  o('pizzo', 'Pizzo', 0.5, 'r2 e1', 60, { fx: 'lace' }),
  o('tulle', 'Tulle', 0, 'r3', 50, { fx: 'sheer' }),
  o('tweed', 'Tweed', 3, 'e2', 60, { fx: 'tweed' }),
  o('velluto', 'Velluto', 2.5, 'e2 g1', 70, { fx: 'velvet' }),
  o('pelle', 'Pelle', 2.5, 'a3 g1', 80, { fx: 'leather' }),
  o('paillettes', 'Paillettes', 1, 'g3 a1', 90, { fx: 'sparkle' }),
  o('cashmere', 'Cashmere', 3.5, 'e2 c1', 90, { fx: 'wool' }),
  o('pelliccia', 'Eco-pelliccia', 4, 'g2 a1', 100, { fx: 'fur' }),
];

export const PATTERNS = [
  o('unita', 'Tinta unita'),
  o('righe', 'Righe', 0, 'c1 e1'),
  o('marinara', 'Marinara', 0, 'c1 s1'),
  o('pois', 'Pois', 0, 'r2'),
  o('vichy', 'Vichy', 0, 'r1 c1'),
  o('fiori', 'Fiori', 0, 'r3'),
  o('gessato', 'Gessato', 0, 'e2', 30),
  o('zigzag', 'Zig-zag', 0, 'a1 c1', 30),
  o('cuori', 'Cuori', 0, 'r2', 40),
  o('stelle', 'Stelle', 0, 'g1 a1', 40),
  o('tartan', 'Tartan', 0, 'c1 e1', 50),
  o('neve', 'Fiocchi di neve', 0, 'r1 c1', 40),
  o('piedipoule', 'Pied-de-poule', 0, 'e2', 50),
  o('tropicale', 'Tropicale', 0, 'a1 c1', 50),
  o('animalier', 'Animalier', 0, 'a3 g1', 70),
  o('scacchi', 'Scacchi', 0, 'a2 s1', 60), o('diagonali', 'Righe diagonali', 0, 'e1 s1', 60), o('losanghe', 'Losanghe', 0, 'e2 c1', 80), o('abeti', 'Abeti', 0, 'r1 c1', 0, { col: 'natale' }), o('farfalle', 'Farfalle', 0, 'r1 a1', 0, { col: 'y2k' }), o('ragnatele', 'Ragnatele', 0, 'a3', 0, { col: 'gotico' }), o('zellige', 'Zellige', 0, 'a2 e1', 0, { col: 'marrakech' }), o('pixel', 'Pixel', 0, 'a2 s1', 0, { col: 'seoul' }), o('onde', 'Onde', 0, 'r1 a1', 80),
];

const SCOLLO = { k: 'scollo', label: 'Scollo', opts: [
  o('giro', 'Girocollo', 0, 'c1'), o('v', 'A V', 0, 'e1'), o('barca', 'A barca', 0, 'e1 r1'),
  o('quadrato', 'Quadrato', 0, 'r1 e1'), o('camicia', 'Camicia', 0.3, 'e2'), o('dolcevita', 'Dolcevita', 1.2, 'e1 c1'), o('vittoriano', 'Collo arricciato', 1, 'r2 e2', 40),
  o('spalline', 'Spalline', -0.3, 'c1 r1'), o('cuore', 'A cuore', -0.3, 'r2 g1', 40), o('halter', 'Halter', -0.3, 'g1 a1', 40), o('monospalla', 'Monospalla', -0.2, 'g2 a2', 60)] };
const MANICHE = { k: 'maniche', label: 'Maniche', opts: [
  o('none', 'Senza', 0, 's1'), o('aletta', 'Ad aletta', 0.2, 'r1'), o('corte', 'Corte', 0.4, 'c1'),
  o('trequarti', 'Tre quarti', 1, 'e1'), o('lunghe', 'Lunghe', 1.5, 'c1'),
  o('palloncino', 'A palloncino', 0.5, 'r2', 30), o('campana', 'A campana', 1.3, 'r1 a1', 40)] };
const GONNE = [
  o('mini', 'Mini', 0, 'a1 c1'), o('skater', 'Skater', 0, 'r1 c1'), o('tubino', 'Tubino', 0.5, 'e2'),
  o('midi', 'Midi svasata', 0.6, 'e1 r1'), o('plisse', 'Plissé', 0.6, 'e1 r1'), o('maxi', 'Maxi', 1, 'e1 r1'),
  o('balze', 'A balze', 0.6, 'r3', 40), o('ruota', 'A ruota', 0.6, 'r2 g1', 50), o('sirena', 'Sirena', 1, 'g3 e2', 70), o('asimmetrica', 'Asimmetrica', 0.4, 'a2 g1', 60), o('strascico', 'Con strascico', 1.2, 'g3 e3', 90)];
const PANTALONI = [
  o('shorts', 'Shorts', 0, 's1 c2', 0, { pants: 1 }), o('skinny', 'Skinny', 1.5, 'c1 a1', 0, { pants: 1 }),
  o('dritti', 'Dritti', 1.5, 'c2', 0, { pants: 1 }), o('baggy', 'Baggy', 1.5, 'c2 a1', 0, { pants: 1 }), o('palazzo', 'Palazzo', 1.3, 'e2', 0, { pants: 1 }),
  o('bermuda', 'Bermuda', 0.5, 'c2', 0, { pants: 1 }), o('jogger', 'Jogger', 1.5, 's3', 0, { pants: 1 }),
  o('culotte', 'Culotte', 1, 'e1 c1', 30, { pants: 1 }), o('zampa', 'A zampa', 1.5, 'a2 c1', 40, { pants: 1 })];

const one = (label, opts) => [{ k: 'forma', label, opts }];

export const CATS = {
  top: { name: 'Top', icon: '👚', wt: 1.5, cover: 1, fab: 1, pat: 1, groups: [SCOLLO, MANICHE,
    { k: 'lung', label: 'Lunghezza', opts: [o('normale', 'Normale'), o('crop', 'Crop', -0.3, 'a1 s1'), o('lungo', 'Lungo', 0.3, 'c1')] },
    { k: 'fit', label: 'Vestibilità', opts: [o('aderente', 'Aderente', 0, 'g1'), o('morbida', 'Morbida', 0.2, 'c1')] },
    { k: 'det', label: 'Dettagli', opts: [o('none', 'Nessuno'), o('bottoni', 'Bottoni', 0, 'e1'), o('fiocco', 'Fiocco', 0, 'r2'), o('taschino', 'Taschino', 0, 'c1'), o('bordi', 'Bordo a contrasto', 0, 's1')] },
    { k: 'stampa', label: 'Stampa', opts: [o('none', 'Nessuna'), o('cuore', 'Cuore', 0, 'r1 c1'), o('stella', 'Stella', 0, 'a1 c1'), o('fiore', 'Fiore', 0, 'r1'), o('logo', 'Logo O&F', 0, 's1 c1', 30), o('fulmine', 'Fulmine', 0, 'a2', 30), o('albero', 'Albero di Natale', 0, 'r1 c1', 0, { col: 'natale' }), o('farfalla', 'Farfalla', 0, 'a1 r1', 0, { col: 'y2k' }), o('teschio', 'Teschio gotico', 0, 'a3', 0, { col: 'gotico' })] },
    { k: 'pos', label: 'Posizione stampa', opts: [o('petto', 'Sul petto'), o('centro', 'Al centro, grande'), o('basso', 'In basso')] },
    { k: 'vita', label: 'In vita', opts: [o('dentro', 'Dentro'), o('fuori', 'Fuori', 0, 'c1')] }] },
  bottom: { name: 'Gonne e pantaloni', icon: '👖', wt: 1.5, cover: 1, fab: 1, pat: 1, groups: [
    { k: 'forma', label: 'Modello', opts: [...GONNE, ...PANTALONI] },
    { k: 'det', label: 'Dettagli', opts: [o('none', 'Nessuno'), o('tasche', 'Tasche', 0, 'c1'), o('bottoni', 'Bottoni', 0, 'e1'), o('fiocchetti', 'Fiocchetti', 0, 'r2', 30), o('spacco', 'Spacco', 0, 'g2 a1', 40), o('banda', 'Banda laterale', 0, 'e2 g1', 30)] },
    { k: 'orlo', label: 'Con gli stivali', opts: [o('sopra', 'Sopra lo stivale'), o('dentro', 'Dentro lo stivale', 0, 'a1')] }] },
  dress: { name: 'Abiti', icon: '👗', wt: 3, cover: 1.5, fab: 1, pat: 1, groups: [SCOLLO, MANICHE,
    { k: 'gonna', label: 'Gonna', opts: GONNE },
    { k: 'det', label: 'Dettagli', opts: [o('none', 'Nessuno'), o('fascia', 'Fascia in vita', 0, 'e1'), o('fiocco', 'Fiocco', 0, 'r2'), o('bottoni', 'Bottoni', 0, 'e1'), o('spacco', 'Spacco', 0, 'g2 a1', 40)] }] },
  outer: { name: 'Giacche e cappotti', icon: '🧥', wt: 2, cover: 2, fab: 1, pat: 1, groups: [
    { k: 'forma', label: 'Modello', opts: [o('blazer', 'Blazer', 2, 'e3'), o('corta', 'Giacca corta', 2, 'a2 c1'), o('cardigan', 'Cardigan', 2, 'c2 r1'),
      o('cappotto', 'Cappotto', 4, 'e2'), o('piumino', 'Piumino', 4.5, 's2 c2'), o('gilet', 'Gilet', 1, 'c1 e1'),
      o('trench', 'Trench', 3, 'e3', 50), o('kimono', 'Kimono', 1, 'r2 a1', 50), o('piuminolungo', 'Piumino lungo', 5.5, 's2 c1', 50), o('mantella', 'Mantella', 3, 'e2 r2', 70), o('smoking', 'Smoking', 2, 'e3 g2', 60)] },
    { k: 'chiusura', label: 'Chiusura', opts: [o('aperto', 'Aperto', 0, 'c1'), o('chiuso', 'Chiuso', 0.8, 'e1')] },
    { k: 'collo', label: 'Collo', opts: [o('none', 'Semplice'), o('revers', 'Revers', 0, 'e1'), o('pelliccia', 'Collo morbido', 1, 'g2', 40)] }] },
  shoes: { name: 'Scarpe', icon: '👠', wt: 1, groups: one('Modello', [
    o('sneakers', 'Sneakers', 0.5, 's3 c1'), o('ballerine', 'Ballerine', 0.2, 'r2 c1'), o('sandali', 'Sandali', -0.3, 'c1 r1'),
    o('infradito', 'Infradito', -0.5, 'c2 s1'), o('decollete', 'Décolleté', 0.2, 'e3 g2'), o('mocassini', 'Mocassini', 0.5, 'e2 c1'),
    o('stivaletti', 'Stivaletti', 1.2, 'a1 c1'), o('stivali', 'Stivali', 2, 'e1 a1'), o('zeppe', 'Zeppe', -0.2, 'g1 c1', 30),
    o('anfibi', 'Anfibi', 1.5, 'a3', 40), o('doposci', 'Doposci', 3, 's2 c2', 40), o('cuissard', 'Cuissard', 2.5, 'a2 g2', 70), o('sandaligioiello', 'Sandali gioiello', -0.2, 'g3 e2', 50)]) },
  calze: { name: 'Calze', icon: '🧦', wt: 0.4, groups: one('Modello', [
    o('velati', 'Collant velati', 0.8, 'e1'), o('coprenti', 'Collant coprenti', 1.5, 'e1 c1'), o('calzini', 'Calzini', 0.3, 's1 c1'),
    o('parigine', 'Parigine', 1, 'r1 a1'), o('calzettoni', 'Calzettoni di lana', 1.5, 'c2'), o('rete', 'Calze a rete', 0.3, 'a3', 40)]) },
  cappello: { name: 'Cappelli', icon: '👒', wt: 0.6, pat: 1, groups: one('Modello', [
    o('paglia', 'Cappello di paglia', 0, 'r2 c1'), o('cuffia', 'Cuffia col pompon', 1.5, 'c2 s1'), o('basco', 'Basco', 0.8, 'e1 r1'),
    o('baseball', 'Cappellino', 0, 's3'), o('cerchietto', 'Cerchietto', 0, 'r1 e1'), o('fiocco', 'Fiocco', 0, 'r2'),
    o('fedora', 'Fedora', 0.5, 'e2 a1', 40), o('bandana', 'Bandana', 0, 'a1 c2', 30), o('fiori', 'Coroncina di fiori', 0, 'r3', 50),
    o('paraorecchie', 'Paraorecchie', 1.5, 'r1 c1', 40), o('tiara', 'Tiara', 0, 'g3 e1', 90), o('pinza', 'Pinza per capelli', 0, 'c2', 20), o('veletta', 'Cappellino con veletta', 0, 'e3 g1', 70), o('babbonatale', 'Cappello da Babbo Natale', 1.2, 'c2 r1', 0, { col: 'natale' }), o('velo', 'Velo da sposa', 0, 'e3 r3', 0, { col: 'sposa' }), o('piume', 'Copricapo di piume', 0, 'g3 a2', 0, { col: 'rio' }), o('turbante', 'Turbante', 0.4, 'e1 a1 c1', 0, { col: 'marrakech' }), o('gatto', 'Cerchietto da gatta', 0, 'a2 r2', 0, { col: 'seoul' }), o('bucket', 'Cappellino bucket', 0.3, 'c2 a1', 0, { col: 'y2k' }), o('corna', 'Cerchietto con corna', 0, 'a3', 0, { col: 'gotico' })]) },
  occhiali: { name: 'Occhiali', icon: '🕶️', wt: 0.5, groups: one('Modello', [
    o('tondi', 'Da sole tondi', 0, 'c1 a1'), o('quadrati', 'Da sole quadrati', 0, 'a1 s1'), o('vista', 'Da vista', 0, 'e1'),
    o('aviator', 'Aviator', 0, 's1 a1', 30), o('cateye', 'Cat-eye', 0, 'g2 e1', 40), o('cuoricini', 'A cuore', 0, 'r2 a1', 50), o('farfalla', 'A farfalla', 0, 'a2 r1', 0, { col: 'y2k' }), o('maschera', 'Maschera veneziana', 0, 'g3 r1', 0, { col: 'venezia' })]) },
  orecchini: { name: 'Orecchini', icon: '💎', wt: 0.5, groups: one('Modello', [
    o('perle', 'Perle', 0, 'e2'), o('cerchi', 'Cerchi', 0, 'g1 a1'), o('pendenti', 'Pendenti', 0, 'g2 e1', 30), o('stelle', 'Stelline', 0, 'r1 g1', 30), o('cerchiperla', 'Cerchi con perla', 0, 'e2 g1', 30), o('chandelier', 'Chandelier', 0, 'g3 e1', 50)]) },
  collana: { name: 'Collane', icon: '📿', wt: 0.5, groups: one('Modello', [
    o('ciondolo', 'Catenina con ciondolo', 0, 'r1 e1'), o('perle', 'Filo di perle', 0, 'e3'), o('choker', 'Choker', 0, 'a2'),
    o('lunga', 'Collana lunga', 0, 'a1 c1', 30), o('cuffie', 'Cuffie al collo', 0, 's2 a2', 50), o('spilla', 'Spilla gioiello', 0, 'e3', 40)]) },
  sciarpa: { name: 'Sciarpe', icon: '🧣', wt: 0.6, pat: 1, groups: one('Modello', [
    o('sciarpa', 'Sciarpa', 2, 'c2'), o('foulard', 'Foulard', 0.2, 'e2 r1'), o('sciarpone', 'Sciarpone', 3, 'c2 r1', 30), o('boa', 'Boa di piume', 1, 'g3 a1', 70), o('stola', 'Stola', 1, 'e3 g1', 60)]) },
  borsa: { name: 'Borse', icon: '👜', wt: 0.6, groups: one('Modello', [
    o('tote', 'Shopper', 0, 'c2'), o('tracolla', 'Tracolla', 0, 'c1 e1'), o('pochette', 'Pochette', 0, 'e2 g2'),
    o('paglia', 'Cesto di paglia', 0, 'r1 c1'), o('mini', 'Mini bag', 0, 'g1 a1', 40), o('secchiello', 'Secchiello', 0, 'c1 a1', 40), o('baguette', 'Baguette a spalla', 0, 'a1 g1', 40), o('gioiello', 'Minaudière gioiello', 0, 'g3 e2', 80), o('bouquet', 'Bouquet da sposa', 0, 'r3 e2', 0, { col: 'sposa' }), o('pipistrello', 'Borsa pipistrello', 0, 'a3', 0, { col: 'gotico' })]) },
  cintura: { name: 'Cinture', icon: '🎀', wt: 0.4, groups: one('Modello', [
    o('sottile', 'Sottile', 0, 'e1'), o('alta', 'Alta', 0, 'a1 e1'), o('catena', 'A catena', 0, 'g2', 40)]) },
  guanti: { name: 'Guanti', icon: '🧤', wt: 0.4, groups: one('Modello', [
    o('corti', 'Guanti corti', 1, 'e1 c1'), o('muffole', 'Muffole', 1.5, 'c2 r1'), o('lunghi', 'Guanti lunghi', 1, 'g2 e2', 50)]) },
  bracciale: { name: 'Bracciali', icon: '⌚', wt: 0.4, groups: one('Modello', [
    o('bangle', 'Bangle', 0, 'g1'), o('perle', 'Perle', 0, 'e2 r1'), o('orologio', 'Orologio', 0, 'e1 s1', 30)]) },
};
export const SLOTS = Object.keys(CATS);
export const NO_SHOULDER = ['spalline', 'cuore', 'halter', 'monospalla'];

export const MODELS = [
  { id: 'sofia', name: 'Sofia', skin: '#f6d7c3', hair: '#3a2a22', style: 'liscio', eyes: '#5b7a4a', lips: '#c95a6a', bio: 'Romana, ex ballerina' },
  { id: 'amara', name: 'Amara', skin: '#8d5a3b', hair: '#17110f', style: 'afro', eyes: '#3b2416', lips: '#a33a4a', bio: 'Lagos · regina del portamento' },
  { id: 'mei', name: 'Mei', skin: '#f1cba6', hair: '#0f0f14', style: 'bob', eyes: '#2a1c14', lips: '#d2586b', bio: 'Shanghai · occhi da copertina' },
  { id: 'giulia', name: 'Giulia', skin: '#eab896', hair: '#b5652a', style: 'mosso', eyes: '#3f6fa0', lips: '#c4525f', bio: 'Napoli · sorriso contagioso', freckles: 1 },
  { id: 'leila', name: 'Leila', skin: '#c98f62', hair: '#241712', style: 'coda', eyes: '#4a2f1a', lips: '#b0445a', bio: 'Marrakech · passo felino' },
  { id: 'ingrid', name: 'Ingrid', skin: '#fbe3d4', hair: '#f0d9a0', style: 'chignon', eyes: '#6fa3c7', lips: '#d9778a', bio: 'Stoccolma · eleganza glaciale' },
  { id: 'camila', name: 'Camila', skin: '#d9a071', hair: '#5a341d', style: 'onde', eyes: '#5a3a1e', lips: '#c2475c', bio: 'Rio · energia pura' },
  { id: 'zoe', name: 'Zoe', skin: '#5c3a25', hair: '#1b1210', style: 'trecce', eyes: '#2c1a10', lips: '#8f2f45', bio: 'Parigi · musa degli stilisti' },
  { id: 'noor', name: 'Noor', skin: '#b97a4e', hair: '#0e0c0c', style: 'pixie', eyes: '#3c2a1a', lips: '#b04a55', bio: 'Mumbai · sguardo magnetico' },
  { id: 'chiara', name: 'Chiara', skin: '#f3cdb4', hair: '#c8442f', style: 'frangia', eyes: '#4f8a5b', lips: '#cf5d6c', bio: 'Milano · la rossa di casa', freckles: 1 },
];

// q: has:<slot> | opt:<id,id> | fab:<id> | pat:<id>
const b = (q, t) => ({ q, t });
export const THEMES = [
  { id: 'e1', season: 'E', emoji: '☕', name: 'Colazione in Riviera', desc: 'Brunch vista mare a Portofino: look freschi, luminosi e spensierati.',
    st: s('c2 r2 e1'), col: ['pastello', 'chiari'], colName: 'toni chiari e pastello', warm: [0, 5.5],
    bonus: [b('has:cappello', 'un cappello'), b('has:occhiali', 'gli occhiali'), b('fab:lino', 'il lino')] },
  { id: 'e2', season: 'E', emoji: '🏖️', name: 'Beach Club', desc: 'Musica, sabbia e tramonto: sportivo, colorato, leggero.',
    st: s('s2 c2 a1'), col: ['vivaci'], colName: 'colori vivaci', warm: [0, 4.5],
    bonus: [b('opt:shorts,mini', 'shorts o minigonna'), b('opt:paglia', 'qualcosa di paglia'), b('opt:sandali,infradito,zeppe', 'sandali o infradito')] },
  { id: 'e3', season: 'E', emoji: '🌸', name: 'Garden Party', desc: 'Un tè tra le rose: romantico, raffinato, in fiore.',
    st: s('r3 e2'), col: ['pastello'], colName: 'toni pastello', warm: [0, 6.5],
    bonus: [b('has:dress', 'un abito'), b('pat:fiori', 'la fantasia a fiori'), b('has:cappello', 'un cappello o una coroncina')] },
  { id: 'e4', season: 'E', emoji: '🎸', name: 'Festival al tramonto', desc: 'Palco, polvere dorata e libertà: osa con carattere.',
    st: s('a3 c2'), col: ['terra', 'caldi'], colName: 'colori caldi e terrosi', warm: [0, 8],
    bonus: [b('fab:denim', 'il denim'), b('opt:stivaletti,anfibi', 'stivaletti'), b('has:collana', 'una collana')] },
  { id: 'e5', season: 'E', emoji: '✨', name: 'Gala sotto le stelle', desc: 'Il gran finale d’estate: eleganza da red carpet.',
    st: s('e3 g3'), col: ['scuri', 'metallici', 'profondi'], colName: 'toni scuri, profondi o metallici', warm: [0, 9],
    bonus: [b('opt:maxi,sirena', 'un abito lungo'), b('has:orecchini', 'gli orecchini'), b('opt:pochette,mini', 'una pochette')] },
  { id: 'i1', season: 'I', emoji: '🎄', name: 'Mercatini di Natale', desc: 'Luci, cannella e cioccolata calda: caldo e coccoloso.',
    st: s('c2 r2'), col: ['caldi'], colName: 'colori caldi', warm: [15, 46],
    bonus: [b('has:sciarpa', 'una sciarpa'), b('opt:cuffia,paraorecchie,basco', 'un cappello caldo'), b('fab:maglia', 'la maglia')] },
  { id: 'i2', season: 'I', emoji: '🏔️', name: 'Weekend in baita', desc: 'Neve fresca e camino acceso: pratico ma con stile.',
    st: s('s2 c3'), col: ['neutri', 'terra', 'chiari'], colName: 'toni neutri e naturali', warm: [17, 52],
    bonus: [b('opt:piumino,piuminolungo', 'un piumino'), b('has:guanti', 'i guanti'), b('opt:doposci,anfibi,stivali', 'scarpe da neve')] },
  { id: 'i3', season: 'I', emoji: '📸', name: 'Milano Fashion Week', desc: 'Street style davanti ai fotografi: deciso, grafico, memorabile.',
    st: s('a3 e2'), col: ['scuri', 'neutri'], colName: 'toni scuri e neutri', warm: [12, 40],
    bonus: [b('opt:cappotto,trench,mantella', 'un cappotto importante'), b('has:occhiali', 'gli occhiali'), b('has:borsa', 'una borsa')] },
  { id: 'i4', season: 'I', emoji: '🎭', name: 'Prima alla Scala', desc: 'La serata più attesa di Milano: alta eleganza.',
    st: s('e3 g2 r1'), col: ['scuri', 'profondi'], colName: 'toni scuri e profondi', warm: [9, 34],
    bonus: [b('has:dress', 'un abito'), b('opt:perle', 'le perle'), b('opt:lunghi,corti', 'i guanti')] },
  { id: 'i5', season: 'I', emoji: '🥂', name: 'Capodanno a Cortina', desc: 'Mezzanotte, brindisi e scintille: brilla più dei fuochi.',
    st: s('g3 a2'), col: ['metallici', 'scuri', 'vivaci'], colName: 'metallici o colori decisi', warm: [7, 32],
    bonus: [b('has:orecchini', 'gli orecchini'), b('opt:decollete,cuissard,stivali', 'tacchi o stivali'), b('has:cappello', 'qualcosa tra i capelli')] },
  { id: 'p1', season: 'P', emoji: '🥐', name: 'Café de Flore', desc: 'Colazione sul boulevard: chic senza sforzo, alla parigina.',
    st: s('e2 r2 c1'), col: ['neutri','chiari'], colName: 'toni neutri e chiari', warm: [3,13],
    bonus: [b('opt:basco,fedora', 'un basco o un cappello'), b('opt:foulard', 'un foulard'), b('pat:righe,marinara', 'le righe')] },
  { id: 'p2', season: 'P', emoji: '🖼️', name: 'Vernissage al Marais', desc: 'Galleria d’arte, calici e sguardi: sofisticata e un po’ ribelle.',
    st: s('a2 e2'), col: ['scuri','vivaci'], colName: 'nero con un colore deciso', warm: [3,14],
    bonus: [b('opt:blazer,kimono', 'un blazer o un kimono'), b('has:occhiali', 'gli occhiali'), b('has:collana', 'una collana')] },
  { id: 'p3', season: 'P', emoji: '🌷', name: 'Giardini di Versailles', desc: 'Passeggiata tra le fontane: romantica, leggera, da quadro.',
    st: s('r3 e2'), col: ['pastello'], colName: 'toni pastello', warm: [2,12],
    bonus: [b('fab:pizzo,tulle,chiffon', 'pizzo, tulle o chiffon'), b('opt:balze,ruota,midi,plisse', 'una gonna ampia'), b('has:cappello', 'un cappello')] },
  { id: 'p4', season: 'P', emoji: '🍷', name: 'Cena sulla Senna', desc: 'Lume di candela sul bateau: eleganza intensa.',
    st: s('e3 g1 r1'), col: ['profondi','scuri'], colName: 'toni profondi', warm: [4,16],
    bonus: [b('has:dress', 'un abito'), b('opt:decollete', 'le décolleté'), b('has:orecchini', 'gli orecchini')] },
  { id: 'p5', season: 'P', emoji: '👑', name: 'Défilé Haute Couture', desc: 'La passerella più importante del mondo: lascia tutti senza fiato.',
    st: s('g3 e3 a1'), col: ['metallici','profondi','scuri'], colName: 'metallici o toni profondi', warm: [2,18],
    bonus: [b('opt:sirena,maxi,ruota', 'un abito scenografico'), b('opt:lunghi', 'i guanti lunghi'), b('fab:raso,seta,velluto,paillettes', 'un tessuto prezioso')] },
  { id: 'n1', season: 'N', emoji: '🥯', name: 'Brunch a SoHo', desc: 'Domenica tra loft e caffè: rilassata ma curata.',
    st: s('c3 a1'), col: ['neutri','terra'], colName: 'toni neutri e naturali', warm: [5,20],
    bonus: [b('fab:denim', 'il denim'), b('opt:sneakers,mocassini', 'scarpe comode'), b('opt:tote,tracolla', 'una borsa capiente')] },
  { id: 'n2', season: 'N', emoji: '🏙️', name: 'Ufficio a Manhattan', desc: 'Quarantesimo piano, riunione importante: potere e stile.',
    st: s('e3 c1'), col: ['neutri','scuri'], colName: 'toni neutri e scuri', warm: [6,22],
    bonus: [b('opt:blazer', 'un blazer'), b('opt:camicia', 'una camicia'), b('opt:tubino,palazzo,dritti', 'tubino o pantaloni sartoriali')] },
  { id: 'n3', season: 'N', emoji: '🛹', name: 'Brooklyn Street Style', desc: 'Murales e skate: oversize, sportivo, con attitudine.',
    st: s('s2 a3'), col: ['vivaci','scuri'], colName: 'nero e colori accesi', warm: [5,22],
    bonus: [b('opt:baggy,jogger', 'pantaloni larghi'), b('opt:baseball,bandana', 'cappellino o bandana'), b('opt:cuffie,choker', 'cuffie o choker')] },
  { id: 'n4', season: 'N', emoji: '🎟️', name: 'Prima a Broadway', desc: 'Luci del teatro e tappeto rosso: brilla.',
    st: s('g3 r1'), col: ['vivaci','profondi','metallici'], colName: 'colori da palcoscenico', warm: [4,20],
    bonus: [b('fab:paillettes,raso', 'paillettes o raso'), b('has:borsa', 'una borsetta'), b('opt:decollete,cuissard', 'i tacchi')] },
  { id: 'n5', season: 'N', emoji: '🌟', name: 'Met Gala', desc: 'La notte in cui tutto è permesso: più audace, meglio è.',
    st: s('a3 g3 e1'), col: ['metallici','vivaci','profondi'], colName: 'metallici e colori decisi', warm: [2,22],
    bonus: [b('opt:mantella,boa', 'una mantella o un boa'), b('opt:tiara,fiori', 'qualcosa di prezioso in testa'), b('pat:animalier,stelle,tropicale', 'una fantasia che osa')] },
  { id: 't1', season: 'T', emoji: '🍭', name: 'Harajuku', desc: 'Il quartiere dove la moda è un gioco: dolce e coloratissima.',
    st: s('r2 a3'), col: ['pastello','vivaci'], colName: 'pastello e colori caramella', warm: [2,16],
    bonus: [b('pat:cuori,stelle,pois', 'cuori, stelle o pois'), b('opt:parigine,calzini', 'parigine o calzini'), b('opt:fiocco', 'un fiocco')] },
  { id: 't2', season: 'T', emoji: '🌸', name: 'Hanami', desc: 'Picnic sotto i ciliegi in fiore: delicata come un petalo.',
    st: s('r3 e1'), col: ['pastello','chiari'], colName: 'rosa e toni chiari', warm: [2,13],
    bonus: [b('opt:kimono', 'un kimono'), b('pat:fiori', 'i fiori'), b('opt:fiori,cerchietto', 'fiori tra i capelli')] },
  { id: 't3', season: 'T', emoji: '🌃', name: 'Shibuya di notte', desc: 'Neon, incroci e musica: tecnica e grintosa.',
    st: s('a3 s2'), col: ['vivaci','scuri'], colName: 'nero e neon', warm: [4,20],
    bonus: [b('fab:pelle,nylon', 'pelle o nylon'), b('opt:anfibi,sneakers', 'anfibi o sneakers'), b('has:occhiali', 'gli occhiali')] },
  { id: 't4', season: 'T', emoji: '🍵', name: 'Tè a Kyoto', desc: 'Cerimonia del tè in un giardino zen: essenziale e raffinata.',
    st: s('e3 r1'), col: ['neutri','terra','chiari'], colName: 'toni naturali', warm: [3,15],
    bonus: [b('fab:seta,lino', 'seta o lino'), b('opt:maxi,midi,culotte', 'linee lunghe e fluide'), b('opt:ballerine,sandali', 'scarpe basse')] },
  { id: 't5', season: 'T', emoji: '🤖', name: 'Tokyo Fashion Week', desc: 'Avanguardia pura: forme mai viste.',
    st: s('a3 g2 e1'), col: ['metallici','scuri','vivaci'], colName: 'metallici, nero o colori forti', warm: [3,20],
    bonus: [b('opt:monospalla,asimmetrica,halter', 'un taglio asimmetrico'), b('opt:cuissard,zeppe,anfibi', 'scarpe importanti'), b('has:guanti', 'i guanti')] },
  { id: 'l1', season: 'L', emoji: '🫖', name: 'Tè del pomeriggio', desc: 'Scones e porcellane: graziosa e composta.',
    st: s('r2 e2'), col: ['pastello','chiari'], colName: 'toni pastello', warm: [5,20],
    bonus: [b('opt:cardigan', 'un cardigan'), b('pat:fiori,vichy', 'fiori o vichy'), b('opt:perle', 'le perle')] },
  { id: 'l2', season: 'L', emoji: '🎸', name: 'Camden Town', desc: 'Mercatini e chitarre: punk nel cuore.',
    st: s('a3 c1'), col: ['scuri','vivaci'], colName: 'nero e rosso', warm: [7,28],
    bonus: [b('pat:tartan', 'il tartan'), b('opt:anfibi', 'gli anfibi'), b('opt:choker,catena', 'choker o catene')] },
  { id: 'l3', season: 'L', emoji: '🎩', name: 'Savile Row', desc: 'La via dei sarti: taglio impeccabile.',
    st: s('e3 c1'), col: ['neutri','scuri','terra'], colName: 'toni sartoriali', warm: [8,28],
    bonus: [b('opt:blazer,gilet', 'blazer o gilet'), b('pat:gessato,piedipoule', 'gessato o pied-de-poule'), b('opt:mocassini', 'i mocassini')] },
  { id: 'l4', season: 'L', emoji: '☔', name: 'Pioggia a Notting Hill', desc: 'Case colorate sotto la pioggia: allegra nonostante il meteo.',
    st: s('c2 r2'), col: ['vivaci','pastello'], colName: 'colori allegri', warm: [9,30],
    bonus: [b('opt:trench', 'un trench'), b('opt:stivali,stivaletti', 'gli stivali'), b('has:sciarpa', 'una sciarpa')] },
  { id: 'l5', season: 'L', emoji: '🐎', name: 'Royal Ascot', desc: 'Alle corse con la famiglia reale: cappello obbligatorio.',
    st: s('e3 r2 g1'), col: ['pastello','chiari','profondi'], colName: 'pastello o toni regali', warm: [4,20],
    bonus: [b('has:cappello', 'un cappello'), b('has:dress', 'un abito'), b('has:guanti', 'i guanti')] },
  { id: 'm1', season: 'M', emoji: '🏎️', name: 'Gran Premio', desc: 'Paddock e terrazze sul porto: lusso sportivo, sotto il sole.',
    st: s('e2 g2 s1'), col: ['chiari', 'neutri', 'vivaci'], colName: 'bianco e un colore da corsa', warm: [2, 14],
    bonus: [b('opt:aviator,cateye', 'occhiali da diva'), b('opt:blazer,smoking', 'una giacca sartoriale'), b('has:borsa', 'una borsa')] },
  { id: 'm2', season: 'M', emoji: '🎰', name: 'Notte al Casinò', desc: 'Roulette, velluto e champagne: seduzione elegante.',
    st: s('g3 e2'), col: ['scuri', 'profondi', 'metallici'], colName: 'nero, toni profondi o metallici', warm: [3, 16],
    bonus: [b('fab:raso,seta,velluto', 'un tessuto da sera'), b('opt:chandelier,pendenti', 'orecchini importanti'), b('opt:gioiello,pochette', 'una borsetta da sera')] },
  { id: 'm3', season: 'M', emoji: '🛥️', name: 'Yacht party', desc: 'Ponte di teak e Mediterraneo: lusso alla marinara.',
    st: s('e2 c1 r1'), col: ['chiari', 'freddi'], colName: 'bianco e blu', warm: [0, 8],
    bonus: [b('pat:righe,marinara', 'le righe'), b('opt:sandaligioiello,sandali,zeppe', 'sandali o zeppe'), b('opt:foulard', 'un foulard')] },
  { id: 'm4', season: 'M', emoji: '🌹', name: 'Ballo della Rosa', desc: 'Il ballo di beneficenza più esclusivo del Principato: da principessa.',
    st: s('e3 r3 g1'), col: ['pastello', 'profondi'], colName: 'rosa o toni regali', warm: [2, 16],
    bonus: [b('opt:ruota,strascico,maxi', 'una gonna da ballo'), b('opt:tiara,veletta', 'tiara o veletta'), b('opt:lunghi', 'i guanti lunghi')] },
  { id: 'm5', season: 'M', emoji: '💎', name: 'Gala Haute Joaillerie', desc: 'La sfilata dei gioielli unici al mondo: classe assoluta.',
    st: s('e3 g3'), col: ['scuri', 'metallici', 'profondi'], colName: 'nero, metallici o toni profondi', warm: [2, 18],
    bonus: [b('opt:strascico,sirena', 'un abito da gran sera'), b('opt:spilla,perle,chandelier', 'un gioiello importante'), b('opt:stola,mantella', 'una stola o una mantella')] },
  { id: 'v1', season: 'V', emoji: '🛶', name: 'Giro in gondola', desc: 'Mattina di sole sul Canal Grande: classica, con le righe del gondoliere.',
    st: s('c1 e2 r1'), col: ['chiari','freddi','neutri'], colName: 'bianco, blu e neutri', warm: [2,14],
    bonus: [b('opt:paglia,basco', 'un cappello di paglia o un basco'), b('opt:ballerine,mocassini', 'scarpe basse'), b('opt:foulard', 'un foulard')], must: [b('pat:righe,marinara', 'le righe')] },
  { id: 'v2', season: 'V', emoji: '🪞', name: 'Le vetrerie di Murano', desc: 'Riflessi, trasparenze e colori soffiati: un look che cattura la luce.',
    st: s('a2 g2 r1'), col: ['freddi','vivaci'], colName: 'azzurri e colori brillanti', warm: [1,13],
    bonus: [b('has:orecchini', 'gli orecchini'), b('fab:chiffon,raso,seta', 'un tessuto leggero e lucente'), b('has:collana', 'una collana')], must: [b('not:fam:scuri', 'niente colori scuri')] },
  { id: 'v3', season: 'V', emoji: '🎞️', name: 'Red carpet al Lido', desc: 'La Mostra del Cinema: flash, abito lungo e nessuna esitazione.',
    st: s('g3 e3'), col: ['scuri','profondi','metallici'], colName: 'toni profondi o metallici', warm: [1,15],
    bonus: [b('opt:maxi,sirena,strascico', 'un abito lungo'), b('opt:pendenti,chandelier', 'orecchini importanti'), b('opt:pochette,gioiello', 'una pochette')], must: [b('has:dress', 'un abito'), b('not:has:cappello', 'niente in testa')] },
  { id: 'v4', season: 'V', emoji: '🌫️', name: 'Nebbia a Rialto', desc: 'Ponti, acqua alta e campane: strati eleganti contro l’umido.',
    st: s('e2 c2'), col: ['neutri','scuri','terra'], colName: 'grigi, neri e toni terra', warm: [13,40],
    bonus: [b('opt:trench,cappotto,mantella', 'un cappotto'), b('opt:stivali,stivaletti', 'gli stivali'), b('fab:lana,cashmere,tweed', 'la lana')], must: [b('has:sciarpa', 'una sciarpa'), b('has:outer', 'un capospalla')] },
  { id: 'v5', season: 'V', emoji: '🎭', name: 'Ballo del Carnevale', desc: 'Palazzo sul canale, candele e segreti: la notte più misteriosa dell’anno.',
    st: s('g3 r2 a2'), col: ['profondi','metallici','vivaci'], colName: 'oro e toni profondi', warm: [3,22],
    bonus: [b('opt:maschera,veletta,tiara', 'maschera, veletta o tiara'), b('opt:mantella,boa,stola', 'una mantella o un boa'), b('opt:lunghi', 'i guanti lunghi')], must: [b('fab:velluto,raso,seta,pizzo', 'un tessuto prezioso'), b('minacc:4', 'almeno 4 accessori')] },
  { id: 's1', season: 'S', emoji: '🎧', name: 'Metro di Gangnam', desc: 'Vagoni lucidi e cuffie: minimal, pulita, impeccabile.',
    st: s('c2 e1 s1'), col: ['neutri','chiari','scuri'], colName: 'toni neutri', warm: [4,20],
    bonus: [b('opt:cuffie', 'le cuffie'), b('opt:sneakers,mocassini', 'sneakers o mocassini'), b('opt:tote,tracolla', 'una borsa capiente')], must: [b('allneutral', 'solo colori neutri')] },
  { id: 's2', season: 'S', emoji: '🎤', name: 'Videoclip K-pop', desc: 'Tre cambi di luce e una coreografia perfetta: grinta e zucchero.',
    st: s('a3 s1 g1'), col: ['vivaci','pastello'], colName: 'colori caramella e accesi', warm: [1,15],
    bonus: [b('opt:mini,shorts,skater', 'qualcosa di corto'), b('opt:choker,catena', 'choker o catena'), b('opt:anfibi,cuissard', 'anfibi o cuissard')], must: [b('opt:crop', 'un top corto'), b('minacc:3', 'almeno 3 accessori')] },
  { id: 's3', season: 'S', emoji: '🏯', name: 'Palazzo Gyeongbokgung', desc: 'Cortili di pietra e tetti dipinti: grazia, volume e silenzio.',
    st: s('r3 e2'), col: ['pastello','chiari','vivaci'], colName: 'pastello e colori puri', warm: [2,14],
    bonus: [b('opt:ruota,maxi,balze', 'una gonna ampia'), b('fab:seta,raso,chiffon', 'la seta'), b('opt:fiocco,fiocchetti', 'un fiocco')], must: [b('not:has:occhiali', 'niente occhiali'), b('opt:ballerine,mocassini,sandali', 'scarpe basse')] },
  { id: 's4', season: 'S', emoji: '🍜', name: 'Mercato notturno', desc: 'Vapore, neon e piumini: calda, comoda e fotogenica.',
    st: s('s2 c2 a1'), col: ['vivaci','scuri'], colName: 'nero e colori neon', warm: [14,46],
    bonus: [b('opt:cuffia,baseball,bucket', 'cuffia o cappellino'), b('opt:baggy,jogger', 'pantaloni larghi'), b('opt:sneakers,anfibi', 'scarpe comode')], must: [b('opt:piumino,piuminolungo', 'un piumino'), b('not:has:dress', 'due pezzi, niente abiti')] },
  { id: 's5', season: 'S', emoji: '💿', name: 'Seoul Fashion Week', desc: 'Al DDP, tra curve d’argento e fotografi: il futuro è adesso.',
    st: s('a3 e2 g1'), col: ['metallici','scuri','neutri'], colName: 'nero, neutri e metallici', warm: [4,24],
    bonus: [b('opt:monospalla,asimmetrica', 'un taglio asimmetrico'), b('has:occhiali', 'gli occhiali'), b('has:cintura', 'la vita segnata')], must: [b('has:outer', 'un capospalla'), b('fam:metallici', 'un capo metallizzato')] },
  { id: 'a1', season: 'A', emoji: '🧺', name: 'Souk delle spezie', desc: 'Zafferano, menta e tappeti: naturale, morbida, colorata di terra.',
    st: s('c2 r1 a1'), col: ['terra','caldi'], colName: 'spezie e toni caldi', warm: [0,9],
    bonus: [b('opt:tote,paglia,secchiello', 'una borsa da mercato'), b('opt:sandali,infradito', 'i sandali'), b('opt:foulard,bandana,turbante', 'foulard, bandana o turbante')], must: [b('fam:terra', 'un colore della terra')] },
  { id: 'a2', season: 'A', emoji: '🌴', name: 'Giardino Majorelle', desc: 'Blu elettrico, cactus e ceramiche: grafica come un quadro.',
    st: s('a2 e1 c1'), col: ['freddi','vivaci'], colName: 'blu e colori pieni', warm: [0,9],
    bonus: [b('pat:tropicale,onde,zellige,losanghe', 'una fantasia grafica'), b('has:cappello', 'un cappello'), b('has:occhiali', 'gli occhiali')], must: [b('fam:freddi', 'un colore freddo'), b('not:fam:pastello', 'niente pastello')] },
  { id: 'a3', season: 'A', emoji: '🫖', name: 'Tè sulla terrazza', desc: 'Tetti rosa al tramonto e tè alla menta: leggera e romantica.',
    st: s('r2 c2 e1'), col: ['caldi','chiari','terra'], colName: 'rosa, sabbia e arancio', warm: [0,9],
    bonus: [b('fab:lino,chiffon,cotone', 'un tessuto naturale'), b('opt:palazzo,maxi,midi', 'una linea lunga'), b('opt:cerchi,pendenti', 'cerchi o pendenti')], must: [b('maxacc:3', 'al massimo 3 accessori')] },
  { id: 'a4', season: 'A', emoji: '🐪', name: 'Notte nel deserto', desc: 'Fuoco, stelle e dune fredde: avventurosa, a strati.',
    st: s('c2 a2'), col: ['terra','neutri','scuri'], colName: 'sabbia e notte', warm: [11,36],
    bonus: [b('opt:stivaletti,stivali,anfibi', 'gli stivali'), b('opt:kimono,mantella,trench', 'una mantella o un kimono'), b('opt:foulard,sciarpone,sciarpa', 'una sciarpa')], must: [b('has:outer', 'un capospalla'), b('not:fam:pastello', 'niente pastello')] },
  { id: 'a5', season: 'A', emoji: '🕌', name: 'Festa nel riad', desc: 'Fontane, lanterne e ricami d’oro: la notte delle mille luci.',
    st: s('g3 e2 r1'), col: ['metallici','profondi'], colName: 'oro e gemme', warm: [1,17],
    bonus: [b('has:cintura', 'una cintura'), b('opt:kimono,mantella,stola', 'una mantella o un kimono'), b('opt:chandelier,pendenti', 'orecchini importanti')], must: [b('opt:maxi,strascico,sirena,palazzo', 'una linea lunga'), b('fam:metallici', 'un capo metallizzato')] },
  { id: 'r1', season: 'R', emoji: '🏄', name: 'Ipanema a colazione', desc: 'Lungomare a onde bianche e nere, cocco in mano: sole e sport.',
    st: s('s2 c2'), col: ['vivaci','chiari'], colName: 'colori vivaci', warm: [0,5],
    bonus: [b('opt:infradito,sandali', 'le infradito'), b('has:occhiali', 'gli occhiali da sole'), b('opt:shorts,bermuda', 'gli shorts')], must: [b('not:has:outer', 'niente capospalla'), b('fam:vivaci', 'un colore vivace')] },
  { id: 'r2', season: 'R', emoji: '🪜', name: 'La scalinata Selarón', desc: 'Duemila piastrelle da tutto il mondo: mescola senza paura.',
    st: s('a3 c1'), col: ['vivaci','caldi'], colName: 'rosso, giallo e verde', warm: [0,9],
    bonus: [b('opt:baggy,palazzo,zampa', 'pantaloni ampi'), b('has:collana', 'una collana'), b('has:bracciale', 'un bracciale')], must: [b('pat:zigzag,scacchi,losanghe,tropicale,zellige', 'una fantasia decisa'), b('minacc:3', 'almeno 3 accessori')] },
  { id: 'r3', season: 'R', emoji: '🎶', name: 'Serata bossa nova', desc: 'Chitarra piano piano e luci basse: sensuale e semplice.',
    st: s('r2 e2'), col: ['caldi','profondi'], colName: 'toni caldi e profondi', warm: [0,10],
    bonus: [b('opt:monospalla,spalline,halter', 'spalle scoperte'), b('opt:asimmetrica,midi,sirena', 'una gonna che si muove'), b('opt:sandali,sandaligioiello,zeppe', 'sandali o zeppe')], must: [b('maxacc:3', 'al massimo 3 accessori'), b('has:dress', 'un abito')] },
  { id: 'r4', season: 'R', emoji: '🌧️', name: 'Trekking al Corcovado', desc: 'Foresta, pioggia improvvisa e la vista più bella del mondo.',
    st: s('s3 c1'), col: ['terra','vivaci','neutri'], colName: 'verde foresta e toni terra', warm: [4,20],
    bonus: [b('opt:anfibi,sneakers', 'scarpe robuste'), b('opt:baseball,bandana,bucket', 'cappellino o bandana'), b('opt:tracolla,secchiello', 'una borsa pratica')], must: [b('fab:nylon,denim', 'nylon o denim'), b('not:has:dress', 'due pezzi, niente abiti')] },
  { id: 'r5', season: 'R', emoji: '🪶', name: 'Carnevale al Sambódromo', desc: 'Tamburi, piume e centomila persone in piedi: il gran finale del tour.',
    st: s('g3 a3'), col: ['vivaci','metallici'], colName: 'colori accesi e oro', warm: [0,11],
    bonus: [b('opt:piume,tiara,fiori', 'piume, tiara o fiori in testa'), b('opt:boa', 'un boa'), b('opt:sandaligioiello,zeppe', 'sandali gioiello o zeppe')], must: [b('fab:paillettes,raso', 'paillettes o raso'), b('minacc:5', 'almeno 5 accessori')] },
];
export const SEASONS = {
  E: { name: 'Estate', emoji: '☀️', sub: 'Collezione Primavera/Estate' }, I: { name: 'Inverno', emoji: '❄️', sub: 'Collezione Autunno/Inverno' },
  P: { name: 'Parigi', emoji: '🗼', sub: 'Haute Couture · Parigi' }, N: { name: 'New York', emoji: '🗽', sub: 'Street Style · New York' },
  T: { name: 'Tokyo', emoji: '🗾', sub: 'Avanguardia · Tokyo' }, L: { name: 'Londra', emoji: '🎡', sub: 'Sartoria e punk · Londra' },
  M: { name: 'Monte-Carlo', emoji: '🎰', sub: 'Gran Gala · Monte-Carlo' },
  V: { name: 'Venezia', emoji: '🎭', sub: 'Maschere e merletti · Venezia' }, S: { name: 'Seoul', emoji: '🎧', sub: 'Nuova onda · Seoul' },
  A: { name: 'Marrakech', emoji: '🕌', sub: 'Spezie e ceramiche · Marrakech' }, R: { name: 'Rio', emoji: '🦜', sub: 'Gran Carnevale · Rio de Janeiro' },
  G: { name: 'Edizione Oro', emoji: '👑', sub: 'Edizione Oro' }, K: { name: 'Torre', emoji: '🗼', sub: 'La Torre della Moda' },
  C: { name: 'Clienti', emoji: '💌', sub: 'Su commissione' }, X: { name: 'Torneo', emoji: '⚔️', sub: 'Torneo · uno contro uno' }, D: { name: 'Sfida', emoji: '📅', sub: 'Sfida del giorno' }, W: { name: 'Concorso', emoji: '🏆', sub: 'Concorso della settimana' },
};
export const CHAPTERS = ['E', 'I', 'P', 'N', 'T', 'L', 'M', 'V', 'S', 'A', 'R'];
// due modelle per sfilata: in ogni stagione sfilano tutte e dieci
export function modelsFor(theme) {
  const i = +theme.id[1] - 1, off = Math.max(0, CHAPTERS.indexOf(theme.season)) * 3;
  return [MODELS[(2 * i + off) % 10], MODELS[(2 * i + 1 + off) % 10]];
}

// love/hate: gusti personali di ogni giudice, con la battuta che li accompagna
export const JUDGES = [
  { id: 'colette', name: 'Madame Colette', role: 'Direttrice di maison', face: '👩🏻‍🦳',
    w: { armonia: 0.32, coerenza: 0.2, tema: 0.2, stagione: 0.13, accessori: 0.1, creativita: 0.05 },
    love: [b('opt:perle', 'Le perle… un classico che non tradisce mai.'), b('fab:seta,cashmere,velluto', 'Che mano, questo tessuto: si riconosce la qualità.'), b('opt:tubino,midi,blazer,cappotto', 'Una linea pulita, come piace a me.')],
    hate: [b('pat:animalier', 'Animalier? Mon Dieu, non siamo allo zoo.'), b('pal:neon', 'Questi colori fluo mi feriscono gli occhi.'), b('opt:infradito,baseball', 'Certi accessori restino in spiaggia, ma chérie.')],
    good: { armonia: ['Che armonia di colori, ma chérie: pura poesia.', 'Una palette impeccabile. Brava.', 'I colori si parlano con garbo: molto bene.'], coerenza: ['Un look con un’idea precisa: lo apprezzo.', 'Tutto racconta la stessa storia. Elegante.'], tema: ['Il tema è interpretato con classe.', 'Hai capito l’occasione: non è da tutti.'], stagione: ['Tessuti giusti per la stagione: si vede il mestiere.'], accessori: ['Gli accessori sono dosati alla perfezione.', 'Né troppo né poco: così si accessoria.'], creativita: ['Un guizzo creativo che non stona. Mi piace.'] },
    bad: { armonia: ['Troppi colori che litigano tra loro, mon Dieu!', 'La palette non mi convince: semplifica.', 'Fantasie e colori si calpestano i piedi.'], coerenza: ['Qui dentro ci sono tre look diversi. Scegline uno.', 'Manca un’idea: è un collage, non un outfit.'], tema: ['Bello, ma è fuori tema.', 'Per questa occasione? Non credo proprio.'], stagione: ['Questo look non è adatto alla stagione.'], accessori: ['Gli accessori non sono un dettaglio: rivedili.', 'Troppa roba addosso, togli qualcosa.'], creativita: ['Corretto, ma un po’ timido.'] } },
  { id: 'rico', name: 'Rico Fantasia', role: 'Stylist delle star', face: '🕺🏽',
    w: { creativita: 0.34, tema: 0.18, accessori: 0.16, coerenza: 0.14, armonia: 0.1, stagione: 0.08 },
    love: [b('pat:animalier,tropicale,stelle', 'Questa fantasia URLA personalità. La adoro!'), b('fab:paillettes,pelle,pelliccia', 'Texture pazzesca: il pubblico impazzirà!'), b('opt:monospalla,asimmetrica,cuissard,boa,tiara', 'Questo sì che è un pezzo da copertina!')],
    hate: [b('opt:mocassini,calzettoni', 'Queste me le metteva la nonna, tesoro.'), b('allneutral', 'Tutto beige e grigio? Mi sto addormentando.'), b('noacc', 'Nemmeno un accessorio? È un crimine di moda!')],
    good: { creativita: ['WOW! Questo sì che è osare!', 'Fantasie, texture, carattere: lo voglio per le mie star!', 'Non l’avevo mai visto: geniale!'], tema: ['Hai centrato il mood, tesoro!', 'È esattamente la vibe giusta!'], accessori: ['Quegli accessori fanno tutto il look!', 'Styling da urlo, complimenti!'], coerenza: ['Ha un carattere preciso: mi piace chi sa cosa vuole!'], armonia: ['Colori da urlo!'], stagione: ['Perfetta per la stagione, e pure stilosa.'] },
    bad: { creativita: ['Carino… ma l’ho già visto mille volte. Stupiscimi!', 'Dov’è la follia? Aggiungi una fantasia, un dettaglio!', 'Sicura e noiosa. Voglio un brivido!'], tema: ['Il mood non c’è, amore.', 'Sei andata a un’altra festa, mi sa.'], accessori: ['Senza accessori giusti un look non decolla!', 'Gli accessori sono messi a caso.'], coerenza: ['Un minestrone di stili: decidi chi è questa ragazza!'], armonia: ['Questi colori insieme mi fanno male agli occhi.'], stagione: ['Bella, ma morirà di caldo… o di freddo!'] } },
  { id: 'bianca', name: 'Bianca Neri', role: 'Giornalista di moda', face: '👩🏻‍💼',
    w: { tema: 0.3, stagione: 0.22, coerenza: 0.18, armonia: 0.14, accessori: 0.08, creativita: 0.08 },
    love: [b('opt:blazer,trench,camicia', 'Sartoria fatta bene: fa sempre notizia.'), b('bonusall', 'Hai risposto a ogni richiesta: professionale.'), b('fab:lino,tweed,denim', 'Un tessuto che racconta qualcosa: ottima scelta.')],
    hate: [b('toomanypat', 'Tre fantasie insieme? I lettori avranno il mal di testa.'), b('opt:rete', 'Le calze a rete qui sono fuori luogo.'), b('repeat', 'Questi capi li ho già visti sfilare: voglio novità.')],
    good: { tema: ['Tema centrato in pieno: finirà in copertina.', 'Esattamente quello che i lettori vogliono vedere.', 'Lettura dell’occasione perfetta.'], stagione: ['Scelta dei tessuti perfetta per la stagione.', 'Vestita giusta per il clima: sembra banale, non lo è.'], coerenza: ['Un’identità chiara: si scrive da sola.'], armonia: ['Palette coerente, da manuale.'], accessori: ['Styling completo, niente fuori posto.'], creativita: ['Originale: ne scriverò domani.'] },
    bad: { tema: ['Non vedo il tema della sfilata in questo look.', 'Per questa occasione serviva tutt’altro stile.', 'Il brief diceva altro.'], stagione: ['Troppo leggero o troppo pesante per la stagione.', 'I tessuti non raccontano la stagione giusta.'], coerenza: ['Non capisco che storia vuoi raccontare.'], armonia: ['La palette è confusa.'], accessori: ['Manca lo styling: accessori da rivedere.'], creativita: ['Niente di nuovo da scrivere, purtroppo.'] } },
];

// capi di partenza già nell'armadio
const it = (cat, name, c1, c2, fab, pat, opts) => ({ id: 's_' + name.replace(/\W/g, ''), cat, name, c1, c2, fab, pat, o: opts });
export const STARTER = [
  it('top', 'T-shirt bianca', '#ffffff', '#1d1d24', 'cotone', 'unita', { scollo: 'giro', maniche: 'corte', lung: 'normale', fit: 'aderente', det: 'none' }),
  it('top', 'Maglione panna', '#f3ead9', '#8b5a3c', 'maglia', 'unita', { scollo: 'dolcevita', maniche: 'lunghe', lung: 'normale', fit: 'morbida', det: 'none' }),
  it('bottom', 'Jeans dritti', '#2f6fd1', '#ffffff', 'denim', 'unita', { forma: 'dritti', det: 'tasche' }),
  it('bottom', 'Jeans baggy chiari', '#a9c6e8', '#ffffff', 'denim', 'unita', { forma: 'baggy', det: 'none' }),
  it('top', 'Crop tee lilla', '#e3d2fb', '#ffffff', 'cotone', 'unita', { scollo: 'giro', maniche: 'corte', lung: 'crop', fit: 'morbida', det: 'none', stampa: 'cuore', vita: 'dentro' }),
  it('bottom', 'Gonna skater rosa', '#f08bb4', '#ffffff', 'cotone', 'pois', { forma: 'skater', det: 'none' }),
  it('dress', 'Abito a fiori', '#ffd6e0', '#e23b4e', 'chiffon', 'fiori', { scollo: 'quadrato', maniche: 'aletta', gonna: 'midi', det: 'fascia' }),
  it('outer', 'Cappotto cammello', '#d9b38c', '#8b5a3c', 'lana', 'unita', { forma: 'cappotto', chiusura: 'aperto', collo: 'revers' }),
  it('shoes', 'Sneakers bianche', '#ffffff', '#c9ccd3', null, null, { forma: 'sneakers' }),
  it('shoes', 'Sandali cuoio', '#8b5a3c', '#d9b38c', null, null, { forma: 'sandali' }),
  it('shoes', 'Stivali neri', '#1d1d24', '#6b6f7a', null, null, { forma: 'stivali' }),
  it('borsa', 'Shopper', '#d9b38c', '#8b5a3c', null, null, { forma: 'tote' }),
  it('occhiali', 'Occhiali da sole', '#1d1d24', '#1d1d24', null, null, { forma: 'tondi' }),
];

export const findOpt = (cat, k, id) => CATS[cat].groups.find(g => g.k === k)?.opts.find(x => x.id === id);
export const fabric = id => FABRICS.find(f => f.id === id);
export const pattern = id => PATTERNS.find(p => p.id === id);

/* ---------- salone ---------- */
export const HAIR_STYLES = [o('liscio', 'Lunghi lisci'), o('mosso', 'Mossi'), o('onde', 'Onde lunghe'), o('bob', 'Caschetto'), o('frangia', 'Frangia'), o('chignon', 'Chignon'), o('coda', 'Coda alta'), o('afro', 'Afro'), o('pixie', 'Pixie'), o('trecce', 'Trecce'),
  o('corto', 'Corto', 0, '', 40), o('codini', 'Codini', 0, '', 60), o('ricci', 'Ricci lunghi', 0, '', 80), o('lunghissimi', 'Lunghissimi', 0, '', 80)];
export const HAIR_COLORS = ['#0f0f14', '#241712', '#3a2a22', '#5a341d', '#8b5a3c', '#b5652a', '#c8442f', '#d9a441', '#f0d9a0', '#e8e4dc', '#f08bb4', '#8a4fc2', '#2f6fd1', '#3f9e6b'];
export const EYE_COLORS = ['#2a1c14', '#5a3a1e', '#8a5a2b', '#5b7a4a', '#4f8a5b', '#3f6fa0', '#6fa3c7', '#7a6aa8', '#6b6f7a'];
export const LIP_COLORS = ['#c95a6a', '#d9778a', '#e23b4e', '#a33a4a', '#8f2f45', '#b5651d', '#d4847a', '#7a1f5c', '#f08bb4', '#5a1e2e'];
export const SHADOW_COLORS = ['', '#c9a15a', '#b97a4e', '#e8a0b4', '#8a4fc2', '#2f6fd1', '#3f9e6b', '#3a2a22', '#c0c0c8'];
export const TITLES = ['Apprendista', 'Sarta', 'Stilista emergente', 'Stilista', 'Direttrice creativa', 'Firma di tendenza', 'Stella della moda', 'Icona di stile', 'Leggenda della moda', 'Regina di Orlo & Filo'];

// Equilibrio dell'economia: i prezzi sono scritti in scala 1 e moltiplicati qui,
// così il catalogo completo si raggiunge verso la fine della carriera e non dopo poche sfilate.
export const PRICE_SCALE = 3;
// le stesse opzioni (scolli, maniche, gonne) compaiono in più categorie: ognuna va scalata una volta sola
new Set([FABRICS, PATTERNS, PALETTES, HAIR_STYLES, ...Object.values(CATS).flatMap(c => c.groups.map(g => g.opts))].flat()).forEach(x => { x.price *= PRICE_SCALE; });
