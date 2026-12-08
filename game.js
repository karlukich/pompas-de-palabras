// Pompas de Palabras: racimo de pompas, uniones, ayudas y animaciones. Las reglas están en engine.js; el armazón (shell.js) pone el resto.
const GAME = (() => {
const HELP_MAX = { s: 3, b: 3, c: 2 }; // remover, bombilla, brújula: se rellenan cada día y al ganar
let st, root, top, scroll, sky, toast, els = {}, pos = {}, sel = -1, hl = [], tints = [], helps, usedHelp = false, run = 0, view = { w: 360, h: 520 };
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
};
// la pompa: relleno translúcido, borde irisado y brillo (las defs van una vez por nivel)
const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  <radialGradient id="ppFill" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".55" stop-color="#fff" stop-opacity=".08"/><stop offset="1" stop-color="#fff" stop-opacity=".35"/></radialGradient>
  <linearGradient id="ppIri" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF9AD5"/><stop offset=".3" stop-color="#FFE38A"/><stop offset=".55" stop-color="#8BF0D8"/><stop offset=".8" stop-color="#8FB8FF"/><stop offset="1" stop-color="#D59BFF"/></linearGradient>
</defs></svg>`;
const BUBBLE = '<svg class="pp-art" viewBox="0 0 100 100" aria-hidden="true"><circle class="pp-tint" cx="50" cy="50" r="47"/><circle cx="50" cy="50" r="47" fill="url(#ppFill)"/>' +
  '<circle cx="50" cy="50" r="46" fill="none" stroke="url(#ppIri)" stroke-width="3.2"/><path d="M22 38 A30 30 0 0 1 40 20" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".85"/><circle cx="72" cy="74" r="4" fill="#fff" opacity=".6"/></svg>';

// ---------- colocación: racimo en filas alternas (como un panal), con huecos hasta que estalla un grupo ----------
function layout() {
  const W = Math.max(260, view.w - 10), C = Math.max(3, Math.min(7, Math.floor(W / 100))), cell = W / C, rowH = cell * .84;
  pos = {}; let k = 0, row = 0;
  while (k < st.order.length) {
    const odd = row % 2, n = C - odd;
    for (let c = 0; c < n && k < st.order.length; c++, k++) { const i = st.order[k], j = (i * 37) % 11 / 11; // tamaño un poco distinto en cada pompa
      pos[i] = { x: 5 + cell * (c + .5 + odd * .5), y: rowH * (row + .5) + 14, d: cell * (.86 + .1 * j) } }
    row++;
  }
  const h = rowH * row + 28, free = Math.max(0, (scroll.clientHeight || view.h - 56) - h - 2);
  for (const i in pos) pos[i].y += free / 2; // si cabe, el racimo queda centrado
  return h + free;
}
// tamaño de letra para que el texto quepa en la pompa (hasta 3 líneas); las palabras largas se pueden partir por sílabas
const soft = w => w.length > 9 ? w.replace(/([aeiouáéíóú])(?=[bcdfghjklmnñpqrstvwxyz][aeiouáéíóú])/gi, '$1\u00AD') : w;
// las palabras largas solo se parten si, enteras, quedarían en letra demasiado pequeña
const whole = (text, D) => D * .74 / ((Math.max(...text.split(/\s+/).map(w => w.length)) + 1) * .56) >= 12.5;
function fit(text, D) {
  const cut = !whole(text, D), longest = Math.max(...text.split(/\s+/).map(w => (cut ? Math.max(...soft(w).split('\u00AD').map(s => s.length)) : w.length) + 1));
  let best = 0;
  for (let n = 1; n <= 3; n++) best = Math.max(best, Math.min(D * .74 / (Math.max(longest, Math.ceil(text.length / n)) * .56), D * .6 / (n * 1.18)));
  return Math.max(11, Math.min(18, best)).toFixed(1);
}
function label(i, D) {
  const b = st.bubbles[i], cat = st.cats[b.cat], k = b.words.length;
  if (b.lock > 0) return `<b class="pp-n">${b.lock}</b>`;
  if (k === 1) return `<span class="pp-w" style="font-size:${fit(b.words[0], D)}px">${whole(b.words[0], D) ? esc(b.words[0]) : esc(b.words[0]).split(' ').map(soft).join(' ')}</span>`;
  let text = b.words.join(', '); if (text.length > 34) text = '… ' + b.words.slice(-2).join(', ');
  return `<b class="pp-c">${st.shown.includes(b.cat) ? esc(cat.name) + ' · ' : ''}${k}/${cat.words.length}</b><span class="pp-w" style="font-size:${Math.min(15, fit(text, D * .9))}px">${esc(text)}</span>`;
}
function ariaOf(i) {
  const b = st.bubbles[i], cat = st.cats[b.cat];
  return b.lock > 0 ? `Pompa empañada: se abre tras ${b.lock} ${b.lock === 1 ? 'unión' : 'uniones'}` : b.words.length > 1 ? `Grupo de ${b.words.length} de ${cat.words.length}: ${b.words.join(', ')}` : b.words[0];
}
function render() {
  sky.style.height = layout() + 'px';
  for (const i of st.order) {
    const b = st.bubbles[i]; if (b.gone) continue;
    let el = els[i];
    if (!el) { el = els[i] = document.createElement('button'); el.type = 'button'; el.dataset.i = i; sky.appendChild(el) }
    const k = Math.min(5, b.words.length) - 1, p = pos[i], D = p.d * (1 + .12 * k), y = p.y - 5 * k; // las grandes flotan un poco más arriba
    el.className = 'pp-b' + (i === sel ? ' sel' : '') + (b.lock > 0 ? ' lock' : '') + (k ? ' big' : '') + (hl.includes(i) ? ' hint' : '');
    el.style.cssText = `--d:${D.toFixed(1)}px;--tint:${tints[(i * 5) % tints.length] || '#9EE7FF'};transform:translate(${(p.x - D / 2).toFixed(1)}px,${(y - D / 2).toFixed(1)}px)`;
    el.setAttribute('aria-label', ariaOf(i)); el.setAttribute('aria-pressed', String(i === sel));
    el.innerHTML = BUBBLE + label(i, D);
  }
  top.innerHTML = `<div class="pp-chips">${st.done.map(c => `<span class="pp-chip done">${esc(st.cats[c].name)}</span>`).join('')}` +
    st.shown.filter(c => !st.done.includes(c)).map(c => `<span class="pp-chip">${esc(st.cats[c].name)}</span>`).join('') + '</div>' +
    [['s', 'Remover'], ['c', 'Brújula']].map(([h, t]) => `<button type="button" class="pp-help" data-h="${h}" aria-label="${t} (${helps[h]})"${helps[h] && !S.done ? '' : ' disabled'}><svg viewBox="0 0 24 24">${ICON[h]}</svg><i>${helps[h]}</i></button>`).join('');
}
function hud() {
  const left = st.moves - st.used;
  S.hud({ progress: st.done.length / st.cats.length, count: `${st.done.length}/${st.cats.length}`, badge: helps.b, actionOff: !helps.b || S.done,
    meter: `<span aria-label="Movimientos que quedan">${'<svg viewBox="0 0 24 24">' + ICON.moves + '</svg>'}${left}</span>`, low: left <= 3 });
}
function wobble(list) { for (const i of list) { const el = els[i]; if (!el) continue; el.classList.remove('wob'); void el.offsetWidth; el.classList.add('wob') } }
function sparks(i) {
  if (S.reduce) return; const p = pos[i], cols = ['#FF9AD5', '#FFE38A', '#8BF0D8', '#8FB8FF', '#fff'];
  for (let k = 0; k < 12; k++) { const s = document.createElement('i'), a = k / 12 * Math.PI * 2, r = 40 + (k % 3) * 18;
    s.className = 'pp-spark'; s.style.cssText = `left:${p.x}px;top:${p.y}px;--dx:${(Math.cos(a) * r).toFixed(0)}px;--dy:${(Math.sin(a) * r).toFixed(0)}px;background:${cols[k % 5]}`;
    sky.appendChild(s); setTimeout(() => s.remove(), 700) }
}
function say(text) { toast.textContent = text; toast.classList.remove('show'); void toast.offsetWidth; toast.classList.add('show') }

function tap(i) {
  const b = st.bubbles[i];
  if (S.done || !b || b.gone) return;
  if (b.lock > 0) { S.sfx('bump'); S.buzz(20); wobble([i]); return S.tip(`Esta pompa se abre tras ${b.lock} ${b.lock === 1 ? 'unión' : 'uniones'} más.`) }
  if (sel < 0 || sel === i) { sel = sel === i ? -1 : i; S.sfx(sel < 0 ? 'soft' : 'tap'); S.buzz(6); return render() }
  join(sel, i);
}
function join(a, b) {
  sel = -1; hl = [];
  const r = merge(st, a, b); if (!r) return render();
  if (r.wrong) { S.sfx('bump'); S.buzz(30); S.stat('misses'); render(); wobble([a, b]); S.tip('Esas dos no van juntas. Cada intento gasta un movimiento.') }
  else {
    S.stat('merges'); S.sfx(r.complete ? 'clear' : 'pop'); S.buzz(10);
    const ea = els[a], to = pos[b]; delete els[a];
    if (ea) { ea.classList.add('gone'); ea.style.transform = `translate(${to.x - 20}px,${to.y - 20}px) scale(.3)`; setTimeout(() => ea.remove(), 320) }
    if (r.unlocked.length) { S.sfx('crack'); S.tip(r.unlocked.length === 1 ? '¡Una pompa se ha desempañado!' : `¡${r.unlocked.length} pompas se han desempañado!`) }
    if (r.complete) {
      const eb = els[b], me = run; S.stat('groups'); sparks(b); say(`«${st.cats[st.bubbles[b].cat].name}»`);
      if (eb) { eb.classList.add('popped'); delete els[b] }
      render();
      setTimeout(() => { if (me !== run) return; if (eb) eb.remove(); compact(st); render() }, S.reduce ? 0 : 420);
    } else render();
  }
  hud();
  if (r.win) {
    const spare = st.moves - st.min, stars = !st.wrong && !usedHelp ? 3 : st.wrong <= spare / 2 ? 2 : 1;
    if (!st.wrong) S.stat('clean');
    helps = { day: today(), ...HELP_MAX }; saveHelps(); // ganar rellena las ayudas
    return S.end(true, { stars, sub: st.wrong ? `${st.wrong} ${st.wrong === 1 ? 'intento fallido' : 'intentos fallidos'}. Te sobraron ${st.moves - st.used} movimientos.` : '¡Sin un solo fallo!' });
  }
  if (r.lose) S.end(false, { why: 'moves', title: '¡Sin movimientos!', sub: 'No quedan movimientos para unir lo que falta. Fíjate bien antes de juntar dos pompas.' });
}
// ayudas: bombilla (botón de la barra), remover y brújula (botones del tablero)
function help(h) {
  if (S.done || !helps[h]) return;
  if (h === 'b') { const p = hint(st); if (!p) return S.tip('Ahora no hay dos pompas libres del mismo grupo: espera a que se desempañe alguna.');
    hl = p; render(); S.sfx('go'); const el = els[p[0]]; el && el.scrollIntoView && el.scrollIntoView({ block: 'center', behavior: S.reduce ? 'auto' : 'smooth' });
    S.tip('Las dos pompas que brillan son del mismo grupo.') }
  if (h === 'c') { const c = reveal(st); if (c == null) return; S.sfx('spin'); say(`«${st.cats[c].name}»`); S.tip(`Uno de los grupos es «${st.cats[c].name}».`) }
  if (h === 's') { reshuffle(st, rng(Date.now())); sel = -1; S.sfx('spin'); S.tip('Pompas removidas: mira el racimo con ojos nuevos.') }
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
    run++; st = makeLevel(ctx.level, ctx.mode, ctx.seed); sel = -1; hl = []; usedHelp = false; els = {}; helps = loadHelps();
    view = { w: ctx.width > 100 ? ctx.width : 360, h: ctx.height > 100 ? ctx.height : 520 };
    ctx.el.innerHTML = '';
    root = document.createElement('div'); root.className = 'pp'; ctx.el.appendChild(root);
    top = document.createElement('div'); top.className = 'pp-top';
    scroll = document.createElement('div'); scroll.className = 'pp-scroll';
    sky = document.createElement('div'); sky.className = 'pp-sky'; sky.innerHTML = DEFS;
    toast = document.createElement('div'); toast.className = 'pp-toast'; toast.setAttribute('role', 'status');
    scroll.appendChild(sky); root.append(top, scroll, toast);
    root.addEventListener('click', e => { const t = e.target.closest('[data-i],[data-h]'); if (!t) return; t.dataset.h ? help(t.dataset.h) : tap(+t.dataset.i) });
    tints = S.skin().colors; render(); hud();
    return {};
  },
  action: () => help('b'), dbg: () => st, helps: () => helps,
  skin(k) { tints = k.colors; if (st && sky) render() },
  leave() { run++ },
};
})();
