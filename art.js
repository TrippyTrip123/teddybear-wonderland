/* Drawing kit and characters. Everything is painted on canvas through the current context `g`. */
let g = null;
const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, abs = Math.abs, PI = Math.PI;
const paint = (ctx, fn) => { const o = g; g = ctx; try { fn(); } finally { g = o; } };
const E = (x, y, rx, ry, f, r = 0) => { g.beginPath(); g.ellipse(x, y, Math.max(0, rx), Math.max(0, ry ?? rx), r, 0, TAU); g.fillStyle = f; g.fill(); };
const rrPath = (x, y, w, h, r) => { r = Math.min(r, w / 2, h / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
const R = (x, y, w, h, r, f) => { rrPath(x, y, w, h, r); g.fillStyle = f; g.fill(); };
const pc = new Map(); // shapes that move make new strings all the time, so the cache is emptied when it grows
const path = d => { let p = pc.get(d); if (!p) { if (pc.size > 1500) pc.clear(); pc.set(d, p = new Path2D(d)); } return p; };
const P = (d, f) => { g.fillStyle = f; g.fill(path(d)); };
const L = (d, s, w = 3) => { g.strokeStyle = s; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.stroke(path(d)); };
const at = (x, y, s, fn, r = 0, sx = 1) => { g.save(); g.translate(x, y); if (r) g.rotate(r); g.scale(s * sx, s); fn(); g.restore(); };
const fade = (a, fn) => { g.save(); g.globalAlpha *= Math.max(0, Math.min(1, a)); fn(); g.restore(); };
const clip = (mk, fn) => { g.save(); mk(); g.clip(); fn(); g.restore(); };
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const mixc = {};
const mix = (a, b, t) => { t = Math.max(0, Math.min(1, t)); const k = a + b + t; if (mixc[k]) return mixc[k]; const A = hex(a), B = hex(b); return mixc[k] = '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const lt = (c, t = .35) => mix(c, '#ffffff', t), dk = (c, t = .22) => mix(c, '#6b1550', t);
const lin = (x0, y0, x1, y1, ...s) => { const q = g.createLinearGradient(x0, y0, x1, y1); s.forEach((c, i) => q.addColorStop(i / (s.length - 1), c)); return q; };
const rad = (x, y, r, ...s) => { const q = g.createRadialGradient(x, y, 0, x, y, r); s.forEach((c, i) => q.addColorStop(i / (s.length - 1), c)); return q; };
const rnd = i => { const v = sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
const RAIN = ['#ff6fa5', '#ffa56b', '#ffdc6b', '#8fe3b0', '#7fcdf5', '#c79bf2'];

const heart = (x, y, s, f, r = 0) => at(x, y, s / 10, () => P('M0 9C-14 -1 -10 -11 -4.5 -10C-1.5 -9.6 0 -7 0 -5.5C0 -7 1.5 -9.6 4.5 -10C10 -11 14 -1 0 9Z', f), r);
const star = (x, y, s, f, r = 0) => at(x, y, s / 10, () => P('M0 -10L2.9 -3.6L9.6 -3L4.5 1.6L6 8.3L0 4.8L-6 8.3L-4.5 1.6L-9.6 -3L-2.9 -3.6Z', f), r);
const spark = (x, y, s, f) => at(x, y, s / 10, () => P('M0 -10Q1.4 -1.4 10 0Q1.4 1.4 0 10Q-1.4 1.4 -10 0Q-1.4 -1.4 0 -10Z', f));
const flower = (x, y, s, f, mid = '#ffd84d', n = 5, r = 0) => { for (let i = 0; i < n; i++) { const a = r + i * TAU / n; E(x + cos(a) * s * .6, y + sin(a) * s * .6, s * .5, s * .36, f, a); } E(x, y, s * .34, s * .34, mid); };
const cloud = (x, y, s, f, u = null) => at(x, y, s, () => { const d = 'M-46 14C-62 14 -62 -8 -44 -8C-42 -26 -16 -30 -8 -18C2 -34 34 -28 32 -8C54 -10 56 14 40 14Z'; P(d, f); if (u) clip(() => { g.beginPath(); g.rect(-70, 3, 140, 30); }, () => P(d, u)); });
const bowShape = (x, y, s, f) => at(x, y, s, () => { P('M0 0C-8 -14 -24 -14 -23 0C-24 14 -8 14 0 0Z', f); P('M0 0C8 -14 24 -14 23 0C24 14 8 14 0 0Z', f); P('M0 0C-8 14 -24 14 -23 0Z', dk(f, .15)); P('M0 0C8 14 24 14 23 0Z', dk(f, .15)); E(0, 0, 6, 6, lt(f, .3)); });

/* ---------- wardrobe catalogue: [id, name, price] ---------- */
const FURS = [
  ['honey', 'Honey', 0, '#e9a94f', '#ffe3ae'], ['cocoa', 'Cocoa', 0, '#a4644a', '#f0c8a6'], ['cream', 'Vanilla', 0, '#f7dfc0', '#fff6e8'],
  ['rose', 'Rose', 0, '#f27fa8', '#ffd6e4'], ['blush', 'Blush', 0, '#ffb9cb', '#fff0f4'], ['lilac', 'Lilac', 0, '#bf9be8', '#efe1ff'],
  ['mint', 'Mint', 0, '#86d8b8', '#def9ec'], ['sky', 'Sky', 0, '#84c3ef', '#e0f3ff'], ['panda', 'Panda', 0, '#fffafc', '#ffffff'],
  ['floss', 'Candyfloss', 40, '#ff9ec9', '#fff0fa'], ['rainbow', 'Rainbow', 90, '#ff9ec9', '#fff7fb'], ['galaxy', 'Galaxy', 120, '#7a3fa8', '#f5c3ec']];
const EARS = [['round', 'Round', 0], ['big', 'Big', 0], ['tiny', 'Tiny', 0], ['floppy', 'Floppy', 0]];
const EYES = [['button', 'Button', 0], ['sparkle', 'Sparkly', 0], ['lash', 'Lashes', 0], ['sleepy', 'Dreamy', 0], ['heart', 'Hearts', 35]];
const OUTFITS = [['none', 'None', 0], ['jumper', 'Stripy jumper', 0], ['tee', 'Heart top', 0], ['dungarees', 'Dungarees', 0], ['dress', 'Dotty dress', 0], ['tutu', 'Tutu', 30], ['cape', 'Fairy cape', 60], ['gown', 'Ball gown', 80],
  ['pjs', 'Star pyjamas', 0], ['hoodie', 'Bunny hoodie', 0], ['raincoat', 'Raincoat', 0], ['sailor', 'Sailor suit', 25], ['bee', 'Bee suit', 40], ['hero', 'Superhero', 55], ['mermaid', 'Mermaid tail', 90], ['stargown', 'Starlight gown', 110]];
const HATS = [['none', 'None', 0], ['bow', 'Bow', 0], ['flowers', 'Flower crown', 0], ['beanie', 'Bobble hat', 0], ['sunhat', 'Sun hat', 0], ['party', 'Party hat', 15], ['bunny', 'Bunny ears', 40], ['unicorn', 'Unicorn horn', 50], ['tiara', 'Tiara', 70],
  ['beret', 'Beret', 0], ['clips', 'Butterfly clips', 0], ['headband', 'Heart boppers', 0], ['chef', 'Chef hat', 20], ['phones', 'Headphones', 25], ['cowgirl', 'Cowgirl hat', 30], ['berry', 'Strawberry hat', 30], ['wizard', 'Star wizard', 35], ['halo', 'Halo', 45]];
const EXTRAS = [['none', 'None', 0], ['scarf', 'Scarf', 0], ['glasses', 'Glasses', 0], ['bowtie', 'Bow tie', 0], ['necklace', 'Pearls', 25], ['hearts', 'Heart shades', 30], ['wand', 'Magic wand', 45],
  ['stars', 'Star glasses', 0], ['locket', 'Heart locket', 0], ['lolly', 'Lollipop', 10], ['balloon', 'Balloon', 15], ['bag', 'Handbag', 20], ['bouquet', 'Bouquet', 20], ['guitar', 'Little guitar', 40]];
const COLS = ['#f0357f', '#ff8fbd', '#ff7a66', '#ffc94a', '#5fcfa4', '#55b4ee', '#a877e6', '#ffffff', '#b8325f', '#ffd3e4', '#2f8f83', '#5a4fcf', '#4b3347'];
const byId = (l, id) => l.find(x => x[0] === id) || l[0];

/* b: {fur,ears,eyes,outfit,hat,extra,oc,hc,xc,lvl}  o: {t,walk,dir,happy,sleep,baby,seed}. Feet at 0,0; about 200 tall */
function bear(b, o = {}) {
  const t = o.t || 0, fd = byId(FURS, b.fur), base = fd[3], lite = fd[4], id = fd[0], lv = b.lvl || 0;
  const W = o.walk, moving = W != null, dir = moving ? (o.dir || 1) : 0, happy = o.happy || 0;
  const breathe = moving ? 0 : sin(t * 2 + (o.seed || 0)) * 1.2, bob = moving ? -abs(sin(W)) * 5 : -abs(sin(t * 9)) * 14 * happy;
  const limb = id === 'panda' ? '#4b3347' : base;
  const F = (x, y, r, c = base) => id === 'rainbow' ? lin(0, -190, 0, 0, ...RAIN) : id === 'floss' ? lin(-30, -190, 30, 0, '#ff8fc4', '#ffc3dd', '#a8dcfa') : id === 'galaxy' ? lin(-30, -190, 30, 0, '#4d2a86', '#a243a8', '#f0689f') : rad(x - r * .35, y - r * .45, r * 1.9, lt(c, .3), c, dk(c, .3));
  const oc = b.oc || COLS[0], hc = b.hc || COLS[0], xc = b.xc || COLS[4], of = b.outfit || 'none';
  E(0, 1, 54, 9, 'rgba(110,20,80,.18)');
  if (lv >= 5) { const rr = 118 + sin(t * 2) * 3; RAIN.forEach((c, i) => { g.beginPath(); g.arc(0, -96, rr - i * 6, 0, TAU); g.strokeStyle = c; g.globalAlpha = .55; g.lineWidth = 6.4; g.stroke(); }); g.globalAlpha = o.alpha ?? 1; }
  if (lv >= 8) { cloud(0, 0, 1.5, '#fff', '#ffd0e6'); }
  if (lv >= 1) E(0, -100, 105, 122, rad(0, -100, 122, 'rgba(255,240,170,.75)', 'rgba(255,160,205,.35)', 'rgba(255,160,205,0)'));
  g.save(); g.translate(0, bob);
  if (lv >= 3) for (const s of [-1, 1]) at(s * 26, -84, 1, () => {
    const q = lin(0, -70, 80, 40, '#ffffff', '#ffc2e2', '#b8e6ff');
    g.globalAlpha *= .9; P('M0 0C20 -70 86 -84 82 -40C80 -14 40 4 0 0Z', q); P('M0 0C44 0 70 22 56 44C42 62 10 34 0 0Z', q); g.globalAlpha /= .9;
    L('M4 -3C30 -34 50 -48 68 -52M4 3C26 14 38 24 44 38', '#ff8fc4', 1.8); E(66, -40, 5, 5, '#ff8fc4');
  }, 0, s * (1 + sin(t * (moving ? 12 : 4)) * .1));
  if (of === 'cape') { P('M-34 -100C-70 -60 -74 -20 -66 -6C-30 6 30 6 66 -6C74 -20 70 -60 34 -100Z', lin(0, -100, 0, 0, lt(oc, .25), dk(oc, .15))); for (let i = 0; i < 6; i++) star(-52 + i * 21, -14 - (i % 2) * 14, 5, '#fff3b8'); }
  // legs
  for (const s of [-1, 1]) { const ph = moving ? W + (s > 0 ? PI : 0) : 0, lx = s * 24 + (moving ? cos(ph) * 9 * dir : 0), ly = -17 - bob - (moving ? Math.max(0, sin(ph)) * 10 : 0) + (happy ? bob : 0); E(lx, ly, 20, 19, F(lx, ly, 20, limb)); E(lx + dir * 3, ly + 4, 11, 10, id === 'panda' ? '#ffc4d8' : lite); [-6, 0, 6].forEach(d => E(lx + d + dir * 3, ly - 9 + abs(d) * .3, 2.6, 2.6, id === 'panda' ? '#ffc4d8' : lite)); }
  // body
  const by = -62 + breathe * .4, bodyP = () => { g.beginPath(); g.ellipse(0, by, 44, 48 + breathe * .5, 0, 0, TAU); };
  bodyP(); g.fillStyle = F(0, by, 46); g.fill(); if (!o.back) E(0, by + 7, 28, 32, lite);
  g.setLineDash([4, 4]); L('M0 -84L0 -30', dk(lite, .2), 1.6); g.setLineDash([]);
  const flare = d => { P(d, lin(-60, 0, 60, 0, lt(oc, .25), oc, dk(oc, .18))); };
  if (of === 'jumper' || of === 'tee') clip(bodyP, () => { g.fillStyle = lin(-44, 0, 44, 0, lt(oc, .25), oc, dk(oc, .15)); g.fillRect(-60, -120, 120, 88); if (of === 'jumper') for (let i = 0; i < 4; i++) { g.fillStyle = oc === '#ffffff' ? '#ff9ec4' : lt(oc, .72); g.fillRect(-60, -98 + i * 17, 120, 7); } else heart(0, -66, 15, oc === '#ffffff' ? '#f0357f' : '#ffffff'); g.fillStyle = dk(oc, .25); g.fillRect(-60, -36, 120, 4); });
  if (of === 'dungarees') clip(bodyP, () => { g.fillStyle = lin(-44, 0, 44, 0, lt(oc, .2), oc, dk(oc, .15)); g.fillRect(-60, -56, 120, 60); g.fillRect(-23, -82, 46, 30); g.fillRect(-26, -120, 9, 44); g.fillRect(17, -120, 9, 44); R(-12, -70, 24, 18, 5, lt(oc, .3)); E(-20, -78, 4, 4, '#ffe58a'); E(20, -78, 4, 4, '#ffe58a'); });
  if (of === 'dress') { flare('M-31 -100C-20 -92 20 -92 31 -100C38 -76 52 -46 60 -26C40 -16 -40 -16 -60 -26C-52 -46 -38 -76 -31 -100Z'); for (let i = 0; i < 13; i++) E(-42 + (i % 5) * 21 + (i > 4 && i < 10 ? 8 : 0), -34 - Math.floor(i / 5) * 21, 3.6, 3.6, oc === '#ffffff' ? '#ff8fbd' : '#ffffff'); }
  if (of === 'tutu') { clip(bodyP, () => { g.fillStyle = oc; g.fillRect(-60, -98, 120, 48); }); for (let k = 0; k < 3; k++) for (let i = 0; i < 9; i++) E(-52 + i * 13 + (k % 2) * 4, -48 + k * 7 + sin(i * 1.7 + t * 3) * 1.2, 13, 9, [lt(oc, .55), lt(oc, .35), lt(oc, .7)][k]); bowShape(0, -57, .55, '#ffffff'); }
  if (of === 'gown') { flare('M-30 -100C-18 -92 18 -92 30 -100C32 -78 30 -66 30 -62C62 -50 76 -22 76 -4C40 8 -40 8 -76 -4C-76 -22 -62 -50 -30 -62C-30 -66 -32 -78 -30 -100Z'); for (let i = 0; i < 7; i++) E(-63 + i * 21, -4, 13, 9, lt(oc, .6)); P('M-30 -62C-10 -56 10 -56 30 -62L30 -55C10 -49 -10 -49 -30 -55Z', '#ffe58a'); for (let i = 0; i < 8; i++) spark(-52 + i * 15, -20 - rnd(i) * 26, 4 + sin(t * 4 + i) * 2, '#fff8d8'); }
  const col2 = lt(oc, .6), torso = (y0, y1, f = lin(-44, 0, 44, 0, lt(oc, .25), oc, dk(oc, .15))) => { g.fillStyle = f; g.fillRect(-60, y0, 120, y1 - y0); };
  if (of === 'pjs') clip(bodyP, () => { torso(-120, 0); for (let i = 0; i < 14; i++) star(-38 + (i % 5) * 19 + (i > 4 && i < 10 ? 9 : 0), -92 + Math.floor(i / 5) * 26, 5, '#fff3b8'); L('M0 -108L0 -10', col2, 3); [-84, -64, -44].forEach(y => E(6, y, 3, 3, '#fff')); });
  if (of === 'hoodie') { clip(bodyP, () => { torso(-120, -30); R(-24, -58, 48, 24, 10, dk(oc, .12)); }); E(0, -100, 32, 9, dk(oc, .15)); L('M-10 -96L-12 -78M10 -96L12 -78', '#fff', 3); E(-12, -76, 3.4, 3.4, '#fff'); E(12, -76, 3.4, 3.4, '#fff'); if (!o.back) { E(-6, -46, 4, 8, '#fff', -.2); E(6, -46, 4, 8, '#fff', .2); E(0, -38, 7, 6, '#fff'); } else E(0, -44, 11, 10, '#fff'); }
  if (of === 'raincoat') { flare('M-30 -102C-16 -94 16 -94 30 -102C40 -78 50 -40 54 -22C34 -14 -34 -14 -54 -22C-50 -40 -40 -78 -30 -102Z'); L('M0 -96L0 -18', dk(oc, .25), 3); [-80, -58, -36].forEach(y => R(-8, y, 16, 6, 3, '#fff')); R(-40, -50, 20, 14, 4, dk(oc, .12)); R(20, -50, 20, 14, 4, dk(oc, .12)); }
  if (of === 'sailor') { clip(bodyP, () => { torso(-120, -48, '#fff'); torso(-48, 0); R(-60, -52, 120, 5, 0, '#ffd84d'); }); P('M-32 -102L0 -66L32 -102L34 -86L0 -58L-34 -86Z', oc); L('M-32 -92L0 -63L32 -92', '#fff', 2); bowShape(0, -68, .62, '#f0357f'); }
  if (of === 'bee') { for (const s of [-1, 1]) at(s * 30, -80, 1, () => E(16, -14, 24, 15, 'rgba(225,246,255,.85)', -.5), 0, s * (1 + sin(t * 18) * .1)); clip(bodyP, () => { torso(-120, 0, '#ffd23f'); for (let i = 0; i < 3; i++) R(-60, -88 + i * 26, 120, 12, 0, '#4b3347'); }); }
  if (of === 'hero') { P('M-32 -102C-58 -70 -66 -30 -60 -10C-24 0 24 0 60 -10C66 -30 58 -70 32 -102Z', dk(oc, .12)); clip(bodyP, () => { torso(-120, -40); torso(-40, 0, '#ffd84d'); R(-60, -44, 120, 8, 0, '#fff'); }); star(0, -70, 19, '#ffd84d'); star(0, -69, 11, oc); E(-24, -102, 6, 6, '#ffd84d'); E(24, -102, 6, 6, '#ffd84d'); }
  if (of === 'mermaid') { const f = lin(-40, -60, 40, 0, lt(oc, .3), oc, '#7fb8f5'); P('M-46 -60C-46 -20 -26 -6 -10 -3C-26 14 -50 12 -58 2C-40 -4 -34 -6 -22 -10L22 -10C34 -6 40 -4 58 2C50 12 26 14 10 -3C26 -6 46 -20 46 -60Q0 -46 -46 -60Z', f); for (let r = 0; r < 3; r++) for (let i = -2; i < 3; i++) L(`M${i * 14 - 6 + (r % 2) * 7} ${-44 + r * 12}q6 7 12 0`, col2, 2); E(-15, -80, 13, 11, '#ff8fbd'); E(15, -80, 13, 11, '#ff8fbd'); L('M-15 -90L-15 -71M-22 -88L-19 -72M-8 -88L-11 -72M15 -90L15 -71M22 -88L19 -72M8 -88L11 -72', '#fff', 1.6); }
  if (of === 'stargown') { flare('M-30 -100C-18 -92 18 -92 30 -100C32 -78 30 -66 28 -62C60 -52 74 -24 80 -2C42 10 -42 10 -80 -2C-74 -24 -60 -52 -28 -62C-30 -66 -32 -78 -30 -100Z'); P('M-28 -62C-46 -50 -58 -26 -62 1C-44 5 -34 6 -26 6Z', 'rgba(255,255,255,.3)'); P('M28 -62C46 -50 58 -26 62 1C44 5 34 6 26 6Z', 'rgba(255,255,255,.3)'); for (let i = 0; i < 16; i++) star(-60 + rnd(i) * 120, -44 + rnd(i + 7) * 40, 4 + rnd(i) * 3 + sin(t * 3 + i) * 1.4, '#fff3b8', i); star(0, -62, 12, '#ffd84d'); for (let i = 0; i < 9; i++) star(-76 + i * 19, 0, 7, '#fff'); }
  // arms
  const sleeve = ['jumper', 'tee', 'gown', 'pjs', 'hoodie', 'raincoat', 'sailor', 'hero', 'stargown', 'bee'].includes(of);
  for (const s of [-1, 1]) { const up = happy ? 1.9 : 0, sw = moving ? sin(W + (s > 0 ? 0 : PI)) * .45 : sin(t * 2 + s) * .05; at(s * 36, -90, 1, () => { E(0, 21, 14, 26, F(0, 21, 26, limb)); if (sleeve) { E(0, 9, 15, 15, oc); E(0, 20, 15, 5, lt(oc, .4)); } E(0, 38, 7, 6, id === 'panda' ? '#ffc4d8' : lite); if (b.extra === 'wand' && s > 0) at(4, 40, 1, () => { L('M0 0L14 -46', '#fff4fa', 4); star(16, -54, 15, '#ffd84d', sin(t * 3) * .3); spark(30, -64, 5 + sin(t * 5) * 3, '#ffffff'); }, .35);
    if (s > 0 && b.extra === 'lolly') at(4, 40, 1, () => { L('M0 6L8 -30', '#fff', 4); E(10, -42, 16, 16, xc); g.beginPath(); g.arc(10, -42, 9, 0, 4.6); g.strokeStyle = '#fff'; g.lineWidth = 4; g.stroke(); }, .35);
    if (s > 0 && b.extra === 'balloon') at(4, 38, 1, () => { L('M0 0Q14 -50 6 -104', '#fff', 2); at(6 + sin(t * 1.5) * 4, -132, 1, () => { heart(0, 0, 30, xc); E(-10, -9, 6, 4, 'rgba(255,255,255,.7)', -.5); }); }, .3);
    if (s > 0 && b.extra === 'bag') at(2, 40, 1, () => { L('M-12 14C-12 -6 12 -6 12 14', dk(xc, .2), 4); R(-18, 12, 36, 27, 8, xc); R(-18, 12, 36, 11, 6, lt(xc, .3)); heart(0, 25, 7, '#ffd84d'); }, .35);
    if (s > 0 && b.extra === 'bouquet') at(2, 38, 1, () => { P('M-13 -8L13 -8L0 24Z', '#fff'); [[-12, -16], [0, -24], [12, -16], [0, -12]].forEach(([x, y], i) => flower(x, y, 12, [xc, '#fff', lt(xc, .5), '#ffd84d'][i], i === 3 ? '#fff' : '#ffb13c')); }, .3); }, -s * (.42 + up) + sw); }
  if (of === 'cape') { P('M-34 -103C-16 -92 16 -92 34 -103L30 -92C14 -82 -14 -82 -30 -92Z', dk(oc, .2)); heart(0, -88, 8, '#ffe58a'); }
  // head
  const hy = -138 + breathe, tilt = moving ? sin(W) * .035 : sin(t * 1.1 + (o.seed || 0)) * .035, hs = o.baby ? 1.17 : 1;
  at(0, hy + 38, hs, () => { g.translate(0, -38);
    const ear = b.ears || 'round', er = { round: 19, big: 26, tiny: 13, floppy: 19 }[ear];
    if (b.hat !== 'bunny') for (const s of [-1, 1]) { const ex = s * (ear === 'floppy' ? 50 : 39), ey = ear === 'floppy' ? -20 : -36; E(ex, ey, er, ear === 'floppy' ? 27 : er, F(ex, ey, er, limb), ear === 'floppy' ? -s * .35 : 0); E(ex, ey + 3, er * .58, ear === 'floppy' ? 16 : er * .58, id === 'panda' ? '#ffc4d8' : mix(lite, '#ff9dbf', .4), ear === 'floppy' ? -s * .35 : 0); }
    if (b.hat === 'bunny') for (const s of [-1, 1]) at(s * 22, -38, 1, () => { E(0, -28, 13, 36, hc); E(0, -26, 7, 26, lt(hc, .6)); }, s * .2 + sin(t * 2 + s) * .05);
    E(0, 0, 55, 46, F(0, 0, 52));
    if (id === 'galaxy') for (let i = 0; i < 12; i++) spark(-42 + rnd(i) * 84, -34 + rnd(i + 30) * 24, 2 + sin(t * 3 + i) * 1.5 + 1, '#ffffff');
    g.setLineDash([4, 4]); L('M0 -45L0 -8', dk(base, .22), 1.5); g.setLineDash([]);
    if (!o.back) { const fx = dir * 9, sp = 21;
    if (id === 'panda') { E(-sp + fx, -5, 14, 16, '#4b3347', .4); E(sp + fx, -5, 14, 16, '#4b3347', -.4); }
    E(-36 + fx, 11, 10, 7, 'rgba(255,90,140,.42)'); E(36 + fx, 11, 10, 7, 'rgba(255,90,140,.42)');
    E(fx * 1.3, 15, 24, 18, lite);
    const ek = o.sleep ? 'closed' : happy ? 'joy' : ((t + (o.seed || 0)) % 4.3 < .13 ? 'closed' : b.eyes || 'button');
    for (const s of [-1, 1]) at(s * sp + fx, -5, 1, () => { const ink = '#3b1530';
      if (ek === 'closed') L('M-7 0Q0 6 7 0', id === 'panda' ? '#ffe4ee' : ink, 3); else if (ek === 'joy') L('M-7 3Q0 -7 7 3', id === 'panda' ? '#ffe4ee' : ink, 3.4);
      else if (ek === 'heart') heart(0, 0, 11, '#f0357f'); else { const r = ek === 'sparkle' ? 10 : 7.6; if (id === 'panda' || id === 'galaxy') E(0, 0, r + 2, r + 2, '#ffffff'); E(0, 0, r, r, ink); if (ek === 'sparkle') E(0, 3.5, 6, 5, '#a8478f'); E(-2.6, -3, r * .36, r * .36, '#ffffff'); E(3, 3, r * .18, r * .18, '#ffffff'); if (ek === 'lash') L('M5 -6L11 -10M7.4 -2L13.5 -4M2 -8L5 -14', ink, 2.2); if (ek === 'sleepy') { P('M-11 -1C-10 -13 10 -13 11 -1Z', id === 'panda' ? '#4b3347' : dk(base, .1)); L('M-10 -1L10 -1', ink, 2.4); } } }, 0, s);
    E(fx * 1.5, 6, 9, 6.6, '#5c2340'); E(fx * 1.5 - 3, 4, 2.6, 1.8, 'rgba(255,255,255,.8)');
    at(fx * 1.4, 0, 1, () => { if (o.baby && !happy && !o.nodummy) { E(0, 20, 12, 9, '#ff7fb2'); E(0, 20, 6, 5, '#ffe58a'); } else { L('M0 12L0 17M-9 18Q-5 24 0 18Q5 24 9 18', '#5c2340', 2.6); if (happy) P('M-6 21Q0 34 6 21Q0 24 -6 21Z', '#e8447f'); } });
    if (b.extra === 'glasses') { for (const s of [-1, 1]) { g.beginPath(); g.arc(s * sp + fx, -5, 14, 0, TAU); g.strokeStyle = xc; g.lineWidth = 3.6; g.stroke(); } L(`M${-7 + fx} -6Q${fx} -11 ${7 + fx} -6`, xc, 3.6); }
    if (b.extra === 'stars') { for (const s of [-1, 1]) { star(s * sp + fx, -4, 20, xc); E(s * sp + fx - 4, -7, 4, 3, 'rgba(255,255,255,.7)'); } L(`M${-6 + fx} -8L${6 + fx} -8`, xc, 4); }
    if (b.extra === 'hearts') { for (const s of [-1, 1]) { heart(s * sp + fx, -4, 19, xc); heart(s * sp + fx - 4, -7, 7, 'rgba(255,255,255,.55)'); } L(`M${-6 + fx} -8L${6 + fx} -8`, xc, 4); } }
    // hats
    const h = b.hat;
    if (h === 'bow') bowShape(30, -36, 1.05, hc);
    if (h === 'flowers') for (let i = 0; i < 7; i++) { const a = -PI * .87 + i * PI * .123; E(cos(a) * 49, sin(a) * 40, 8, 5, '#6cc99a', a); flower(cos(a) * 47, sin(a) * 41, 10 + (i % 2) * 2, [lt(hc, .1), '#ffffff', lt(hc, .5)][i % 3]); }
    if (h === 'beanie') { P('M-46 -22C-46 -66 46 -66 46 -22Z', lin(-46, 0, 46, 0, lt(hc, .25), hc, dk(hc, .15))); for (let i = -2; i < 3; i++) L(`M${i * 16} -28L${i * 12} -50`, lt(hc, .4), 2.5); R(-50, -32, 100, 14, 7, lt(hc, .5)); E(0, -60, 13, 13, '#ffffff'); }
    if (h === 'sunhat') { E(0, -28, 70, 13, lin(0, -40, 0, -15, '#ffe9ae', '#f0c46c')); P('M-38 -30C-38 -70 38 -70 38 -30Z', lin(-38, 0, 38, 0, '#fff0c2', '#f3cd7c')); P('M-38.5 -34C-20 -27 20 -27 38.5 -34L38 -43C20 -36 -20 -36 -38 -43Z', hc); flower(26, -38, 11, '#ffffff'); }
    if (h === 'party') { P('M-24 -36L0 -92L24 -36Q0 -28 -24 -36Z', hc); L('M-17 -50Q0 -44 15 -54M-10 -66Q0 -62 8 -70', '#fff3b8', 5); star(0, -94, 12, '#ffd84d', t); }
    if (h === 'unicorn') { P('M-11 -40L4 -98L15 -40Q2 -34 -11 -40Z', lin(-10, 0, 14, 0, '#fff2c4', '#ffc7e0', '#d9b7ff')); L('M-8 -50L12 -56M-5 -62L10 -68M-1 -75L7 -79', '#ffffff', 2.6); flower(-20, -38, 12, hc); flower(24, -38, 12, lt(hc, .5)); flower(4, -36, 9, '#ffffff'); }
    if (h === 'tiara') { P('M-34 -30L-38 -58L-20 -46L0 -76L20 -46L38 -58L34 -30Q0 -42 -34 -30Z', lin(-36, -70, 36, -30, '#fff6cc', '#ffd257', '#f7a93f')); heart(0, -52, 9, hc); [-37, 37].forEach(x => E(x, -58, 5, 5, lt(hc, .4))); spark(12, -70, 6 + sin(t * 4) * 3, '#ffffff'); }
    if (h === 'beret') { P('M-50 -32C-52 -66 34 -74 50 -40C40 -26 -30 -22 -50 -32Z', lin(-50, 0, 50, 0, lt(hc, .25), hc, dk(hc, .15))); R(-34, -36, 70, 8, 4, dk(hc, .25)); L('M0 -60L4 -70', hc, 5); }
    if (h === 'clips') { fly(-36, -32, .95, hc, t * .25); fly(36, -32, .95, lt(hc, .35), t * .25 + 1); }
    if (h === 'headband') { L('M-46 -24C-34 -58 34 -58 46 -24', hc, 6); for (const s of [-1, 1]) at(s * 18, -46, 1, () => { L('M0 0L0 -24', '#fff', 3); heart(0, -32, 13, hc); }, s * .25 + sin(t * 5 + s) * .1); }
    if (h === 'chef') { [[-24, -66, 20], [24, -66, 20], [0, -76, 24]].forEach(a => E(a[0], a[1], a[2], a[2] * .9, '#fff')); R(-32, -62, 64, 32, 5, '#fff'); R(-34, -40, 68, 10, 4, hc); }
    if (h === 'phones') { L('M-52 -4C-56 -62 56 -62 52 -4', hc, 8); for (const s of [-1, 1]) { R(s * 53 - 9, -18, 18, 32, 8, dk(hc, .1)); heart(s * 55, -2, 7, '#fff'); } }
    if (h === 'cowgirl') { P('M-74 -40C-50 -20 50 -20 74 -40C60 -8 -60 -8 -74 -40Z', dk(hc, .12)); P('M-36 -28C-40 -80 -14 -76 0 -66C14 -76 40 -80 36 -28Q0 -18 -36 -28Z', hc); P('M-37 -40Q0 -30 37 -40L36 -28Q0 -18 -36 -28Z', '#fff'); star(0, -35, 9, '#ffd84d'); }
    if (h === 'berry') { P('M-48 -20C-46 -58 -16 -80 0 -80C16 -80 46 -58 48 -20Q0 -34 -48 -20Z', '#f0304f'); for (let i = 0; i < 9; i++) E(-30 + (i % 5) * 15 + (i > 4 ? 8 : 0), -38 - Math.floor(i / 5) * 18, 2, 3.4, '#ffe9a8'); P('M0 -70L-26 -76L-12 -82L-14 -94L0 -86L14 -94L12 -82L26 -76Z', '#5cc796'); }
    if (h === 'wizard') { P('M-34 -32C-20 -70 -4 -104 26 -110C16 -90 30 -60 36 -32Z', hc); P('M-64 -30C-40 -46 40 -46 64 -30C40 -14 -40 -14 -64 -30Z', dk(hc, .15)); [[-6, -56, 8], [12, -76, 6], [18, -48, 5]].forEach(a => star(a[0], a[1], a[2], '#ffd84d', t * .5)); star(28, -110, 9, '#fff3b8', t); }
    if (h === 'halo') { fade(.4, () => { g.beginPath(); g.ellipse(0, -62 + sin(t * 2) * 3, 34, 10, 0, 0, TAU); g.strokeStyle = '#fff3a8'; g.lineWidth = 14; g.stroke(); }); g.beginPath(); g.ellipse(0, -62 + sin(t * 2) * 3, 34, 10, 0, 0, TAU); g.strokeStyle = '#ffd84d'; g.lineWidth = 6; g.stroke(); }
  }, tilt);
  if (o.back && !['gown', 'cape', 'dress', 'tutu'].includes(of)) E(0, -38, 12, 11, F(0, -38, 12, limb));
  // neck things
  const ny = -98;
  if (b.extra === 'scarf') { R(-34, ny - 7, 68, 16, 8, xc); at(16, ny, 1, () => { R(-7, 0, 15, 42, 5, dk(xc, .12)); R(-7, 26, 15, 6, 0, lt(xc, .6)); }, sin(t * 2) * .08 - .1); for (let i = 0; i < 4; i++) R(-27 + i * 15, ny - 6, 5, 14, 2, lt(xc, .6)); }
  if (b.extra === 'bowtie' && !o.back) bowShape(0, ny + 4, .85, xc);
  if (b.extra === 'necklace' && !o.back) for (let i = 0; i < 9; i++) { const a = PI * (.12 + i * .095); E(cos(a) * 29, ny - 8 + sin(a) * 18, 4.6, 4.6, lt(xc, .75)); E(cos(a) * 29 - 1.4, ny - 9.4 + sin(a) * 18, 1.6, 1.6, '#ffffff'); }
  if (b.extra === 'locket' && !o.back) { L(`M-26 ${ny}Q0 ${ny + 30} 26 ${ny}`, '#ffd257', 3); heart(0, ny + 22, 11, xc); heart(-2, ny + 20, 4, '#fff'); }
  if (b.extra === 'guitar') at(6, -46, 1, () => { if (o.back) return L('M-30 -44L30 30', '#a8557c', 5); L('M0 0L56 0', '#a8607c', 8); R(52, -8, 15, 16, 4, '#a8607c'); E(-20, 0, 21, 19, xc); E(0, 0, 15, 14, xc); E(-8, 0, 7, 7, '#5c2340'); L('M-24 -3L60 -3M-24 3L60 3', '#fff', 1.4); }, -.45);
  if (o.mud) for (let i = 0; i < 9 * o.mud; i++) E(-40 + rnd(i + 40) * 80, -20 - rnd(i + 60) * 140, 5 + rnd(i) * 7, 4 + rnd(i + 2) * 5, 'rgba(120,74,60,.62)', i);
  if (lv >= 4) for (let i = 0; i < 6; i++) { const a = t * .9 + i * TAU / 6; heart(cos(a) * 46, -204 + sin(a) * 9, 7, i % 2 ? '#ff5f9e' : '#ffd84d'); }
  g.restore();
  if (lv >= 6) for (let i = 0; i < 4; i++) { const a = t * .8 + i * TAU / 4; at(cos(a) * 74, -46 + sin(a) * 14, .62, () => TRE.sweet[1](), sin(t * 3 + i) * .4); }
  if (lv >= 7) for (let i = 0; i < 3; i++) { const a = t * 1.1 + i * TAU / 3; fly(cos(a) * 80, -150 + sin(a * 2) * 26, .85, RAIN[i * 2], t + i); }
  if (lv >= 2) for (let i = 0; i < 9; i++) { const p = (t * .35 + rnd(i)) % 1; fade(sin(p * PI), () => spark((rnd(i + 9) - .5) * 160 - dir * p * 50, -20 - p * 170, 6 + rnd(i + 3) * 5, ['#ffffff', '#ffe27a', '#ff9ecb'][i % 3])); }
}

/* ---------- house ---------- */
const SIZES = [['cottage', 'Cottage', 0], ['tall', 'Tall house', 0], ['wide', 'Long house', 0]];
const WALLS = [['plain', 'Smooth', 0], ['boards', 'Boards', 0], ['brick', 'Brick', 0], ['stone', 'Pebbles', 0], ['ginger', 'Gingerbread', 50]];
const ROOFS = [['gable', 'Pointy', 0], ['barn', 'Barn', 0], ['tiles', 'Petal tiles', 0], ['mushroom', 'Mushroom', 0], ['castle', 'Castle', 100]];
const DOORS = [['arch', 'Arched', 0], ['round', 'Round', 0], ['square', 'Cottage', 0], ['heart', 'Heart window', 0]];
const WINS = [['square', 'Square', 0], ['round', 'Round', 0], ['arch', 'Arched', 0], ['heart', 'Heart', 0]];
const GARDEN = [['chimney', 'Chimney', 0], ['boxes', 'Flower boxes', 0], ['fence', 'Fence', 0], ['tree', 'Blossom tree', 0], ['tulips', 'Tulips', 0], ['letter', 'Letterbox', 0], ['lights', 'Fairy lights', 0], ['canes', 'Candy canes', 35], ['swing', 'Swing', 45], ['fountain', 'Fountain', 60], ['rainbow', 'Rainbow', 80]];
const HCOLS = ['#ffb3cf', '#ff6f9f', '#fff3f7', '#ffd98a', '#a9e5cd', '#a5d8f7', '#cdb2f3', '#ff9478'];
const HS = { cottage: [180, 112], tall: [146, 186], wide: [244, 108] };
function tree(x, y, s, c, t = 0) { at(x, y, s, () => { P('M-7 0C-4 -30 -5 -50 -12 -70L12 -70C5 -50 6 -30 9 0Z', '#a8607c'); const k = sin(t + x) * 2;[[-24, -84, 30], [24, -86, 30], [0, -112, 34], [-2, -80, 28]].forEach(([a, b, r]) => E(a + k, b, r, r * .9, c)); [[-30, -92, 14], [-6, -122, 17], [20, -96, 14]].forEach(([a, b, r]) => E(a + k, b, r, r * .8, lt(c, .4))); for (let i = 0; i < 7; i++) flower(-40 + rnd(i) * 78 + k, -128 + rnd(i + 5) * 58, 5, '#ffffff', '#ffd84d'); }); }
function wallFill(h, W, H) {
  const c = h.wallCol; g.fillStyle = h.wall === 'ginger' ? lin(-W / 2, 0, W / 2, 0, '#d99558', '#b9713f') : lin(-W / 2, 0, W / 2, 0, lt(c, .35), c, dk(c, .1)); g.fillRect(-W / 2, -H, W, H);
  const ln = h.wall === 'ginger' ? '#a8602f' : dk(c, .16);
  if (h.wall === 'boards') for (let y = -H + 14; y < 0; y += 14) { g.fillStyle = ln; g.fillRect(-W / 2, y, W, 2); }
  g.save(); g.beginPath(); g.rect(-W / 2, -H, W, H); g.clip();
  if (h.wall === 'brick') for (let r = 0; r * 13 < H; r++) for (let i = -1; i * 26 < W; i++) if (rnd(r * 31 + i) > .45) R(-W / 2 + i * 26 + (r % 2) * 13 + 2, -H + r * 13 + 2, 22, 9, 2, rnd(r + i * 7) > .5 ? ln : lt(c, .5));
  if (h.wall === 'stone') for (let i = 0; i < W * H / 420; i++) E(-W / 2 + rnd(i) * W, -H + rnd(i + 99) * H, 8 + rnd(i + 4) * 6, 6 + rnd(i + 8) * 3, i % 2 ? ln : lt(c, .5));
  g.restore();
}
function windowAt(x, y, s, h, t) { if (!h.win) return; at(x, y, s, () => {
  const f = h.winCol, q = lin(0, -18, 0, 18, '#fff3b0', '#ffc879');
  const shape = (d, f) => h.win === 'round' ? E(0, 0, 17 + d, 17 + d, f) : h.win === 'heart' ? heart(0, 1, 21 + d * 1.3, f) : h.win === 'arch' ? (P0(d), g.fillStyle = f, g.fill()) : R(-16 - d, -16 - d, 32 + 2 * d, 32 + 2 * d, 4 + d, f);
  const P0 = d => { g.beginPath(); g.moveTo(-15 - d, 18 + d); g.lineTo(-15 - d, -4); g.arc(0, -4, 15 + d, PI, 0); g.lineTo(15 + d, 18 + d); g.closePath(); };
  shape(5, f); shape(0, q); if (h.win !== 'heart') { L('M0 -16L0 16M-15 0L15 0', f, 3); } E(-6, -7, 4, 2.4, 'rgba(255,255,255,.7)', -.6);
  if ((h.garden || []).includes('boxes')) { R(-21, 20, 42, 9, 3, '#c9668c'); for (let i = 0; i < 5; i++) flower(-16 + i * 8, 17 + (i % 2) * 2, 6, ['#ff5f9e', '#ffffff', '#ffd84d'][i % 3], '#ff9d3c'); }
}); }
function house(h, t = 0) { // ground centre at 0,0
  const [W, H] = HS[h.size] || HS.cottage, G = h.garden || [], w = W / 2, rc = h.roofCol;
  if (G.includes('rainbow')) RAIN.forEach((c, i) => { g.beginPath(); g.arc(0, 0, 178 - i * 9 + H * .35, PI, 0); g.strokeStyle = c; g.globalAlpha = .75; g.lineWidth = 9.5; g.stroke(); g.globalAlpha = 1; });
  if (G.includes('tree')) tree(-w - 34, 2, 1.05, '#ff9fc6', t);
  if (G.includes('swing')) { tree(w + 40, 2, .95, '#ffb7a8', t + 2); at(w + 30, -62, 1, () => { L('M-9 0L-9 44M9 0L9 44', '#fff3f7', 2.5); R(-14, 42, 28, 6, 3, '#f0357f'); }, sin(t * 1.6) * .22); }
  E(0, 2, w + 24, 10, 'rgba(110,20,80,.2)');
  if (!h.wall) { g.setLineDash([8, 8]); L(`M${-w} 0L${-w} ${-H}L${w} ${-H}L${w} 0`, '#d61f69', 3); L(`M${-w - 16} ${-H}L0 ${-H - 74}L${w + 16} ${-H}`, '#d61f69', 3); g.setLineDash([]); R(-w - 8, -10, W + 16, 12, 4, '#e9b6c9'); }
  if (G.includes('chimney') && h.roof) { const cy = -H - (h.roof === 'castle' ? 50 : 62); R(w * .4, cy, 24, 66, 3, dk(h.wallCol || '#ffb3cf', .2)); R(w * .4 - 4, cy - 4, 32, 10, 4, lt(rc, .4)); for (let i = 0; i < 4; i++) { const p = (t * .22 + i / 4) % 1; fade((1 - p) * .9, () => heart(w * .4 + 12 + sin(p * 7 + i) * 9, cy - 8 - p * 64, 5 + p * 10, '#ffffff')); } }
  if (h.wall) {
    if (h.roof === 'castle') for (const s of [-1, 1]) { const tx = s * (w + 2); g.save(); g.translate(tx, 0); wallFill(h, 40, H + 26); g.restore(); }
    wallFill(h, W, H);
    g.fillStyle = 'rgba(110,20,80,.14)'; g.fillRect(-w, -H, W, 13);
    if (['gable', 'tiles', 'barn'].includes(h.roof)) { /* gable face */ }
    R(-w - 5, -9, W + 10, 11, 4, lt(h.wallCol, .5));
  }
  const rg = h.roof && lin(-w, 0, w, 0, lt(rc, .28), rc, dk(rc, .22));
  if (h.roof === 'gable' || h.roof === 'tiles') { const top = -H - 78, d = `M${-w - 20} ${-H + 8}L${-w * .28} ${top + 4}Q0 ${top - 12} ${w * .28} ${top + 4}L${w + 20} ${-H + 8}Q0 ${-H + 16} ${-w - 20} ${-H + 8}Z`; P(d, rg);
    if (h.roof === 'tiles') { g.save(); g.clip(path(d)); for (let r = 0; r < 7; r++) for (let i = -9; i < 10; i++) { const X = i * 22 + (r % 2) * 11, Y = -H + 6 - (r) * 14; } for (let r = 6; r >= 0; r--) for (let i = -8; i < 9; i++) E(i * 20 + (r % 2) * 10, -H - r * 14 - 2, 11, 12, (i + r) % 3 ? (r % 2 ? rc : lt(rc, .18)) : lt(rc, .42)); g.restore(); }
    L(`M${-w - 20} ${-H + 8}Q0 ${-H + 16} ${w + 20} ${-H + 8}`, lt(rc, .65), 6); if (h.wall) { E(0, -H - 34, 15, 15, lt(rc, .7)); E(0, -H - 34, 10, 10, '#ffe08e'); L(`M0 ${-H - 44}L0 ${-H - 24}M-10 ${-H - 34}L10 ${-H - 34}`, lt(rc, .7), 2.5); } }
  if (h.roof === 'barn') { P(`M${-w - 18} ${-H + 8}L${-w * .8} ${-H - 44}L${-w * .3} ${-H - 78}L${w * .3} ${-H - 78}L${w * .8} ${-H - 44}L${w + 18} ${-H + 8}Z`, rg); for (let i = -4; i <= 4; i++) L(`M${i * w * .22} ${-H + 4}L${i * w * .1} ${-H - 74}`, dk(rc, .14), 2); L(`M${-w - 18} ${-H + 8}L${-w * .8} ${-H - 44}L${-w * .3} ${-H - 78}L${w * .3} ${-H - 78}L${w * .8} ${-H - 44}L${w + 18} ${-H + 8}`, lt(rc, .65), 6); heart(0, -H - 34, 19, lt(rc, .7)); }
  if (h.roof === 'mushroom') { const d = `M${-w - 34} ${-H + 12}C${-w - 30} ${-H - 128} ${w + 30} ${-H - 128} ${w + 34} ${-H + 12}Q0 ${-H + 34} ${-w - 34} ${-H + 12}Z`; P(d, rg); g.save(); g.clip(path(d)); [[-.62, -30, 15], [0, -66, 20], [.6, -36, 17], [-.2, -20, 11], [.95, -8, 11], [-1, -2, 12], [.28, -14, 9]].forEach(([a, b, r]) => E(a * w, -H + b, r, r * .8, '#fff6fa')); g.restore(); L(`M${-w - 34} ${-H + 12}Q0 ${-H + 34} ${w + 34} ${-H + 12}`, lt(rc, .5), 5); }
  if (h.roof === 'castle') { for (let i = 0; i * 22 < W; i++) R(-w + i * 22 + 2, -H - 14, 14, 18, 2, lt(h.wallCol || '#ffb3cf', .3)); const cone = (x, y, r, k) => { P(`M${x - r} ${y}L${x} ${y - k}L${x + r} ${y}Q${x} ${y + 9} ${x - r} ${y}Z`, lin(x - r, 0, x + r, 0, lt(rc, .3), rc, dk(rc, .25))); L(`M${x} ${y - k}L${x} ${y - k - 20}`, '#ffe58a', 2.5); at(x, y - k - 20, 1, () => P(`M0 0Q9 ${-3 + sin(t * 4) * 3} 18 4Q9 ${8 + sin(t * 4) * 3} 0 10Z`, '#ffd84d')); }; cone(-w - 2, -H - 24, 29, 62); cone(w + 2, -H - 24, 29, 62); g.save(); g.translate(0, -H); if (h.wall) wallFill(h, 56, 34); g.restore(); cone(0, -H - 32, 38, 66); heart(0, -H - 14, 12, '#fff1b8'); }
  if (h.wall === 'ginger' && h.wall) { for (let i = 0; i * 15 < W; i++) E(-w + 8 + i * 15, -H + 10, 8.5, 9 + rnd(i) * 12, '#fff8fb'); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) E(s * (w - 8), -H + 40 + i * (H - 52) / 4, 5.5, 5.5, RAIN[(i + (s > 0 ? 2 : 0)) % 6]); }
  // windows & door
  if (h.size === 'tall') { [[-40, -H + 40], [40, -H + 40], [-46, -50], [46, -50]].forEach(p => windowAt(p[0], p[1], .92, h, t)); } else if (h.size === 'wide') [[-90, -62], [-47, -62], [47, -62], [90, -62]].forEach(p => windowAt(p[0], p[1], .92, h, t)); else [[-58, -62], [58, -62]].forEach(p => windowAt(p[0], p[1], 1.1, h, t));
  if (h.door) { const c = h.doorCol, q = lin(-20, 0, 20, 0, lt(c, .2), c, dk(c, .2)), sh = d => { g.beginPath(); if (h.door === 'round') { g.ellipse(0, -34, 28 + d, 34 + d, 0, 0, TAU); } else if (h.door === 'square') g.rect(-21 - d, -70 - d, 42 + 2 * d, 70 + d); else { g.moveTo(-22 - d, 0); g.lineTo(-22 - d, -48); g.arc(0, -48, 22 + d, PI, 0); g.lineTo(22 + d, 0); g.closePath(); } }; sh(6); g.fillStyle = lt(c, .7); g.fill(); sh(0); g.fillStyle = q; g.fill();
    if (h.door === 'heart') heart(0, -46, 15, '#ffe9a8'); else if (h.door === 'round') { E(0, -46, 11, 11, '#ffe9a8'); L('M0 -57L0 -35M-11 -46L11 -46', c, 2.5); } else if (h.door === 'square') { R(-14, -62, 28, 24, 3, '#ffe9a8'); L('M0 -62L0 -38M-14 -50L14 -50', c, 2.5); } else { L('M-8 -4L-8 -62M7 -4L7 -62', dk(c, .22), 2); star(0, -44, 8, '#ffe9a8'); } E(14, -26, 4, 4, '#ffd84d'); }
  if (G.includes('lights') && h.wall) for (let i = 0; i < 13; i++) { const x = -w - 8 + i * (W + 16) / 12, y = -H + 20 + sin(i * PI / 3) ** 2 * 11, c = RAIN[i % 6]; if (sin(t * 3 + i * 2) > -.4) fade(.4, () => E(x, y, 11, 11, c)); E(x, y, 4.4, 5.6, lt(c, .2)); }
  if (G.includes('letter')) at(-w * .62 - 24, 14, 1, () => { L('M0 0L0 -28', '#fff3f7', 5); R(-15, -46, 30, 21, 9, '#f0357f'); R(-9, -38, 18, 4, 2, '#ffd6e6'); L('M15 -40L15 -54', '#ffd84d', 3.4); });
  if (G.includes('canes')) for (const s of [-1, 1]) at(s * (h.size === 'tall' ? 40 : 38), 6, 1, () => { const d = 'M0 0L0 -44C0 -62 20 -62 20 -46'; L(d, '#ffffff', 8); g.setLineDash([7, 8]); g.lineCap = 'butt'; g.strokeStyle = '#f0357f'; g.lineWidth = 8; g.stroke(path(d)); g.setLineDash([]); }, 0, s);
  if (G.includes('tulips')) for (let i = 0; i < 14; i++) { const x = -w - 10 + i * (W + 20) / 13; if (abs(x) < 34) continue; at(x, 6 + (i % 2) * 5, 1, () => { L('M0 0L0 -15M0 -2Q6 -6 7 -11', '#57b98a', 2.6); P('M-6 -24L-3 -20L0 -26L3 -20L6 -24C8 -12 -8 -12 -6 -24Z', ['#ff5f9e', '#ffd04d', '#ffffff', '#b98bf0'][i % 4]); }, sin(t * 1.5 + i) * .06); }
  if (G.includes('fence')) for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const x = s * (44 + i * 23); if (i < 4) { R(Math.min(x, x + s * 23), 2, 23, 5, 2, '#ffe3ee'); R(Math.min(x, x + s * 23), 14, 23, 5, 2, '#ffe3ee'); } at(x, 24, 1, () => P('M-6 0L-6 -26L0 -34L6 -26L6 0Z', '#ffffff')); }
  if (G.includes('fountain')) at(w * .55 + 34, 34, .8, () => { E(0, 0, 44, 12, '#ff9ec4'); E(0, -4, 38, 8, '#8fdcf5'); R(-6, -40, 12, 36, 4, '#ffc3da'); E(0, -40, 22, 7, '#ff9ec4'); E(0, -42, 17, 4, '#b5ecfb'); for (let i = 0; i < 12; i++) { const p = (t * .8 + i / 12) % 1, s = i % 2 ? 1 : -1; E(s * p * 32, -46 - sin(p * PI) * 30 + p * 38, 3, 4, '#d9f6ff'); } heart(0, -56, 9, '#f0357f'); });
}

/* ---------- room ---------- */
const PAPERS = [['hearts', 'Hearts', 0], ['stripes', 'Stripes', 0], ['dots', 'Dots', 0], ['stars', 'Stars', 0], ['flowers', 'Flowers', 0]];
const FLOORS = [['wood', 'Wood', 0], ['check', 'Checks', 0], ['carpet', 'Fluffy carpet', 0]];
const FURN = [['bed', 'Big bed', 0], ['cot', 'Baby cot', 0], ['sofa', 'Sofa', 0], ['rug', 'Rug', 0], ['table', 'Tea table', 0], ['lamp', 'Lamp', 0], ['shelf', 'Bookshelf', 0], ['plant', 'Plant', 0], ['picture', 'Picture', 0], ['toys', 'Toy box', 0],
  ['cake', 'Cake stand', 30], ['mirror', 'Heart mirror', 40], ['chandelier', 'Chandelier', 55], ['tent', 'Fairy tent', 60], ['unicorn', 'Rocking unicorn', 70], ['piano', 'Pink piano', 80], ['canopy', 'Princess bed', 90],
  ['daisy', 'Giant daisy', 'meadow'], ['stool', 'Toadstool seat', 'wood'], ['shell', 'Shell throne', 'bay'], ['moon', 'Moon lamp', 'hill']];
const WALLHUNG = ['picture', 'mirror', 'chandelier', 'moon'];
const legs = (xs, y, f = '#c9668c') => xs.forEach(x => R(x - 4, y, 8, -y, 3, f));
const FD = {
  bed(t) { legs([-62, 62], -14); R(-70, -84, 16, 78, 8, '#e8588f'); R(56, -56, 14, 50, 7, '#e8588f'); R(-62, -40, 124, 28, 8, '#fff6fa'); R(-54, -56, 38, 22, 11, '#ffffff'); P('M-14 -46C10 -56 50 -52 62 -42L62 -12L-14 -12Z', '#ff9ec4'); for (let i = 0; i < 5; i++) heart(-2 + i * 13, -28 + (i % 2) * 8, 5, '#ffffff'); },
  cot(t) { legs([-34, 34], -12); R(-38, -30, 76, 18, 5, '#fff'); R(-28, -40, 26, 14, 7, '#ffd6e6'); P('M-6 -34Q14 -42 34 -32L34 -16L-6 -16Z', '#a9dff5'); for (let i = 0; i < 7; i++) R(-37 + i * 11.6, -56, 5, 44, 2, '#ffb9d3'); R(-42, -61, 84, 8, 4, '#f0357f'); L('M30 -58C36 -110 10 -112 4 -104', '#ffd3e4', 4); at(4, -104, 1, () => [-14, 0, 14].forEach((x, i) => { L(`M0 0L${x} 14`, '#ffd3e4', 2); i === 1 ? heart(x, 20, 7, '#ff5f9e') : star(x, 20, 7, '#ffd84d'); }), sin(t * 1.5) * .15); },
  sofa() { legs([-52, 52], -10); R(-58, -66, 116, 50, 20, '#f2689b'); R(-50, -34, 50, 22, 9, '#ff94ba'); R(0, -34, 50, 22, 9, '#ff94ba'); R(-68, -48, 22, 40, 11, '#e34d86'); R(46, -48, 22, 40, 11, '#e34d86'); heart(-24, -44, 14, '#fff0f5', -.2); at(28, -42, 1, () => R(-11, -11, 22, 22, 5, '#ffd98a'), .3); },
  rug() { E(0, -10, 84, 22, '#ff7fae'); E(0, -11, 70, 17, '#ffe3ee'); E(0, -11, 50, 12, '#ffb3cf'); E(0, -11, 28, 6.5, '#fff'); },
  table(t) { R(-5, -38, 10, 34, 3, '#c9668c'); E(0, -4, 22, 5, '#c9668c'); E(0, -40, 46, 11, '#ffd6e6'); E(0, -43, 46, 11, '#fff6fa'); R(-14, -66, 24, 20, 9, '#8fd3f0'); L('M10 -60Q22 -58 16 -68M-14 -60Q-24 -58 -20 -50', '#8fd3f0', 4); E(-2, -68, 6, 3, '#f0357f'); [-30, 28].forEach(x => { R(x - 7, -54, 14, 10, 4, '#ff9ec4'); }); fade(.6, () => L(`M-2 -78Q${sin(t * 2) * 5} -86 -2 -94`, '#ffffff', 3)); },
  lamp(t) { fade(.35 + sin(t * 2) * .04, () => E(0, -92, 58, 58, rad(0, -92, 58, '#fff0a8', 'rgba(255,240,168,0)'))); E(0, -4, 18, 5, '#c9668c'); R(-3, -80, 6, 76, 3, '#d97ba0'); P('M-16 -112L16 -112L28 -74Q0 -66 -28 -74Z', lin(0, -112, 0, -70, '#ff9ec4', '#ffe9a8')); for (let i = 0; i < 6; i++) E(-23 + i * 9.4, -70, 3, 3, '#f0357f'); },
  shelf() { R(-40, -112, 80, 112, 6, '#d97ba0'); [-104, -70, -36].forEach((y, r) => { R(-34, y, 68, 28, 3, '#a84a72'); for (let i = 0; i < 6; i++) if (!(r === 1 && i > 3) && !(r === 2 && i < 2)) R(-32 + i * 10.5, y + 28 - 18 - rnd(i + r * 7) * 8, 8, 18 + rnd(i + r * 7) * 8, 1.5, RAIN[(i + r * 2) % 6]); }); star(20, -53, 9, '#ffd84d'); E(-23, -20, 9, 9, '#ffe3ee'); },
  plant(t) { for (let i = 0; i < 7; i++) at(0, -30, 1, () => P('M0 0C-12 -20 -8 -44 0 -56C8 -44 12 -20 0 0Z', i % 2 ? '#5fc796' : '#86dcb0'), -1.1 + i * .37 + sin(t + i) * .02); P('M-20 -34L20 -34L14 0L-14 0Z', '#ff7fae'); R(-23, -40, 46, 10, 4, '#ff9ec4'); heart(0, -17, 9, '#fff'); },
  picture() { R(-34, -52, 68, 52, 5, '#ffd36b'); R(-28, -46, 56, 40, 3, '#bfe9fb'); E(-8, -2, 26, 14, '#9fe0bd'); clip(() => rrPath(-28, -46, 56, 40, 3), () => { RAIN.forEach((c, i) => { g.beginPath(); g.arc(2, -6, 28 - i * 3, PI, 0); g.strokeStyle = c; g.lineWidth = 3; g.stroke(); }); E(4, -2, 40, 9, '#8ad8ae'); }); },
  toys() { E(-20, -44, 13, 13, '#ffd84d'); star(6, -48, 15, '#7fcdf5', .3); E(26, -44, 11, 11, '#ff7fae'); R(-40, -38, 80, 36, 7, '#b98bf0'); R(-44, -42, 88, 10, 5, '#d9bdfa'); ['#ff5f9e', '#ffd84d', '#8fe3b0'].forEach((c, i) => heart(-22 + i * 22, -17, 9, c)); },
  cake(t) { E(0, -4, 22, 5, '#ffc3da'); R(-4, -26, 8, 24, 3, '#ffc3da'); E(0, -28, 40, 8, '#ffe3ee'); R(-30, -58, 60, 28, 6, '#ff94ba'); R(-20, -82, 40, 26, 6, '#fff0f5'); for (let i = 0; i < 6; i++) E(-25 + i * 10, -55, 6, 7, '#fff'); E(0, -86, 7, 7, '#e8305f'); for (let i = 0; i < 4; i++) E(-14 + i * 9.4, -66, 3, 3, RAIN[i]); },
  mirror(t) { heart(0, -40, 48, '#ffd36b'); heart(0, -40, 39, lin(-20, -20, 20, 20, '#ffffff', '#c5ecfb', '#ffd0e4')); L('M-18 -44L-4 -60M-12 -34L8 -56', '#ffffff', 3.5); },
  chandelier(t) { L('M0 -100L0 -62', '#ffd36b', 3); at(0, -100, 1, () => { E(0, 40, 9, 9, '#ff9ec4'); L('M0 50C-10 80 -48 76 -48 52M0 50C10 80 48 76 48 52M0 50L0 60', '#ffd36b', 4); [-48, 0, 48].forEach((x, i) => { fade(.4, () => E(x, 42, 16, 16, '#fff3b0')); R(x - 4, 42, 8, 14, 2, '#fff'); E(x, 38, 3.6, 6 + sin(t * 9 + i) * 1, '#ffb347'); }); for (let i = 0; i < 7; i++) E(-36 + i * 12, 76 + sin(i * PI / 6) * 8, 3.6, 5.5, i % 2 ? '#ffc3da' : '#c5ecfb'); }, sin(t) * .03); },
  tent(t) { P('M0 -128L-58 0L58 0Z', '#ffd3e4'); P('M0 -128L-22 0L22 0Z', '#a84a72'); P('M0 -128Q-10 -50 -40 0L-58 0Z', '#ff9ec4'); P('M0 -128Q10 -50 40 0L58 0Z', '#ff9ec4'); L('M0 -128L-8 -142M0 -128L8 -142', '#ffd36b', 4); for (let i = 0; i < 9; i++) { const s = i < 5 ? -1 : 1, k = (i % 5) / 4.4 + .1; E(s * 58 * k, -128 + 128 * k, 4, 4, sin(t * 3 + i) > 0 ? '#fff3a0' : '#ffc94a'); } star(-34, -22, 6, '#fff'); star(36, -18, 6, '#fff'); },
  unicorn(t) { at(0, 0, 1, () => { L('M-46 -12Q0 8 46 -12', '#f0357f', 7); L('M-22 -30L-26 -8M20 -30L24 -8', '#fff', 9); E(0, -44, 34, 20, '#ffffff'); P('M16 -52C20 -74 26 -86 40 -88C56 -86 62 -74 58 -68C48 -66 42 -62 38 -40Z', '#ffffff'); P('M38 -88L46 -112L48 -86Z', '#ffd36b'); L('M34 -90C18 -86 14 -66 12 -56', '#ff7fae', 9); L('M27 -88C12 -80 8 -66 4 -58', '#b98bf0', 6); L('M-33 -50C-50 -48 -48 -28 -54 -24', '#ff7fae', 8); E(46, -76, 3, 3, '#3b1530'); E(51, -69, 4, 2.6, '#ffb9d3'); R(-12, -66, 24, 12, 5, '#ffd36b'); }, sin(t * 2) * .06); },
  piano() { legs([-42, 42], -24, '#d9447f'); R(-52, -92, 104, 72, 8, '#ff8fb8'); R(-58, -46, 116, 15, 4, '#f0588f'); R(-50, -46, 100, 11, 2, '#fff'); for (let i = 0; i < 12; i++) R(-45 + i * 8, -46, 4, 7, 1, '#5c2340'); R(-26, -82, 52, 26, 3, '#fff6fa'); L('M-16 -66L-16 -76L-6 -78L-6 -68M8 -64L8 -76', '#f0357f', 2.4); E(-19, -65, 3.4, 2.6, '#f0357f'); E(-9, -67, 3.4, 2.6, '#f0357f'); E(5, -63, 3.4, 2.6, '#f0357f'); },
  canopy(t) { R(-74, -134, 8, 134, 4, '#ffd36b'); R(66, -134, 8, 134, 4, '#ffd36b'); R(-66, -44, 132, 32, 8, '#fff'); R(-58, -62, 42, 24, 12, '#ffe3ee'); P('M-16 -50C10 -60 52 -56 66 -46L66 -6L-16 -6Z', '#d3b0f7'); for (let i = 0; i < 6; i++) star(-4 + i * 12, -28 + (i % 2) * 10, 5, '#fff3b8'); P('M-74 -132C-40 -120 -46 -60 -74 -30Z', '#ff9ec4'); P('M74 -132C40 -120 46 -60 74 -30Z', '#ff9ec4'); for (let i = 0; i < 8; i++) E(-65 + i * 18.6, -126, 12, 13, i % 2 ? '#ff7fae' : '#ffb3cf'); R(-78, -142, 156, 13, 6, '#ffd36b'); heart(0, -146, 15, '#f0357f'); },
  daisy(t) { L('M0 0Q-6 -40 0 -80', '#57b98a', 7); P('M-2 -30C-30 -44 -36 -24 -38 -18C-22 -10 -8 -16 -2 -30Z', '#6fd0a0'); flower(0, -92, 38, '#ffffff', '#ffd04d', 10, t * .1); E(-8, -94, 2.4, 3, '#5c2340'); E(8, -94, 2.4, 3, '#5c2340'); L('M-5 -87Q0 -82 5 -87', '#5c2340', 2); },
  stool() { P('M-14 -34L14 -34L20 0L-20 0Z', '#fff0e4'); P('M-42 -30C-40 -72 40 -72 42 -30Q0 -18 -42 -30Z', lin(-40, 0, 40, 0, '#ff7f9f', '#e5315f')); [[-22, -42, 7], [2, -54, 8], [24, -40, 6]].forEach(a => E(a[0], a[1], a[2], a[2] * .8, '#fff')); },
  shell(t) { for (let i = 0; i < 7; i++) at(0, -30, 1, () => E(0, -46, 15, 40, i % 2 ? '#ffb3cf' : '#ffd6e6'), -1.05 + i * .35); E(0, -24, 46, 17, '#f2689b'); E(0, -29, 40, 12, '#fff0f5'); R(-34, -18, 68, 16, 7, '#ff9ec4'); [-40, 40].forEach(x => E(x, -34, 9, 9, '#fff')); },
  moon(t) { fade(.5, () => E(0, -34, 56, 56, rad(0, -34, 56, '#fff3a8', 'rgba(255,243,168,0)'))); P('M10 -70C-36 -66 -40 -6 6 0C-16 -18 -16 -52 10 -70Z', '#ffe58a'); L('M-18 -36Q-14 -32 -10 -36', '#c98a2c', 2.4); at(22, -58, 1, () => star(0, 10, 9, '#ffd04d'), sin(t * 2) * .3); },
};
function roomBack(r, vw, vh, gy, t) {
  const c = r.paperCol, wy = gy - 74; g.fillStyle = lin(0, 0, 0, wy, lt(c, .55), lt(c, .25)); g.fillRect(0, 0, vw, wy); const f2 = lt(c, .72), f3 = mix(c, '#f0357f', .22);
  if (r.paper === 'stripes') for (let x = 0; x < vw; x += 44) { g.fillStyle = f2; g.fillRect(x, 0, 22, wy); } else for (let y = 22, j = 0; y < wy; y += 38, j++) for (let x = (j % 2) * 24 + 8; x < vw; x += 48) r.paper === 'hearts' ? heart(x, y, 7, j % 3 ? f2 : f3) : r.paper === 'stars' ? star(x, y, 7, j % 3 ? f2 : '#ffe58a') : r.paper === 'flowers' ? flower(x, y, 9, j % 2 ? '#fff' : f3) : E(x, y, 6, 6, j % 3 ? f2 : f3);
  // window on the garden
  at(vw / 2, wy - 168, 1, () => { R(-54, -66, 108, 118, 54, '#fff'); clip(() => rrPath(-46, -58, 92, 102, 46), () => { g.fillStyle = lin(0, -58, 0, 44, '#8fd6fa', '#ffd3e6'); g.fillRect(-50, -60, 100, 110); cloud(-60 + (t * 6) % 130, -26, .5, '#fff'); E(-20, 48, 50, 26, '#ff9fc6'); E(30, 50, 44, 20, '#8fdcb4'); }); L('M0 -58L0 44M-46 0L46 0', '#fff', 6); for (const s of [-1, 1]) at(0, 0, 1, () => { P('M20 -72L70 -72C72 -10 70 30 66 58C60 30 40 -20 20 -72Z', '#f2689b'); P('M46 -72L70 -72C72 -10 70 30 66 58C62 20 56 -30 46 -72Z', '#e34d86'); }, 0, s); R(-78, -80, 156, 11, 5, '#ffd36b'); });
  const fl = { wood: '#e6a06f', check: '#ffd0e0', carpet: '#e9a6cf' }[r.floor]; g.fillStyle = lin(0, wy, 0, vh, fl, dk(fl, .12)); g.fillRect(0, wy, vw, vh - wy);
  if (r.floor === 'wood') for (let y = wy + 14, j = 0; y < vh; y += 18 + j * 2, j++) { g.fillStyle = 'rgba(140,60,50,.22)'; g.fillRect(0, y, vw, 1.6); for (let x = (j % 2) * 60 + 20; x < vw; x += 130) g.fillRect(x, y, 1.6, 20 + j * 2); }
  if (r.floor === 'check') for (let y = wy, j = 0; y < vh; y += 24, j++) for (let x = -(j % 2) * 30; x < vw; x += 60) { g.fillStyle = 'rgba(255,255,255,.65)'; g.fillRect(x, y, 30, 24); }
  if (r.floor === 'carpet') for (let i = 0; i < 160; i++) E(rnd(i) * vw, wy + rnd(i + 200) * (vh - wy), 5, 2, i % 2 ? 'rgba(255,255,255,.35)' : 'rgba(190,60,130,.16)');
  g.fillStyle = '#fff'; g.fillRect(0, wy - 9, vw, 11); g.fillStyle = 'rgba(150,40,100,.18)'; g.fillRect(0, wy + 2, vw, 5);
}
