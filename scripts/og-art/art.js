// Drawings for the post preview images. See render.js for how to run it.
// Pencil-and-manga OG art. Each motif draws into a 640x550 panel.
// Everything is plain SVG; the "pencil" look comes from shared filters.

let seed = 1;
const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const reseed = (s) => { seed = s; };

const INK = '#1f1f1f';
const PAPER = '#fbf8f1';

// A pencil stroke: a main line plus a lighter, slightly offset second pass.
function sk(d, w = 2.4, extra = '') {
  return `<g filter="url(#pencil)">
    <path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>
    <path d="${d}" fill="none" stroke="${INK}" stroke-width="${(w * 0.45).toFixed(2)}" stroke-linecap="round" stroke-linejoin="round" opacity=".45" transform="translate(1.4,-1) rotate(.25)" ${extra}/>
  </g>`;
}
// A filled shape (paper, hatch, tone or ink) with a pencil outline.
function shape(d, fill = PAPER, w = 2.4) {
  return `<path d="${d}" fill="${fill}" filter="url(#pencilSoft)"/>` + sk(d, w);
}
const fillOnly = (d, fill, op = 1) => `<path d="${d}" fill="${fill}" opacity="${op}" filter="url(#pencilSoft)"/>`;

// Manga focus lines: thin wedges pointing at a clear centre.
function focusLines(cx, cy, inner, count, s = 3, op = 0.9) {
  reseed(s);
  let out = '';
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + (rand() - 0.5) * 0.06;
    const r1 = inner + rand() * 70;
    const r2 = 900;
    const w = 0.6 + rand() * 4.2;
    const px = -Math.sin(a), py = Math.cos(a);
    const x1 = cx + Math.cos(a) * r1, y1 = cy + Math.sin(a) * r1;
    const x2 = cx + Math.cos(a) * r2, y2 = cy + Math.sin(a) * r2;
    out += `<polygon points="${x1.toFixed(1)},${y1.toFixed(1)} ${(x2 + px * w).toFixed(1)},${(y2 + py * w).toFixed(1)} ${(x2 - px * w).toFixed(1)},${(y2 - py * w).toFixed(1)}" fill="${INK}" opacity="${op}"/>`;
  }
  return `<g filter="url(#pencilSoft)">${out}</g>`;
}

// Parallel speed lines (motion), e.g. falling.
function speedLines(x1, x2, y1, y2, count, s = 5, vertical = true) {
  reseed(s);
  let out = '';
  for (let i = 0; i < count; i++) {
    const t = rand();
    const len = 0.35 + rand() * 0.65;
    const w = 0.6 + rand() * 1.8;
    if (vertical) {
      const x = x1 + t * (x2 - x1);
      out += `<line x1="${x.toFixed(1)}" y1="${y1}" x2="${x.toFixed(1)}" y2="${(y1 + (y2 - y1) * len).toFixed(1)}" stroke="${INK}" stroke-width="${w.toFixed(2)}" stroke-linecap="round" opacity=".8"/>`;
    } else {
      const y = y1 + t * (y2 - y1);
      out += `<line x1="${x1}" y1="${y.toFixed(1)}" x2="${(x1 + (x2 - x1) * len).toFixed(1)}" y2="${y.toFixed(1)}" stroke="${INK}" stroke-width="${w.toFixed(2)}" stroke-linecap="round" opacity=".8"/>`;
    }
  }
  return `<g filter="url(#pencil)">${out}</g>`;
}

// A hand-written wavy line, like cursive seen from far away.
function cursive(x1, x2, y, s) {
  reseed(s);
  let d = `M${x1} ${y}`;
  let x = x1;
  while (x < x2) {
    const step = 7 + rand() * 9;
    const up = 4 + rand() * 7;
    d += ` q${(step / 2).toFixed(1)} ${(-up).toFixed(1)} ${step.toFixed(1)} 0`;
    if (rand() < 0.18) d += ` m${(6 + rand() * 6).toFixed(1)} 0`;
    x += step;
  }
  return sk(d, 1.6);
}

// A random tangle of loops.
function tangle(cx, cy, r, n, s) {
  reseed(s);
  const pt = () => {
    const a = rand() * Math.PI * 2, rr = Math.sqrt(rand()) * r;
    return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr];
  };
  let [x, y] = pt();
  let d = `M${x.toFixed(1)} ${y.toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const [a, b] = pt(), [c, e] = pt(), [f, g] = pt();
    d += ` C${a.toFixed(1)} ${b.toFixed(1)} ${c.toFixed(1)} ${e.toFixed(1)} ${f.toFixed(1)} ${g.toFixed(1)}`;
  }
  return sk(d, 1.3);
}

// Four-point manga sparkle.
const sparkle = (x, y, r) =>
  shape(`M${x} ${y - r} Q${x + r * 0.15} ${y - r * 0.15} ${x + r} ${y} Q${x + r * 0.15} ${y + r * 0.15} ${x} ${y + r} Q${x - r * 0.15} ${y + r * 0.15} ${x - r} ${y} Q${x - r * 0.15} ${y - r * 0.15} ${x} ${y - r} Z`, PAPER, 1.6);

// Manga sweat drop.
const sweat = (x, y, s) =>
  shape(`M${x} ${y} C${x + 9 * s} ${y + 14 * s} ${x + 11 * s} ${y + 22 * s} ${x} ${y + 26 * s} C${x - 11 * s} ${y + 22 * s} ${x - 9 * s} ${y + 14 * s} ${x} ${y} Z`, PAPER, 1.8);

const MOTIFS = {
  // Notebook, pencil, a crossed-out line, crumpled tries.
  'trying-to-find-my-words-again': () => {
    let s = focusLines(320, 280, 250, 90, 11, 0.55);
    s += `<g transform="rotate(-6 320 285)">`;
    s += fillOnly('M162 124 H492 V484 H162 Z', 'url(#hatch)', 0.9);
    s += shape('M150 110 H480 V470 H150 Z', PAPER, 2.6);
    for (let y = 162; y <= 446; y += 28) s += `<line x1="168" y1="${y}" x2="468" y2="${y}" stroke="#7d8da3" stroke-width=".9" opacity=".55"/>`;
    s += `<line x1="205" y1="114" x2="205" y2="466" stroke="#c48b8b" stroke-width="1.1" opacity=".7"/>`;
    for (let y = 132; y <= 452; y += 32) s += sk(`M140 ${y} a10 8 0 1 1 14 0`, 1.6);
    s += cursive(216, 445, 185, 21) + cursive(216, 410, 213, 22) + cursive(216, 336, 241, 23);
    s += sk('M214 236 l14 10 l12 -12 l14 12 l12 -12 l14 12 l12 -12 l14 12 l12 -12 l14 12 l12 -10 l14 10', 2.2);
    s += `</g>`;
    // Pencil
    s += `<g transform="translate(378 184) rotate(35)">`;
    s += shape('M-13 -170 H13 V30 H-13 Z', PAPER, 2.4);
    s += fillOnly('M4 -170 H13 V30 H4 Z', 'url(#hatch)', 1);
    s += sk('M-4 -168 V28', 1.2) + sk('M4 -168 V28', 1.2);
    s += shape('M-13 -197 H13 V-170 H-13 Z', 'url(#tone)', 2.2);
    s += sk('M-13 -188 H13', 1.2) + sk('M-13 -179 H13', 1.2);
    s += shape('M-13 -197 V-222 Q0 -232 13 -222 V-197 Z', PAPER, 2.2);
    s += shape('M-13 30 L0 75 L13 30 Z', 'url(#hatch)', 2.2);
    s += shape('M-4.5 62 L0 75 L4.5 62 Z', INK, 1.4);
    s += `</g>`;
    // Crumpled tries
    s += shape('M70 470 q10 -38 44 -36 q34 -4 40 30 q8 34 -28 44 q-40 8 -56 -16 q-8 -10 0 -22 Z', PAPER, 2.2);
    s += sk('M86 462 l18 -8 l10 14 l16 -10 M98 488 l14 -10 l12 6', 1.3);
    s += shape('M520 470 q8 -30 36 -28 q30 0 32 26 q4 30 -26 34 q-34 4 -42 -14 q-4 -8 0 -18 Z', PAPER, 2.2);
    s += sk('M534 466 l14 -6 l8 12 l14 -8', 1.3);
    return s;
  },

  // A manga eye with a graph reflected in it.
  'observability-nodejs-prometheus-grafana-loki': () => {
    let s = focusLines(320, 285, 205, 130, 2, 0.9);
    const almond = 'M110 290 Q320 105 530 282 Q320 430 110 290 Z';
    s += `<clipPath id="eyeClip"><path d="${almond}"/></clipPath>`;
    s += shape(almond, PAPER, 3.2);
    s += `<g clip-path="url(#eyeClip)">`;
    s += fillOnly('M320 188 a92 92 0 1 1 -0.1 0 Z', 'url(#hatch)', 1);
    s += fillOnly('M228 280 a92 92 0 0 1 184 0 Z', 'url(#hatch2)', 1);
    s += sk('M320 188 a92 92 0 1 1 -0.1 0 Z', 3);
    s += fillOnly('M320 240 a40 40 0 1 1 -0.1 0 Z', INK, 1);
    s += `<circle cx="285" cy="246" r="23" fill="${PAPER}"/><circle cx="356" cy="318" r="9" fill="${PAPER}"/>`;
    s += `<polyline points="290,300 302,290 312,296 324,278 336,286 350,266" fill="none" stroke="${PAPER}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
    s += `</g>`;
    s += sk('M104 292 Q320 98 536 280', 8);
    s += sk('M150 305 Q320 410 500 300', 2.4);
    s += sk('M528 282 L566 256 M516 264 L548 230 M500 248 L524 210 M480 236 L496 198', 3.2);
    s += sk('M150 214 Q320 120 470 190', 1.6, 'opacity=".6"');
    return s;
  },

  // [shapes] -> .map() -> [transformed shapes]
  'javascript-array-methods': () => {
    let s = focusLines(320, 285, 300, 60, 27, 0.35);
    const xs = [120, 235, 350, 465];
    const glyph = (i, x, y, fill) => {
      if (i === 0) return shape(`M${x - 20} ${y - 20} H${x + 20} V${y + 20} H${x - 20} Z`, fill, 2.2);
      if (i === 1) return shape(`M${x} ${y - 24} L${x + 24} ${y + 20} H${x - 24} Z`, fill, 2.2);
      if (i === 2) return shape(`M${x} ${y - 22} a22 22 0 1 1 -0.1 0 Z`, fill, 2.2);
      return shape(`M${x} ${y - 25} L${x + 7} ${y - 8} L${x + 25} ${y - 8} L${x + 11} ${y + 4} L${x + 16} ${y + 22} L${x} ${y + 11} L${x - 16} ${y + 22} L${x - 11} ${y + 4} L${x - 25} ${y - 8} L${x - 7} ${y - 8} Z`, fill, 2.2);
    };
    const row = (y, fill, doubled) => {
      let r = sk(`M88 ${y - 58} h-18 v116 h18`, 3.4) + sk(`M572 ${y - 58} h18 v116 h-18`, 3.4);
      xs.forEach((x, i) => {
        r += shape(`M${x - 46} ${y - 46} H${x + 46} V${y + 46} H${x - 46} Z`, PAPER, 2.2);
        if (doubled) r += glyph(i, x - 14, y + 8, fill) + glyph(i, x + 14, y - 8, fill);
        else r += glyph(i, x, y, fill);
        if (i < 3) r += sk(`M${x + 54} ${y + 30} q4 8 -2 14`, 2.2);
      });
      return r;
    };
    s += row(150, PAPER, false);
    s += sk('M320 220 V340 M298 316 L320 344 L342 316', 4);
    s += `<text x="352" y="292" font-family="IBM Plex Mono" font-size="26" font-weight="600" fill="${INK}" filter="url(#pencilSoft)">.map(x =&gt; x*2)</text>`;
    s += row(420, 'url(#hatch2)', true);
    return s;
  },

  // A mask held up to a mirror that reflects a different face.
  'javascript-proxies-and-reflect': () => {
    let s = focusLines(400, 255, 230, 80, 9, 0.5);
    s += shape('M400 60 a138 186 0 1 1 -0.1 0 Z', 'url(#hatch2)', 3);
    s += shape('M400 86 a112 160 0 1 1 -0.1 0 Z', 'url(#tone)', 2.4);
    s += `<path d="M330 150 L410 70 M346 196 L452 92" stroke="${PAPER}" stroke-width="12" stroke-linecap="round" opacity=".9"/>`;
    s += sk('M340 438 L300 530 M460 438 L500 530 M400 446 V530', 3);
    // Reflection: same mask, frowning, faint
    s += `<g opacity=".75" transform="translate(430 246) scale(-.62 .62)">`;
    s += shape('M-75 -90 Q0 -110 75 -90 Q90 10 40 80 Q0 110 -40 80 Q-90 10 -75 -90 Z', PAPER, 2.6);
    s += shape('M-46 -30 q16 -14 32 0 q-16 12 -32 0 Z', INK, 1.6) + shape('M14 -30 q16 -14 32 0 q-16 12 -32 0 Z', INK, 1.6);
    s += sk('M-30 50 Q0 26 30 50', 3);
    s += `</g>`;
    // The mask in front, smiling, on a stick
    s += sk('M236 400 L278 536', 5);
    s += `<g transform="translate(200 300) rotate(-8)">`;
    s += shape('M-75 -90 Q0 -110 75 -90 Q90 10 40 80 Q0 110 -40 80 Q-90 10 -75 -90 Z', PAPER, 3);
    s += fillOnly('M30 -86 Q75 -90 80 -60 Q86 10 40 80 Q60 0 30 -86 Z', 'url(#hatch)', 1);
    s += shape('M-46 -30 q16 -14 32 0 q-16 12 -32 0 Z', INK, 1.6) + shape('M14 -30 q16 -14 32 0 q-16 12 -32 0 Z', INK, 1.6);
    s += sk('M-32 30 Q0 62 32 30', 3.2);
    s += sk('M-80 -40 q-30 10 -40 40 M80 -40 q34 6 44 34', 2);
    s += `</g>`;
    return s;
  },

  // Tin-can telephone.
  'webrtc-complete-guide': () => {
    let s = focusLines(320, 280, 230, 110, 19, 0.75);
    const can = (x, y, flip) => {
      const k = flip ? -1 : 1;
      let c = '';
      const open = x - 60 * k, closed = x + 60 * k;
      c += shape(`M${open} ${y - 52} L${closed} ${y - 52} A22 52 0 0 ${flip ? 0 : 1} ${closed} ${y + 52} L${open} ${y + 52} Z`, PAPER, 2.6);
      c += fillOnly(`M${open} ${y + 10} L${closed} ${y + 10} A22 42 0 0 ${flip ? 0 : 1} ${closed} ${y + 52} L${open} ${y + 52} Z`, 'url(#hatch)', 1);
      [-30, 0, 30].forEach((o) => { c += sk(`M${x + o * k} ${y - 52} q${8 * k} 52 0 104`, 1.3); });
      c += shape(`M${open} ${y - 52} a22 52 0 1 0 0.1 0 Z`, 'url(#hatch2)', 2.6);
      c += fillOnly(`M${open} ${y - 38} a14 38 0 1 0 0.1 0 Z`, INK, 1);
      return c;
    };
    s += can(130, 300, false) + can(510, 250, true);
    s += sk('M212 300 Q320 318 428 250', 2);
    reseed(4);
    for (let t = 0.18; t < 0.9; t += 0.16) {
      const x = 212 + (428 - 212) * t, y = 300 + (250 - 300) * t + 18 * 4 * t * (1 - t) * 0.6;
      s += sk(`M${(x - 6).toFixed(1)} ${(y - 14).toFixed(1)} l4 -8 M${(x + 4).toFixed(1)} ${(y + 12).toFixed(1)} l4 8`, 1.6);
    }
    s += shape('M320 230 l10 22 l18 -6 l-10 18 l16 12 l-20 2 l-2 22 l-12 -18 l-18 10 l8 -20 l-18 -10 l20 -4 Z', PAPER, 2);
    s += sk('M56 260 q-16 40 0 80 M40 248 q-24 52 0 104 M24 236 q-32 64 0 128', 2.2);
    s += sk('M590 210 q16 40 0 80 M606 198 q24 52 0 104 M622 186 q32 64 0 128', 2.2);
    return s;
  },

  // Tangled mess -> tiny sprout.
  'beauty-of-small-code': () => {
    let s = tangle(180, 270, 125, 26, 42);
    s += sk('M318 290 H396 M376 272 L400 290 L376 308', 3.4);
    s += fillOnly('M440 446 H530 L520 490 H450 Z', 'url(#hatch)', 1);
    s += shape('M436 356 H534 L518 440 H452 Z', PAPER, 2.6);
    s += fillOnly('M500 356 H534 L518 440 H492 Z', 'url(#hatch)', 1);
    s += shape('M428 340 H542 V360 H428 Z', PAPER, 2.4);
    s += sk('M485 340 C485 300 480 270 486 236', 2.6);
    s += shape('M486 262 C450 250 432 226 444 206 C468 210 484 230 486 262 Z', 'url(#hatch2)', 2.2);
    s += shape('M486 246 C514 226 540 228 548 246 C530 262 508 260 486 246 Z', PAPER, 2.2);
    s += sparkle(420, 200, 16) + sparkle(560, 196, 12) + sparkle(570, 300, 9);
    return s;
  },

  // A calm laptop beside a sweating GPU.
  'macbook-vs-dedicated-gpu': () => {
    let s = focusLines(260, 250, 220, 70, 21, 0.45);
    // GPU, behind
    s += `<g transform="translate(505 175) rotate(10) scale(.82)">`;
    s += shape('M-110 -70 H110 V60 H-110 Z', PAPER, 2.8);
    s += fillOnly('M-110 30 H110 V60 H-110 Z', 'url(#hatch2)', 1);
    [-50, 50].forEach((x) => {
      s += shape(`M${x} -48 a40 40 0 1 1 -0.1 0 Z`, PAPER, 2.4);
      for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2; s += sk(`M${x} -8 q${(Math.cos(a) * 26).toFixed(1)} ${(Math.sin(a) * 10).toFixed(1)} ${(Math.cos(a + 0.9) * 36).toFixed(1)} ${(Math.sin(a + 0.9) * 36).toFixed(1)}`, 1.3); }
      s += shape(`M${x} -16 a8 8 0 1 1 -0.1 0 Z`, INK, 1.2);
    });
    s += `</g>`;
    s += sweat(600, 92, 1.3) + sweat(626, 128, 0.9) + sweat(372, 110, 1);
    s += sk('M440 60 q8 -14 0 -28 q-8 -14 0 -28 M480 64 q8 -14 0 -28 q-8 -14 0 -28 M520 72 q8 -14 0 -28 q-8 -14 0 -28', 2);
    // Laptop
    s += shape('M120 130 L380 112 L392 318 L132 330 Z', PAPER, 3);
    s += shape('M138 146 L366 130 L376 304 L148 314 Z', 'url(#tone)', 2);
    s += shape('M222 186 H288 V252 H222 Z', PAPER, 2.4);
    for (let i = 0; i < 4; i++) { const o = 196 + i * 16; s += sk(`M${o} 186 v-12 M${o} 252 v12 M222 ${o - 4} h-12 M288 ${o - 4} h12`, 1.4); }
    s += sk('M238 202 H272 V236 H238 Z', 1.6);
    s += shape('M132 330 L392 318 L470 384 L186 402 Z', PAPER, 3);
    for (let i = 1; i < 5; i++) s += sk(`M${150 + i * 12} ${330 + i * 10} L${400 + i * 15} ${318 + i * 10}`, 1);
    s += shape('M274 378 L346 374 L356 392 L282 396 Z', 'url(#hatch)', 1.6);
    s += sparkle(108, 120, 14) + sparkle(400, 160, 10);
    return s;
  },

  // A book falling into a rabbit hole; a rabbit peeking.
  'why-we-resist-being-told-what-to-read': () => {
    let s = speedLines(230, 420, 20, 200, 30, 8, true);
    s += sk('M20 380 Q160 360 320 372 T620 366', 2.2);
    reseed(9);
    for (let i = 0; i < 14; i++) { const x = 30 + i * 44 + rand() * 10; s += sk(`M${x} ${372 + rand() * 6} l-4 -16 M${x + 6} ${372} l2 -20 M${x + 12} ${374} l6 -14`, 1.4); }
    s += shape('M320 360 a180 56 0 1 1 -0.1 0 Z', 'url(#hatch2)', 2.8);
    s += fillOnly('M320 372 a146 40 0 1 1 -0.1 0 Z', INK, 1);
    // Book
    s += `<g transform="translate(320 250) rotate(-14)">`;
    s += shape('M0 10 L-92 -30 L-84 52 L0 86 Z', PAPER, 2.6);
    s += shape('M0 10 L92 -30 L84 52 L0 86 Z', PAPER, 2.6);
    s += fillOnly('M0 10 L-92 -30 L-84 52 L0 86 Z', 'url(#hatch)', 0.6);
    for (let i = 0; i < 4; i++) s += sk(`M${12} ${22 + i * 14} L${76} ${-6 + i * 14}`, 1.1) + sk(`M${-12} ${22 + i * 14} L${-76} ${-6 + i * 14}`, 1.1);
    s += shape('M0 10 Q30 -60 70 -70 L76 -40 Q34 -30 0 10 Z', PAPER, 2);
    s += `</g>`;
    // Rabbit
    s += shape('M490 352 q-10 -90 8 -120 q16 6 10 120 Z', PAPER, 2.4);
    s += shape('M512 352 q4 -86 32 -112 q12 12 -12 114 Z', PAPER, 2.4);
    s += fillOnly('M496 340 q-4 -70 4 -96 q6 4 4 96 Z', 'url(#hatch)', 1);
    s += shape('M470 380 q34 -56 76 0 Z', PAPER, 2.4);
    s += shape('M496 364 a4 5 0 1 1 -0.1 0 Z', INK, 1) + shape('M522 364 a4 5 0 1 1 -0.1 0 Z', INK, 1);
    return s;
  },

  // A necktie that turns into a leash; the handle lies on the floor.
  'in-love-with-the-leash': () => {
    let s = fillOnly('M0 470 H640 V550 H0 Z', 'url(#tone)', 0.7);
    s += sk('M0 470 Q320 462 640 474', 2.4);
    s += shape('M232 0 L300 58 L270 96 Z', PAPER, 2.6) + shape('M408 0 L340 58 L370 96 Z', PAPER, 2.6);
    s += shape('M302 56 H338 L332 94 H308 Z', 'url(#hatch2)', 2.6);
    s += shape('M308 94 H332 L356 296 L320 336 L284 296 Z', PAPER, 2.8);
    s += `<clipPath id="tieClip"><path d="M308 94 H332 L356 296 L320 336 L284 296 Z"/></clipPath>`;
    s += `<g clip-path="url(#tieClip)">${fillOnly('M200 60 H440 V360 H200 Z', 'url(#stripes)', 0.85)}</g>`;
    s += shape('M320 332 a10 10 0 1 1 -0.1 0 Z', PAPER, 2.4);
    s += shape('M314 350 H326 V372 Q320 384 314 372 Z', PAPER, 2);
    // Leash down to the floor and away
    s += sk('M320 380 C322 430 290 452 330 470 S500 478 548 470', 5.5);
    s += sk('M322 384 C324 432 294 452 332 466 S500 474 548 466', 1.2, 'opacity=".5"');
    s += shape('M548 470 C560 440 616 440 620 468 C622 492 566 498 548 470 Z', 'none', 5);
    s += fillOnly('M540 486 C580 500 620 498 640 486 V496 C600 510 560 508 540 494 Z', INK, 0.35);
    // "..." silence bubble
    s += shape('M470 384 C470 350 560 346 572 378 C580 404 520 418 492 404 L470 420 L480 398 C472 394 470 390 470 384 Z', PAPER, 2.2);
    s += `<g fill="${INK}"><circle cx="500" cy="382" r="4"/><circle cx="520" cy="382" r="4"/><circle cx="540" cy="382" r="4"/></g>`;
    return s;
  },

  // An hourglass running upward, full of clouds.
  'the-other-way-around': () => {
    let s = focusLines(320, 285, 260, 70, 17, 0.4);
    s += shape('M196 76 H444 V100 H196 Z', 'url(#hatch2)', 2.6);
    s += shape('M196 470 H444 V494 H196 Z', 'url(#hatch2)', 2.6);
    s += sk('M214 100 V470 M426 100 V470', 3.4);
    const glass = 'M236 100 C236 230 308 250 308 285 C308 320 236 340 236 470 H404 C404 340 332 320 332 285 C332 250 404 230 404 100 Z';
    s += shape(glass, PAPER, 2.8);
    s += `<clipPath id="glassClip"><path d="${glass}"/></clipPath><g clip-path="url(#glassClip)">`;
    // Sand piled on the ceiling: gravity the other way around
    s += fillOnly('M230 100 H410 V150 Q360 186 320 214 Q280 186 230 150 Z', 'url(#hatch2)', 1);
    reseed(31);
    for (let y = 258; y > 216; y -= 9) s += `<circle cx="${(320 + (rand() - 0.5) * 6).toFixed(1)}" cy="${y}" r="1.8" fill="${INK}"/>`;
    // Clouds below
    const cloud = (x, y, k) => shape(`M${x} ${y} q${-30 * k} 0 ${-30 * k} ${-18 * k} q0 ${-20 * k} ${24 * k} ${-20 * k} q${8 * k} ${-24 * k} ${36 * k} ${-18 * k} q${26 * k} ${-6 * k} ${34 * k} ${18 * k} q${24 * k} ${4 * k} ${18 * k} ${24 * k} q${-4 * k} ${14 * k} ${-24 * k} ${14 * k} Z`, PAPER, 2);
    s += cloud(288, 430, 1.05) + cloud(352, 392, 0.8) + cloud(300, 360, 0.6);
    s += `</g>`;
    s += sk('M150 210 C110 260 110 320 150 370 M138 356 L150 372 L166 362', 3);
    s += sk('M490 360 C530 310 530 250 490 200 M502 214 L490 198 L474 208', 3);
    s += shape('M540 120 a30 30 0 1 0 22 44 a24 24 0 1 1 -22 -44 Z', PAPER, 2.2);
    s += sparkle(96, 130, 10) + sparkle(560, 240, 8) + sparkle(110, 440, 7);
    return s;
  }
};

const STAMPS = {
  'trying-to-find-my-words-again': ['言葉', 'kotoba · words'],
  'observability-nodejs-prometheus-grafana-loki': ['観測', 'kansoku · observation'],
  'javascript-array-methods': ['配列', 'hairetsu · array'],
  'javascript-proxies-and-reflect': ['代理', 'dairi · proxy'],
  'webrtc-complete-guide': ['通信', 'tsūshin · communication'],
  'beauty-of-small-code': ['簡素', 'kanso · simplicity'],
  'macbook-vs-dedicated-gpu': ['性能', 'seinō · performance'],
  'why-we-resist-being-told-what-to-read': ['好奇心', 'kōkishin · curiosity'],
  'in-love-with-the-leash': ['鎖', 'kusari · chain'],
  'the-other-way-around': ['夢', 'yume · dream']
};

const DEFS = `
<filter id="pencil" x="-5%" y="-5%" width="110%" height="110%">
  <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="3" result="warp"/>
  <feDisplacementMap in="SourceGraphic" in2="warp" scale="3.2" xChannelSelector="R" yChannelSelector="G" result="wobbly"/>
  <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="1" seed="8" result="grain"/>
  <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.6 1.35" result="grainMask"/>
  <feComposite in="wobbly" in2="grainMask" operator="in"/>
</filter>
<filter id="pencilSoft" x="-5%" y="-5%" width="110%" height="110%">
  <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="5" result="warp"/>
  <feDisplacementMap in="SourceGraphic" in2="warp" scale="2.4" xChannelSelector="R" yChannelSelector="G"/>
</filter>
<filter id="paperGrain">
  <feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="3" seed="2"/>
  <feColorMatrix type="matrix" values="0 0 0 0 0.35  0 0 0 0 0.32  0 0 0 0 0.27  0 0 0 0.12 0"/>
</filter>
<pattern id="hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-38)">
  <line x1="0" y1="0" x2="0" y2="7" stroke="${INK}" stroke-width="1.15" opacity=".55"/>
</pattern>
<pattern id="hatch2" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-38)">
  <line x1="0" y1="0" x2="0" y2="6" stroke="${INK}" stroke-width="1.2" opacity=".7"/>
  <line x1="0" y1="0" x2="6" y2="0" stroke="${INK}" stroke-width="1" opacity=".5"/>
</pattern>
<pattern id="tone" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
  <rect width="9" height="9" fill="${PAPER}"/><circle cx="4.5" cy="4.5" r="1.7" fill="${INK}" opacity=".75"/>
</pattern>
<pattern id="stripes" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(40)">
  <rect width="22" height="22" fill="${PAPER}"/><rect width="8" height="22" fill="url(#hatch2)"/>
</pattern>`;

function titleSize(t) {
  if (t.length > 58) return 38;
  if (t.length > 44) return 43;
  if (t.length > 28) return 50;
  return 62;
}

function page({ slug, title }) {
  const [kanji, meaning] = STAMPS[slug];
  const art = MOTIFS[slug]();
  const vertical = kanji.length > 1;
  return `<!DOCTYPE html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@500;600&family=IBM+Plex+Sans:wght@600;700&display=block">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Serif+JP:wght@700&display=block&text=${encodeURIComponent(Object.values(STAMPS).map((s) => s[0]).join(''))}">
<style>
  *{margin:0;padding:0;box-sizing:border-box}
  body{width:1200px;height:630px;overflow:hidden;background:#f3efe6;position:relative;font-family:'IBM Plex Sans',sans-serif;color:${INK}}
  svg.bg{position:absolute;inset:0}
  .side{position:absolute;left:730px;top:58px;width:420px;height:514px;display:flex;flex-direction:column}
  .site{font-family:'IBM Plex Mono',monospace;font-weight:500;font-size:17px;letter-spacing:.04em;color:#6f6a60}
  h1{margin-top:26px;font-weight:700;font-size:${titleSize(title)}px;line-height:1.1;letter-spacing:-.015em}
  .foot{margin-top:auto;display:flex;align-items:flex-end;gap:18px}
  .stamp{width:${vertical ? 78 : 92}px;height:${vertical ? 18 + kanji.length * 50 : 92}px;border:4px solid #b42318;border-radius:6px;color:#b42318;
    font-family:'Noto Serif JP',serif;font-weight:700;font-size:${vertical ? 46 : 58}px;line-height:1.05;display:flex;align-items:center;justify-content:center;
    writing-mode:${vertical ? 'vertical-rl' : 'horizontal-tb'};transform:rotate(-4deg);filter:url(#stampTex);opacity:.92}
  .meaning{font-family:'IBM Plex Mono',monospace;font-size:16px;color:#6f6a60;padding-bottom:6px}
</style></head><body>
<svg class="bg" width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
  <defs>${DEFS}
    <filter id="stampTex"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" result="n"/>
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2 1.6" result="m"/>
      <feComposite in="SourceGraphic" in2="m" operator="in"/></filter>
    <clipPath id="panel"><rect x="0" y="0" width="640" height="550"/></clipPath>
  </defs>
  <rect width="1200" height="630" fill="#f3efe6"/>
  <rect width="1200" height="630" filter="url(#paperGrain)"/>
  <g transform="translate(46 40) rotate(-.4 320 275)">
    <rect x="0" y="0" width="640" height="550" fill="${PAPER}"/>
    <g clip-path="url(#panel)">${art}</g>
    ${sk('M0 0 H640 V550 H0 Z', 6)}
    ${sk('M-6 4 H636 V556 H-4 Z', 1.4).replace('opacity=".45"', 'opacity=".25"')}
  </g>
  <g transform="translate(730 0)">${sk('M2 236 q60 -8 120 2 t120 -4', 2.6)}</g>
</svg>
<div class="side">
  <div class="site">sahilkhan.site</div>
  <h1 id="t">${title.replace(/&/g, '&amp;')}</h1>
  <div class="foot"><div class="stamp">${kanji}</div><div class="meaning">${meaning}</div></div>
</div>

</body></html>`;
}

// Just the drawing panel, cropped to its inked frame: shown at the top of
// each post. No title or stamp, since the post already shows its title.
function panelPage(slug) {
  return `<!DOCTYPE html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@500;600&display=block">
<style>*{margin:0}body{width:646px;height:556px;overflow:hidden;background:${PAPER}}</style></head><body>
<svg width="646" height="556" viewBox="0 0 646 556" xmlns="http://www.w3.org/2000/svg">
  <defs>${DEFS}<clipPath id="panel"><rect x="0" y="0" width="640" height="550"/></clipPath></defs>
  <g transform="translate(3 3)">
    <rect x="-3" y="-3" width="646" height="556" fill="${PAPER}"/>
    <g clip-path="url(#panel)">${MOTIFS[slug]()}</g>
    ${sk('M0 0 H640 V550 H0 Z', 6)}
  </g>
</svg></body></html>`;
}

module.exports = { page, panelPage, STAMPS };
