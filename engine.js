// Motor de Pompas de Palabras: banco de categorías, reglas, generador y curva de dificultad, sin DOM (node test.js).
// Pompa: { cat (índice en st.cats), words: [palabras dentro], lock (uniones que faltan para abrirse; 0 = libre), gone }
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a;
  t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296 } }
// Fisher–Yates: el mismo orden en todos los navegadores (sort con azar no lo garantiza)
function shuffle(a, r) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }

// minúsculas, sin tildes ni signos, y cada palabra sin plural ni «e» final: «Trenes» y «tren» comparan igual
const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]/g, ' ').trim().split(/\s+/)
  .map(t => t.length > 3 ? t.replace(/s$/, '').replace(/e$/, '') : t).join(' ');

// Banco (palabras.js): una línea por categoría «id|Nombre|dificultad|familia|palabra, palabra~id, palabra^id…».
// ~id = la palabra también encaja en esa categoría; ^id = solo lo parece (pista falsa).
// 6º campo opcional: regla (expresión regular) para categorías abiertas como «Esconden "mar"»: toda palabra del nivel que
// la cumpla también encaja, así que no puede salir en otro grupo.
let BANK = null;
function bank() {
  if (BANK) return BANK;
  const src = typeof PALABRAS !== 'undefined' ? PALABRAS : require('./palabras.js');
  const cats = src.split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('#')).map(line => {
    const [id, name, dif, fam, list, rule] = line.split('|');
    const words = list.split(',').map(s => { const [w, ...m] = s.trim().split(/(?=[~^])/);
      return { w: w.trim(), also: m.filter(x => x[0] === '~').map(x => x.slice(1).trim()), looks: m.filter(x => x[0] === '^').map(x => x.slice(1).trim()) } });
    return { id, name, dif: +dif, fam, words, keys: new Set(words.map(x => norm(x.w))), rule: rule ? new RegExp(rule) : null };
  });
  const byId = Object.fromEntries(cats.map((c, i) => [c.id, i]));
  const herrings = [];
  cats.forEach((c, a) => c.words.forEach((x, k) => x.looks.forEach(id => herrings.push({ a, k, b: byId[id] }))));
  return BANK = { cats, byId, herrings };
}

const plain = w => w.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const ruleFits = (o, w) => !!o.rule && (o.rule.test(w.toLowerCase()) || o.rule.test(plain(w)));
// palabras de la categoría c que pueden salir junto a las categorías ids sin encajar en dos
function allowed(c, ids) {
  const { cats } = bank(), others = ids.map(i => cats[i]).filter(o => o !== c);
  return c.words.filter(x => !x.also.some(id => others.some(o => o.id === id)) && !others.some(o => o.keys.has(norm(x.w)) || ruleFits(o, x.w)));
}

// ---------- reglas (las mismas funciones usa la interfaz) ----------
// Solo se ven st.cap pompas (st.vis); las demás esperan en st.queue y caen cuando queda sitio.
const canPick = (st, i) => !!st.bubbles[i] && st.bubbles[i].vis && !st.bubbles[i].gone && st.bubbles[i].lock <= 0;
const alive = st => st.bubbles.map((_, i) => i).filter(i => !st.bubbles[i].gone);
const clone = st => ({ ...st, bubbles: st.bubbles.map(b => ({ ...b, words: b.words.slice() })), vis: st.vis.slice(), queue: st.queue.slice(), shown: st.shown.slice(), done: st.done.slice() });
// unir la pompa a con la b: cuesta un movimiento aunque no sean del mismo grupo
function merge(st, a, b) {
  if (a === b || !canPick(st, a) || !canPick(st, b) || st.used >= st.moves) return null;
  st.used++;
  const A = st.bubbles[a], B = st.bubbles[b];
  if (A.cat !== B.cat) { st.wrong++; return { wrong: true, lose: left(st) < need(st) } }
  B.words.push(...A.words); A.gone = true;
  const unlocked = alive(st).filter(i => st.bubbles[i].lock > 0 && --st.bubbles[i].lock === 0);
  const cat = st.cats[B.cat], complete = B.words.length === cat.words.length;
  if (complete) { B.gone = true; st.done.push(B.cat) }
  const win = st.done.length === st.cats.length, added = refill(st);
  return { merged: true, added, count: B.words.length, size: cat.words.length, complete, unlocked, win, lose: !win && left(st) < need(st) };
}
const won = st => st.done.length === st.cats.length;
// se pierde en cuanto los movimientos que quedan no llegan para las uniones que faltan
const left = st => st.moves - st.used, need = st => alive(st).length - (st.cats.length - st.done.length);
// rellena el tablero desde la cola. Si a la vista no queda ninguna pareja libre, cae primero una pompa de la cola que la
// forme; y si el tablero está lleno sin parejas, se deja caer una de más (hasta cap + 3) para no atascarse nunca.
function refill(st) {
  st.vis = st.vis.filter(i => !st.bubbles[i].gone);
  const added = [], drop = k => { const q = st.queue.splice(k, 1)[0]; st.bubbles[q].vis = true; st.vis.push(q); added.push(q) };
  const helper = () => { const free = st.vis.filter(i => canPick(st, i));
    return st.queue.findIndex(q => st.bubbles[q].lock <= 0 && free.some(i => st.bubbles[i].cat === st.bubbles[q].cat)) };
  while (st.queue.length && st.vis.length < st.cap) { const k = hint(st) ? 0 : helper(); drop(k > 0 ? k : 0) }
  while (st.queue.length && st.vis.length < st.cap + 3 && !hint(st)) { const k = helper(); if (k < 0) break; drop(k) }
  return added;
}
// bombilla: dos pompas libres del mismo grupo (las más llenas primero)
function hint(st) {
  const free = alive(st).filter(i => canPick(st, i)).sort((p, q) => st.bubbles[q].words.length - st.bubbles[p].words.length);
  for (const i of free) { const j = free.find(k => k !== i && st.bubbles[k].cat === st.bubbles[i].cat); if (j != null) return [i, j] }
  return null;
}
// brújula: el nombre de un grupo que aún no se conoce ni está hecho
function reveal(st) {
  const c = alive(st).map(i => st.bubbles[i].cat).find(c => !st.done.includes(c) && !st.shown.includes(c));
  if (c == null) return null; st.shown.push(c); return c;
}
// remover: las pompas a la vista vuelven a caer en otro orden
function reshuffle(st, r) { st.vis = shuffle(st.vis.slice(), r) }
// bot con la solución en la mano: une siempre dos pompas libres del mismo grupo. Devuelve los movimientos o -1.
function solve(st0) {
  const s = clone(st0);
  while (!won(s)) { const p = hint(s); if (!p) return -1; const res = merge(s, p[0], p[1]); if (!res || (res.lose && !res.win)) return -1 }
  return s.used;
}
// bot al azar (sin fallar nunca): une una pareja libre cualquiera de las que se ven. Comprueba que el orden de la cola no
// atasca a quien juega distinto que solve(). Devuelve true si gana.
function randomBot(st0, r) {
  const s = clone(st0);
  while (!won(s)) { const free = s.vis.filter(i => canPick(s, i)), pairs = [];
    free.forEach(i => free.forEach(j => i < j && s.bubbles[i].cat === s.bubbles[j].cat && pairs.push([i, j])));
    if (!pairs.length) return false; const [a, b] = pairs[Math.floor(r() * pairs.length)]; merge(s, a, b) }
  return true;
}
// estado inicial: todas en la cola (orden sembrado) y caen las primeras
function init(st) { st.bubbles.forEach(b => b.vis = false); st.queue = st.bubbles.map((_, i) => i); st.vis = []; refill(st); return st }

// ---------- generador ----------
function generate(p, seed) {
  const { cats, herrings } = bank();
  for (let tries = 0; tries < 60; tries++) {
    const r = rng(seed * 31 + tries * 7919), chosen = [], size = {}, forced = {};
    const pool = cats.map((_, i) => i).filter(i => cats[i].dif <= p.dmax);
    const sizeFor = () => p.minSize + Math.floor(r() * (p.maxSize - p.minSize + 1));
    // se puede añadir si su familia no está y todas las elegidas conservan palabras de sobra
    const fits = (add, sz) => { const ids = [...chosen, ...add];
      return add.every(i => pool.includes(i) && !chosen.includes(i)) && new Set(ids.map(i => cats[i].fam)).size === ids.length &&
        ids.every(i => allowed(cats[i], ids).length >= (size[i] || sz[i])) &&
        Object.entries(forced).every(([i, w]) => allowed(cats[i], ids).includes(w)) };
    for (const h of shuffle(herrings.slice(), r)) {
      if (Object.keys(forced).length >= p.herrings) break;
      if (forced[h.a] || chosen.length + 2 > p.groups) continue;
      const add = [h.a, h.b].filter(i => !chosen.includes(i)), sz = Object.fromEntries(add.map(i => [i, sizeFor()]));
      if (!chosen.includes(h.a) && !add.length) continue;
      if (fits(add, sz) && allowed(cats[h.a], [...chosen, ...add]).includes(cats[h.a].words[h.k])) {
        add.forEach(i => { chosen.push(i); size[i] = sz[i] }); forced[h.a] = cats[h.a].words[h.k] }
    }
    for (const i of shuffle(pool.slice(), r)) { if (chosen.length >= p.groups) break; const sz = { [i]: sizeFor() }; if (fits([i], sz)) { chosen.push(i); size[i] = sz[i] } }
    if (chosen.length < p.groups || Object.keys(forced).length < p.herrings) continue;
    const ids = chosen.slice(), level = ids.map(i => { const ok = shuffle(allowed(cats[i], ids), r), f = forced[i];
      const pick = (f ? [f, ...ok.filter(x => x !== f)] : ok).slice(0, size[i]);
      return { id: cats[i].id, name: cats[i].name, words: shuffle(pick.map(x => x.w), r), herring: f ? f.w : null } });
    shuffle(level, r);
    const bubbles = shuffle(level.flatMap((c, k) => c.words.map(w => ({ cat: k, words: [w], lock: 0, gone: false }))), r);
    const st = init({ cats: level, bubbles, cap: p.cap, vis: [], queue: [], shown: [], done: [], used: 0, wrong: 0, moves: 1e9 });
    // pompas bloqueadas: se prueba con el bot y, si se atasca, se rebajan los números
    if (p.locks) { const idx = shuffle(bubbles.map((_, i) => i), r).slice(0, p.locks);
      idx.forEach(i => bubbles[i].lock = 1 + Math.floor(r() * p.lockMax));
      init(st);
      while (solve(st) < 0) { const i = idx.find(i => bubbles[i].lock > 1); if (i == null) { idx.forEach(i => bubbles[i].lock = 0); init(st); break } bubbles[i].lock--; init(st) } }
    st.min = solve(st);
    if (st.min < 0) continue;
    st.moves = st.min + Math.max(p.extra, Math.ceil(st.min * p.slack));
    return st;
  }
  throw new Error('sin nivel válido');
}

// ---------- curva de dificultad ----------
// el mundo decide qué reglas hay (una nueva por mundo); el modo desplaza la dificultad y fija márgenes y pistas falsas
const WORLD_LEN = 30;
const CAP = 24; // pompas a la vista como mucho (el resto espera en la cola)
const MECH_AT = { basic: 0, five: 1, harder: 2, locks: 3, herrings: 4, six: 5, tight: 6, chains: 7, hardest: 8, all: 9 };
const MODE_TUNE = { facil: { off: 0, slack: .9, extra: 6, herr: 0 }, medio: { off: 20, slack: .6, extra: 4, herr: 0 }, dificil: { off: 45, slack: .4, extra: 3, herr: 1 } };
function levelSpec(l, mode = 'facil') {
  const M = MODE_TUNE[mode] || MODE_TUNE.facil, w = Math.floor((l - 1) / WORLD_LEN), boss = (l - 1) % WORLD_LEN === WORLD_LEN - 1, d = l + M.off;
  const has = m => w >= MECH_AT[m];
  if (l <= 5) return { cap: CAP, groups: 3, minSize: 4, maxSize: 4, dmax: 1, herrings: 0, locks: 0, lockMax: 0, slack: M.slack, extra: M.extra, world: w, boss };
  // las pompas bloqueadas salen siempre en su mundo y desde «todo junto»; en los de en medio, dos de cada tres niveles
  const locksOn = has('locks') && (w === MECH_AT.locks || has('all') || boss || l % 3 !== 0);
  const groups = Math.min(boss ? 12 : 10, 3 + Math.floor(d / 22) + (boss ? 2 : 0));
  return { cap: CAP, groups, minSize: 4, maxSize: has('six') ? 6 : has('five') ? 5 : 4,
    dmax: Math.min(3, 1 + (has('harder') ? 1 : 0) + (has('hardest') ? 1 : 0) + (M.herr && w >= 1 ? 1 : 0)),
    herrings: Math.min(3, (has('herrings') ? 1 + Math.floor(d / 150) : 0) + M.herr),
    locks: locksOn ? Math.min(6, 2 + Math.floor(d / 60)) : 0, lockMax: has('chains') ? 6 : 3,
    slack: M.slack * (has('tight') ? .6 : 1), extra: Math.max(2, M.extra - (has('tight') ? 2 : 0)), world: w, boss };
}
function makeLevel(l, mode, seed) { const p = levelSpec(l, mode), st = generate(p, seed); st.spec = p; return st }
if (typeof module !== 'undefined') module.exports = { rng, shuffle, norm, ruleFits, bank, allowed, canPick, alive, clone, merge, won, left, need, refill, randomBot, init, CAP, hint, reveal, reshuffle, solve, generate, levelSpec, makeLevel, WORLD_LEN, MECH_AT, MODE_TUNE };
