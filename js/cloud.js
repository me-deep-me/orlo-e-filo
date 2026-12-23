// Orlo & Filo — salvataggio online: tre chiamate alle funzioni del database (vedi supabase/schema.sql).
import { CLOUD } from './config.js';

export const cloudOn = () => !!(CLOUD.url && CLOUD.key);
export const pushOn = () => cloudOn() && !!CLOUD.vapid;
async function rpc(fn, args) {
  const r = await fetch(`${CLOUD.url.replace(/\/$/, '')}/rest/v1/rpc/${fn}`, {
    method: 'POST',
    // le chiavi nuove (sb_publishable_…) vanno solo in apikey; quelle vecchie (anon, JWT) anche in Authorization
    headers: { 'Content-Type': 'application/json', apikey: CLOUD.key, ...(CLOUD.key.startsWith('eyJ') ? { Authorization: 'Bearer ' + CLOUD.key } : {}) },
    body: JSON.stringify(args),
  });
  if (!r.ok) throw new Error('rete ' + r.status);
  return r.json();
}
export const register = (name, pin, data) => rpc('orlofilo_register', { p_name: name, p_pin: pin, p_data: data });
export const login = (name, pin) => rpc('orlofilo_login', { p_name: name, p_pin: pin });
export const push = (name, pin, data) => rpc('orlofilo_save', { p_name: name, p_pin: pin, p_data: data });
export const ERR = { nouser: 'Questo nome non esiste: crea l’account.', bad: 'Password sbagliata.', locked: 'Troppi tentativi: riprova tra 10 minuti.', esiste: 'Questo nome è già usato: scegline un altro o entra.', nome: 'Scrivi un nome (massimo 24 caratteri).', password: 'La password deve avere da 8 a 64 caratteri.', pieno: 'Troppi account nuovi oggi: riprova domani.', troppo: 'Partita troppo grande per il salvataggio online.' };
export const subscribe = (name, pin, sub) => rpc('orlofilo_subscribe', { p_name: name, p_pin: pin, p_sub: sub });
export const unsubscribe = (name, pin, endpoint) => rpc('orlofilo_unsubscribe', { p_name: name, p_pin: pin, p_endpoint: endpoint });
export const vapid = () => CLOUD.vapid;
// concorso della settimana (vedi supabase/weekly.sql)
export const weekSubmit = (name, pin, week, score, model, look) => rpc('orlofilo_week_submit', { p_name: name, p_pin: pin, p_week: week, p_score: score, p_model: model, p_look: look });
export const weekTop = week => rpc('orlofilo_week_top', { p_week: week });
