// node uitest.js: el juego completo (armazón + juego) en el simulador de página: ganar por todos los mundos tocando
// pompas, unión equivocada, perder sin movimientos, pompas empañadas, las tres ayudas, reto diario, medallas y claves solo pompas.*
const fs = require('fs'), path = require('path'), load = require('../_base/harness.js');
let fails = 0; const chk = (c, m) => { if (!c) { fails++; console.log('FALLO', m) } };
const H = load(__dirname, load.preset('pompas'));
H.eval(fs.readFileSync(path.join(__dirname, 'palabras.js'), 'utf8')); // el simulador carga cuatro archivos; el banco va aparte
const click = dataset => H.$('board').firstChild.dispatch('click', { target: { closest: () => ({ dataset }) } });
const tap = i => click({ i: String(i) }), helpBtn = h => click({ h });
const st = () => H.GAME.dbg(), helps = () => H.GAME.helps();
// juega como quien sabe la solución: siempre dos pompas libres del mismo grupo
function playSolution() { for (let k = 0; k < 200 && !H.ended(); k++) { const p = H.eval('hint(GAME.dbg())'); if (!p) break; tap(p[0]); tap(p[1]) } }
function win(level) { H.play(level); playSolution(); return H.ended() && H.endTitle() }
const otherPair = () => { const s = st(), free = s.bubbles.map((_, i) => i).filter(i => H.eval(`canPick(GAME.dbg(), ${i})`)), a = free[0]; return [a, free.find(i => s.bubbles[i].cat !== s.bubbles[a].cat)] };

for (const l of [1, 31, 61, 91, 121, 151, 181, 211, 241, 271, 300, 301]) { const t = win(l); chk(t && !/movimientos|Casi/.test(t), `ganar nivel ${l}: ${t}`) }
chk(JSON.parse(H.store['pompas.p.Ana.max']) === 302, 'max avanza');
chk(Object.keys(JSON.parse(H.store['pompas.p.Ana.stars'])).length === 12, 'estrellas guardadas');
chk(H.$('count').textContent.endsWith('/' + st().cats.length) && st().done.length === st().cats.length, 'cabecera: grupos hechos / total');

// unión equivocada: gasta un movimiento, no une nada
H.play(2); { const [a, b] = otherPair(), s = st(); tap(a); tap(b);
  chk(s.used === 1 && s.wrong === 1 && !s.bubbles[a].gone && !s.bubbles[b].gone && !H.ended(), 'unión equivocada') }
// unión buena: pompa más grande con su cuenta
{ const p = H.eval('hint(GAME.dbg())'), s = st(); tap(p[0]); tap(p[1]); chk(s.bubbles[p[0]].gone && s.bubbles[p[1]].words.length === 2, 'unión buena: 2/4') }
// perder sin movimientos
H.play(3); for (let k = 0; k < 60 && !H.ended(); k++) { const [a, b] = otherPair(); tap(a); tap(b) }
chk(H.endTitle() === '¡Sin movimientos!' && st().used <= st().moves, 'perder sin movimientos: ' + H.endTitle());
// pompas empañadas: no se cogen hasta N uniones
H.play(91); { const s = st(), i = s.bubbles.findIndex(b => b.lock > 0), n = s.bubbles[i].lock; tap(i);
  chk(i >= 0 && !s.bubbles[i].gone && s.used === 0, 'empañada no se coge');
  let merges = 0; while (s.bubbles[i].lock > 0) { const p = H.eval('hint(GAME.dbg())'); tap(p[0]); tap(p[1]); merges++ }
  chk(merges === n && H.eval(`canPick(GAME.dbg(), ${i})`), 'se desempaña tras N uniones'); playSolution(); chk(H.ended() && /Superado|Conseguido|Hecho|Lo lograste|bien|Bien|Genial|Perfecto|Impecable|De diez|Bordado|Fantástico|Mundo/.test(H.endTitle()), 'nivel con empañadas ganado') }
// las tres ayudas: bombilla (botón de la barra), remover y brújula (en el tablero); gastan carga y se guardan por jugador
H.play(5); { const h0 = { ...helps() }, s = st();
  H.click('bAction'); chk(helps().b === h0.b - 1 && String(H.$('hints').textContent) === String(h0.b - 1), 'bombilla gasta una');
  const before = s.vis.join(); helpBtn('s'); chk(helps().s === h0.s - 1 && s.vis.join() !== before && s.vis.every(i => H.GAME.pos()[i]), 'remover: vuelven a caer en otro orden');
  helpBtn('c'); chk(helps().c === h0.c - 1 && s.shown.length === 1, 'brújula enseña un nombre');
  chk(JSON.parse(H.store['pompas.p.Ana.helps']).c === h0.c - 1, 'ayudas guardadas');
  helpBtn('c'); helpBtn('c'); chk(helps().c === 0 && s.shown.length === h0.c, 'sin cargas no hace nada');
  playSolution(); chk(H.ended() && helps().c === 2 && helps().b === 3, 'ganar rellena las ayudas') }
// cola y caída: en un nivel grande solo se ven CAP pompas; al unir, cae otra desde arriba y la cabecera cuenta las que esperan
H.play(300); { const s = st(), cap = H.eval('CAP'), n0 = s.queue.length, P = H.GAME.pos(), fw = 350, fh = 458;
  chk(s.vis.length === cap && n0 > 0 && H.$('meter').innerHTML.includes('+' + n0), `cola: ${cap} a la vista y +${n0} esperando`);
  chk(s.vis.every(i => P[i] && P[i].y + P[i].r <= fh + .5 && P[i].y - P[i].r > -2 && P[i].x - P[i].r >= -.5 && P[i].x + P[i].r <= fw + .5), 'las pompas reposan dentro del tablero');
  const p = H.eval('hint(GAME.dbg())'); tap(p[0]); tap(p[1]);
  const fresh = s.vis.filter(i => !s.bubbles[i].gone).length;
  chk(s.queue.length < n0 && fresh === cap && H.$('meter').innerHTML.includes('+' + s.queue.length) && s.vis.every(i => H.GAME.pos()[i]), 'al unir cae una de la cola');
  chk(!H.GAME.pos()[p[0]], 'la pompa unida sale de la física');
  playSolution(); chk(H.ended() && !/movimientos/.test(H.endTitle()), 'nivel grande ganado viendo solo lo que cabe') }
// reto diario (nivel 140 en modo medio) y medallas (la del juego, a una unión de conseguirla)
H.store['pompas.p.Ana.stats'] = JSON.stringify({ merges: 499 });
H.play(10, true); chk(st().cats.length === H.eval("levelSpec(140, 'medio').groups"), 'el diario usa el nivel 140 en Medio'); playSolution();
chk(JSON.parse(H.store['pompas.p.Ana.days']).length === 1, 'racha diaria');
const medals = JSON.parse(H.store['pompas.p.Ana.medals']); chk(medals.includes('first') && medals.includes('w1') && medals.includes('u500'), 'medallas: ' + medals);
chk(Object.keys(H.store).every(k => (k.startsWith('pompas.') || k === 'juegos.current')), 'solo claves pompas.*');
console.log(`fallos: ${fails}`); process.exit(fails ? 1 : 0);
