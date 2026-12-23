// Orlo & Filo — promemoria quotidiani. Lo chiama Vercel due volte al giorno (gli orari si aggiungono a vercel.json, vedi README):
// "mattina" ricorda il regalo del giorno, "sera" la sfida del giorno. Al massimo due notifiche al giorno.
import webpush from 'web-push';
import { CLOUD } from '../js/config.js';
import { daily } from '../js/clients.js';

const romeDate = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Rome' }).format(new Date());

export default async function handler(req, res) {
  const { CRON_SECRET, PUSH_SECRET, VAPID_PRIVATE_KEY, VAPID_SUBJECT } = process.env;
  if (!CRON_SECRET || !PUSH_SECRET || !VAPID_PRIVATE_KEY || !VAPID_SUBJECT || !CLOUD.url || !CLOUD.key || !CLOUD.vapid) return res.status(503).json({ error: 'promemoria non configurati' });
  if (req.headers.authorization !== `Bearer ${CRON_SECRET}`) return res.status(401).json({ error: 'non autorizzato' });
  const slot = req.query.slot === 'sera' ? 'sera' : 'mattina', date = romeDate();
  webpush.setVapidDetails(VAPID_SUBJECT, CLOUD.vapid, VAPID_PRIVATE_KEY);
  const rpc = (fn, args) => fetch(`${CLOUD.url}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: CLOUD.key }, body: JSON.stringify(args) });
  const r = await rpc('orlofilo_push_targets', { p_secret: PUSH_SECRET, p_date: date });
  if (!r.ok) return res.status(500).json({ error: 'elenco non disponibile', status: r.status });
  const targets = await r.json(), sfida = daily(date);
  let sent = 0, skipped = 0, gone = 0;
  for (const t of targets) {
    if (slot === 'mattina' && t.gift_done) { skipped++; continue; }
    if (slot === 'sera' && t.daily_done) { skipped++; continue; }
    const msg = slot === 'mattina'
      ? { title: `🎁 ${t.display}, il regalo di oggi ti aspetta`, body: 'Apri Orlo & Filo: 60 monete gratis, il pacco del giorno e tre indovinelli di moda.' }
      : { title: `📅 Sfida del giorno: ${sfida.name}`, body: `${sfida.desc} Premio doppio se la superi entro stasera!` };
    try { await webpush.sendNotification(t.sub, JSON.stringify({ ...msg, tag: 'orlofilo-' + slot, url: '/' }), { TTL: 6 * 3600 }); sent++; }
    catch (e) { if (e.statusCode === 404 || e.statusCode === 410) { gone++; await rpc('orlofilo_push_gone', { p_secret: PUSH_SECRET, p_endpoint: t.endpoint }); } }
  }
  res.json({ slot, date, sent, skipped, gone });
}
