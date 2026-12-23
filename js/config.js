// Orlo & Filo — funzioni online, tutte facoltative. Con i valori vuoti il gioco è completo in solitaria
// e non contatta nessun server. Le istruzioni sono nel README, sezione "Optional online features".
// Attenzione: questo file arriva al browser. Qui vanno solo chiavi pubbliche, mai segreti.

// Account, salvataggio online e classifica (Supabase). Prima vanno eseguiti i file in supabase/.
export const CLOUD = {
  url: '',     // es. https://TUO-PROGETTO.supabase.co
  key: '',     // chiave pubblica "publishable" (o anon). MAI la chiave secret / service_role
  vapid: '',   // chiave VAPID pubblica, solo per i promemoria
};

// Stanze in diretta (WebRTC con PeerJS). Con server: null si usa il server pubblico di PeerJS;
// altrimenti il proprio, es. { host: 'peer.example.com', port: 443, path: '/', secure: true }
export const ROOMS = { enabled: false, server: null };
