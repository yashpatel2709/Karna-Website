/** Takes everything on the sites that comes out of the app: pictures of the made-up office, the dates and the messages.
 *  node tools/from-karna.mjs   needs the folder Karna beside this one, with built pages. */
import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const here = path.resolve(import.meta.dirname, '..'), karna = path.resolve(here, '../Karna'), shots = path.join(here, 'tools/raw')
const { startApp, python } = await import(pathToFileURL(path.join(karna, 'frontend/e2e/app.mjs')))
mkdirSync(shots, { recursive: true })

const DATES = `
import json
from datetime import date
from karna import rules
out = {}
for work, choice in [("gst","monthly"),("gst","quarterly"),("gst","composition"),("tds","yes"),("pf_esi","yes"),("advance_tax","four")]:
    rows = rules.follows(work, choice, date(2026,4,1), None, "24", date(2027,4,1))
    out[work + ":" + choice] = sorted([[d.day.isoformat(), d.kind] for d in rows if date(2027,1,1) <= d.day <= date(2027,3,31)])
print(json.dumps(out))
`
const dates = JSON.parse(execFileSync(python, ['-X', 'utf8', '-c', DATES], { cwd: path.join(karna, 'backend') }))

const app = await startApp({ sample: true })
try {
  const { page } = app, meera = await app.as('meera')
  await meera('/backups/set', { folder: path.join(app.folder, 'other-disk'), password: 'made up for a picture' })
  for (const [who, place] of [['anita', 'office'], ['dev', 'client'], ['farah', 'office'], ['kavya', 'home'], ['neha', 'office'], ['meera', 'office']]) await (await app.as(who))('/attendance/here', { place })
  const people = await meera('/people/names'), day = (await meera('/today')).today
  for (const [who, came] of [['Anita', 566], ['Dev', 580], ['Farah', 558], ['Kavya', 600], ['Neha', 571], ['Meera', 555]]) await meera('/attendance/correct', { person_id: people.find((p) => p.name.startsWith(who)).id, day, place: who === 'Dev' ? 'client' : who === 'Kavya' ? 'home' : 'office', came, went: null, reason: 'A picture for the website' })
  const { id } = await meera('/clients', { name: 'Lotus Garden (made up)', language: 'gu' })
  const task = await meera('/tasks', { client_id: id, title: 'Loan for the new shop', due_day: '2027-01-12' })
  await meera(`/tasks/${task.id}/papers`, { names: ['Bank statement', 'Rent agreement'] })
  const { messages } = await meera(`/clients/${id}/message`)
  writeFileSync(path.join(here, 'data.js'), `/* Made by tools/from-karna.mjs out of the app itself. Don't change it by hand. */\nexport const DATES = ${JSON.stringify(dates)}\nexport const MESSAGES = ${JSON.stringify(messages, null, 1)}\n`)
  await app.enter('meera')
  const tasks = (await meera('/tasks')).tasks, late = tasks.find((x) => x.stage === 'checking') ?? tasks[0]
  const shoot = async (list, width, height, scale) => {
    await page.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: scale, mobile: false })
    for (const [name, place] of list) {
      await page.go(place)
      await page.run(() => { const s = document.createElement('style'); s.textContent = '::-webkit-scrollbar { display: none }'; document.head.append(s) })
      await new Promise((r) => setTimeout(r, 900))
      const { data } = await page.send('Page.captureScreenshot', { format: 'png' })
      writeFileSync(path.join(shots, `${name}.png`), Buffer.from(data, 'base64'))
    }
  }
  const clients = await meera('/clients'), busy = clients.find((c) => c.name.startsWith('Lotus Traders')) ?? clients[0]
  await shoot([['today', 'today'], ['board', 'tasks/look/board'], ['tasks', 'tasks'], ['task', `tasks/${late.id}`], ['client', `clients/${busy.id}`], ['papers', 'papers'], ['attendance', 'attendance'], ['fees', 'fees'], ['renewals', 'renewals'], ['dates', 'dates'], ['people', 'people'], ['hours', 'hours'], ['calendar', 'tasks/look/month'], ['reports', 'reports'], ['register', 'register']], 1280, 800, 1.5)
  await shoot([['phone-today', 'today'], ['phone-task', `tasks/${task.id}`], ['phone-attendance', 'attendance']], 390, 780, 2)
  if (page.problems.length) console.log(page.problems)
} finally { await app.stop() }
