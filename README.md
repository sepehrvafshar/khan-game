# Khan Game: Alarahan

A 360° treasure hunt in the Alarahan, a Seljuk caravanserai near Antalya. You play a digital archaeologist chasing the thief who stole part of the inscription over its entrance.

**Play:** https://khangame.sepafshar.com
**Case study:** https://sepafshar.com/case/khan-game/

## Paper

Varinlioğlu, G., Vaez Afshar, S., Eshaghi, S., Balaban, Ö., & Nagakura, T. (2022). *GIS-Based Educational Game through Low-Cost Virtual Tour Experience: Khan Game.* CAADRIA 2022, Post-Carbon, Vol. 1, pp. 69–78. https://doi.org/10.52842/conf.caadria.2022.1.069

Part of the Digital Caravanserai project. Field study supported by the Koç University Suna & İnan Kıraç Research Center for Mediterranean Civilizations (AKMED 2021/P.1050). Title art by Hilal Kaleli.

## What is in this repository

- The 3DVista Virtual Tour Pro web export of the game (build of 3 March 2022, the version used in the paper's playtest and analytics).
- `khan/` – additions made in 2026:
  - a title screen (a slow 360° pan through the Alarahan's vaulted gallery, the thief and his footprints) that doubles as the loading screen; the tour is paused behind it, so the 20-minute clock starts only on Start;
  - a how-to-play guide and a help button;
  - a readable HUD (score, hidden objects, health, time) that reads the quiz engine directly; the original wooden HUD drifted off its plank images on many screens and was missing on phones;
  - a dark, rounded theme for the story popups, quiz, score and timeout cards;
  - fixes: the game now ends with the timeout screen when the clock reaches 0:00 (the original export never handled it), and the 3DVista sample menu ("Company name", Location, Floorplan…) no longer opens on phones.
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

## License

Open for everyone to use, with credit:

- **Code** written for this repository (`khan/`, hosting files): [MIT](LICENSE)
- **Game content** (360° photos, story, quiz cards, illustrations): [CC BY 4.0](LICENSE-CONTENT.md)
- The 3DVista player runtime (`lib/`, `tdvquiz.js`, `script.js`) belongs to 3DVista and is not covered.
