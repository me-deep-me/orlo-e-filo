// Orlo & Filo — obiettivi: traguardi con premio in monete. p(S) restituisce [progresso, traguardo].
import { THEMES, CHAPTERS, SEASONS } from './data.js';

const stars = S => Object.values(S.ev).reduce((a, e) => a + (e.stars || 0), 0);
const doneIn = (S, k) => THEMES.filter(t => t.season === k && S.ev[t.id]?.done).length;
const starsIn = (S, k) => THEMES.filter(t => t.season === k).reduce((a, t) => a + (S.ev[t.id]?.stars || 0), 0);
const crownsIn = S => Object.values(S.gold || {}).filter(g => g.crown).length;
const st = (S, k) => S.stats?.[k] || 0;
const g = (id, icon, name, desc, reward, p) => ({ id, icon, name, desc, reward, p });
const levelOf = S => Math.floor(Math.sqrt((S.xp || 0) / 12)) + 1;

export const GOALS = [
  g('capo1', '✂️', 'Primo taglio', 'Disegna il tuo primo capo', 20, S => [st(S, 'designed'), 1]),
  g('capo10', '🧵', 'Sarta provetta', 'Disegna 10 capi', 50, S => [st(S, 'designed'), 10]),
  g('capo30', '🏛️', 'Una vera maison', 'Disegna 30 capi', 120, S => [st(S, 'designed'), 30]),
  g('capo100', '🏭', 'Atelier a pieno ritmo', 'Disegna 100 capi', 300, S => [st(S, 'designed'), 100]),
  g('cat8', '🗂️', 'Guardaroba completo', 'Disegna capi in 8 categorie diverse', 80, S => [Object.keys(S.stats?.cats || {}).length, 8]),
  g('cat15', '🧺', 'Niente manca', 'Disegna capi in tutte le 15 categorie', 200, S => [Object.keys(S.stats?.cats || {}).length, 15]),
  g('show1', '🎬', 'Debutto', 'Supera la tua prima sfilata', 30, S => [THEMES.filter(t => S.ev[t.id]?.done).length, 1]),
  ...CHAPTERS.map(k => g('cap' + k, SEASONS[k].emoji, `${SEASONS[k].name} conquistata`, `Supera le 5 sfilate di ${SEASONS[k].name}`, 120, S => [doneIn(S, k), 5])),
  ...CHAPTERS.map(k => g('perf' + k, '🌟', `${SEASONS[k].name} perfetta`, `Tutte le 15 stelle di ${SEASONS[k].name}`, 250, S => [starsIn(S, k), 15])),
  ...CHAPTERS.map(k => g('fin' + k, '🏆', `Gran Sfilata ${SEASONS[k].name}`, `Porta in passerella l’intera collezione di ${SEASONS[k].name}`, 100, S => [S.fin[k] ? 1 : 0, 1])),
  g('tre', '✨', 'Standing ovation', 'Chiudi una sfilata con 3 stelle', 60, S => [Math.max(0, ...Object.values(S.ev).map(e => e.stars || 0)) >= 3 ? 1 : 0, 1]),
  g('st15', '⭐', 'Quindici stelle', 'Raccogli 15 stelle in carriera', 100, S => [stars(S), 15]),
  g('st45', '🌠', 'Quarantacinque stelle', 'Raccogli 45 stelle in carriera', 250, S => [stars(S), 45]),
  g('st90', '💫', 'Perfezionista', `Raccogli tutte e ${THEMES.length * 3} le stelle`, 1000, S => [stars(S), THEMES.length * 3]),
  g('nove', '🥇', 'Look da nove', 'Porta in passerella un look con media 9.0', 60, S => [st(S, 'maxAvg') >= 9 ? 1 : 0, 1]),
  g('dieci', '💯', 'Dieci e lode', 'Un look con media 10.0', 300, S => [st(S, 'maxAvg') >= 10 ? 1 : 0, 1]),
  g('colpo', '💘', 'Colpo di fulmine', 'Strappa un 9.5 a un giudice', 80, S => [st(S, 'maxJudge') >= 9.5 ? 1 : 0, 1]),
  g('unanimi', '🤝', 'Tutti d’accordo', 'Tutti e tre i giudici danno almeno 8 allo stesso look', 50, S => [st(S, 'unanimi'), 1]),
  g('enplein', '🎯', 'En plein', 'Centra tutte e 3 le richieste della giuria in un look', 50, S => [st(S, 'enplein'), 1]),
  g('love3', '💖', 'Cuore di giuria', 'Conquista i gusti personali di tutti e tre i giudici con un look', 120, S => [st(S, 'love3'), 1]),
  g('trend10', '📈', 'Sempre di tendenza', 'Segui la tendenza del momento in 10 look', 120, S => [st(S, 'trends'), 10]),
  g('acc5', '👜', 'Accessoriata', 'Fai sfilare un look con 5 accessori', 40, S => [Math.min(st(S, 'maxAcc'), 5), 5]),
  g('mix', '🎨', 'Mix & match', 'Fai sfilare un look con 2 fantasie diverse', 30, S => [Math.min(st(S, 'maxPat'), 2), 2]),
  g('cli1', '💌', 'Prima cliente', 'Soddisfa la tua prima cliente', 40, S => [st(S, 'clients'), 1]),
  g('cli10', '📇', 'Agenda piena', 'Soddisfa 10 clienti', 150, S => [st(S, 'clients'), 10]),
  g('cli50', '🏙️', 'Stilista della città', 'Soddisfa 50 clienti', 500, S => [st(S, 'clients'), 50]),
  g('cli3s', '🥂', 'Cliente al settimo cielo', 'Una cliente con 3 stelle', 80, S => [st(S, 'client3'), 1]),
  g('day1', '📅', 'Sfida accettata', 'Completa una sfida del giorno', 50, S => [Object.keys(S.daily || {}).length ? 1 : 0, 1]),
  g('day7', '🔥', 'Una settimana di fila', 'Sfida del giorno 7 giorni di fila', 300, S => [Math.max(S.streak?.best || 0, S.streak?.n || 0), 7]),
  g('day30', '🗓️', 'Un mese di stile', 'Completa 30 sfide del giorno', 800, S => [Object.keys(S.daily || {}).length, 30]),
  g('salon1', '💇', 'Nuovo look', 'Cambia acconciatura o trucco a una modella', 30, S => [Object.keys(S.beauty || {}).length ? 1 : 0, 1]),
  g('salon10', '💄', 'Make-up artist', 'Personalizza tutte e 10 le modelle', 150, S => [Object.keys(S.beauty || {}).length, 10]),
  g('album10', '📸', 'Portfolio', 'Raccogli 10 look nell’album', 40, S => [(S.album || []).length, 10]),
  g('album100', '📚', 'Archivio storico', 'Raccogli 100 look nell’album', 300, S => [(S.album || []).length, 100]),
  g('shop5', '🛍️', 'Shopping', 'Sblocca 5 articoli', 40, S => [Object.keys(S.unl).length, 5]),
  g('shop25', '💳', 'Collezionista', 'Sblocca 25 articoli', 200, S => [Object.keys(S.unl).length, 25]),
  g('shop60', '💎', 'Tutto il catalogo', 'Sblocca 60 articoli', 600, S => [Object.keys(S.unl).length, 60]),
  g('lv10', '📈', 'Livello 10', 'Raggiungi il livello 10', 150, S => [Math.min(levelOf(S), 10), 10]),
  g('lv25', '🚀', 'Livello 25', 'Raggiungi il livello 25', 400, S => [Math.min(levelOf(S), 25), 25]),
  g('lv50', '👑', 'Leggenda', 'Raggiungi il livello 50', 2000, S => [Math.min(levelOf(S), 50), 50]),
  g('oro1', '👑', 'Prima corona', 'Vinci una corona nell’Edizione Oro', 100, S => [crownsIn(S), 1]),
  g('oro10', '👑', 'Dieci corone', 'Vinci 10 corone nell’Edizione Oro', 400, S => [crownsIn(S), 10]),
  g('oro25', '👑', 'Tesoro della corona', 'Vinci 25 corone nell’Edizione Oro', 900, S => [crownsIn(S), 25]),
  g('orotut', '🏰', 'Imperatrice della moda', `Vinci tutte e ${THEMES.length} le corone`, 2500, S => [crownsIn(S), THEMES.length]),
  g('torre5', '🗼', 'Primo piano speciale', 'Supera il piano 5 della Torre', 100, S => [S.tower?.best || 0, 5]),
  g('torre10', '🗼', 'Vista panoramica', 'Supera il piano 10 della Torre', 250, S => [S.tower?.best || 0, 10]),
  g('torre20', '🌃', 'Sopra le nuvole', 'Supera il piano 20 della Torre', 700, S => [S.tower?.best || 0, 20]),
  g('torre35', '🌌', 'Oltre la vetta', 'Supera il piano 35 della Torre', 2000, S => [S.tower?.best || 0, 35]),
  g('conc4', '🏆', 'Habitué del concorso', 'Partecipa a 4 concorsi della settimana', 200, S => [Object.keys(S.weekly || {}).length, 4]),
  g('col8', '💎', 'Archivio completo', 'Sblocca tutte e 8 le collezioni a tema', 500, S => [Object.keys(S.unl).filter(k => k.startsWith('col:')).length, 8]),
  g('regina', '👑', 'Regina della passerella', 'Chiudi una Gran Sfilata con almeno 9.2', 250, S => [Math.max(0, ...Object.values(S.fin).map(f => f.score || 0)) >= 9.2 ? 1 : 0, 1]),
];
// premi dimezzati: gli obiettivi accompagnano la crescita senza regalare il catalogo
for (const x of GOALS) x.reward = Math.max(10, Math.round(x.reward / 2 / 5) * 5);
export const isDone = (goal, S) => { const [a, b] = goal.p(S); return a >= b; };
export { levelOf };
