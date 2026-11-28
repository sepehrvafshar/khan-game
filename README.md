# Khan Game: Alarahan

A 360° treasure hunt in the Alarahan, a Seljuk caravanserai near Antalya. You play a digital archaeologist chasing the thief who stole part of the inscription over its entrance.

**Play:** https://khangame.sepafshar.com
**Case study:** https://sepafshar.com/case/khan-game/

## Paper

Varinlioğlu, G., Vaez Afshar, S., Eshaghi, S., Balaban, Ö., & Nagakura, T. (2022). *GIS-Based Educational Game through Low-Cost Virtual Tour Experience: Khan Game.* CAADRIA 2022, Post-Carbon, Vol. 1, pp. 69–78. https://doi.org/10.52842/conf.caadria.2022.1.069

Part of the Digital Caravanserai project. Field study supported by the Koç University Suna & İnan Kıraç Research Center for Mediterranean Civilizations (AKMED 2021/P.1050). Title art by Hilal Kaleli.

## What is in this repository

- The 3DVista Virtual Tour Pro web export of the game (build of 3 March 2022, the version used in the paper's playtest and analytics).
- `khan/` – additions made in 2026: a loading screen, a how-to-play guide, a help button, and a warm, rounded theme for the story and quiz cards. The 3DVista tour is paused while the loading screen is up, so the 20-minute clock starts only when the player presses Start.
- `wrangler.jsonc`, `_headers`, `_redirects`, `404.html` – hosting on Cloudflare Workers (static assets).

## Run locally

```bash
python3 -m http.server 8765
```

Then open http://localhost:8765.

## Deploy

```bash
CLOUDFLARE_ACCOUNT_ID=<your-account-id> npx wrangler deploy
```

## Rights

© 2021–2022 the authors. All rights reserved. The 360° photographs, illustrations and game content may not be reused without permission. The 3DVista player files (`lib/`, `tdvquiz.js`, `script*.js`) belong to 3DVista.
