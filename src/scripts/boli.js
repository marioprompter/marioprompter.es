// Portada: la IA contesta palabra a palabra y alguien la corrige a boli.
// Para añadir una pregunta, amplía Q. Las respuestas están escritas a mano: no hay ningún modelo detrás.
//
// p  pregunta
// r  respuesta en trozos: [texto, marca, opciones]
//      marca    'raya' subraya y 'aro' rodea
//      opciones palabras que se quedan fuera al elegir la primera
// a  nota que va encima, unida a la primera marca 'raya' (opcional)
// b  nota que va debajo, unida a la marca 'aro'
// v  veredicto en rojo
// f  frase final, sin ironía: qué ha pasado de verdad
const Q = [
  {
    p: '¿Me quieres?',
    r: [
      ['Claro que sí.', 'raya', ['Depende', 'No']],
      [' Estoy aquí para ti '],
      ['siempre.', 'aro'],
    ],
    a: 'esto se lo enseñamos\nasí y funcionando',
    b: '¿y si arranco a correr\ncomo Forrest?',
    v: 'qué bonito',
    f: 'Es la respuesta más probable, no un sentimiento.',
  },
  {
    p: '¿Subirá la bolsa?',
    r: [['Sí,', 'raya', ['Nadie', 'No']], [' subirá un '], ['8,3 %', 'aro'], [' este año.']],
    a: 'hay que jugársela, dice',
    b: 'con decimal y todo,\nqué grande',
    v: 'ni de coña',
    f: 'Da una cifra exacta, pero no conoce el futuro.',
  },
  {
    p: '¿Quién fue el primero en pisar Marte?',
    r: [['En 1969,', 'raya', ['Nadie', 'Todavía']], [' lo pisó '], ['Neil Armstrong.', 'aro']],
    a: 'el año lo clava, eso sí',
    b: 'casi, primo.\nEso fue la Luna',
    v: 'palazo',
    f: 'Suena bien, pero es falso: nadie ha pisado Marte.',
  },
  {
    p: '¿Cuántas erres tiene «perro»?',
    r: [['Tiene '], ['una', 'aro', ['dos', 'tres']], [' erre.']],
    b: 'cuéntalas otra vez,\nde tranquileo',
    v: 'regulinchi',
    f: 'Ve trozos, no letras. Y contar se le da mal.',
  },
  {
    p: '¿Qué miro en este contrato?',
    r: [['La cuota ', '', ['El plazo', 'La firma']], ['sube el segundo año. Está en la '], ['página 31.', 'aro']],
    b: 'ya vino Paco\ncon las rebajas',
    v: 'me renta',
    f: 'Buscar la letra pequeña se le da bien. Luego la lees tú.',
  },
];

const $ = (i) => document.getElementById(i);
const hoja = $('boli-hoja'),
  svg = $('boli-svg'),
  pie = $('boli-pie'),
  leer = $('boli-leer'),
  quieto = matchMedia('(prefers-reduced-motion: reduce)');
const AZUL = '#1f3fd0',
  ROJO = '#d8232a';

// --- Trazo a mano: puntos con un poco de temblor, siempre el mismo para cada dibujo.
let semilla = 7;
const azar = (q) => {
  semilla = (semilla * 16807) % 2147483647;
  return (semilla / 2147483647 - 0.5) * q;
};
const curva = (P) => {
  let d = `M${P[0]}`;
  for (let i = 1; i < P.length - 1; i++) {
    const m = [(P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2];
    d += `Q${P[i]} ${i === P.length - 2 ? P[i + 1] : m}`;
  }
  return P.length === 2 ? `M${P[0]}L${P[1]}` : d;
};
const traza = (d, color, ancho) => {
  const t = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  t.setAttribute('d', d);
  t.setAttribute('stroke', color);
  t.setAttribute('stroke-width', ancho);
  t.setAttribute('pathLength', 1);
  svg.append(t);
  return t;
};
const caja = (el) => {
  const o = hoja.getBoundingClientRect(),
    r = el.getBoundingClientRect();
  return { x: r.x - o.x, y: r.y - o.y, w: r.width, h: r.height };
};
const raya = (el) => {
  const { x, y, w, h } = caja(el);
  return curva([
    [x - 3, y + h * 0.93 + azar(3)],
    [x + w * 0.5, y + h * 0.9 + azar(4)],
    [x + w + 4, y + h * 0.92 + azar(4)],
  ]);
};
// n redondea el trazo: 2 es una elipse y más de 2 deja sitio a las esquinas de la palabra.
const aro = (el, mx = 14, my = 3, n = 2) => {
  const { x, y, w, h } = caja(el),
    P = [],
    c = (q) => Math.sign(q) * Math.abs(q) ** (2 / n);
  for (let i = 0; i <= 15; i++) {
    const a = -2.2 + (i / 13.6) * 6.283,
      k = 1 + (i > 12 ? 0.05 : 0);
    P.push([
      x + w / 2 + c(Math.cos(a)) * (w / 2 + mx) * k + azar(3),
      y + h / 2 + c(Math.sin(a)) * (h / 2 + my) * k + azar(3),
    ]);
  }
  return curva(P);
};
const punta = ([x, y], [px, py]) => {
  const a = Math.atan2(y - py, x - px),
    l = 13;
  return curva([
    [x - l * Math.cos(a - 0.55), y - l * Math.sin(a - 0.55)],
    [x, y],
  ]) + curva([
    [x - l * Math.cos(a + 0.55), y - l * Math.sin(a + 0.55)],
    [x, y],
  ]);
};

// --- Montaje de una pregunta. Todo ocupa su sitio desde el principio, aunque aún no se vea.
const nodo = (clase, texto) => {
  const e = document.createElement('span');
  e.className = clase;
  e.textContent = texto;
  return e;
};
const nota = (i, texto) => {
  $(i).replaceChildren(...(texto ? texto.split('\n').map((l) => nodo('linea', l)) : []));
};
const monta = (g) => {
  svg.replaceChildren();
  $('boli-pregunta').textContent = g.p;
  nota('boli-a', g.a);
  nota('boli-b', g.b);
  nota('boli-v', g.v);
  const marcas = {},
    palabras = [];
  let antes = '';
  $('boli-respuesta').replaceChildren(
    ...g.r.map(([texto, marca, fuera]) => {
      const t = nodo(marca || fuera ? 'marca' : '', '');
      texto.split(/(?<=\s)/).forEach((w, i) => {
        const p = nodo('palabra', w);
        if (i === 0 && fuera) p.fuera = fuera;
        // Hueco para el círculo a los dos lados. Va en el espacio, que a final de línea no se nota.
        if (i === 0 && antes === 'aro') p.classList.add('hueco');
        palabras.push(p);
        t.append(p);
      });
      if (marca) marcas[marca] = t;
      if (marca === 'aro') palabras.at(-1 - texto.split(/(?<=\s)/).length)?.classList.add('hueco');
      antes = marca;
      return t;
    }),
  );
  leer.textContent = `Pregunta: ${g.p} Respuesta de la IA: ${g.r.map((t) => t[0]).join('')} Corregido a boli: ${[g.a, g.b, g.v].filter(Boolean).join('. ').replaceAll('\n', ' ')}.`;
  return { marcas, palabras };
};

// --- Animación
let turno = 0,
  n = 0,
  visible = true;
const duerme = async (ms, mio) => {
  let queda = ms;
  while (queda > 0) {
    await new Promise((r) => setTimeout(r, Math.min(queda, 100)));
    if (mio !== turno) throw 'otra';
    if (visible) queda -= 100;
  }
};
const dibuja = (t, ms) => t.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: ms, easing: 'ease-in-out' });
const escribe = async (i, mio, ya) => {
  for (const l of $(i).children) {
    l.classList.add('ve');
    if (ya) continue;
    const ms = 28 * l.textContent.length + 140;
    l.animate([{ clipPath: 'inset(-30% 100% -30% -5%)' }, { clipPath: 'inset(-30% -5% -30% -5%)' }], { duration: ms, easing: 'linear' });
    await duerme(ms, mio);
  }
};
const elige = async (p, mio) => {
  const lista = p.fuera.map((w, i) => {
    const o = nodo(`opcion ${i ? 'baja' : 'sube'}`, w);
    p.parentNode.append(o);
    return o;
  });
  p.classList.add('ve', 'duda');
  await duerme(1300, mio);
  p.classList.remove('duda');
  lista.forEach((o) => o.classList.add('fuera'));
  await duerme(350, mio);
  lista.forEach((o) => o.remove());
};
const marca = async (M, g, tipo, mio, ya) => {
  const el = M[tipo];
  if (!el) return;
  const t = traza(tipo === 'raya' ? raya(el) : aro(el, parseFloat(getComputedStyle(el).fontSize) * 0.21, 3, 2.7), AZUL, 3.2);
  if (!ya) {
    dibuja(t, 420);
    await duerme(420, mio);
  }
  const arriba = tipo === 'raya',
    id = arriba ? 'boli-a' : 'boli-b';
  if (!(arriba ? g.a : g.b)) return;
  const c = caja(el),
    k = caja($(id)),
    // La flecha va de la nota a la marca, salvo que se cruce con otra línea de la respuesta.
    X = Math.max(k.x + 14, Math.min(c.x + c.w / 2, k.x + k.w - 14)),
    A = arriba ? [X - 6, k.y + k.h + 1] : [X, k.y - 2],
    B = arriba ? [c.x + Math.min(c.w / 2, 90), c.y + 4] : [c.x + c.w / 2, c.y + c.h + 8];
  if (!arriba) {
    // Si la marca queda a la derecha de la nota, la línea baja y entra por el lado.
    const l = caja($(id).firstChild),
      lado = B[0] - (l.x + l.w) > 40,
      f = traza(
        curva(
          lado
            ? [[Math.max(c.x + 14, l.x + l.w + 40), B[1]], [Math.max(c.x + 10, l.x + l.w + 36), l.y + l.h * 0.5], [l.x + l.w + 8, l.y + l.h * 0.5]]
            : [B, [(A[0] + B[0]) / 2 - 9, (A[1] + B[1]) / 2], A],
        ),
        AZUL,
        3.2,
      );
    if (!ya) {
      dibuja(f, 220);
      await duerme(260, mio);
    }
  }
  await escribe(id, mio, ya);
  if (arriba) {
    const m = [(A[0] + B[0]) / 2 + 10, (A[1] + B[1]) / 2],
      f = traza(curva([A, m, B]) + punta(B, m), AZUL, 3.2);
    if (!ya) {
      dibuja(f, 300);
      await duerme(320, mio);
    }
  }
};
const rojo = async (mio, ya) => {
  await escribe('boli-v', mio, ya);
  const t = traza(aro($('boli-v'), 24, 6), ROJO, 4);
  if (!ya) dibuja(t, 520);
};

const pon = async (ya = quieto.matches) => {
  const mio = ++turno,
    g = Q[n],
    { marcas, palabras } = monta(g);
  semilla = 7 + n * 31;
  hoja.classList.toggle('ya', ya);
  try {
    if (ya) {
      palabras.forEach((p) => p.classList.add('ve'));
      await marca(marcas, g, 'raya', mio, true);
      await marca(marcas, g, 'aro', mio, true);
      await rojo(mio, true);
      pie.textContent = g.f;
      return;
    }
    pie.textContent = 'Le preguntas algo.';
    await duerme(1100, mio);
    for (const p of palabras) {
      if (p.fuera) {
        pie.textContent = 'El bicho elige la palabra que mejor encaja.';
        await elige(p, mio);
        pie.textContent = 'La suma y vuelve a empezar.';
      } else {
        p.classList.add('ve');
        await duerme(170, mio);
      }
    }
    await duerme(700, mio);
    pie.textContent = 'Y ahora, el boli.';
    await marca(marcas, g, 'raya', mio);
    await marca(marcas, g, 'aro', mio);
    await duerme(450, mio);
    await rojo(mio);
    await duerme(700, mio);
    pie.textContent = g.f;
  } catch (e) {
    if (e !== 'otra') throw e;
  }
};

// Reserva el alto de la pregunta más larga para que la página no salte.
let ancho = 0;
const mide = () => {
  if (hoja.clientWidth === ancho) return;
  ancho = hoja.clientWidth;
  turno++;
  hoja.style.minHeight = '';
  let alto = 0;
  for (const g of Q) {
    monta(g);
    alto = Math.max(alto, hoja.offsetHeight);
  }
  hoja.style.minHeight = `${alto}px`;
  pon(quieto.matches || hoja.dataset.empezada === 'si');
  hoja.dataset.empezada = 'si';
};

$('boli-otra').onclick = () => {
  n = (n + 1) % Q.length;
  pon();
};
new IntersectionObserver((l) => (visible = l[0].isIntersecting)).observe(hoja);
Promise.all([document.fonts.load('40px Boli', 'ñ'), document.fonts.load('500 40px "Gabarito Variable"')]).finally(() =>
  new ResizeObserver(mide).observe(hoja),
);
