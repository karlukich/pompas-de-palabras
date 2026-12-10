// Pompas de Palabras: racimo de pompas, uniones, ayudas y animaciones. Las reglas están en engine.js; el armazón (shell.js) pone el resto.
const GAME = (() => {
const HELP_MAX = { s: 3, b: 3, c: 2 }; // remover, bombilla, brújula: se rellenan cada día y al ganar
let st, root, top, field, toast, els = {}, sel = -1, hl = [], tints = [], helps, usedHelp = false, run = 0, view = { w: 360, h: 520 };
// ayudas guardadas por jugador en pompas.p.<nombre>.helps (el armazón no las conoce)
const LS = { get(k, d) { try { return JSON.parse(localStorage.getItem('pompas.' + k)) ?? d } catch { return d } }, set(k, v) { try { localStorage.setItem('pompas.' + k, JSON.stringify(v)) } catch {} } };
const today = () => { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate() };
const helpKey = () => `p.${LS.get('current', '')}.helps`;
const loadHelps = () => { const h = LS.get(helpKey(), null); return h && h.day === today() ? h : { day: today(), ...HELP_MAX } };
const saveHelps = () => { if (LS.get('current', null)) LS.set(helpKey(), helps) };
const esc = t => String(t).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const ICON = {
  s: '<path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>',
  c: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  moves: '<path d="M7 12h10M13 8l4 4-4 4"/><circle cx="5" cy="12" r="2"/>',
  queue: '<circle cx="12" cy="14" r="6"/><path d="M12 2v4M9 5l3 3 3-3"/>',
};
// la pompa: relleno translúcido, borde irisado y brillo (las defs van una vez por nivel)
const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  <radialGradient id="ppFill" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".55" stop-color="#fff" stop-opacity=".08"/><stop offset="1" stop-color="#fff" stop-opacity=".35"/></radialGradient>
  <linearGradient id="ppIri" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF9AD5"/><stop offset=".3" stop-color="#FFE38A"/><stop offset=".55" stop-color="#8BF0D8"/><stop offset=".8" stop-color="#8FB8FF"/><stop offset="1" stop-color="#D59BFF"/></linearGradient>
</defs></svg>`;
const BUBBLE = '<svg class="pp-art" viewBox="0 0 100 100" aria-hidden="true"><circle class="pp-tint" cx="50" cy="50" r="47"/><circle cx="50" cy="50" r="47" fill="url(#ppFill)"/>' +
  '<circle cx="50" cy="50" r="46" fill="none" stroke="url(#ppIri)" stroke-width="3.2"/><path d="M22 38 A30 30 0 0 1 40 20" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".85"/><circle cx="72" cy="74" r="4" fill="#fff" opacity=".6"/></svg>';

// ---------- física: las pompas caen y se apilan desde abajo, como en un tarro ----------
// Verlet sencillo: gravedad, choques círculo-círculo, paredes y suelo. Solo corre mientras algo se mueve.
const G = 2600, DT = 1 / 60;
let P = {}, fw = 355, fh = 430, base = 80, raf = 0, last = 0, quiet = 0, frames = 0;
const longestWord = t => Math.max(...t.split(/\s+/).map(w => w.length));
function radius(i) {
  const b = st.bubbles[i], k = b.words.length, jitter = .95 + .1 * ((i * 37) % 11) / 11;
  const f = k > 1 ? Math.min(1.32, 1.08 + .07 * (k - 1)) : Math.min(1.28, Math.max(.9, .9 + .03 * (longestWord(b.words[0]) - 6))); // la grande crece con su cuenta, con tope
  return base / 2 * f * jitter;
}
function sizeField() {
  fw = field.clientWidth || view.w - 10; fh = field.clientHeight || view.h - 62;
  const n = Math.min(st.cap, st.bubbles.length);
  base = Math.max(58, Math.min(128, fw / 2.6, Math.sqrt(.7 * fw * fh / n / (Math.PI / 4)) / 1.08));
}
// las nuevas entran por arriba, escalonadas, en una x sembrada
function dropIn(list) {
  const per = Math.max(1, Math.floor(fw / base));
  list.forEach((i, k) => { const r = radius(i), x = Math.max(r, Math.min(fw - r, (k % per + .5) * fw / per + ((i * 97) % 21 - 10))), y = -r - Math.floor(k / per) * base * .95 - (k % per) * 7;
    P[i] = { x, y, px: x, py: y - 3, r } });
}
function step() {
  const ids = Object.keys(P), g = G * DT * DT;
  for (const i of ids) { const p = P[i], vx = (p.x - p.px) * .975, vy = (p.y - p.py) * .975; p.px = p.x; p.py = p.y; p.x += vx; p.y += vy + g }
  for (let it = 0; it < 6; it++) {
    for (let a = 0; a < ids.length; a++) for (let b = a + 1; b < ids.length; b++) {
      const p = P[ids[a]], q = P[ids[b]], dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || .01, m = p.r + q.r - 1;
      if (d < m) { const s = (m - d) / 2 / d; p.x -= dx * s; p.y -= dy * s; q.x += dx * s; q.y += dy * s }
    }
    for (const i of ids) { const p = P[i]; p.x = Math.max(p.r, Math.min(fw - p.r, p.x)); if (p.y > fh - p.r) p.y = fh - p.r }
  }
}
const moving = () => Object.values(P).some(p => Math.abs(p.x - p.px) + Math.abs(p.y - p.py) > .12);
function paint() {
  for (const i in P) { const el = els[i], p = P[i]; if (!el) continue;
    el.style.setProperty('--d', (2 * p.r).toFixed(1) + 'px'); el.style.transform = `translate(${(p.x - p.r).toFixed(1)}px,${(p.y - p.r).toFixed(1)}px)` }
}
function frame(now) {
  raf = 0; const n = Math.max(1, Math.min(3, Math.round((now - last) / 16.7) || 1)); last = now;
  for (let k = 0; k < n; k++) step();
  paint(); quiet = moving() ? 0 : quiet + 1; frames++;
  if (quiet < 10 && frames < 420) raf = requestAnimationFrame(frame);
  else if (overflow() && base > 50) { base *= .94; kick() } // si la pila asoma por arriba, todas un poco más pequeñas
}
const overflow = () => Object.values(P).some(p => p.y - p.r < -2);
// pone la física en marcha; con movimiento reducido, todo se coloca al instante
function kick() {
  if (field.clientHeight > 50) { fw = field.clientWidth; fh = field.clientHeight } // el tablero puede cambiar de tamaño (giro, barra de ayuda)
  for (const i in P) P[i].r = radius(+i);
  if (S.reduce) { for (let t = 0; t < 8; t++) { for (let k = 0; k < 500 && (k < 30 || moving()); k++) step(); if (!overflow() || base <= 50) break; base *= .94; for (const i in P) P[i].r = radius(+i) }
    for (const i in P) { P[i].px = P[i].x; P[i].py = P[i].y } return paint() }
  frames = 0; quiet = 0; if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame) }
}
const halt = () => { if (raf && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(raf); raf = 0 };
const still = i => !P[i] || Math.abs(P[i].x - P[i].px) + Math.abs(P[i].y - P[i].py) < 6; // tocar vale si está quieta o casi

// tamaño de letra: se encoge hasta caber (hasta 3 líneas) y solo se parte por espacios
function fit(text, D, max = 18) {
  const L = longestWord(text) + .5; let best = 0;
  for (let n = 1; n <= 3; n++) best = Math.max(best, Math.min(D * .8 / (Math.max(L, Math.ceil(text.length / n)) * .56), D * .62 / (n * 1.15)));
  return Math.max(9, Math.min(max, best)).toFixed(1);
}
function label(i, D) {
  const b = st.bubbles[i], cat = st.cats[b.cat], k = b.words.length;
  if (b.lock > 0) return `<b class="pp-n">${b.lock}</b>`;
  if (k === 1) return `<span class="pp-w" style="font-size:${fit(b.words[0], D)}px">${esc(b.words[0])}</span>`;
  let text = b.words.join(', '); if (text.length > 30) text = '… ' + b.words.slice(-2).join(', ');
  return `<b class="pp-c">${st.shown.includes(b.cat) ? esc(cat.name) + ' · ' : ''}${k}/${cat.words.length}</b><span class="pp-w" style="font-size:${fit(text, D * .9, 14)}px">${esc(text)}</span>`;
}
function ariaOf(i) {
  const b = st.bubbles[i], cat = st.cats[b.cat];
  return b.lock > 0 ? `Pompa empañada: se abre tras ${b.lock} ${b.lock === 1 ? 'unión buena' : 'uniones buenas'}` : b.words.length > 1 ? `Grupo de ${b.words.length} de ${cat.words.length}: ${b.words.join(', ')}` : b.words[0];
}
function render() {
  for (const i of st.vis) {
    const b = st.bubbles[i]; if (b.gone) continue;
    let el = els[i];
    if (!el) { el = els[i] = document.createElement('button'); el.type = 'button'; el.dataset.i = i; el.style.setProperty('--tint', tints[(i * 5) % tints.length] || '#9EE7FF'); field.appendChild(el) }
    if (!P[i]) dropIn([i]);
    const D = 2 * radius(i);
    el.className = 'pp-b' + (i === sel ? ' sel' : '') + (b.lock > 0 ? ' lock' : '') + (b.words.length > 1 ? ' big' : '') + (hl.includes(i) ? ' hint' : '');
    el.setAttribute('aria-label', ariaOf(i)); el.setAttribute('aria-pressed', String(i === sel));
    el.innerHTML = BUBBLE + label(i, D);
  }
  top.innerHTML = `<div class="pp-chips">${st.done.map(c => `<span class="pp-chip done">${esc(st.cats[c].name)}</span>`).join('')}` +
    st.shown.filter(c => !st.done.includes(c)).map(c => `<span class="pp-chip">${esc(st.cats[c].name)}</span>`).join('') + '</div>' +
    [['s', 'Remover'], ['c', 'Brújula']].map(([h, t]) => `<button type="button" class="pp-help" data-h="${h}" aria-label="${t} (${helps[h]})"${helps[h] && !S.done ? '' : ' disabled'}><svg viewBox="0 0 24 24">${ICON[h]}</svg><i>${helps[h]}</i></button>`).join('');
  kick();
}
function hud() {
  const left = st.moves - st.used, wait = st.queue.length;
  S.hud({ progress: st.done.length / st.cats.length, count: `${st.done.length}/${st.cats.length}`, badge: helps.b, actionOff: !helps.b || S.done,
    meter: (wait ? `<span class="pp-wait" aria-label="${wait} pompas esperando">${'<svg viewBox="0 0 24 24">' + ICON.queue + '</svg>'}+${wait}</span>` : '') +
      `<span aria-label="Movimientos que quedan">${'<svg viewBox="0 0 24 24">' + ICON.moves + '</svg>'}${left}</span>`, low: left <= 3 });
}
function wobble(list) { for (const i of list) { const el = els[i]; if (!el) continue; el.classList.remove('wob'); void el.offsetWidth; el.classList.add('wob') } }
function sparks(p) {
  if (S.reduce || !p) return; const cols = ['#FF9AD5', '#FFE38A', '#8BF0D8', '#8FB8FF', '#fff'];
  for (let k = 0; k < 12; k++) { const s = document.createElement('i'), a = k / 12 * Math.PI * 2, r = 40 + (k % 3) * 18;
    s.className = 'pp-spark'; s.style.cssText = `left:${p.x}px;top:${p.y}px;--dx:${(Math.cos(a) * r).toFixed(0)}px;--dy:${(Math.sin(a) * r).toFixed(0)}px;background:${cols[k % 5]}`;
    field.appendChild(s); setTimeout(() => s.remove(), 700) }
}
function say(text) { toast.textContent = text; toast.classList.remove('show'); void toast.offsetWidth; toast.classList.add('show') }
// quita una pompa de la física; su elemento se va con una animación
function retire(i, cls, to) {
  const el = els[i]; delete els[i]; delete P[i]; if (!el) return;
  el.classList.add(cls); if (to) el.style.transform = `translate(${(to.x - 20).toFixed(1)}px,${(to.y - 20).toFixed(1)}px)`;
  setTimeout(() => el.remove(), 420);
}

function tap(i) {
  const b = st.bubbles[i];
  if (S.done || !b || b.gone || !b.vis || !still(i)) return;
  if (b.lock > 0) { S.sfx('bump'); S.buzz(20); wobble([i]); return S.tip(`Esta pompa se abre tras ${b.lock} ${b.lock === 1 ? 'unión buena' : 'uniones buenas'} más. Une otras primero.`) }
  if (sel < 0 || sel === i) { sel = sel === i ? -1 : i; S.sfx(sel < 0 ? 'soft' : 'tap'); S.buzz(6); return render() }
  join(sel, i);
}
function join(a, b) {
  sel = -1; hl = [];
  const r = merge(st, a, b); if (!r) return render();
  if (r.wrong) { S.sfx('bump'); S.buzz(30); render(); wobble([a, b]); S.tip('Esas dos no van juntas. Cada intento gasta un movimiento.') }
  else {
    S.stat('merges'); S.sfx(r.complete ? 'clear' : 'pop'); S.buzz(10);
    const to = P[b]; retire(a, 'gone', to);
    if (r.unlocked.length) { S.sfx('crack'); S.tip(r.unlocked.length === 1 ? '¡Una pompa se ha desempañado!' : `¡${r.unlocked.length} pompas se han desempañado!`) }
    if (r.complete) { S.stat('groups'); sparks(to); say(`«${st.cats[st.bubbles[b].cat].name}»`); retire(b, 'popped') }
    dropIn(r.added); render();
  }
  hud();
  if (r.win) {
    const spare = st.moves - st.min, stars = !st.wrong && !usedHelp ? 3 : st.wrong <= spare / 2 ? 2 : 1;
    if (!st.wrong) S.stat('clean');
    helps = { day: today(), ...HELP_MAX }; saveHelps(); // ganar rellena las ayudas
    return S.end(true, { stars, sub: st.wrong ? `${st.wrong} ${st.wrong === 1 ? 'intento fallido' : 'intentos fallidos'}. Te sobraron ${st.moves - st.used} movimientos.` : usedHelp ? '¡Sin un solo fallo! Sin usar ayudas habrían sido tres estrellas.' : '¡Sin un solo fallo!' });
  }
  if (r.lose) S.end(false, { why: 'moves', title: '¡Sin movimientos!', sub: 'No quedan movimientos para unir lo que falta. Cada fallo gasta uno: si dudas, usa la bombilla o la brújula.' });
}
// ayudas: bombilla (botón de la barra), remover y brújula (botones del tablero)
function help(h) {
  if (S.done || !helps[h]) return;
  if (h === 'b') { const p = hint(st); if (!p) return S.tip('Ahora no hay dos pompas libres del mismo grupo: espera a que se desempañe alguna.');
    hl = p; S.sfx('go'); S.tip('Las dos pompas que brillan son del mismo grupo.') }
  if (h === 'c') { const c = reveal(st); if (c == null) return; S.sfx('spin'); say(`«${st.cats[c].name}»`); S.tip(`Uno de los grupos es «${st.cats[c].name}».`) }
  if (h === 's') { reshuffle(st, rng(Date.now())); sel = -1; hl = []; P = {}; dropIn(st.vis); S.sfx('spin'); S.tip('Pompas removidas: vuelven a caer en otro orden.') }
  helps[h]--; usedHelp = true; S.stat('helps'); saveHelps(); render(); hud();
}

return {
  key: 'pompas', title: 'Pompas de Palabras', logo: 'Pompas<br>de Palabras', tagline: 'Junta las palabras que van juntas y haz estallar las pompas',
  worldLen: WORLD_LEN, dailyLevel: 140, firstTip: 'Toca una pompa y luego otra de su mismo grupo: se unen. Completa el grupo y estalla.',
  modeInfo: { facil: 'Muchos movimientos', medio: 'Más grupos', dificil: 'Pistas falsas' },
  actionLabel: 'Bombilla', actionIcon: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
  stats: [{ key: 'merges', label: 'pompas unidas' }, { key: 'groups', label: 'grupos completos' }, { key: 'clean', label: 'niveles sin fallos' }, { key: 'helps', label: 'ayudas usadas' }],
  medals: [
    { id: 'u500', name: 'Soplapompas', desc: 'Une 500 pompas', ok: s => s.merges >= 500 },
    { id: 'u5k', name: 'Pompera mayor', desc: 'Une 5.000 pompas', ok: s => s.merges >= 5000 },
    { id: 'g100', name: 'Cien grupos', desc: 'Completa 100 grupos', ok: s => s.groups >= 100 },
    { id: 'g1k', name: 'Diccionario andante', desc: 'Completa 1.000 grupos', ok: s => s.groups >= 1000 },
    { id: 'c25', name: 'Ojo fino', desc: 'Supera 25 niveles sin un fallo', ok: s => s.clean >= 25 },
  ],
  skins: [
    { id: 'arcoiris', name: 'Arcoíris', colors: ['#9EE7FF', '#FFB3D9', '#C6B6FF', '#FFE08A', '#A8F0C6', '#FFC6A8'], need: null },
    { id: 'atardecer', name: 'Atardecer', colors: ['#FFB38A', '#FF8FB1', '#FFD27A', '#E59BFF'], need: { stars: 30 } },
    { id: 'menta', name: 'Menta', colors: ['#8BF0D8', '#A8F0C6', '#9EE7FF', '#D4FFB0'], need: { stars: 100 } },
    { id: 'lavanda', name: 'Lavanda', colors: ['#C6B6FF', '#E5C2FF', '#B3C7FF', '#F5C2E7'], need: { medal: 'd7' } },
    { id: 'oceano', name: 'Océano', colors: ['#7FD3FF', '#5FB8E8', '#9EF2FF', '#7FA8FF'], need: { medal: 'w5' } },
    { id: 'oro', name: 'Oro', colors: ['#FFE08A', '#FFC85A', '#FFF0B0', '#F5B85A'], need: { medal: 'w10' } },
  ],
  introSprite: c => `<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="16" fill="${c}" fill-opacity=".45" stroke="#fff" stroke-width="2"/><path d="M10 17 a11 11 0 0 1 7 -7" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none"/></svg>`,
  build(ctx) {
    run++; st = makeLevel(ctx.level, ctx.mode, ctx.seed, ctx.daily); sel = -1; hl = []; usedHelp = false; els = {}; helps = loadHelps();
    view = { w: ctx.width > 100 ? ctx.width : 360, h: ctx.height > 100 ? ctx.height : 520 };
    ctx.el.innerHTML = '';
    root = document.createElement('div'); root.className = 'pp'; ctx.el.appendChild(root);
    top = document.createElement('div'); top.className = 'pp-top';
    field = document.createElement('div'); field.className = 'pp-field'; field.innerHTML = DEFS;
    toast = document.createElement('div'); toast.className = 'pp-toast'; toast.setAttribute('role', 'status');
    root.append(top, field, toast);
    halt(); P = {}; sizeField(); dropIn(st.vis);
    if (typeof ResizeObserver === 'function') new ResizeObserver(() => st && kick()).observe(field); // si el tablero cambia de alto, la pila se recoloca
    root.addEventListener('click', e => { const t = e.target.closest('[data-i],[data-h]'); if (!t) return; t.dataset.h ? help(t.dataset.h) : tap(+t.dataset.i) });
    tints = S.skin().colors; render(); hud();
    // en Difícil las pistas falsas llegan en el nivel 6, mucho antes que en la historia: se avisa al aparecer
    return !ctx.daily && st.spec.herrings && ctx.level >= 6 && ctx.level <= 8 ? { tip: 'En Difícil hay pistas falsas: alguna palabra parece de otro grupo y no lo es.' } : {};
  },
  action: () => help('b'), dbg: () => st, helps: () => helps, pos: () => P,
  skin(k) { tints = k.colors; for (const i in els) els[i].style.setProperty('--tint', tints[(i * 5) % tints.length]) },
  leave() { run++; halt() },
};
})();
