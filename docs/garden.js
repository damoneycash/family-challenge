// The garden, the winding track and the slugs. Everything is drawn here in SVG.
import { PARTICIPANTS } from './challenge.js';

const NS = 'http://www.w3.org/2000/svg';
const LANES = PARTICIPANTS.length;

export function slugMarkup(person, turn = 0) {
  const c = person.color;
  const dark = `color-mix(in srgb, ${c} 62%, #23302a)`;
  return `<g class="slug-body">
    <path d="M15 -5 Q23 -9 28 -9 M15 5 Q23 9 28 9" fill="none" stroke="${dark}" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M-31 0 C-31 -5 -25 -6 -18 -8.5 C-10 -11.5 -4 -11.5 3 -11.5 C15 -11.5 23 -8 23 0 C23 8 15 11.5 3 11.5 C-4 11.5 -10 11.5 -18 8.5 C-25 6 -31 5 -31 0Z" fill="${c}" stroke="${dark}" stroke-width="1.6"/>
    <path d="M-26 0H-13 M-20 -4.5 Q-15 -6.5 -11 -7 M-20 4.5 Q-15 6.5 -11 7" stroke="${dark}" stroke-width="1.3" stroke-linecap="round" opacity=".55"/>
    <ellipse cx="2" cy="0" rx="10.5" ry="8.8" fill="#fffefa" opacity=".82"/>
    <circle cx="28.5" cy="-9" r="3.6" fill="#fff" stroke="${dark}" stroke-width="1"/><circle cx="29.6" cy="-9" r="1.7" fill="#152b25"/>
    <circle cx="28.5" cy="9" r="3.6" fill="#fff" stroke="${dark}" stroke-width="1"/><circle cx="29.6" cy="9" r="1.7" fill="#152b25"/>
    <text x="2" y="0" dy=".36em" text-anchor="middle" font-size="${person.initials.length > 1 ? 9.5 : 12}" font-weight="700" fill="#152b25" transform="rotate(${turn} 2 0)">${person.initials}</text>
  </g>`;
}
export const slugIcon = (person) => `<svg viewBox="-33 -16 68 32" aria-hidden="true">${slugMarkup(person)}</svg>`;

// ---- garden furniture ----
const at = (x, y, s, inner, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${inner}</g>`;
const petals = (n, r, size, fill) => Array.from({ length: n }, (_, i) => {
  const a = (i / n) * Math.PI * 2;
  return `<circle cx="${(Math.cos(a) * r).toFixed(1)}" cy="${(Math.sin(a) * r).toFixed(1)}" r="${size}" fill="${fill}"/>`;
}).join('');
const things = {
  cabbage: () => `${petals(8, 21, 15, '#5e9a55')}${petals(7, 14, 13, '#7fb96b')}${petals(5, 7, 10, '#a3d189')}<circle r="8" fill="#cdeab2"/><path d="M0 0L18 -14M0 0L-20 -9M0 0L4 24M0 0L-14 18M0 0L22 8" stroke="#eaf7da" stroke-width="1.5" opacity=".7"/>`,
  lettuce: () => `${petals(7, 9, 7, '#6fae4f')}${petals(5, 4, 6, '#9ad070')}<circle r="3.5" fill="#d3efae"/>`,
  carrot: () => '<path d="M0 -2Q-8 -14 -10 -20M0 -2Q0 -16 0 -23M0 -2Q8 -14 11 -19" fill="none" stroke="#4d8b3f" stroke-width="3" stroke-linecap="round"/><path d="M-7 -2Q0 -6 7 -2Q5 14 0 24Q-5 14 -7 -2Z" fill="#ec8436"/><path d="M-5 4h5M1 10h3" stroke="#b95d1c" stroke-width="1.3"/>',
  daisy: () => `${petals(8, 6, 3.6, '#fffefa')}<circle r="4" fill="#f2bf33"/>`,
  tulip: () => `${petals(5, 5, 4.6, '#e4738f')}<circle r="3.5" fill="#f9d6de"/>`,
  mushroom: () => '<rect x="-5" y="0" width="10" height="14" rx="4" fill="#f6ecd8"/><path d="M-17 3Q-15 -16 0 -16T17 3Q0 8 -17 3Z" fill="#c9483b"/><circle cx="-7" cy="-5" r="3" fill="#fff"/><circle cx="4" cy="-9" r="2.6" fill="#fff"/><circle cx="9" cy="-1" r="2.4" fill="#fff"/>',
  gnome: () => '<ellipse cx="0" cy="33" rx="20" ry="5" fill="#5f8a4c" opacity=".5"/><path d="M-14 32Q-17 6 0 4Q17 6 14 32Z" fill="#3f6fa3"/><rect x="-15" y="20" width="30" height="5" fill="#3b2a1c"/><circle cy="0" r="10" fill="#f3c9a5"/><path d="M-11 1Q-9 22 0 23Q9 22 11 1Q0 9 -11 1Z" fill="#fffefa"/><circle cy="3" r="3" fill="#e59b83"/><circle cx="-4" cy="-3" r="1.4" fill="#152b25"/><circle cx="4" cy="-3" r="1.4" fill="#152b25"/><path d="M-13 -5Q-6 -34 6 -38Q8 -20 13 -5Q0 -11 -13 -5Z" fill="#b63a33"/>',
  can: () => '<path d="M14 -2L36 -20L40 -15L16 12Z" fill="#7a9aa6"/><path d="M35 -26L46 -12L40 -10L32 -21Z" fill="#92b1bc"/><path d="M-16 -8Q-36 -6 -30 10Q-26 16 -16 14" fill="none" stroke="#7a9aa6" stroke-width="5"/><rect x="-18" y="-14" width="36" height="34" rx="5" fill="#92b1bc"/><path d="M-18 -6H18M-18 13H18" stroke="#7a9aa6" stroke-width="2"/>',
  salt: () => '<path d="M-26 10Q-15 -6 -6 -4Q2 -20 12 -5Q22 -4 28 10Q0 17 -26 10Z" fill="#fbfcff" stroke="#d3dbe0" stroke-width="1.5"/><circle cx="-31" cy="12" r="1.8" fill="#fff"/><circle cx="33" cy="9" r="2" fill="#fff"/><circle cx="18" cy="17" r="1.6" fill="#fff"/>',
  pond: () => '<path d="M-78 4C-80 -30 -30 -36 6 -30S82 -28 80 4 30 34 -8 30 -76 34 -78 4Z" fill="#8f9b8a"/><path d="M-70 3C-71 -23 -26 -28 6 -23S73 -21 71 4 28 27 -8 23 -68 27 -70 3Z" fill="#6fb6c9"/><path d="M-44 -8q10 -5 20 0M14 10q12 -5 24 0" fill="none" stroke="#d6eff4" stroke-width="2" stroke-linecap="round"/><path d="M-16 6L-2 0A15 11 0 1 1 -8 -5Z" transform="translate(-18 6)" fill="#5d9c57"/><path d="M0 0L13 -6A14 10 0 1 1 6 -9Z" transform="translate(40 -6)" fill="#5d9c57"/><circle cx="44" cy="-9" r="4" fill="#f4a9c0"/>',
  snowman: () => '<ellipse cy="29" rx="26" ry="6" fill="#fff" opacity=".7"/><circle cy="15" r="17" fill="#fff" stroke="#d5dee0"/><circle cy="-9" r="12" fill="#fff" stroke="#d5dee0"/><path d="M-11 -1Q0 5 11 -1L10 4Q0 9 -10 4Z" fill="#c9483b"/><path d="M0 -9L13 -6L0 -5Z" fill="#ec8436"/><circle cx="-4" cy="-12" r="1.6" fill="#152b25"/><circle cx="4" cy="-12" r="1.6" fill="#152b25"/><circle cy="12" r="1.6" fill="#152b25"/><circle cy="19" r="1.6" fill="#152b25"/><path d="M-12 -18H12M-7 -18V-30H7V-18Z" fill="#2e3a35" stroke="#2e3a35" stroke-width="3"/>',
};

const LAYOUTS = {
  wide: {
    w: 1000, h: 610, band: 96, gap: 11.5, scale: 0.9,
    path: 'M55 118 C 200 60 330 175 480 118 S 720 72 800 122 C 930 205 880 312 740 308 S 520 252 400 302 S 125 292 130 392 C 140 512 300 508 420 480 S 660 440 880 500',
    items: [['cabbage', 942, 510, 1.35], ['pond', 480, 208, 0.74], ['gnome', 250, 218, 0.86], ['snowman', 930, 90, 1.15], ['can', 60, 250, 1.1],
      ['salt', 560, 385, 1.05], ['salt', 632, 368, 0.7], ['mushroom', 690, 212, 1.1], ['mushroom', 722, 222, 0.75], ['carrot', 262, 388, 1], ['carrot', 296, 392, 1], ['carrot', 330, 388, 1], ['carrot', 364, 384, 1],
      ['lettuce', 160, 40, 1.4], ['lettuce', 200, 34, 1.2], ['lettuce', 240, 40, 1.4], ['lettuce', 330, 32, 1.2], ['tulip', 600, 36, 1.2], ['tulip', 628, 28, 1.1], ['tulip', 655, 38, 1.2],
      ['daisy', 340, 222, 1.1], ['daisy', 368, 206, 0.9], ['daisy', 960, 330, 1.2], ['daisy', 938, 356, 0.9], ['daisy', 45, 470, 1.1], ['daisy', 66, 498, 0.9], ['daisy', 780, 398, 1], ['daisy', 806, 382, 1.2], ['tulip', 560, 566, 1.2], ['tulip', 588, 574, 1.1], ['lettuce', 250, 572, 1.3], ['lettuce', 292, 578, 1.1], ['lettuce', 760, 580, 1.2], ['mushroom', 90, 570, 0.9], ['daisy', 28, 36, 1.1]],
    signs: [['Virage du Bonhomme', 838, 38], ['La Mare', 594, 214], ['Désert de Sel', 470, 398]], start: ['Départ', 122, 190], finish: ['Le Gros Chou', 862, 580],
  },
  tall: {
    w: 400, h: 836, band: 88, gap: 10.6, scale: 0.84,
    path: 'M22 100 C 110 72 200 122 280 100 C 392 72 392 270 290 268 C 220 268 180 250 120 268 C 10 300 20 440 110 438 C 180 438 220 418 290 438 C 392 468 385 612 290 616 C 210 620 170 596 110 618 C 24 650 40 776 130 758 L 318 758',
    items: [['cabbage', 360, 762, 1], ['pond', 158, 184, 0.62], ['snowman', 368, 48, 0.8], ['gnome', 366, 348, 0.95], ['can', 48, 224, 0.62],
      ['salt', 170, 524, 0.85], ['salt', 222, 534, 0.6], ['mushroom', 190, 352, 0.9], ['mushroom', 214, 360, 0.65], ['carrot', 262, 526, 0.75], ['carrot', 284, 530, 0.75], ['lettuce', 60, 32, 1.1], ['lettuce', 96, 28, 1], ['tulip', 190, 30, 1], ['tulip', 212, 26, 0.9],
      ['daisy', 376, 642, 1], ['daisy', 360, 662, 0.8], ['lettuce', 200, 686, 1], ['lettuce', 234, 690, 1.1], ['tulip', 32, 560, 1], ['daisy', 24, 795, 1], ['tulip', 280, 690, 1]],
    signs: [['La Mare', 262, 186], ['Coude du Nain', 290, 358], ['Désert de Sel', 100, 530]], start: ['Départ', 60, 166], finish: ['Le Gros Chou', 318, 815],
  },
};

function sign([text, x, y]) {
  const w = text.length * 7.6 + 20;
  return `<g transform="translate(${x} ${y})"><rect x="-2.5" y="4" width="5" height="16" fill="#6d4c2f"/><rect x="${-w / 2}" y="-13" width="${w}" height="22" rx="5" fill="#8a623c"/><text y="3" text-anchor="middle" font-size="13" font-weight="700" fill="#fff6e3">${text}</text></g>`;
}

export function createGarden(host, onPick) {
  let shape; let layout; let svg; let slugs; let trails; let samples; let total;
  let places = new Map(); // id -> distance along the track
  let frame = 0;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const STEP = 4;

  function pointAt(s) {
    const i = Math.min(samples.length - 2, Math.max(0, s / STEP));
    const k = Math.floor(i); const t = i - k; const a = samples[k]; const b = samples[k + 1];
    return a.map((v, n) => v + (b[n] - v) * t);
  }
  const lane = (index) => (index - (LANES - 1) / 2) * layout.gap;

  function build() {
    shape = host.clientWidth < 620 ? 'tall' : 'wide';
    layout = LAYOUTS[shape];
    const { w, h, band, path } = layout;
    host.innerHTML = `<svg viewBox="0 0 ${w} ${h}" role="group" aria-label="Parcours dans le jardin avec une limace par participant">
      <rect width="${w}" height="${h}" fill="#a9c987"/><g class="grass"></g>
      <path d="${path}" fill="none" stroke="#7fa562" stroke-width="${band + 16}" stroke-linecap="round" stroke-linejoin="round"/>
      <path class="track" d="${path}" fill="none" stroke="#e2c99b" stroke-width="${band}" stroke-linecap="round" stroke-linejoin="round"/>
      <g class="ground"></g><g class="trails" fill="none" stroke-linecap="round" stroke-linejoin="round"></g>
      ${layout.items.map(([kind, x, y, s]) => at(x, y, s, things[kind]())).join('')}
      <g aria-hidden="true">${[...layout.signs, layout.start, layout.finish].map(sign).join('')}</g><g class="slugs"></g></svg>`;
    svg = host.firstChild;

    const track = svg.querySelector('.track');
    total = track.getTotalLength();
    samples = [];
    for (let s = 0; s <= total + STEP; s += STEP) {
      const p = track.getPointAtLength(Math.min(s, total));
      const a = track.getPointAtLength(Math.max(0, s - 2)); const b = track.getPointAtLength(Math.min(total, s + 2));
      const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      samples.push([p.x, p.y, (b.x - a.x) / len, (b.y - a.y) / len]);
    }

    let seed = 7;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    svg.querySelector('.grass').innerHTML = Array.from({ length: Math.round((w * h) / 2600) }, () => {
      const x = random() * w; const y = random() * h;
      return `<path d="M${x.toFixed(0)} ${y.toFixed(0)}q-3 -5 -4 -8m4 8q0 -6 1 -10m-1 10q3 -4 5 -7" stroke="#8db56c" stroke-width="1.5" fill="none"/>`;
    }).join('');
    const across = (s, attrs) => {
      const [x, y, tx, ty] = pointAt(s); const r = band / 2;
      return `<path d="M${x - ty * r} ${y + tx * r}L${x + ty * r} ${y - tx * r}" ${attrs}/>`;
    };
    const mark = (p) => startAt() + p * (finishAt() - startAt());
    svg.querySelector('.ground').innerHTML = Array.from({ length: Math.round(total / 16) }, () => {
      const [x, y, tx, ty] = pointAt(random() * total); const o = (random() - 0.5) * (band - 10);
      return `<circle cx="${(x - ty * o).toFixed(1)}" cy="${(y + tx * o).toFixed(1)}" r="${(1 + random() * 1.8).toFixed(1)}" fill="#c7a873"/>`;
    }).join('') + [0.25, 0.5, 0.75].map((p) => across(mark(p), 'stroke="#fff6e3" stroke-width="3" stroke-dasharray="7 6"')).join('')
      + across(startAt(), 'stroke="#fffefa" stroke-width="6"')
      + across(finishAt() - 5, 'stroke="#152b25" stroke-width="7" stroke-dasharray="8 8"') + across(finishAt() + 2, 'stroke="#fffefa" stroke-width="7"') + across(finishAt() + 2, 'stroke="#152b25" stroke-width="7" stroke-dasharray="8 8" stroke-dashoffset="8"');

    trails = new Map(); slugs = new Map();
    for (const person of PARTICIPANTS) {
      const trail = document.createElementNS(NS, 'path');
      trail.setAttribute('stroke', person.color); trail.setAttribute('stroke-width', 5); trail.setAttribute('opacity', '.5');
      svg.querySelector('.trails').append(trail);
      trails.set(person.id, trail);
      const node = document.createElementNS(NS, 'g');
      node.setAttribute('class', 'slug'); node.setAttribute('role', 'button'); node.setAttribute('tabindex', '0');
      node.addEventListener('click', () => onPick(person.id));
      node.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPick(person.id); } });
      node.innerHTML = `<title></title><g class="turn"><ellipse class="halo" cx="0" cy="0" rx="37" ry="17" fill="#fffefa" fill-opacity=".55" stroke="#152b25" stroke-width="1.5"/>${slugMarkup(person)}</g>`;
      svg.querySelector('.slugs').append(node);
      slugs.set(person.id, node);
    }
  }
  const startAt = () => (shape === 'wide' ? 104 : 96);
  const finishAt = () => total - (shape === 'wide' ? 76 : 66);

  // Turns progress into a spot on the track. Slugs that would overlap queue up behind each other.
  function arrange(progress) {
    const room = 58 * layout.scale;
    const placed = [];
    const order = PARTICIPANTS.map((p, i) => ({ id: p.id, i, p: progress.get(p.id) ?? 0 })).sort((a, b) => b.p - a.p || a.i - b.i);
    for (const one of order) {
      const front = 28 * layout.scale; // the nose, not the middle, sits on the line
      let s = one.p >= 1 ? total - 8 : startAt() + one.p * (finishAt() - startAt()) - front;
      for (let again = true; again;) {
        again = false;
        for (const other of placed) {
          if (Math.abs(other.i - one.i) < 2 && Math.abs(other.s - s) < room - 0.01) { s = other.s - room; again = true; }
        }
      }
      placed.push({ i: one.i, s });
      one.s = Math.max(6, s);
    }
    return new Map(order.map((o) => [o.id, o.s]));
  }

  function draw() {
    PARTICIPANTS.forEach((person, index) => {
      const s = places.get(person.id); const o = lane(index);
      const [x, y, tx, ty] = pointAt(s);
      const angle = (Math.atan2(ty, tx) * 180) / Math.PI;
      const node = slugs.get(person.id);
      node.setAttribute('transform', `translate(${(x - ty * o).toFixed(1)} ${(y + tx * o).toFixed(1)}) scale(${layout.scale})`);
      node.querySelector('.turn').setAttribute('transform', `rotate(${angle.toFixed(1)})`);
      node.querySelector('text').setAttribute('transform', `rotate(${(-angle).toFixed(1)} 2 0)`);
      let d = '';
      for (let t = startAt() - 20; t < s - 8; t += 8) {
        const [px, py, qx, qy] = pointAt(t);
        d += `${d ? 'L' : 'M'}${(px - qy * o).toFixed(1)} ${(py + qx * o).toFixed(1)}`;
      }
      trails.get(person.id).setAttribute('d', d);
    });
  }

  function moveTo(progress, duration = 0) {
    cancelAnimationFrame(frame);
    const from = places; const to = arrange(progress);
    if (!duration || calm.matches || !from.size) { places = to; draw(); return Promise.resolve(); }
    return new Promise((done) => {
      const began = performance.now();
      host.classList.add('crawling');
      const tick = (now) => {
        const t = Math.min(1, Math.max(0, (now - began) / duration)); const eased = t * t * (3 - 2 * t);
        places = new Map([...to].map(([id, s]) => [id, from.get(id) + (s - from.get(id)) * eased]));
        draw();
        if (t < 1) frame = requestAnimationFrame(tick);
        else { host.classList.remove('crawling'); done(); }
      };
      frame = requestAnimationFrame(tick);
    });
  }

  build();
  moveTo(new Map());
  return {
    moveTo,
    describe(id, text) { slugs.get(id).setAttribute('aria-label', text); slugs.get(id).querySelector('title').textContent = text; },
    pick(id) { for (const [key, node] of slugs) node.classList.toggle('picked', key === id); },
    // Rebuilds only when the garden switches between its wide and tall drawing.
    refit() {
      if ((host.clientWidth < 620 ? 'tall' : 'wide') === shape) return false;
      cancelAnimationFrame(frame); host.classList.remove('crawling'); build(); return true;
    },
  };
}
