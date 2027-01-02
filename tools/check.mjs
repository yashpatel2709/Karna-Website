/** Opens the site in Chrome, presses every demo and looks for faults:  node tools/check.mjs [folder for pictures]   Needs the folder Karna beside this one. */
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { serve } from './serve.mjs'

const { openBrowser } = await import(pathToFileURL(path.resolve(import.meta.dirname, '../../Karna/frontend/e2e/browser.mjs')))
const pictures = process.argv[2], work = mkdtempSync(path.join(os.tmpdir(), 'site-')), server = await serve(0), origin = `http://127.0.0.1:${server.address().port}`
const { page, close } = await openBrowser(work, origin)
const press = (text) => page.run((text) => { const b = [...document.querySelectorAll('button')].find((b) => b.innerText.trim() === text); if (!b) throw new Error(`no button ${text}`); b.click() }, text)
const type = (text) => page.run((text) => { document.querySelector('#step input').value = text }, text)
const has = async (text) => assert.ok((await page.text()).includes(text), `missing: ${text}`)
try {
  await page.go('')
  for (const width of [360, 768, 1280, 1920]) {
    await page.size(width, 900)
    const faults = await page.run(async () => {
      for (const i of document.images) { i.loading = 'eager'; await i.decode().catch(() => {}) }
      const bad = [...document.images].filter((i) => !i.naturalWidth).map((i) => `picture ${i.src}`)
      if (document.documentElement.scrollWidth > innerWidth) bad.push(`too wide: ${document.documentElement.scrollWidth}`)
      for (const a of document.querySelectorAll('a[href^="#"]')) if (!document.querySelector(a.getAttribute('href'))) bad.push(`dead link ${a.href}`)
      for (const b of [...document.querySelectorAll('button, select, .button, .tick, summary, nav a')].filter((e) => e.getClientRects().length)) if (b.getBoundingClientRect().height < 44) bad.push(`small: ${b.outerHTML.slice(0, 70)}`)
      if (document.querySelectorAll('h1').length !== 1) bad.push('not one h1')
      return bad
    })
    assert.deepEqual(faults, [], String(width))
    if (pictures) {
      mkdirSync(pictures, { recursive: true })
      const height = await page.run(() => document.documentElement.scrollHeight)
      for (let y = 0, n = 0; y < height; y += 900, n++) {
        if (width !== 360 && width !== 1280) break
        await page.run((y) => scrollTo({ top: y, behavior: 'instant' }), y)
        await new Promise((r) => setTimeout(r, 250))
        writeFileSync(path.join(pictures, `${width}-${String(n).padStart(2, '0')}.png`), Buffer.from((await page.send('Page.captureScreenshot', { format: 'png' })).data, 'base64'))
      }
    }
  }
  assert.deepEqual(await page.run(() => [...document.querySelectorAll('a[href^="http"]')].map((a) => a.href)), ['https://karna-demo-tvq9.onrender.com/', 'https://karna-demo-tvq9.onrender.com/']) // the online demo, and no other website
  await has('10 last days')
  await page.run(() => { const s = document.querySelector('#gst'); s.value = 'gst:composition'; s.dispatchEvent(new Event('change', { bubbles: true })) })
  await has('5 last days')
  await press('English'); await has('For Lotus Garden (made up) we still need these papers')
  for (const text of ['Client', 'Renewals', 'Fees', 'Attendance', 'Board']) { await press(text); assert.ok(await page.run(async () => { const i = document.querySelector('#shown'); await i.decode(); return i.naturalWidth > 0 })) }
  await press('Just say it’s done'); await has('Nobody finishes a return without a check')
  await press('Please check'); await press('Send back'); await press('Please check'); await press('Yes, may be filed'); await press('I have filed it')
  await press('Add the proof'); await has('Without a number it isn’t done')
  await type('123'); await press('Add the proof'); await has('looks unusual')
  await type('AA240127000001Z'); await press('Yes, it is right'); await has('Dev added the proof: AA240127000001Z')
  await press('Begin again'); await press('Please check'); await press('Yes, may be filed'); await press('I have filed it'); await press('I have no number'); await press('Finish without a proof'); await has('A reason is needed')
  await type('Portal was down <b>'); await press('Finish without a proof'); await has('“Portal was down <b>”')
  assert.deepEqual(page.problems, [])
  console.log('Everything works: 4 widths, links, pictures, calendar, languages, task.')
} finally { await close(); server.close(); rmSync(work, { recursive: true, force: true, maxRetries: 20, retryDelay: 250 }) }
