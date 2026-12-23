// Orlo & Filo — gioco online in diretta: stanze con codice di 4 lettere.
// I dispositivi si collegano direttamente tra loro (WebRTC, libreria PeerJS); il server PeerJS
// (quello pubblico o il proprio, vedi js/config.js) serve solo a far incontrare i giocatori, i look viaggiano da un dispositivo all'altro.
import { ROOMS } from './config.js';

export const roomsOn = () => !!ROOMS.enabled;
const OPTS = { debug: 0, ...(ROOMS.server || {}) };
const PREFIX = 'orlofilo-v1-';
const CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
let peer = null, hostConn = null;
const conns = new Map();

async function lib() {
  if (window.Peer) return window.Peer;
  await new Promise((ok, ko) => { const s = document.createElement('script'); s.src = 'vendor/peerjs.min.js'; s.onload = ok; s.onerror = () => ko(new Error('libreria')); document.head.appendChild(s); });
  return window.Peer;
}
const newCode = () => Array.from({ length: 4 }, () => CHARS[Math.floor(Math.random() * CHARS.length)]).join('');
export const cleanCode = c => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4);

export async function hostRoom(onMsg, onEvt) {
  const P = await lib();
  for (let tries = 0; tries < 5; tries++) {
    const code = newCode();
    try {
      await new Promise((ok, ko) => { peer = new P(PREFIX + code, OPTS); peer.on('open', ok); peer.on('error', ko); });
      peer.on('connection', c => {
        c.on('open', () => { conns.set(c.peer, c); onEvt('join', c.peer); });
        c.on('data', d => onMsg(c.peer, d));
        c.on('close', () => { conns.delete(c.peer); onEvt('leave', c.peer); });
        c.on('error', () => {});
      });
      peer.on('error', e => onEvt('error', e.type));
      peer.on('disconnected', () => { try { peer.reconnect(); } catch { /* si riprova al prossimo messaggio */ } });
      return code;
    } catch (e) { try { peer?.destroy(); } catch { /* già chiuso */ } if (e?.type !== 'unavailable-id') throw e; }
  }
  throw new Error('nessun codice libero');
}
export async function joinRoom(code, onMsg, onEvt) {
  const P = await lib();
  peer = new P(OPTS);
  await new Promise((ok, ko) => { peer.on('open', ok); peer.on('error', ko); });
  return new Promise((ok, ko) => {
    const tm = setTimeout(() => ko(new Error('tempo')), 15000);
    hostConn = peer.connect(PREFIX + cleanCode(code), { reliable: true });
    hostConn.on('open', () => { clearTimeout(tm); ok(peer.id); });
    hostConn.on('data', d => onMsg('host', d));
    hostConn.on('close', () => onEvt('leave', 'host'));
    peer.on('error', e => { clearTimeout(tm); if (e.type === 'peer-unavailable') ko(new Error('stanza')); else onEvt('error', e.type); });
  });
}
export const toHost = m => { if (hostConn?.open) hostConn.send(m); };
export const toAll = m => { for (const c of conns.values()) if (c.open) c.send(m); };
export const toOne = (id, m) => { const c = conns.get(id); if (c?.open) c.send(m); };
export function kick(id) { try { conns.get(id)?.close(); } catch { /* già chiusa */ } conns.delete(id); }
export function leave() {
  try { hostConn?.close(); } catch { /* già chiusa */ }
  for (const c of conns.values()) { try { c.close(); } catch { /* già chiusa */ } }
  try { peer?.destroy(); } catch { /* già chiuso */ }
  peer = null; hostConn = null; conns.clear();
}
