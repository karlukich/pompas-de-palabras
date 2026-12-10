// node test.js: el banco cumple tamaño, tildes y no tiene ambigüedades sin marcar; los niveles 1-300 de los tres modos
// (y el sin fin y el diario) son válidos, sin palabras que encajen en dos grupos, sin repetidas, y el bot los gana.
const E = require('./engine.js');
let maxB = 0, bots = 0, stuck = 0, fails = 0, count = 0, worst = 0, worstAt = '';
const chk = (c, m) => { if (!c) { fails++; if (fails < 60) console.log('FALLO', m) } };
const { cats, byId } = E.bank(), ids = new Set(cats.map(c => c.id));

// ---------- banco ----------
chk(cats.length >= 220, 'al menos 220 categorías: ' + cats.length);
chk(ids.size === cats.length, 'ids únicos');
const STOP = new Set('de del la el los las un una uno y en con por que al se su sin mi es lo ni no como ma ser estar mas'.split(' '));
const NOACC = 'cancion limon melon jamon avion camion raton corazon arbol musica pelicula mexico peru panama cafe sofa tiburon leon cancer platano sandia pantalon boton jabon salmon atun pinguino aguila buho arcoiris oceano pacifico atlantico indico lapiz marmol angel dragon murcielago pajaro telefono rinoceronte hipopotamo pajaros futbol tenis golf esqui padel balon arbitro jirafa cesped sarten azucar organo pulmon rinon higado estomago pancreas femur tibia musculo iman rubi opalo ambar platano melocoton limonada cafe te galeon carabela bufalo canada japon paris berlin bogota mexico cadiz malaga leon aragon andalucia cataluna catalan ingles frances aleman portugues japones arabe espana montana senora una muneca lena panuelo ano sueno'.split(' ')
  .filter(w => !['tenis', 'golf', 'jirafa', 'tibia', 'rinoceronte', 'limonada', 'carabela', 'una'].includes(w)); // estas no llevan tilde
const NOACC_SET = new Set(NOACC);
let accented = 0;
for (const c of cats) {
  chk(c.words.length >= 6 && c.words.length <= 10, `${c.id}: entre 6 y 10 palabras (${c.words.length})`);
  chk([1, 2, 3].includes(c.dif) && c.fam && c.name, `${c.id}: dificultad, familia y nombre`);
  chk(new Set(c.words.map(x => E.norm(x.w))).size === c.words.length, `${c.id}: palabras repetidas`);
  for (const x of c.words) {
    chk(x.w.length >= 2 && x.w.length <= 26, `${c.id}: «${x.w}» demasiado larga`);
    chk(!/[Ã�]/.test(x.w + c.name), `${c.id}: codificación rota en «${x.w}»`);
    chk(!/[^\s]+[cs]ion$/i.test(x.w), `${c.id}: falta la tilde en «${x.w}»`);
    for (const t of x.w.toLowerCase().split(/\s+/)) chk(!NOACC_SET.has(t), `${c.id}: falta la tilde en «${x.w}»`);
    if (/[áéíóúüñ]/i.test(x.w)) accented++;
    for (const id of [...x.also, ...x.looks]) chk(ids.has(id) && id !== c.id, `${c.id}: «${x.w}» marca una categoría que no existe: ${id}`);
  }
}
chk(accented >= 400, 'muchas palabras con tilde o eñe: ' + accented);
// pelusa de ambigüedad: una palabra de varias que contiene una palabra (o el nombre) de otra categoría tiene que estar marcada
let lint = 0;
for (const a of cats) for (const b of cats) {
  if (a.fam === b.fam) continue;
  const bn = E.norm(b.name.replace(/[…«»]/g, ''));
  for (const x of a.words) {
    if (b.rule || b.keys.has(E.norm(x.w)) || x.also.includes(b.id) || x.looks.includes(b.id)) continue;
    const all = E.norm(x.w).split(' '), toks = all.filter(t => t.length >= 3 && !STOP.has(t));
    if (toks.some(t => (all.length > 1 && b.keys.has(t)) || t === bn)) { lint++; chk(false, `sin marcar: «${x.w}» (${a.id}) recuerda a ${b.id}`) }
  }
}

// ---------- niveles ----------
function valid(st, tag) {
  count++; maxB = Math.max(maxB, st.bubbles.length);
  const lv = st.cats.map(c => byId[c.id]);
  chk(new Set(lv.map(i => cats[i].fam)).size === lv.length, 'familias distintas ' + tag);
  const all = st.cats.flatMap(c => c.words.map(E.norm));
  chk(new Set(all).size === all.length, 'palabras repetidas ' + tag);
  st.cats.forEach((c, k) => {
    const cat = cats[lv[k]];
    chk(c.words.length >= 4 && c.words.length <= Math.max(4, st.spec.maxSize), `tamaño del grupo ${tag}`);
    for (const w of c.words) {
      const x = cat.words.find(y => y.w === w);
      chk(x, `«${w}» no es de ${cat.id} ${tag}`); if (!x) continue;
      chk(!x.also.some(id => st.cats.some(o => o.id === id)), `«${w}» también encaja en otro grupo ${tag}`);
      chk(!lv.some((i, j) => j !== k && (cats[i].keys.has(E.norm(w)) || E.ruleFits(cats[i], w))), `«${w}» está en dos grupos ${tag}`);
    }
  });
  chk(st.bubbles.length === all.length && st.bubbles.every(b => b.words.length === 1), 'una pompa por palabra ' + tag);
  const min = st.cats.reduce((s, c) => s + c.words.length - 1, 0);
  chk(st.min === min && E.solve(st) === min && st.moves > min, `el bot gana dentro de los movimientos ${tag} (${st.min}/${st.moves})`);
  // solo se ve lo que cabe; siempre hay una pareja a la vista; y bots que eligen parejas al azar tampoco se atascan
  chk(st.vis.length === Math.min(st.cap, st.bubbles.length) && E.hint(st), 'a la vista: CAP pompas con alguna pareja ' + tag);
  for (let k = 0; k < 3; k++) { bots++; if (!E.randomBot(st, E.rng(count * 7 + k))) { stuck++; chk(false, 'bot al azar atascado ' + tag) } }
  if (st.spec.locks) chk(st.bubbles.some(b => b.lock > 0), 'pompas bloqueadas ' + tag);
  if (st.spec.herrings) chk(st.cats.filter(c => c.herring && cats[byId[c.id]].words.find(x => x.w === c.herring).looks.some(id => st.cats.some(o => o.id === id))).length >= st.spec.herrings, 'pistas falsas ' + tag);
}
function make(l, mode, seed, tag) {
  const t = Date.now(), st = E.makeLevel(l, mode, seed), ms = Date.now() - t;
  if (ms > worst) { worst = ms; worstAt = tag }
  valid(st, tag); return st;
}
const MODES = ['facil', 'medio', 'dificil'];
for (const mode of MODES) for (let l = 1; l <= 300; l++) make(l, mode, l * 7919, `${mode} ${l}`);
for (const mode of MODES) for (const l of [301, 317, 330, 360, 450, 999, 2000, 5000]) make(l, mode, l * 7919, `${mode} ${l}`);
for (let k = 0; k < 30; k++) make(140, 'medio', 20260101 + k * 37, 'diario ' + k); // el diario usa la fecha como semilla
// nada de repetir categoría en niveles cercanos: 1-300 de cada modo y 60 retos diarios seguidos
const gap = (list, tag) => { const last = {}; let min = 1e9;
  list.forEach((ids, k) => ids.forEach(id => { if (id in last) min = Math.min(min, k - last[id]); last[id] = k })); chk(min > 8, `${tag}: categoría repetida a ${min} niveles`); return min };
const gaps = MODES.map(m => gap(Array.from({ length: 300 }, (_, i) => E.makeLevel(i + 1, m, (i + 1) * 7919).cats.map(c => c.id)), m));
{ const d = new Date(2026, 11, 1), days = []; for (let k = 0; k < 60; k++) { days.push(d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate()); d.setDate(d.getDate() + 1) }
  gaps.push(gap(days.map(s => E.makeLevel(140, 'medio', s, true).cats.map(c => c.id)), 'diario')) }
for (const mode of MODES) for (let l = 1; l <= 5; l++) { const s = E.makeLevel(l, mode, l * 7919); chk(s.cats.length === 3 && s.cats.every(c => c.words.length === 4), `niveles 1-5: 3 grupos de 4 (${mode} ${l})`) }
for (const l of [1, 77, 140, 299]) chk(JSON.stringify(E.makeLevel(l, 'medio', l * 7919)) === JSON.stringify(E.makeLevel(l, 'medio', l * 7919)), 'determinista ' + l);
for (const m of MODES) for (let w = 0; w < 10; w++) { const b = (w + 1) * 30; chk(E.levelSpec(b, m).groups >= E.levelSpec(b - 1, m).groups, `el jefe no es más pequeño ${m} ${b}`) }
chk(E.levelSpec(300, 'facil').groups >= 8 && E.levelSpec(300, 'facil').groups <= 12, 'crece hasta 8-12 grupos');

// ---------- reglas ----------
{ const s = E.makeLevel(1, 'facil', 7919), a = 0, b = s.bubbles.findIndex(x => x.cat !== s.bubbles[0].cat);
  const r = E.merge(s, a, b); chk(r.wrong && s.used === 1 && !s.bubbles[a].gone, 'unión equivocada: gasta un movimiento');
  const j = s.bubbles.findIndex((x, k) => k > 0 && x.cat === s.bubbles[0].cat), r2 = E.merge(s, 0, j);
  chk(r2.merged && r2.count === 2 && r2.size === 4 && s.bubbles[0].gone && s.bubbles[j].words.length === 2, 'unión buena: pompa de 2/4');
}
// cola: con un nivel grande solo se ven CAP pompas; al unir, cae una de la cola
{ const s = E.makeLevel(150, 'medio', 150 * 7919), n0 = s.queue.length, p = E.hint(s);
  chk(s.vis.length === E.CAP && n0 === s.bubbles.length - E.CAP && s.queue.every(q => !E.canPick(s, q)), 'cola: CAP a la vista y el resto esperando');
  const r = E.merge(s, p[0], p[1]); chk(r.added.length >= 1 && s.queue.length === n0 - r.added.length && r.added.every(q => s.vis.includes(q)), 'al unir cae una pompa de la cola') }
{ const s = E.makeLevel(1, 'facil', 7919); let r; const k = s.bubbles.findIndex(x => x.cat !== s.bubbles[0].cat);
  while (!(r = E.merge(s, 0, k)).lose); chk(E.left(s) < E.need(s) && E.left(s) === E.need(s) - 1, 'sin movimientos para acabar se pierde') }
{ const s = E.makeLevel(1, 'facil', 7919), ids0 = s.bubbles.map((_, i) => i).filter(i => s.bubbles[i].cat === s.bubbles[0].cat); let r;
  for (let n = 1; n < ids0.length; n++) r = E.merge(s, ids0[n - 1], ids0[n]);
  chk(r.complete && s.done.length === 1 && ids0.every(i => s.bubbles[i].gone), 'grupo completo: estalla') }
{ const s = E.makeLevel(1, 'facil', 7919), p = E.hint(s); chk(p && s.bubbles[p[0]].cat === s.bubbles[p[1]].cat, 'bombilla: dos del mismo grupo');
  const c = E.reveal(s); chk(c != null && s.shown.includes(c), 'brújula: un nombre'); const before = s.vis.join();
  E.reshuffle(s, E.rng(5)); chk(s.vis.slice().sort((a, b) => a - b).join() === before.split(',').map(Number).sort((a, b) => a - b).join() && s.vis.join() !== before, 'remover: las mismas pompas, otro orden') }

// ---------- una regla nueva por mundo ----------
const lv = (l, m = 'facil') => E.makeLevel(l, m, l * 7919), W = w => Array.from({ length: 30 }, (_, i) => lv(w * 30 + 1 + i));
const any = (w, f) => W(w).some(f), none = (w, f) => !W(w).some(f);
chk(none(0, s => s.cats.some(c => c.words.length > 4)) && any(1, s => s.cats.some(c => c.words.length === 5)), 'mundo 2: grupos de 5');
chk(none(1, s => s.cats.some(c => cats[byId[c.id]].dif > 1)) && any(2, s => s.cats.some(c => cats[byId[c.id]].dif === 2)), 'mundo 3: categorías más difíciles');
{ const s = lv(91), i = s.bubbles.findIndex(b => b.lock > 0);
  chk(none(2, s => s.bubbles.some(b => b.lock)) && i >= 0 && !E.canPick(s, i), 'mundo 4: pompas bloqueadas no se tocan');
  const n = s.bubbles[i].lock, t = E.clone(s); let merges = 0;
  while (t.bubbles[i].lock > 0) { const p = E.hint(t); E.merge(t, p[0], p[1]); merges++ }
  chk(merges === n && E.canPick(t, i), 'mundo 4: se abren tras N uniones') }
chk(none(3, s => s.cats.some(c => c.herring)) && W(4).every(s => s.cats.some(c => c.herring)), 'mundo 5: pistas falsas');
chk(none(4, s => s.cats.some(c => c.words.length > 5)) && any(5, s => s.cats.some(c => c.words.length === 6)), 'mundo 6: grupos de 6');
{ const sl = w => W(w).reduce((a, s) => a + (s.moves - s.min) / s.min, 0) / 30; chk(sl(6) < sl(5) * .8, 'mundo 7: menos movimientos de sobra') }
chk(none(6, s => s.bubbles.some(b => b.lock > 3)) && any(7, s => s.bubbles.some(b => b.lock > 3)), 'mundo 8: bloqueos más largos');
chk(none(7, s => s.cats.some(c => cats[byId[c.id]].dif === 3)) && any(8, s => s.cats.some(c => cats[byId[c.id]].dif === 3)), 'mundo 9: las categorías más difíciles');
chk(W(9).every(s => s.bubbles.some(b => b.lock) && s.cats.some(c => c.herring)), 'mundo 10: todo junto');
chk(lv(1, 'dificil').spec.herrings === 0 && lv(40, 'dificil').cats.some(c => c.herring) && !lv(40).cats.some(c => c.herring), 'Difícil trae pistas falsas antes');

{ const { WORLD_DATA } = require('./worlds.js');
  chk(WORLD_DATA.length === 11 && WORLD_DATA.slice(0, 10).every((w, i) => E.MECH_AT[w.mech] === i && w.news && w.intro && w.mid && w.outro && w.decos.length === 4), 'mundos: 10 con su regla en MECH_AT') }

// ---------- resumen ----------
const fam = {}; cats.forEach(c => fam[c.fam] = (fam[c.fam] || 0) + 1);
console.log(`banco: ${cats.length} categorías, ${cats.reduce((a, c) => a + c.words.length, 0)} palabras, ${E.bank().herrings.length} pistas falsas marcadas, ${accented} con tilde/eñe`);
console.log('familias:', Object.entries(fam).map(([k, v]) => k + ' ' + v).join(', '));
for (const m of MODES) console.log(m.padEnd(8), Array.from({ length: 10 }, (_, w) => { const p = E.levelSpec(w * 30 + 15, m); return `${p.groups}g≤${p.maxSize}${p.locks ? 'b' + p.locks : ''}${p.herrings ? 'f' + p.herrings : ''}` }).join(' '));
console.log(`categoría repetida como pronto a (fácil, medio, difícil, diario): ${gaps.join(', ')} niveles`);
console.log(`bots al azar (solo ven las pompas a la vista): ${bots} partidas, ${stuck} atascos · más pompas en un nivel: ${maxB}`);
console.log(`pelusa: ${lint} sin marcar · ${count} niveles válidos y ganados por el bot · fallos: ${fails} · generación más lenta: ${worst}ms (${worstAt})`);
process.exit(fails ? 1 : 0);
