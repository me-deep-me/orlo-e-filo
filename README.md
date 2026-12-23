# Orlo & Filo

A fashion-atelier game for the browser. You run a small maison: design the garments, dress ten models, and send your collections down the runway in front of three judges with very different tastes.

Built for phones in landscape and installable as a PWA. Plain HTML, CSS and JavaScript modules, with **no build step and no image assets**: every model, garment, fabric and skyline is SVG drawn by code, and the music is synthesised in the browser. The game's interface is in Italian.

**[Play it in your browser](https://me-deep-me.github.io/orlo-e-filo/)** (on a phone, turn it sideways)

![Home screen](docs/home.jpg)

| Atelier | Dressing room |
|---|---|
| ![Designing a dress](docs/atelier.jpg) | ![Dressing a model](docs/dressing-room.jpg) |

| The jury | Grand finale |
|---|---|
| ![Three judges scoring a look](docs/jury.jpg) | ![All ten models on stage](docs/finale.jpg) |

## In breve (italiano)

Orlo & Filo è un gioco di moda per telefono in orizzontale: disegni i capi, vesti dieci modelle e conquisti tre giudici in 11 tappe e 55 sfilate. Funziona subito in solitaria, senza account né configurazione: i progressi restano sul dispositivo. Account, classifica, promemoria e stanze online sono facoltativi e si attivano con i propri servizi.

## What's in the game

- **Career**: 11 stops, 5 shows each, plus a grand finale per stop. A Gold Edition replays them with stricter briefs.
- **Atelier**: 15 categories of garments and accessories, 18 fabrics, 24 patterns, 18 palettes.
- **Scoring**: six criteria (colour harmony, theme, season, accessories, creativity, coherence), weighted differently by each judge, plus personal tastes, moods and a trend that changes every time.
- **Endless modes**: generated clients, a daily challenge, a weekly contest, and a tower with rising targets.
- **Play with others, no server needed**: a tournament between two profiles on one phone, and a challenge sent as a link.
- Beauty salon, look album with photo export, goals, themed collections, backup codes.

## Run it locally

You need any static file server. With Python installed:

```
python -m http.server 5183
```

Open <http://localhost:5183>. On a desktop browser, use a landscape phone viewport such as 844×390.

Opening `index.html` directly from disk does not work, because browsers block JavaScript modules on `file://`.

## Publish it

Upload the folder to any static host (GitHub Pages, Netlify, Cloudflare Pages, Vercel). No framework, no build command. On Vercel, `api/notify.js` also becomes a serverless function; it answers 503 until you configure it.

On iPhone: open the site in Safari, Share → Add to Home Screen, then rotate the phone.

When you change a served file, bump `CACHE` in `sw.js`.

## Optional online features

Everything is off by default, and the game contacts no server but its own. Public settings go in [`js/config.js`](js/config.js); secrets go in your host's environment variables (see [`.env.example`](.env.example)).

### Accounts, cloud saves and weekly leaderboard (Supabase)

1. Create a Supabase project **dedicated to the game**.
2. In the SQL Editor, run [`supabase/schema.sql`](supabase/schema.sql), then [`supabase/weekly.sql`](supabase/weekly.sql).
3. Put the project URL and the **publishable** (or `anon`) key in `CLOUD.url` and `CLOUD.key`. Never use the secret or `service_role` key: this file is sent to every browser.

### Daily reminders (Web Push, Vercel)

1. Set up accounts first, then run [`supabase/push.sql`](supabase/push.sql). Its last query prints the `PUSH_SECRET`.
2. Run `npx web-push generate-vapid-keys`. Put the public key in `CLOUD.vapid`.
3. Set `CRON_SECRET`, `PUSH_SECRET`, `VAPID_PRIVATE_KEY` and `VAPID_SUBJECT` in Vercel.
4. Add the schedule to `vercel.json` (times are UTC):

```json
"crons": [
  { "path": "/api/notify?slot=mattina", "schedule": "0 8 * * *" },
  { "path": "/api/notify?slot=sera", "schedule": "0 17 * * *" }
]
```

### Live rooms for up to 4 players (WebRTC)

Set `ROOMS.enabled` to `true`. Devices talk to each other directly; a PeerJS server only introduces them. By default that is PeerJS's free public server. To use your own, fill in `ROOMS.server`. In a live room, players' IP addresses are visible to each other.

### Security notes

- Tables have row level security on and no direct access. The browser can only call a few functions, which check name and password every time. Eight wrong passwords lock an account for 10 minutes.
- **Registration is open** to anyone with your site's public key, capped at 100 new accounts a day. If you expect abuse, switch to Supabase Auth.
- **Leaderboard scores are computed in the browser**, so a determined player can fake one. Leaderboard names are public.
- **The account password is kept in the browser's local storage** so that saves sync by themselves. Tell players not to reuse a password from elsewhere.
- Anyone who knows a player's name can lock that account for 10 minutes at a time, and can find out whether a name exists.

## Code map

| File | What it does |
|---|---|
| `js/data.js` | Garments, fabrics, patterns, models, themes, judges |
| `js/render.js`, `js/sky.js` | Layered SVG drawing |
| `js/score.js` | Jury scoring |
| `js/clients.js` | Seeded generation of clients, daily, weekly and tower briefs |
| `js/app.js` | State, saves, screens, actions |
| `js/cloud.js`, `js/online.js` | Optional online features |

## Author and license

Made by [Mattia Erigoni](https://github.com/me-deep-me).

[MIT](LICENSE). The bundled PeerJS library in `vendor/` is MIT too, with its own [license](vendor/peerjs.LICENSE).
