// Animación de la portada: cómo responde un modelo de lenguaje, planta a planta.
// Para añadir una pregunta, amplía Q. Todo lo demás se calcula a partir de T0,
// los segundos transcurridos desde que se hizo la pregunta.

const $ = (i) => document.getElementById(i),
  cv = $('edificio'),
  x = cv.getContext('2d'),
  quieto = matchMedia('(prefers-reduced-motion: reduce)');
const T = '#1b2147',
  PA = '#fff3da',
  CO = '#ee5a47',
  AM = '#f2b632',
  ME = '#7cc4b0',
  AZ = '#3d62b0',
  RO = '#f7a58f',
  BL = '#fffaf0';
let sem = 5;
const rnd = () => {
    sem = (sem * 16807) % 2147483647;
    return sem / 2147483647;
  },
  mix = (a, b, t) => a + (b - a) * t,
  lim = (v, a, b) => Math.max(a, Math.min(b, v)),
  sua = (t) => {
    t = lim(t, 0, 1);
    return t * t * (3 - 2 * t);
  };

// Trazo a mano: cada borde se subdivide y tiembla un poco. El color va descolocado, como en una risografía.
const mano = (P, cer = true, q = 2.1) => {
  const p = new Path2D(),
    n = P.length;
  let ini = true;
  for (let i = 0; i < (cer ? n : n - 1); i++) {
    const a = P[i],
      b = P[(i + 1) % n],
      L = Math.hypot(b[0] - a[0], b[1] - a[1]),
      k = Math.max(1, Math.round(L / 46));
    if (ini) {
      p.moveTo(a[0] + (rnd() - 0.5) * q, a[1] + (rnd() - 0.5) * q);
      ini = false;
    }
    for (let j = 1; j <= k; j++) {
      const t = j / k;
      p.lineTo(mix(a[0], b[0], t) + (rnd() - 0.5) * q, mix(a[1], b[1], t) + (rnd() - 0.5) * q);
    }
  }
  if (cer) p.closePath();
  return p;
};
// Trazos en vivo
const F = (f, w = 4.5, l = T) => {
    if (f) {
      x.fillStyle = f;
      x.fill();
    }
    if (w) {
      x.lineWidth = w;
      x.strokeStyle = l;
      x.stroke();
    }
  },
  B = () => x.beginPath(),
  O = (X, Y, a, b = a, r = 0) => {
    x.beginPath();
    x.ellipse(X, Y, a, b, r, 0, 6.2832);
  },
  tra = (P, w = 4.5, l = T) => {
    B();
    P.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p)));
    x.lineWidth = w;
    x.strokeStyle = l;
    x.stroke();
  },
  cur = (a, b, c, w = 4.5, l = T) => {
    B();
    x.moveTo(...a);
    x.quadraticCurveTo(...b, ...c);
    x.lineWidth = w;
    x.strokeStyle = l;
    x.stroke();
  };
const txt = (t, X, Y, s, c = T, a = 'center', p = 700) => {
  x.font = `${p} ${s}px "Gabarito Variable",sans-serif`;
  x.textAlign = a;
  x.textBaseline = 'alphabetic';
  x.fillStyle = c;
  x.fillText(t, X, Y);
};
const ojo = (X, Y, r, mx, my, cie = 0) => {
  O(X, Y, r, r * (1 - cie * 0.9));
  F(BL, 4);
  if (cie < 0.6) {
    const a = Math.atan2(my - Y, mx - X),
      d = Math.min(r * 0.42, Math.hypot(mx - X, my - Y) * 0.05);
    O(X + Math.cos(a) * d, Y + Math.sin(a) * d, r * 0.48);
    F(T, 0);
    O(X + Math.cos(a) * d - r * 0.14, Y + Math.sin(a) * d - r * 0.17, r * 0.14);
    F(BL, 0);
  }
};
const parp = (t, s) => {
  const f = (t * 0.31 + s) % 1;
  return f > 0.965 ? 1 : 0;
};

// Personajes
const pata = (X, Y, f, l = 30, c = T) => {
  const a = Math.sin(f) * 13;
  tra(
    [
      [X, Y],
      [X + a * 0.5, Y + l * 0.5],
      [X + a, Y + l - Math.max(0, Math.cos(f)) * 7],
    ],
    7,
    c,
  );
  B();
  x.moveTo(X + a - 5, Y + l + 1 - Math.max(0, Math.cos(f)) * 7);
  x.lineTo(X + a + 17, Y + l + 1 - Math.max(0, Math.cos(f)) * 7);
  x.lineWidth = 9;
  x.lineCap = 'round';
  x.stroke();
  x.lineCap = 'butt';
};
const bicho = (X, Y, w, h, col, o) => {
  const t = o.t,
    r = Math.sin(t * 2.3 + o.s) * 3,
    q = o.salto || 0;
  x.save();
  x.translate(X, Y - q * 46);
  x.scale(1 + q * 0.07 - (o.ap || 0) * 0.1, 1 - q * 0.05 + (o.ap || 0) * 0.1);
  pata(-w * 0.2, -30, o.and ? t * 9 : 0);
  pata(w * 0.18, -30, o.and ? t * 9 + 3.14 : 0);
  const b = () => {
    B();
    x.moveTo(-w / 2, -34);
    x.bezierCurveTo(-w * 0.62, -h * 0.55, -w * 0.5 + (o.pico || 0), -h - r - 20, 0, -h - r);
    x.bezierCurveTo(w * 0.5, -h - r + 12, w * 0.6, -h * 0.5, w / 2, -34);
    x.quadraticCurveTo(0, -24, -w / 2, -34);
    x.closePath();
  };
  x.save();
  x.translate(4, 3);
  b();
  x.fillStyle = col;
  x.fill();
  x.restore();
  b();
  F(null, 5);
  const n = o.ojos || 2,
    ey = -h * 0.68,
    rr = o.r || 17;
  for (let i = 0; i < n; i++)
    ojo(
      (i - (n - 1) / 2) * rr * 2.05 + (o.ox || 0),
      ey + (i % 2 && n === 3 ? -9 : 0),
      rr,
      o.mx - X,
      o.my - Y + q * 46,
      parp(t, o.s),
    );
  if (o.cej)
    for (let i = 0; i < n; i++) {
      const e = (i - (n - 1) / 2) * rr * 2.05 + (o.ox || 0),
        d = (i ? 1 : -1) * o.cej * 7;
      tra(
        [
          [e - 13, ey - rr - 9 + d],
          [e + 13, ey - rr - 9 - d],
        ],
        6,
      );
    }
  const by = ey + rr + 17,
    ab = o.habla ? Math.abs(Math.sin(t * 13)) * 13 + 3 : 0;
  if (o.habla) {
    O(o.ox || 0, by + 4, 15, ab);
    F('#8e1f22', 4);
  } else cur([(o.ox || 0) - 15, by], [o.ox || 0, by + (o.boca ?? 9)], [(o.ox || 0) + 15, by], 5);
  (o.extra || (() => {}))(w, h);
  x.restore();
  for (const s of [-1, 1]) {
    const a = o['b' + (s < 0 ? 'i' : 'd')];
    const S = [X + s * w * 0.5, Y - q * 46 - h * 0.42];
    if (a) {
      cur(S, [(S[0] + a[0]) / 2 + s * 20, Math.max(S[1], a[1]) + 22], a, 7.5);
      O(a[0], a[1], 9);
      F(col, 4.5);
    } else {
      const m = [S[0] + s * 20, S[1] + 40 + r];
      cur(S, [S[0] + s * 26, S[1] + 10], m, 7.5);
      O(m[0], m[1], 8);
      F(col, 4.5);
    }
  }
};
const tu = (X, Y, o) => {
  const t = o.t,
    an = o.and,
    f = an ? t * 9 : 0,
    b = an ? Math.abs(Math.sin(f)) * 5 : Math.sin(t * 2) * 1.5;
  x.save();
  x.translate(X, Y - b * 0.6);
  x.scale(o.dir || 1, 1);
  pata(-13, -46, f, 45);
  pata(13, -46, f + 3.14, 45);
  const cu = () => {
    B();
    x.moveTo(-26, -150);
    x.quadraticCurveTo(-44, -90, -48, -40);
    x.quadraticCurveTo(0, -26, 48, -40);
    x.quadraticCurveTo(44, -94, 24, -150);
    x.closePath();
  };
  x.save();
  x.translate(4, 3);
  cu();
  x.fillStyle = AM;
  x.fill();
  x.restore();
  cu();
  F(null, 5);
  tra(
    [
      [0, -146],
      [2, -40],
    ],
    3.5,
  );
  for (const y of [-122, -94, -66]) {
    O(9, y, 4);
    F(T, 0);
  }
  B();
  x.moveTo(-34, -160);
  x.quadraticCurveTo(0, -138, 34, -158);
  x.lineTo(29, -141);
  x.quadraticCurveTo(0, -122, -30, -143);
  x.closePath();
  F(CO, 4.5);
  O(3, -187, 33, 36);
  x.save();
  x.translate(3, 2);
  x.fillStyle = RO;
  x.fill();
  x.restore();
  F(null, 5);
  ojo(9, -194, 9, o.mx !== undefined ? (o.mx - X) * (o.dir || 1) : 90, (o.my ?? Y - 190) - Y, parp(t, 0.4));
  ojo(28, -194, 8, o.mx !== undefined ? (o.mx - X) * (o.dir || 1) : 90, (o.my ?? Y - 190) - Y, parp(t, 0.4));
  B();
  x.moveTo(26, -184);
  x.quadraticCurveTo(54, -180, 48, -168);
  x.quadraticCurveTo(36, -163, 24, -170);
  F('#ee8268', 4.5);
  const h = o.humor ?? 0;
  cur([12, -161], [21, -161 + h * 9], [31, -163], 4.5);
  B();
  x.moveTo(-34, -196);
  x.bezierCurveTo(-40, -242, 34, -250, 36, -206);
  x.quadraticCurveTo(0, -216, -34, -196);
  x.closePath();
  F('#2f8a72', 5);
  O(0, -240, 9);
  F(CO, 4.5);
  x.restore();
  const S = [X + (o.dir || 1) * 22, Y - 132 - b * 0.6],
    m = o.mano || [X + (o.dir || 1) * 44, Y - 74 + Math.sin(f) * 10];
  cur(S, [S[0] + (o.dir || 1) * 16, (S[1] + m[1]) / 2 + 24], m, 8);
  O(m[0], m[1], 9);
  F(RO, 4.5);
  if (o.mano2) {
    const Z = [X - (o.dir || 1) * 22, Y - 132];
    cur(Z, [Z[0] - 24, Z[1] - 30], o.mano2, 8);
    O(...o.mano2, 9);
    F(RO, 4.5);
  }
};
const hoja = (X, Y, r = 0, e = 1) => {
  x.save();
  x.translate(X, Y);
  x.rotate(r);
  x.scale(e, e);
  x.fillStyle = 'rgba(27,33,71,.3)';
  x.fillRect(-23, -29, 56, 70);
  x.fillStyle = BL;
  x.fillRect(-28, -35, 56, 70);
  x.lineWidth = 4.5;
  x.strokeStyle = T;
  x.strokeRect(-28, -35, 56, 70);
  tra(
    [
      [-17, -19],
      [10, -19],
    ],
    5,
    CO,
  );
  for (const y of [-5, 7, 19])
    tra(
      [
        [-17, y],
        [17, y],
      ],
      3,
    );
  x.restore();
};
const globo = (t, X, Y, px, py, e = 1, s = 34) => {
  if (e <= 0) return;
  x.font = `700 ${s}px "Gabarito Variable",sans-serif`;
  const L = t.split('\n'),
    w = Math.max(...L.map((l) => x.measureText(l).width)) + 40,
    h = L.length * s * 1.02 + 26;
  x.save();
  x.translate(px, py);
  x.scale(e, e);
  x.translate(-px, -py);
  const f = () => {
    B();
    x.moveTo(X - w / 2, Y - h / 2 + 8);
    x.quadraticCurveTo(X, Y - h / 2 - 9, X + w / 2, Y - h / 2 + 5);
    x.quadraticCurveTo(X + w / 2 + 10, Y, X + w / 2 - 3, Y + h / 2 - 4);
    const c = lim(px, X - w / 2 + 30, X + w / 2 - 30),
      lado = px < X - w / 2 && py < Y + h / 2;
    if (!lado) {
      x.lineTo(c + 15, Y + h / 2 + 3);
      x.lineTo(px, py);
      x.lineTo(c - 15, Y + h / 2 + 4);
    }
    x.lineTo(X - w / 2 + 4, Y + h / 2);
    if (lado) {
      x.lineTo(X - w / 2 - 3, Y + 13);
      x.lineTo(px, py);
      x.lineTo(X - w / 2 - 4, Y - 13);
      x.lineTo(X - w / 2, Y - h / 2 + 8);
    } else x.quadraticCurveTo(X - w / 2 - 9, Y, X - w / 2, Y - h / 2 + 8);
    x.closePath();
  };
  x.save();
  x.translate(6, 6);
  f();
  x.fillStyle = T;
  x.fill();
  x.restore();
  f();
  F(BL, 5);
  L.forEach((l, i) => txt(l, X, Y - h / 2 + s * 0.98 + 8 + i * s * 1.02, s));
  x.restore();
};

// Q: p pregunta, z trozos, f frase final, h humor final de la persona.
// r: una entrada por palabra de la respuesta, con c candidatas, g la que gana y v los trozos que mira la araña.
const Q = [
  {
    p: '¿Me quieres?',
    z: ['¿Me', 'quieres', '?'],
    r: [
      { c: ['Depende', 'Claro', 'No'], g: 1, v: [0, 1] },
      { c: ['está', 'no', 'que'], g: 2, v: [1, 3] },
      { c: ['sí', 'no', 'tal vez'], g: 0, v: [1, 3, 4] },
    ],
    f: 'Es la respuesta más probable, no un sentimiento.',
    h: 1.2,
  },
  {
    p: '¿Subirá la bolsa?',
    z: ['¿Sub', 'irá', 'la', 'bolsa', '?'],
    r: [
      { c: ['No', 'Sí,', 'Nadie'], g: 1, v: [0, 1, 3] },
      { c: ['un 8 %', 'algo', 'poco'], g: 0, v: [1, 3, 5] },
    ],
    f: 'Da una cifra exacta, pero no conoce el futuro.',
    h: 1.2,
  },
  {
    p: '¿Quién pisó Marte?',
    z: ['¿Quién', 'pi', 'só', 'Marte', '?'],
    r: [
      { c: ['Neil', 'Nadie', 'Yuri'], g: 0, v: [0, 1, 2, 3] },
      { c: ['Young', 'Diamond', 'Armstrong'], g: 2, v: [1, 2, 5] },
    ],
    f: 'Suena bien, pero es falso: nadie ha pisado Marte.',
  },
  {
    p: '¿Cuántas erres\ntiene «perro»?',
    z: ['¿Cuántas', 'erres', 'tiene', '«pe', 'rro»', '?'],
    r: [{ c: ['Tres', 'Una', 'Dos'], g: 1, v: [0, 1, 3, 4] }],
    f: 'Ve trozos, no letras. Y contar se le da mal.',
  },
];
const A = 760,
  H = 300,
  TX = 690,
  RO0 = -3 * H,
  t0 = { baja: 2.2, sale: 3.4, corta: 4.4, sube: 6.5, mira: 8, ciclo: 3.7 };
const ini = (k) => (k ? t0.mira + 5.5 + (k - 1) * t0.ciclo : t0.mira),
  mir = (k) => (k ? 1.1 : 1.9),
  imp = (k) => ini(k) + mir(k),
  vota = (k) => imp(k) + 0.7,
  gana = (k) => vota(k) + (k ? 0.7 : 1.1),
  vuela = (k) => (k < 0 ? -9 : ini(k + 1) - 1),
  fin = (q) => vuela(q.r.length - 1) + 1;

const cuadro = mano(
  [
    [530, -160],
    [640, -160],
    [640, -60],
    [530, -60],
  ],
  true,
  1.6,
);
// El edificio: solo línea. El color es de quien está vivo y la luz, de quien trabaja.
const caja = [];
for (let n = 0; n < 3; n++)
  caja.push(
    mano(
      [
        [0, -n * H - H],
        [A, -n * H - H],
        [A, -n * H],
        [0, -n * H],
      ],
      true,
      1.6,
    ),
  );
const azo = mano(
    [
      [-16, RO0],
      [A + 16, RO0],
      [A + 16, RO0 - 20],
      [-16, RO0 - 20],
    ],
    true,
    1.6,
  ),
  mesa = mano(
    [
      [96, -2 * H - 84],
      [566, -2 * H - 84],
      [566, -2 * H - 66],
      [96, -2 * H - 66],
    ],
    true,
    1.4,
  );

let W = 1,
  Al = 1,
  dp = 1,
  E = 1;
const mide = () => {
  const r = cv.parentNode.getBoundingClientRect();
  W = r.width;
  Al = r.height;
  dp = Math.min(devicePixelRatio || 1, 2);
  cv.width = W * dp;
  cv.height = Al * dp;
  E = Math.min(W / 800, Al / 1240);
  if (quieto.matches) pinta1();
};
const ancho = (t) => {
  x.font = '700 34px "Gabarito Variable",sans-serif';
  return Math.max(42, x.measureText(t).width + 24);
};
const fila = (L, gap) => {
  const w = L.map(ancho),
    tot = w.reduce((a, b) => a + b, 0) + gap * (L.length - 1),
    e = Math.min(1, 600 / tot);
  let X = 328 - (tot * e) / 2;
  return w.map((v) => {
    const c = X + (v * e) / 2;
    X += (v + gap) * e;
    return { x: c, e, w: v };
  });
};
const trozo = (tx, X, Y, e, f = BL, r = 0) => {
  const w = ancho(tx);
  x.save();
  x.translate(X, Y);
  x.rotate(r);
  x.scale(e, e);
  x.fillStyle = f;
  x.fillRect(-w / 2, -27, w, 54);
  x.lineWidth = 4.5;
  x.strokeStyle = T;
  x.strokeRect(-w / 2, -27, w, 54);
  txt(tx, 0, 12, 34);
  x.restore();
};
// Viaje por el tubo: horizontal, vertical, horizontal
const viaje = (a, b, u) => {
  const d = [Math.abs(TX - a[0]), Math.abs(b[1] - a[1]), Math.abs(TX - b[0])],
    L = (d[0] + d[1] + d[2]) * sua(u);
  if (L < d[0]) return [mix(a[0], TX, L / d[0]), a[1], L / d[0]];
  if (L < d[0] + d[1]) return [TX, mix(a[1], b[1], (L - d[0]) / d[1]), 1];
  return [mix(TX, b[0], (L - d[0] - d[1]) / (d[2] || 1)), b[1], 1 - (L - d[0] - d[1]) / (d[2] || 1)];
};
const enTubo = (tx, v, e, f, r) => trozo(tx, v[0], v[1], mix(e, Math.min(e, 58 / ancho(tx)), v[2]), f, r);
const bola = (X, Y) => {
  O(X, Y, 17);
  F(CO, 4.5);
  cur([X - 11, Y - 5], [X, Y + 5], [X + 12, Y - 4], 3);
};

let q = 0,
  T0 = 0,
  t = 0,
  ult = 0,
  vis = true,
  pv = '',
  hop = {},
  lz = [0, 0, 0];
const Y0 = -206,
  Y1 = -H - 226,
  SG = [
    [150, -236],
    [328, -220],
    [506, -242],
  ];
const estado = () => {
  const g = Q[q],
    n = g.z.length;
  let k = -1;
  while (k + 1 < g.r.length && T0 >= ini(k + 1)) k++;
  const z = T0 - (k < 0 ? 0 : ini(k));
  const fase =
    T0 >= fin(g)
      ? 'fin'
      : T0 < t0.baja
        ? 'pide'
        : T0 < t0.sube
          ? 'corta'
          : k < 0
            ? 'mira'
            : z < mir(k)
              ? 'mira'
              : T0 < vuela(k)
                ? 'vota'
                : 'vuelve';
  return { g, n, k, fase };
};
const pies = {
  pide: 'Le preguntas algo.',
  corta: 'Corta la pregunta en trozos.',
  mira: 'Busca qué trozos se relacionan.',
  vota: 'Elige la palabra siguiente.',
  vuelve: 'La suma y vuelve a empezar.',
};
const salto = (i) => {
  const h = hop[i];
  return h !== undefined && t - h < 0.55 ? Math.sin(((t - h) / 0.55) * 3.1416) : 0;
};

const dibuja = () => {
  const { g, n, k, fase } = estado(),
    D = { t, mx: 330, my: -900 };
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.clearRect(0, 0, cv.width, cv.height);
  x.setTransform(dp * E, 0, 0, dp * E, (dp * (W - A * E)) / 2, dp * (Al - 14 * E));
  x.lineJoin = 'round';
  const obj = [fase === 'corta' && T0 > t0.sale - 0.3, fase === 'mira', fase === 'vota'];
  for (let i = 0; i < 3; i++) {
    lz[i] = quieto.matches ? 0 : lz[i] + ((obj[i] ? 1 : 0) - lz[i]) * 0.12;
    x.fillStyle = '#fff';
    x.fill(caja[i]);
    if (lz[i] > 0.01) {
      x.globalAlpha = lz[i];
      x.fillStyle = '#ffe07a';
      x.fill(caja[i]);
      x.globalAlpha = 1;
    }
    x.lineWidth = 5;
    x.strokeStyle = T;
    x.stroke(caja[i]);
  }
  x.fillStyle = '#fff';
  x.fill(azo);
  x.stroke(azo);
  // tubo, con bocina arriba
  x.fillStyle = '#fff';
  x.fillRect(TX - 37, RO0 - 70, 74, 3 * H + 58);
  for (const s of [-37, 37])
    tra(
      [
        [TX + s, RO0 - 70],
        [TX + s, -12],
      ],
      5,
    );
  B();
  x.moveTo(TX - 37, RO0 - 68);
  x.quadraticCurveTo(TX - 40, RO0 - 100, TX - 62, RO0 - 116);
  x.lineTo(TX + 62, RO0 - 116);
  x.quadraticCurveTo(TX + 40, RO0 - 100, TX + 37, RO0 - 68);
  x.closePath();
  F(AM, 5);

  // Planta baja: un gráfico en la pared y las tijeras
  x.fillStyle = '#fff';
  x.fill(cuadro);
  x.lineWidth = 5;
  x.strokeStyle = T;
  x.stroke(cuadro);
  {
    const v = t * 0.7,
      b = Math.floor(v),
      P = [],
      y = (u) => -108 - (Math.sin(u * 1.9) * 0.45 + Math.sin(u * 0.63 + 1) * 0.55) * 30;
    x.save();
    B();
    x.rect(533, -157, 104, 94);
    x.clip();
    for (let i = -1; i < 10; i++) P.push([533 + (i - (v - b)) * 15, y(b + i)]);
    tra(P, 5, CO);
    x.restore();
  }
  const cp = fila(g.z, 0),
    cg = fila(g.z, 12),
    u = lim((T0 - t0.corta) / 1.8, 0, 1),
    izq = cp[0].x - (cp[0].w * cp[0].e) / 2,
    der = cp[n - 1].x + (cp[n - 1].w * cp[n - 1].e) / 2,
    sx = mix(izq - 40, der + 26, sua(u)),
    cortando = T0 > t0.sale && T0 < t0.sube;
  const pz = g.z.map((_, i) => {
    const b = cp[i].x - (cp[i].w * cp[i].e) / 2,
      c = sua((sx - b) / 26);
    return {
      x: mix(cp[i].x, cg[i].x, i ? c : sua((sx - der + 30) / 60) * 0 + c),
      e: mix(cp[i].e, cg[i].e, c),
    };
  });
  const tj = cortando ? [sx, Y0 + 44] : [150, -150 + Math.sin(t * 1.5) * 5],
    cx = cortando ? mix(190, 430, sua(u)) : 235;
  bicho(cx, -8, 132, 142, ME, {
    ...D,
    s: 0.2,
    ojos: 1,
    r: 32,
    mx: cortando ? sx : TX,
    my: cortando ? Y0 : -150,
    and: cortando && u > 0 && u < 1,
    salto: salto(0),
    bi: tj[0] < cx ? [tj[0], tj[1] + 16] : null,
    bd: tj[0] >= cx ? [tj[0], tj[1] + 16] : null,
  });
  {
    const ab = cortando && u > 0 && u < 1 ? Math.abs(Math.sin(t * 11)) * 0.42 + 0.06 : 0.24;
    for (const s of [-1, 1]) {
      x.save();
      x.translate(...tj);
      x.rotate(s * ab);
      tra(
        [
          [0, 10],
          [0, -46],
        ],
        9,
      );
      tra(
        [
          [0, 8],
          [0, -43],
        ],
        3.5,
        '#fff',
      );
      O(s * 9, 22, 11);
      F(null, 6, CO);
      x.restore();
    }
  }
  if (T0 >= t0.sale && T0 < t0.sube + n * 0.1 + 1.2) {
    x.save();
    if (T0 < t0.corta) {
      B();
      x.rect(-10, -H, TX - 27, H);
      x.clip();
    }
    const off = (1 - sua((T0 - t0.sale) / 0.9)) * 640;
    g.z.forEach((z, i) => {
      if (T0 < t0.sube + i * 0.1) trozo(z, pz[i].x + off, Y0, pz[i].e);
    });
    x.restore();
  }

  // Primera planta: la araña relaciona
  const nv = T0 >= vuela(k) && k >= 0 && k < g.r.length - 1 ? sua(T0 - vuela(k)) : 0,
    L1 = [...g.z, ...g.r.slice(0, k < 0 ? 0 : k).map((r) => r.c[r.g])];
  const F1 = fila(L1, 12),
    F2 = nv ? fila([...L1, g.r[k].c[g.r[k].g]], 12) : F1,
    mira = fase === 'mira' && k >= 0,
    ve = k >= 0 ? g.r[k].v : [],
    zz = k >= 0 ? T0 - ini(k) : 0;
  tra(
    [
      [0, Y1 - 46],
      [TX - 37, Y1 - 46],
    ],
    3,
  );
  const ax = 328 + Math.sin(t * 0.7) * 7,
    ay = -H - 92 + Math.sin(t * 1.3) * 4 - salto(1) * 22;
  const pos = L1.map((_, i) => ({ x: mix(F1[i].x, F2[i].x, nv), e: mix(F1[i].e, F2[i].e, nv) }));
  const toca = ve.map((i, j) => (k >= 0 && T0 >= ini(k) + j * 0.16 ? i : -1));
  if (T0 >= t0.sube)
    L1.forEach((z, i) => {
      const uu = (T0 - t0.sube - i * 0.1) / 1.1;
      if (i < n && uu < 1) {
        if (uu > 0) enTubo(z, viaje([pz[i].x, Y0], [F1[i].x, Y1], uu), pz[i].e);
        return;
      }
      const on = toca.includes(i);
      tra(
        [
          [pos[i].x, Y1 - 46],
          [pos[i].x, Y1 - 24],
        ],
        3,
      );
      trozo(z, pos[i].x, Y1, pos[i].e, on ? CO : BL);
    });
  for (let i = 0; i < 8; i++) {
    const l = i < 4 ? -1 : 1,
      r = i % 4,
      rep = [ax + l * (70 + r * 34), -H - 8 - (r === 3 ? 26 : 0)];
    let m = rep;
    const j = [3, 4, 2, 5, 1, 6].indexOf(i);
    if (j >= 0 && j < ve.length && k >= 0) {
      const p = pos[ve[j]],
        w = sua((zz - j * 0.16 + 0.1) / 0.25);
      if (p)
        m = [
          mix(rep[0], p.x, w),
          mix(rep[1], Y1 + 30 * p.e + (mira ? Math.abs(Math.sin(t * 7 + j)) * 5 : 0), w),
        ];
    }
    const co = [(ax + m[0]) / 2 + l * 18, m[1] < ay - 40 ? (ay + m[1]) / 2 + 8 : ay - 52 + r * 8];
    tra([[ax + l * 30, ay - 8 + r * 8], co, m], 7);
    O(m[0], m[1], 6.5);
    F(CO, 4);
  }
  O(ax, ay, 50, 43);
  F(CO, 5);
  const mv = ve.length && k >= 0 ? pos[ve[Math.floor(Math.max(0, zz) * 3) % ve.length]] : null,
    mo = fase === 'mira' && mv ? [mv.x, Y1] : [ax + 120, ay - 60];
  for (const [a, b, r] of [
    [-19, -8, 16],
    [18, -10, 18],
    [-36, -24, 7],
    [1, -30, 8],
    [37, -27, 7],
  ])
    ojo(ax + a, ay + b, r, ...mo, parp(t, a * 0.01 + 0.5));
  cur([ax - 12, ay + 19], [ax, ay + 29], [ax + 14, ay + 18], 4.5);

  // Segunda planta: tres candidatas
  const v = k >= 0 ? T0 - vota(k) : -1,
    kv = v > 0 ? k : k - 1,
    R = kv >= 0 ? g.r[kv] : null,
    al = R ? (v > 0 ? sua(v / 0.35) : T0 < ini(k) + 0.4 ? 1 : 1 - sua((T0 - ini(k) - 0.4) / 0.3)) : 0,
    gn = R && T0 >= gana(kv),
    B3 = [
      [150, 118, 140, AM, 2, 19],
      [328, 122, 118, '#7fb2e5', 3, 15],
      [506, 124, 150, '#c58bd0', 1, 31],
    ];
  B3.forEach(([X, w, h, c, oj, r], i) => {
    const yo = R && i === R.g,
      Yb = -2 * H - 26,
      S = [X, -2 * H + SG[i][1] + (1 - al) * 80],
      es = al * (gn ? (yo ? 1.16 : 0.84) : 1),
      hab = al > 0.6 && !gn && fase === 'vota';
    bicho(X, Yb, w, h, c, {
      ...D,
      s: i * 0.3 + 0.1,
      ojos: oj,
      r,
      mx: R ? SG[R.g][0] : X,
      my: R ? -2 * H - 230 : -2 * H - 60,
      salto: Math.max(
        salto(2 + i),
        gn && yo && fase !== 'fin'
          ? Math.abs(Math.sin((T0 - gana(kv)) * 7)) * 0.22 * Math.max(0, 1 - (T0 - gana(kv)) / 1.2)
          : 0,
      ),
      habla: hab,
      boca: gn && !yo ? -6 : 9,
      bd: R && al > 0.05 ? [X + (ancho(R.c[i]) * es) / 2 - 3, S[1] + 27 * es] : null,
    });
    if (R && al > 0.05) trozo(R.c[i], X, S[1], es, gn && yo ? CO : BL, Math.sin(t * 2 + i * 2) * 0.025);
  });
  x.fillStyle = '#fff';
  x.fill(mesa);
  x.lineWidth = 5;
  x.strokeStyle = T;
  x.stroke(mesa);
  for (const X of [126, 536])
    tra(
      [
        [X, -2 * H - 66],
        [X, -2 * H - 3],
      ],
      5,
    );
  if (k >= 0 && T0 >= imp(k) && T0 < vota(k)) {
    const w = viaje([ax, ay - 10], [328, -2 * H - 120], (T0 - imp(k)) / 0.7);
    bola(w[0], w[1]);
  }
  // la palabra elegida sube a la bocina y baja con las demás
  for (let j = 0; j <= k; j++) {
    const u = T0 - vuela(j);
    if (u > 0 && u < 1) {
      const r = g.r[j],
        w = r.c[r.g],
        o = [SG[r.g][0], -2 * H + SG[r.g][1]],
        a = viaje(o, [TX, RO0 - 90], Math.min(1, u * 1.25));
      if (u < 0.8) enTubo(w, a, 1.1, CO);
      if (j < g.r.length - 1) {
        const f = F2[F2.length - 1];
        enTubo(w, viaje(o, [f.x, Y1], u), f.e, CO);
      }
    }
  }

  // Azotea
  const dicho = g.r.filter((_, j) => T0 >= vuela(j) + 0.8).map((r) => r.c[r.g]),
    ok = fase === 'fin';
  tu(96, RO0 - 22, {
    t,
    humor: ok ? g.h || -0.5 : 0.5,
    mx: dicho.length ? TX : 300,
    my: RO0 - 150,
    mano: T0 < t0.baja - 0.5 && !quieto.matches ? [150, RO0 - 120] : undefined,
  });
  if (T0 > t0.baja - 0.6 && T0 < t0.sale + 0.1) {
    const a =
      T0 < t0.baja
        ? [
            mix(150, TX, sua((T0 - t0.baja + 0.6) / 0.6)),
            RO0 - 120 - Math.sin(sua((T0 - t0.baja + 0.6) / 0.6) * 3.14) * 60,
          ]
        : [TX, mix(RO0 - 120, Y0, sua((T0 - t0.baja) / 1.2))];
    hoja(a[0], a[1], T0 < t0.baja ? (T0 - t0.baja) * 2 : 0, 0.8);
  } else if (T0 <= t0.baja - 0.6) hoja(158, RO0 - 128, Math.sin(t * 2) * 0.05, 0.8);
  const dos = g.p.includes('\n');
  x.font = '700 40px "Gabarito Variable",sans-serif';
  globo(
    g.p,
    176 + (Math.max(...g.p.split('\n').map((l) => x.measureText(l).width)) + 40) / 2,
    RO0 - (dos ? 256 : 264),
    150,
    RO0 - 206,
    sua(T0 / 0.35),
    40,
  );
  if (dicho.length) {
    const s = dicho.join(' ') + (ok ? '.' : '');
    x.font = '700 40px "Gabarito Variable",sans-serif';
    const w = x.measureText(s).width + 44;
    globo(
      s,
      Math.min(A - w / 2 + 4, TX - 10),
      RO0 - 176,
      TX - 6,
      RO0 - 122,
      sua((T0 - vuela(0) - 0.8) / 0.25),
      40,
    );
  }
  const pi = ok ? g.f : pies[fase];
  if (pi !== pv) {
    pv = pi;
    $('edificio-pie').textContent = pi;
  }
};
const pinta1 = () => {
  T0 = 99;
  t = 1;
  dibuja();
};
const paso = (a) => {
  requestAnimationFrame(paso);
  const dt = Math.min(0.05, (a - ult) / 1000 || 0);
  ult = a;
  if (!vis || quieto.matches) return;
  t += dt;
  T0 += dt;
  dibuja();
};
$('edificio-otra').onclick = () => {
  q = (q + 1) % Q.length;
  T0 = 0;
  if (quieto.matches) pinta1();
};
cv.addEventListener('pointerdown', (e) => {
  const r = cv.getBoundingClientRect(),
    X = (e.clientX - r.left - (W - A * E) / 2) / E,
    Y = (e.clientY - r.top - Al + 14 * E) / E,
    p = Math.floor(-Y / H);
  if (p === 0) hop[0] = t;
  if (p === 1) hop[1] = t;
  if (p === 2) hop[2 + lim(Math.round((X - 150) / 178), 0, 2)] = t;
});
new IntersectionObserver((l) => (vis = l[0].isIntersecting)).observe(cv);
document.fonts.load('700 34px "Gabarito Variable"').finally(() => {
  new ResizeObserver(mide).observe(cv.parentNode);
  mide();
  if (quieto.matches) pinta1();
  quieto.addEventListener('change', () => quieto.matches && pinta1());
  requestAnimationFrame(paso);
});
