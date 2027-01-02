# Karna website
Explains Karna to everybody: one working day in a CA office, with three things to try.

A plain website: no build, no packages, no cookies, nothing from other servers.

| File | What it is |
|---|---|
| `index.html` | All texts |
| `site.js` | The sun, the calendar, the message, the task that asks for a proof |
| `data.js` | Dates and messages, made by the app itself. Never change it by hand |
| `style.css` | The look |
| `pictures/` | Real pages of the app with a made-up office |
| `tools/serve.mjs` | Look at it: `node tools/serve.mjs`, then http://127.0.0.1:8200 |
| `tools/check.mjs` | Tests it in Chrome: 4 widths, links, every demo |
| `tools/from-karna.mjs`, `tools/pictures.py` | New pictures, dates and messages for both sites |

The tools need the folder `Karna` beside this one, with built pages.

“Try it” opens the online demo, https://karna-demo-tvq9.onrender.com/ It runs on Render's free plan, see `docs/ONLINE-DEMO.md` in Karna. If its address changes, change it in `index.html` (twice), here and in `tools/check.mjs`.

## Still open
1. The name “Karna” is not checked for trademarks. Until then the line `robots` in `index.html` asks search engines to leave the page out.
2. A native speaker has to read the Hindi and Gujarati message. The page says so.
3. After each change of the app: do the texts still say the truth?
4. Visitors have no way to write to us yet.

Made-up people and clients only. No names of real people, offices or other products.
