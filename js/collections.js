// Orlo & Filo — collezioni a tema: si sbloccano giocando, non si comprano.
// Ogni collezione apre una palette, una fantasia, una stampa e alcuni capi esclusivi,
// e regala dei capi già pronti nell'armadio.
import { THEMES, CATS, PALETTES, PATTERNS } from './data.js';

const doneIn = (S, k) => THEMES.filter(t => t.season === k && S.ev[t.id]?.done).length;
const it = (cat, name, c1, c2, fab, pat, o) => ({ cat, name, c1, c2, fab, pat, o });
const levelOf = S => Math.floor(Math.sqrt((S.xp || 0) / 12)) + 1;

export const COLLECTIONS = [
  { id: 'natale', emoji: '🎄', name: 'Natale', desc: 'Velluto, rosso e verde bosco, il cappello di Babbo Natale e gli abeti.',
    req: 'Supera 3 sfilate in Inverno', p: S => [doneIn(S, 'I'), 3],
    gifts: [
      it('top', 'Maglione natalizio', '#b3001b', '#fdfaf2', 'maglia', 'unita', { scollo: 'dolcevita', maniche: 'lunghe', lung: 'normale', fit: 'morbida', det: 'none', stampa: 'albero', pos: 'centro', vita: 'fuori' }),
      it('bottom', 'Gonna di velluto verde', '#0b6623', '#d4af37', 'velluto', 'unita', { forma: 'skater', det: 'none', orlo: 'sopra' }),
      it('cappello', 'Cappello da Babbo Natale', '#b3001b', '#fdfaf2', null, 'unita', { forma: 'babbonatale' }),
      it('sciarpa', 'Sciarpa con gli abeti', '#fdfaf2', '#0b6623', null, 'abeti', { forma: 'sciarpa' }),
    ] },
  { id: 'sposa', emoji: '💍', name: 'Sposa', desc: 'Avorio, champagne e cipria, il velo, il bouquet e l’abito con lo strascico.',
    req: 'Accontenta 5 clienti', p: S => [S.stats?.clients || 0, 5],
    gifts: [
      it('dress', 'Abito da sposa', '#fffdf7', '#f7e7ce', 'pizzo', 'unita', { scollo: 'cuore', maniche: 'none', gonna: 'strascico', det: 'none' }),
      it('cappello', 'Velo da sposa', '#d4af37', '#fffdf7', null, 'unita', { forma: 'velo' }),
      it('borsa', 'Bouquet di rose', '#f4d6cc', '#fffdf7', null, null, { forma: 'bouquet' }),
      it('guanti', 'Guanti di raso', '#fffdf7', '#f7e7ce', null, null, { forma: 'lunghi' }),
      it('shoes', 'Décolleté avorio', '#fffdf7', '#d4af37', null, null, { forma: 'decollete' }),
    ] },
  { id: 'y2k', emoji: '💿', name: 'Y2K', desc: 'Gli anni 2000: rosa shocking, azzurro baby, farfalle, occhiali a farfalla e cappellino bucket.',
    req: 'Raggiungi il livello 8', p: S => [Math.min(levelOf(S), 8), 8],
    gifts: [
      it('top', 'Crop top farfalla', '#ff69b4', '#ffd1f0', 'jersey', 'unita', { scollo: 'giro', maniche: 'corte', lung: 'crop', fit: 'aderente', det: 'none', stampa: 'farfalla', pos: 'centro', vita: 'dentro' }),
      it('bottom', 'Mini di jeans chiaro', '#a7e3ff', '#ffffff', 'denim', 'unita', { forma: 'mini', det: 'none', orlo: 'sopra' }),
      it('occhiali', 'Occhiali a farfalla', '#ff69b4', '#e0e0f0', null, null, { forma: 'farfalla' }),
      it('cappello', 'Bucket a farfalle', '#e0e0f0', '#ff69b4', null, 'farfalle', { forma: 'bucket' }),
    ] },
  { id: 'gotico', emoji: '🦇', name: 'Gotico', desc: 'Nero, bordeaux e viola notte, ragnatele, teschi e la borsa pipistrello.',
    req: 'Supera 3 sfilate a Londra', p: S => [doneIn(S, 'L'), 3],
    gifts: [
      it('dress', 'Abito di pizzo nero', '#120c14', '#3b0d1f', 'pizzo', 'unita', { scollo: 'vittoriano', maniche: 'lunghe', gonna: 'maxi', det: 'none' }),
      it('cappello', 'Cerchietto con corna', '#3b0d1f', '#120c14', null, 'unita', { forma: 'corna' }),
      it('borsa', 'Borsa pipistrello', '#120c14', '#8b0000', null, null, { forma: 'pipistrello' }),
      it('shoes', 'Anfibi neri', '#120c14', '#8b0000', null, null, { forma: 'anfibi' }),
    ] },
  { id: 'venezia', emoji: '🎭', name: 'Venezia', desc: 'Bordeaux, oro antico e laguna, con la maschera veneziana e la mantella di velluto.',
    req: 'Supera 3 sfilate a Venezia', p: S => [doneIn(S, 'V'), 3],
    gifts: [
      it('occhiali', 'Maschera dorata', '#cfa75b', '#7b1e3a', null, null, { forma: 'maschera' }),
      it('dress', 'Abito della Dogaressa', '#7b1e3a', '#cfa75b', 'velluto', 'unita', { scollo: 'quadrato', maniche: 'campana', gonna: 'ruota', det: 'fascia' }),
      it('outer', 'Mantella della laguna', '#1f4e5f', '#cfa75b', 'velluto', 'unita', { forma: 'mantella', chiusura: 'aperto', collo: 'none' }),
    ] },
  { id: 'seoul', emoji: '🎧', name: 'Seoul', desc: 'Lilla, menta e rosa neon, la fantasia pixel e il cerchietto da gatta.',
    req: 'Supera 3 sfilate a Seoul', p: S => [doneIn(S, 'S'), 3],
    gifts: [
      it('cappello', 'Cerchietto da gatta', '#17171f', '#ff8fc7', null, 'unita', { forma: 'gatto' }),
      it('top', 'Crop top pixel', '#c9d6ff', '#6c5ce7', 'jersey', 'pixel', { scollo: 'giro', maniche: 'corte', lung: 'crop', fit: 'morbida', det: 'none', stampa: 'none', pos: 'centro', vita: 'fuori' }),
      it('bottom', 'Minigonna plissé menta', '#7cf5d6', '#17171f', 'cotone', 'unita', { forma: 'skater', det: 'none', orlo: 'sopra' }),
    ] },
  { id: 'marrakech', emoji: '🕌', name: 'Marrakech', desc: 'Zafferano, terracotta e blu Majorelle, le ceramiche zellige e il turbante.',
    req: 'Supera 3 sfilate a Marrakech', p: S => [doneIn(S, 'A'), 3],
    gifts: [
      it('cappello', 'Turbante zafferano', '#e8b04a', '#1f3fd1', null, 'unita', { forma: 'turbante' }),
      it('outer', 'Kimono zellige', '#1f3fd1', '#e9c9ad', 'seta', 'zellige', { forma: 'kimono', chiusura: 'aperto', collo: 'none' }),
      it('bottom', 'Pantaloni palazzo terracotta', '#c44536', '#e8b04a', 'lino', 'unita', { forma: 'palazzo', det: 'none', orlo: 'sopra' }),
    ] },
  { id: 'rio', emoji: '🪶', name: 'Rio', desc: 'Verde, giallo e fucsia del Carnevale, con il copricapo di piume.',
    req: 'Supera 3 sfilate a Rio', p: S => [doneIn(S, 'R'), 3],
    gifts: [
      it('cappello', 'Piume del Sambódromo', '#e6007e', '#ffd400', null, 'unita', { forma: 'piume' }),
      it('dress', 'Abito samba', '#00a859', '#ffd400', 'paillettes', 'unita', { scollo: 'halter', maniche: 'none', gonna: 'asimmetrica', det: 'none' }),
      it('sciarpa', 'Boa tropicale', '#ff5e3a', '#ffd400', null, 'unita', { forma: 'boa' }),
    ] },
];

// chiavi bloccate da una collezione: 'o:id', 'pat:id', 'pal:id' → id della collezione
export const COLOF = (() => {
  const m = {};
  for (const p of PALETTES) if (p.col) m['pal:' + p.id] = p.col;
  for (const p of PATTERNS) if (p.col) m['pat:' + p.id] = p.col;
  for (const c of Object.values(CATS)) for (const g of c.groups) for (const o of g.opts) if (o.col) m['o:' + o.id] = o.col;
  return m;
})();
export const colOf = id => COLLECTIONS.find(c => c.id === id);
