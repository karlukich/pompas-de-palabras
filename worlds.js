// Historia de Pompas de Palabras: 10 mundos y un final sin fin. Una sola lista para que nada se desalinee.
// mech = la regla nueva del mundo (clave de MECH_AT en engine.js; test.js comprueba que existe), news = cómo se llama.
const seq = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
// pompa de jabón pequeña para los decorados
const BUB = (r = 11, c = '#9EE7FF') => `<circle r="${r}" fill="${c}" fill-opacity=".22" stroke="${c}" stroke-width="1.6"/><path d="M${-r * .55} ${-r * .2} a${r * .6} ${r * .6} 0 0 1 ${r * .45} ${-r * .38}" stroke="#fff" stroke-width="${r / 6}" stroke-linecap="round" fill="none"/>`;
const bubbles = (n, y0, hue) => seq(n, i => `<g transform="translate(${(i * 83 + 37) % 400} ${y0 + (i * 37) % 60})">${BUB(5 + (i * 7) % 9, hue[i % hue.length])}</g>`);
const ground = (a, b) => `<path d="M0 124 Q100 104 200 120 T400 112 V160 H0Z" fill="${a}"/><path d="M0 142 Q130 126 260 142 T400 138 V160 H0Z" fill="${b}"/>`;
const SOAP = c => `<rect x="-13" y="-8" width="26" height="16" rx="6" fill="${c}" stroke="#fff" stroke-width="1.5"/><ellipse cx="-4" cy="-3" rx="5" ry="2" fill="#fff" opacity=".6"/>`;
const WAND = `<path d="M0 14 V-2" stroke="#B07A4A" stroke-width="3" stroke-linecap="round"/><circle cy="-8" r="7" fill="none" stroke="var(--t2)" stroke-width="2.5"/>`;
const SUN = (c = '#FFC46B') => `<circle r="12" fill="${c}"/>${seq(8, i => `<path d="M0 -16 V-20" transform="rotate(${i * 45})" stroke="${c}" stroke-width="2.4" stroke-linecap="round"/>`)}`;
const HUES = ['#9EE7FF', '#FFB3D9', '#C6B6FF', '#FFE08A'];

const WORLD_DATA = [
  { name: 'La Bañera de Abril', c: '#7FC8F8', theme: ['#9ED8FF', '#F48FB1', '#FFFFFF'], news: 'lo básico', mech: 'basic',
    intro: 'Abril, la pompera del pueblo, sopla pompas que guardan palabras. Esta mañana un estornudo las ha revuelto todas. Toca una pompa y luego otra: si sus palabras van juntas, se unen en una más grande. Completa cada grupo y la pompa estalla y dice su nombre. ¡Cuidado, que los movimientos se acaban!',
    mid: 'Espumita, la pompa más pequeña, ya no se esconde detrás del grifo: «¡Frutas con frutas, colores con colores! Esto se me da bien».',
    outro: 'La bañera brilla de limpia. Por la ventana sale volando una pompa con una palabra nueva: «tendedero». Habrá que seguirla.',
    scene: () => `<rect x="0" y="0" width="400" height="160" fill="color-mix(in srgb, var(--t1) 25%, transparent)"/>` + seq(8, i => `<rect x="${i * 50}" y="96" width="50" height="64" fill="${i % 2 ? '#fff' : 'var(--t1)'}" opacity=".55"/>`) + `<path d="M60 112 h280 q0 40 -40 40 h-200 q-40 0 -40 -40z" fill="#fff" stroke="var(--t2)" stroke-width="3"/><path d="M80 112 q120 -22 240 0" fill="#CFEFFF"/>` + bubbles(9, 20, HUES),
    decos: [BUB(12, '#9EE7FF'), SOAP('#F48FB1'), `<path d="M-10 -12 h14 v6 h-8 v18" stroke="#90A4AE" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M-4 16 v4" stroke="#9EE7FF" stroke-width="3" stroke-linecap="round"/>`, `<ellipse rx="12" ry="9" fill="#FFD54F"/><circle cx="8" cy="-8" r="6" fill="#FFD54F"/><path d="M13 -8 l5 1 l-5 2z" fill="#FF8A65"/><circle cx="9" cy="-9" r="1.2" fill="#333"/>`],
    landmark: ['La bañera', `<path d="M-22 0 h44 q0 16 -16 16 h-12 q-16 0 -16 -16z" fill="#fff" stroke="var(--t2)" stroke-width="2"/><g transform="translate(-8 -10) scale(.5)">${BUB(12)}</g><g transform="translate(9 -16) scale(.4)">${BUB(12, '#FFB3D9')}</g>`] },
  { name: 'El Patio de los Tendederos', c: '#81C784', theme: ['#A5D6A7', '#FF8A65', '#FFFDE7'], news: 'grupos de cinco', mech: 'five',
    intro: 'En el patio, la ropa tendida baila con el viento y las pompas se enredan en las pinzas. Algunos grupos ya tienen cinco palabras en vez de cuatro.',
    mid: 'Una vecina asoma por la ventana con una pinza en la boca: «Esa pompa de «Sombreros» casi se me lleva la boina».',
    outro: 'Una sábana sale volando hacia la plaza del pueblo, donde suena una música de organillo.',
    tip: 'Ahora hay grupos de cinco: mira el número de la pompa (2/5, 3/5…).',
    scene: () => ground('var(--t1)', 'color-mix(in srgb, var(--t1) 60%, #2E7D32)') + `<path d="M20 40 Q200 70 380 40" stroke="#8D6E63" stroke-width="2" fill="none"/>` + seq(6, i => `<rect x="${44 + i * 56}" y="${50 + Math.sin(i) * 6}" width="34" height="${36 + (i % 3) * 8}" rx="3" fill="${['#fff', 'var(--t2)', '#FFE08A', '#9ED8FF'][i % 4]}"/>`) + bubbles(6, 90, HUES),
    decos: [`<rect x="-12" y="-10" width="24" height="20" rx="3" fill="var(--t2)"/><path d="M-6 -10 v-4 M6 -10 v-4" stroke="#8D6E63" stroke-width="3"/>`, BUB(10, '#FFB3D9'), `<path d="M-12 -8 h24 l-4 18 h-16z" fill="#fff" stroke="#BDBDBD" stroke-width="1.5"/>`, SOAP('#81C784')],
    landmark: ['El tendedero', `<path d="M-24 -10 Q0 0 24 -10" stroke="#8D6E63" stroke-width="2" fill="none"/><rect x="-16" y="-6" width="12" height="16" fill="var(--t2)"/><rect x="4" y="-6" width="12" height="14" fill="#fff"/><path d="M-24 -14 v32 M24 -14 v32" stroke="#6D4C41" stroke-width="2.5"/>`] },
  { name: 'La Plaza del Organillo', c: '#FFB74D', theme: ['#FFCC80', '#7E57C2', '#FFF8E1'], news: 'categorías más difíciles', mech: 'harder',
    intro: 'En la plaza, el organillero toca y las pompas bailan. Aquí aparecen categorías de saber un poco más: cine, libros, música, historia…',
    mid: 'El organillero se quita la gorra: «Cuando era joven, ¡yo me sabía todas las zarzuelas!». Y silba una.',
    outro: 'Las pompas suben por una escalera de caracol hasta un invernadero de cristal empañado.',
    tip: 'Llegan categorías más difíciles: piensa en cine, libros, música…',
    scene: () => `<rect x="0" y="118" width="400" height="42" fill="color-mix(in srgb, var(--t1) 50%, #8D6E63)"/>` + seq(5, i => `<g transform="translate(${40 + i * 80} 70)"><rect x="-22" y="0" width="44" height="50" fill="${i % 2 ? 'var(--t3)' : 'var(--t1)'}"/><path d="M-26 0 l26 -18 l26 18z" fill="var(--t2)"/><rect x="-7" y="22" width="14" height="28" fill="#8D6E63"/></g>`) + `<circle cx="200" cy="126" r="10" fill="#6D4C41"/>` + bubbles(7, 10, HUES),
    decos: [`<rect x="-12" y="-8" width="24" height="18" rx="3" fill="#8D6E63"/><circle cy="1" r="5" fill="var(--t2)"/><path d="M12 0 h6" stroke="#5D4037" stroke-width="3"/>`, `<path d="M-4 12 V-10 l12 -3 v18" stroke="var(--t2)" stroke-width="2.5" fill="none"/><circle cx="-7" cy="12" r="4" fill="var(--t2)"/><circle cx="5" cy="5" r="4" fill="var(--t2)"/>`, BUB(11, '#FFE08A'), WAND],
    landmark: ['El organillo', `<rect x="-16" y="-10" width="32" height="22" rx="3" fill="#8D6E63"/><circle cx="0" cy="1" r="7" fill="var(--t2)"/><path d="M-12 12 l-4 8 M12 12 l4 8" stroke="#5D4037" stroke-width="2.5"/>`] },
  { name: 'El Invernadero Empañado', c: '#4DB6AC', theme: ['#80CBC4', '#F06292', '#E0F2F1'], news: 'pompas bloqueadas', mech: 'locks',
    intro: 'En el invernadero hace tanto calor que algunas pompas se han empañado: muestran un número y no se ve su palabra. Cada vez que unes bien dos pompas, el número baja; al llegar a cero, se abre. Los fallos no cuentan.',
    mid: 'Una tortuga muy lenta cuenta las gotas del cristal: «Tres uniones más y ese número se aclara. Sin prisa».',
    outro: 'Por una puerta del invernadero se oye música de feria y risas. ¡Hay una caseta de espejos!',
    tip: 'Las pompas con número se abren tras ese número de uniones buenas. Une primero las demás.',
    scene: () => ground('color-mix(in srgb, var(--t1) 70%, #2E7D32)', 'color-mix(in srgb, var(--t1) 50%, #1B5E20)') + `<path d="M60 120 V50 Q200 0 340 50 V120" fill="var(--t3)" fill-opacity=".55" stroke="#90A4AE" stroke-width="3"/>` + seq(6, i => `<path d="M${84 + i * 46} 120 V${46 - Math.abs(2.5 - i) * 6}" stroke="#90A4AE" stroke-width="2"/>`) + seq(5, i => `<g transform="translate(${100 + i * 50} 112)"><path d="M-8 8 h16 l-3 -10 h-10z" fill="#E57373"/><circle cy="-8" r="8" fill="var(--t2)"/></g>`),
    decos: [`<path d="M-8 10 h16 l-3 -12 h-10z" fill="#E57373"/><path d="M0 -2 q-8 -10 0 -16 q8 6 0 16" fill="#66BB6A"/>`, `<circle r="11" fill="#CFD8DC" opacity=".8"/><text y="5" text-anchor="middle" font-size="14" font-weight="800" fill="#455A64">3</text>`, `<ellipse rx="12" ry="8" fill="#8D6E63"/><path d="M-6 -6 l4 -4 l4 4z" fill="#A1887F"/><circle cx="12" cy="-2" r="4" fill="#A1887F"/>`, BUB(10)],
    landmark: ['El invernadero', `<path d="M-22 14 V-2 Q0 -22 22 -2 V14z" fill="var(--t3)" fill-opacity=".6" stroke="#90A4AE" stroke-width="2"/><path d="M0 14 V-14 M-11 14 V-8 M11 14 V-8" stroke="#90A4AE" stroke-width="1.5"/>`] },
  { name: 'La Caseta de los Espejos', c: '#BA68C8', theme: ['#CE93D8', '#FFD54F', '#F3E5F5'], news: 'pistas falsas', mech: 'herrings',
    intro: 'En la caseta de los espejos nada es lo que parece. Algunas palabras se parecen a otro grupo del tablero, pero no son de él: es una pista falsa. ¡Piénsalo dos veces!',
    mid: 'El feriante se atusa el bigote: «Ese «Paso de cebra» no es de la sabana, señora. ¡Ja, ja! A todos les pasa».',
    outro: 'Al salir de la feria el aire huele a sal. Las pompas se van flotando hacia el puerto.',
    tip: 'Pistas falsas: alguna palabra parece de otro grupo y no lo es. «Paso de cebra» no es un animal.',
    scene: () => `<rect x="0" y="120" width="400" height="40" fill="color-mix(in srgb, var(--t1) 40%, #6A1B9A)"/><path d="M110 120 V60 l90 -40 l90 40 V120z" fill="var(--t1)"/>` + seq(4, i => `<rect x="${128 + i * 38}" y="66" width="28" height="48" rx="14" fill="var(--t3)" stroke="var(--t2)" stroke-width="2"/>`) + `<path d="M110 60 h180" stroke="var(--t2)" stroke-width="4" stroke-dasharray="10 8"/>` + bubbles(6, 20, ['#FFE08A', '#fff']),
    decos: [`<rect x="-9" y="-14" width="18" height="28" rx="9" fill="var(--t3)" stroke="var(--t2)" stroke-width="2"/><path d="M-4 -6 q4 -4 8 0" stroke="#fff" stroke-width="2" fill="none"/>`, `<path d="M-10 -10 h20 v20 h-20z" fill="none" stroke="var(--t2)" stroke-width="2.5"/><text y="6" text-anchor="middle" font-size="16" font-weight="800" fill="var(--t2)">?</text>`, BUB(11, '#C6B6FF'), `<path d="M0 -12 l3 8 h9 l-7 5 l3 9 l-8 -5 l-8 5 l3 -9 l-7 -5 h9z" fill="var(--t2)"/>`],
    landmark: ['Los espejos', `<rect x="-20" y="-14" width="16" height="28" rx="8" fill="var(--t3)" stroke="var(--t2)" stroke-width="2"/><rect x="4" y="-14" width="16" height="28" rx="8" fill="var(--t3)" stroke="var(--t2)" stroke-width="2"/>`] },
  { name: 'El Puerto de la Espuma', c: '#4FC3F7', theme: ['#81D4FA', '#FF7043', '#E1F5FE'], news: 'grupos de seis', mech: 'six',
    intro: 'En el puerto, las olas hacen espuma y las pompas crecen. Ahora hay grupos de hasta seis palabras.',
    mid: 'Un marinero remienda una red: «En mi barco caben seis pompas por grupo, ni una más».',
    outro: 'Río arriba, un molino viejo hace jabón con aceite de oliva. Allí cada movimiento cuenta.',
    tip: 'Hay grupos de seis: cuenta bien antes de juntar.',
    scene: () => `<path d="M0 110 Q100 100 200 112 T400 106 V160 H0Z" fill="var(--t1)"/><path d="M0 130 q20 -8 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0" stroke="#fff" stroke-width="3" fill="none" opacity=".7"/><g transform="translate(120 96)"><path d="M-40 0 h80 l-12 18 h-56z" fill="var(--t2)"/><path d="M0 0 V-46 L30 -6z" fill="#fff"/></g><rect x="300" y="60" width="20" height="50" fill="#fff"/><path d="M296 60 h28 l-14 -16z" fill="var(--t2)"/>` + bubbles(7, 10, HUES),
    decos: [`<path d="M-14 0 h28 l-6 9 h-16z" fill="var(--t2)"/><path d="M0 0 V-16 L10 -3z" fill="#fff"/>`, `<path d="M0 -12 V10 M-10 4 q10 10 20 0" stroke="#546E7A" stroke-width="3" fill="none"/><circle cy="-12" r="3" fill="none" stroke="#546E7A" stroke-width="2"/>`, BUB(12, '#9EE7FF'), `<path d="M-12 2 q12 -14 24 0 q-12 8 -24 0z" fill="#FF8A65"/><path d="M12 2 l6 -5 v10z" fill="#FF8A65"/>`],
    landmark: ['El faro chico', `<rect x="-6" y="-14" width="12" height="28" fill="#fff" stroke="var(--t2)" stroke-width="2"/><path d="M-6 -4 h12 M-6 6 h12" stroke="var(--t2)" stroke-width="3"/><path d="M-9 -14 h18 l-9 -8z" fill="var(--t2)"/>`] },
  { name: 'El Molino del Jabón', c: '#A1887F', theme: ['#BCAAA4', '#66BB6A', '#EFEBE9'], news: 'menos movimientos', mech: 'tight',
    intro: 'En el molino el jabón se hace despacio y no se tira nada. Aquí sobran menos movimientos: cada unión equivocada cuenta más.',
    mid: 'La molinera remueve el caldero: «Un buen jabón, como un buen grupo, no se hace con prisas».',
    outro: 'Desde lo alto del molino se ven tejados morados de lavanda. Las pompas suben hacia allí.',
    tip: 'Sobran menos movimientos: asegúrate antes de unir.',
    scene: () => ground('color-mix(in srgb, var(--t1) 60%, #8BC34A)', 'color-mix(in srgb, var(--t1) 40%, #558B2F)') + `<rect x="170" y="56" width="60" height="70" fill="var(--t3)" stroke="#8D6E63" stroke-width="3"/><path d="M164 56 l36 -24 l36 24z" fill="#8D6E63"/><g transform="translate(200 50)">${seq(4, i => `<rect x="-5" y="-50" width="10" height="46" fill="#fff" stroke="#8D6E63" stroke-width="2" transform="rotate(${i * 90 + 20})"/>`)}<circle r="5" fill="#8D6E63"/></g>` + bubbles(5, 90, HUES),
    decos: [SOAP('#66BB6A'), `<circle r="11" fill="#5D4037"/><ellipse cy="-4" rx="9" ry="3" fill="#FFF8E1"/>`, `<path d="M0 12 V-6" stroke="#558B2F" stroke-width="2"/><ellipse cx="-5" cy="-4" rx="5" ry="3" fill="#7CB342"/><ellipse cx="5" cy="-10" rx="5" ry="3" fill="#7CB342"/><circle cy="-14" r="3" fill="#33691E"/>`, BUB(10, '#FFE08A')],
    landmark: ['El molino', `<rect x="-8" y="-4" width="16" height="20" fill="var(--t3)" stroke="#8D6E63" stroke-width="2"/><g transform="translate(0 -6)">${seq(4, i => `<rect x="-2.5" y="-18" width="5" height="16" fill="#fff" stroke="#8D6E63" stroke-width="1" transform="rotate(${i * 90 + 20})"/>`)}</g>`] },
  { name: 'Los Tejados de Lavanda', c: '#9575CD', theme: ['#B39DDB', '#FFB74D', '#EDE7F6'], news: 'bloqueos más largos', mech: 'chains',
    intro: 'Sobre los tejados, la niebla de lavanda empaña más las pompas: algunas tardan hasta seis uniones en abrirse.',
    mid: 'Un gato sobre la chimenea bosteza: «Las pompas con un 6 son las más perezosas. Déjalas para el final».',
    outro: 'Al caer la tarde, un faro empieza a girar en el horizonte. Su luz llama a las pompas.',
    tip: 'Algunas pompas tardan hasta seis uniones en abrirse.',
    scene: () => seq(6, i => `<g transform="translate(${i * 70 + 10} ${80 + (i % 2) * 14})"><rect x="0" y="10" width="60" height="70" fill="var(--t3)"/><path d="M-6 12 l36 -26 l36 26z" fill="var(--t1)"/><rect x="${36 + (i % 2) * 6}" y="-14" width="10" height="20" fill="#8D6E63"/></g>`) + `<g fill="#B39DDB" opacity=".5">${seq(8, i => `<circle cx="${i * 55 + 20}" cy="40" r="${18 + (i % 3) * 6}"/>`)}</g>`,
    decos: [`<path d="M-8 10 V-2 l8 -8 l8 8 V10z" fill="var(--t1)"/><rect x="2" y="-12" width="4" height="8" fill="#8D6E63"/>`, `<ellipse rx="10" ry="7" fill="#424242"/><path d="M-8 -5 l-2 -6 l5 3z M8 -5 l2 -6 l-5 3z" fill="#424242"/><circle cx="-3" cy="-1" r="1.4" fill="#FFD54F"/><circle cx="3" cy="-1" r="1.4" fill="#FFD54F"/>`, `<path d="M0 12 V-10" stroke="#6D4C41" stroke-width="2"/>${seq(5, i => `<ellipse cx="0" cy="${-10 + i * 4}" rx="3" ry="2" fill="#9575CD"/>`)}`, BUB(11, '#C6B6FF')],
    landmark: ['La chimenea', `<path d="M-18 16 V0 l18 -14 l18 14 V16z" fill="var(--t1)"/><rect x="6" y="-16" width="7" height="14" fill="#8D6E63"/><path d="M9 -18 q-4 -6 2 -10" stroke="#B0BEC5" stroke-width="2" fill="none"/>`] },
  { name: 'El Faro del Atardecer', c: '#FF8A65', theme: ['#FFAB91', '#5C6BC0', '#FFF3E0'], news: 'las categorías más difíciles', mech: 'hardest',
    intro: 'En el faro, el farero colecciona palabras raras. Aquí llegan las categorías de saber mucho: huesos, óperas, oficios de antes…',
    mid: 'El farero limpia la lente: «Esta luz guía barcos, pero también pompas despistadas. ¡Ya casi estáis!».',
    outro: 'Desde lo alto del faro se ve el pueblo entero preparando una fiesta. ¡Es el Festival de las Pompas!',
    tip: 'Las categorías más difíciles: si dudas, usa la brújula.',
    scene: () => `<path d="M0 126 Q200 112 400 126 V160 H0Z" fill="color-mix(in srgb, var(--t1) 40%, #5D4037)"/><circle cx="320" cy="96" r="30" fill="#FFD180"/><path d="M0 134 q30 -6 60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0" stroke="#fff" stroke-width="2" fill="none" opacity=".6"/><g transform="translate(120 20)"><path d="M-16 106 l6 -86 h20 l6 86z" fill="#fff" stroke="var(--t2)" stroke-width="2"/><path d="M-13 70 h26 M-11 44 h22" stroke="var(--t2)" stroke-width="6"/><rect x="-12" y="4" width="24" height="16" fill="#FFE082"/><path d="M-14 4 h28 l-14 -12z" fill="var(--t2)"/></g>`,
    decos: [`<path d="M-5 12 l2 -22 h6 l2 22z" fill="#fff" stroke="var(--t2)" stroke-width="1.5"/><rect x="-4" y="-14" width="8" height="5" fill="#FFE082"/>`, SUN('#FFB74D'), `<path d="M-14 0 q7 -8 14 0 t14 0" stroke="var(--t2)" stroke-width="3" fill="none"/>`, BUB(11, '#FFE08A')],
    landmark: ['El faro', `<path d="M-7 16 l3 -28 h8 l3 28z" fill="#fff" stroke="var(--t2)" stroke-width="1.5"/><path d="M-6 4 h12" stroke="var(--t2)" stroke-width="3"/><rect x="-5" y="-18" width="10" height="6" fill="#FFE082"/>`] },
  { name: 'El Festival de las Pompas', c: '#F06292', theme: ['#F8BBD0', '#4FC3F7', '#FFF59D'], news: 'todo junto', mech: 'all',
    intro: 'En el festival se junta todo: grupos grandes, pompas empañadas, pistas falsas y pocos movimientos de sobra. ¡Que suba la última pompa!',
    tip: 'Aquí sale todo junto: empañadas, pistas falsas y pocos movimientos de sobra.',
    mid: 'Abril reparte varitas a los niños y Espumita dirige el soplido: «A la de una, a la de dos… ¡a la de tres!».',
    outro: 'El cielo del atardecer se llena de pompas con palabras de todo el pueblo. Espumita, cansada y feliz, se posa en tu hombro. ¡Fin de la historia!',
    scene: () => `<path d="M0 30 Q200 54 400 30" stroke="#8D6E63" fill="none"/>` + seq(13, i => { const x = 15 + i * 30, y = 30 + Math.sin(Math.PI * x / 400) * 12; return `<path d="M${x - 8} ${y} h16 l-8 13z" fill="${['#F06292', '#4FC3F7', '#FFD54F', '#81C784'][i % 4]}"/>` }) + `<path d="M0 126 H400 V160 H0z" fill="color-mix(in srgb, var(--t1) 40%, #8D6E63)"/>` + bubbles(12, 50, HUES),
    decos: [WAND, BUB(12, '#FFB3D9'), BUB(9, '#9EE7FF'), SUN('#FFD54F')],
    landmark: ['El escenario', `<rect x="-22" y="0" width="44" height="14" fill="var(--t2)"/><path d="M-22 0 V-16 h44 V0" fill="none" stroke="var(--t1)" stroke-width="3"/><g transform="translate(0 -6) scale(.5)">${BUB(12, '#FFB3D9')}</g>`] },
  { name: 'Pompas sin Fin', c: '#7E57C2', theme: ['#B39DDB', '#FF8A65', '#FFF3E0'],
    intro: 'Ya flotan pompas por todo el cielo… pero siempre se puede soplar una más. Niveles sin fin con todas las reglas mezcladas.',
    scene: () => seq(24, i => `<circle cx="${(i * 97) % 400}" cy="${(i * 53) % 110 + 6}" r="${1.5 + i % 3}" fill="#fff" opacity=".8"/>`) + bubbles(8, 30, HUES) + `<path d="M0 130 Q200 100 400 130 V160 H0Z" fill="var(--t2)"/>`,
    decos: [BUB(12), BUB(10, '#FFB3D9'), WAND, SOAP('#B39DDB')], landmark: ['', ''] },
];
const sceneSVG = (w, extra = '') => `<svg viewBox="0 0 400 160" preserveAspectRatio="xMidYMax slice">${WORLD_DATA[w].scene()}${extra}</svg>`;
// Espumita: pompita con carita y un lacito (estructura que usan las animaciones del armazón)
const MASCOT = away => `<g class="gust${away ? ' away' : ''}"><g>` +
  `<circle r="17" fill="#BFEFFF" fill-opacity=".55" stroke="#7FC8F8" stroke-width="2.5"/><circle r="17" fill="none" stroke="#FFB3D9" stroke-width="1.2" stroke-dasharray="10 14" opacity=".9"/>` +
  `<path d="M-10 -6 a11 11 0 0 1 8 -8" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none"/>` +
  `<circle cx="-6" cy="2" r="2.4" fill="#1B1F3B"/><circle cx="6" cy="2" r="2.4" fill="#1B1F3B"/><circle cx="-10" cy="7" r="2.6" fill="#FF8FAB" opacity=".7"/><circle cx="10" cy="7" r="2.6" fill="#FF8FAB" opacity=".7"/>` +
  `<path d="M-3 8 q3 3 6 0" stroke="#1B1F3B" stroke-width="1.6" fill="none" stroke-linecap="round"/>` +
  `<path d="M6 -16 l7 -5 v10z M6 -16 l-7 -5 v10z" fill="#F06292"/><circle cx="6" cy="-16" r="2" fill="#C2185B"/></g></g>`;
if (typeof module !== 'undefined') module.exports = { WORLD_DATA, sceneSVG, MASCOT };
