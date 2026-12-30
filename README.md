# Karna website
Explains Karna to everybody: one working day in a CA office, with three things to try. **Still private.** The owner decides when it opens.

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

## Before it goes public
1. The name “Karna” is checked for trademarks.
2. A native speaker has read the Hindi and Gujarati message.
3. The texts still say the truth: what is tested, what is released, who checked it.
4. Somebody decides whether visitors get a way to write to us. Today there is none.
5. Take out the line `robots` in `index.html`.

Made-up people and clients only. No names of real people, offices or other products.
