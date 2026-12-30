import { DATES, MESSAGES } from './data.js'

const $ = (s, from = document) => from.querySelector(s), $$ = (s, from = document) => [...from.querySelectorAll(s)]
const make = (tag, text, name) => { const e = document.createElement(tag); if (text) e.textContent = text; if (name) e.className = name; return e }

/* The sun: it rises on the left, stands high at noon and sets on the right. */
const sun = $('.sun')
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  let asked = false
  const move = () => {
    asked = false
    const first = $('#day').offsetTop - innerHeight, last = $('#close').offsetTop, way = Math.min(1, Math.max(0, (scrollY - first) / (last - first)))
    sun.style.transform = `translate(${way * innerWidth}px, ${innerHeight * (0.95 - 0.75 * Math.sin(way * Math.PI))}px) translate(-50%, -50%)`
  }
  addEventListener('scroll', () => { if (!asked) { asked = true; requestAnimationFrame(move) } }, { passive: true })
  addEventListener('resize', move)
  move()
}

/* What applies: the dates come from the rules of Karna itself. */
const KINDS = { gstr1: 'GSTR-1', gstr3b: 'GSTR-3B', pmt06: 'PMT-06', cmp08: 'CMP-08', tds_pay: 'TDS', tds_return: 'TDS return', pf_esi: 'PF, ESI', advance_tax: 'Advance tax' }
let before = new Set()
function calendar() {
  const chosen = [$('#gst').value, ...$$('#choices input:checked').map((e) => e.value)].filter(Boolean), due = new Map(), now = new Set()
  let count = 0
  for (const c of chosen) for (const [day, kind] of DATES[c]) { due.set(day, [...(due.get(day) ?? []), KINDS[kind]]); now.add(day + kind); count++ }
  $('#count').textContent = count ? `${count} last days from January to March 2027, and nobody had to type them` : 'Nothing applies, so there is nothing to do'
  $('#months').replaceChildren(...[1, 2, 3].map((m) => {
    const box = make('div', '', 'month'), list = make('ol', '', 'days')
    box.append(make('h3', new Date(2027, m - 1, 1).toLocaleDateString('en-IN', { month: 'long' })), list)
    for (let d = 1; d <= new Date(2027, m, 0).getDate(); d++) {
      const iso = `2027-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`, what = due.get(iso), li = make('li', String(d), what ? 'due' : '')
      if (d === 1) li.style.gridColumnStart = ((new Date(2027, m - 1, 1).getDay() + 6) % 7) + 1
      for (const w of what ?? []) { const b = make('b'); w.split(' ').forEach((word, i) => b.append(i ? ' ' : '', make('span', word))); li.append(b) }
      if (what && !what.every((w) => before.has(iso + Object.keys(KINDS).find((k) => KINDS[k] === w)))) li.classList.add('new')
      list.append(li)
    }
    return box
  }))
  before = now
}
$('#choices').addEventListener('change', calendar)
calendar()

/* Groups of buttons where one is pressed. */
const press = (group, chosen) => $$('button', group).forEach((b) => b.setAttribute('aria-pressed', String(b === chosen)))
const say = (b) => { press(b.parentElement, b); const m = $('#message'); m.textContent = MESSAGES[b.dataset.say]; m.lang = b.dataset.say }
$$('[data-say]').forEach((b) => b.addEventListener('click', () => say(b)))
say($('[data-say=gu]'))
$$('[data-show]').forEach((b) => b.addEventListener('click', () => { press(b.parentElement, b); $('#shown').src = `pictures/${b.dataset.show}.webp`; $('#shown').alt = `The page ${b.textContent} in Karna, with made-up clients` }))

/* The task: the same steps and the same refusals as in Karna. */
const WAY = ['In work', 'CA checks', 'Ready to file', 'Filed, proof missing', 'Done']
let at, log
const wrote = (text) => log.unshift(text)
const button = (text, go, main) => { const b = make('button', text, `button${main ? ' main' : ''}`); b.type = 'button'; b.addEventListener('click', go); return b }
const row = (...all) => { const p = make('div', '', 'buttons'); p.append(...all); return p }
function draw(focus = true) {
  $('#way').replaceChildren(...WAY.map((w, i) => { const li = make('li', w, i < at ? 'past' : i === at ? (at === 4 ? 'end' : 'now') : ''); if (i === at) li.setAttribute('aria-current', 'step'); return li }))
  $('#log').replaceChildren(...log.map((l) => make('li', l)))
  const box = $('#step')
  const next = (to, text) => () => { at = to; wrote(text); draw() }
  if (at === 0) box.replaceChildren(make('p', 'You are Dev, article assistant. The figures are in.'), row(button('Please check', next(1, 'Dev asked for a check'), true), button('Just say it’s done', () => refuse('Nobody finishes a return without a check. First somebody else has to look at it.'))))
  if (at === 1) box.replaceChildren(make('p', 'Now you are Farah, the checker. Dev can’t say yes to his own work.'), row(button('Yes, may be filed', next(2, 'Farah said yes'), true), button('Send back', next(0, 'Farah sent it back: “One bill is missing”'))))
  if (at === 2) box.replaceChildren(make('p', 'You are Dev again. You file it on the government’s portal, not here.'), row(button('I have filed it', next(3, 'Dev filed it on the portal'), true)))
  if (at === 3) proof(box)
  if (at === 4) box.replaceChildren(make('p', 'Done, and everybody can see why. In a year, too.'), row(button('Begin again', () => { begin(); draw() })))
  if (focus) $('button, input', box)?.focus({ preventScroll: true })
}
function refuse(text) { const box = $('#step'); $('.no', box)?.remove(); const p = make('p', text, 'no'); p.setAttribute('role', 'alert'); box.append(p) }
function proof(box) {
  const field = (text, hint) => { const l = make('label', text), i = make('input'); i.maxLength = 60; i.placeholder = hint; i.autocomplete = 'off'; l.append(i); return [l, i] }
  const [label, input] = field('Number from the portal (ARN)', 'For example AA240127000001Z'), form = make('form'), send = button('Add the proof', () => {}, true)
  send.type = 'submit'
  form.append(label, row(send, button('I have no number', reason)))
  form.addEventListener('submit', (e) => {
    e.preventDefault()
    const n = input.value.trim().toUpperCase()
    if (!n) return refuse('Without a number it isn’t done.')
    if (!/^[A-Z]{2}[0-9A-Z]{13}$/.test(n) && input.dataset.sure !== n) { input.dataset.sure = n; send.textContent = 'Yes, it is right'; return refuse('This number looks unusual. Is it right? Your name will stand beside it.') }
    at = 4; wrote(`Dev added the proof: ${n}`); draw()
  })
  box.replaceChildren(make('p', 'The portal gave you a number. Karna wants to see it.'), form)
  function reason() {
    const [l, i] = field('Why is there no proof?', ''), f = make('form'), go = button('Finish without a proof', () => {}, true)
    go.type = 'submit'; f.append(l, row(go, button('Back', () => draw())))
    f.addEventListener('submit', (e) => { e.preventDefault(); if (i.value.trim().length < 3) return refuse('A reason is needed. It stays in the history.'); at = 4; wrote(`Farah finished it without a proof: “${i.value.trim()}”`); draw() })
    box.replaceChildren(make('p', 'Then only a checker or a partner can end it, with a reason. So you are Farah now.'), f); i.focus()
  }
}
function begin() { at = 0; log = ['Karna made the task on 1 January 2027'] }
begin()
draw(false)
