// Orlo & Filo — disegno SVG a strati di modelle, capi e accessori.
// Sistema di coordinate: figura intera in un riquadro 200 x 480, asse centrale x = 100.
import { shade, hex2rgb, fabric, NO_SHOULDER } from './data.js';

const r1 = n => +(+n).toFixed(1);
const mir = d => d.replace(/(-?\d+\.?\d*),(-?\d+\.?\d*)/g, (_, x, y) => `${r1(200 - x)},${y}`);
const pair = d => d + ' ' + mir(d);

// Forma simmetrica: si descrive la metà sinistra, l'altra viene specchiata e unita.
function sym(start, segStr) {
  const pt = t => t.split(',').map(Number);
  const p0 = pt(start), segs = [];
  segStr.replace(/([LCQ])\s*([^LCQ]+)/g, (_, t, a) => { segs.push({ t, p: a.trim().split(/\s+/).map(pt) }); });
  const f = ([x, y]) => `${x},${y}`, m = ([x, y]) => `${r1(200 - x)},${y}`;
  let d = 'M' + f(p0);
  for (const g of segs) d += g.t + g.p.map(f).join(' ');
  const end = segs.at(-1).p.at(-1);
  if (end[0] !== 100) d += 'L' + m(end);
  for (let i = segs.length - 1; i >= 0; i--) {
    const g = segs[i], prev = i ? segs[i - 1].p.at(-1) : p0;
    d += g.t + [...g.p.slice(0, -1).reverse(), prev].map(m).join(' ');
  }
  return d + 'Z';
}

/* ---------- fantasie e tessuti ---------- */
const circ = (x, y, r, f, extra = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${extra}/>`;
const heart = (x, y, k, f) => `<path d="M${x},${y + 1.6 * k} C${x - 4 * k},${y - 1.5 * k} ${x - 1.5 * k},${y - 3.6 * k} ${x},${y - 1.4 * k} C${x + 1.5 * k},${y - 3.6 * k} ${x + 4 * k},${y - 1.5 * k} ${x},${y + 1.6 * k}Z" fill="${f}"/>`;
const star = (x, y, R, f) => {
  let p = '';
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? R * 0.45 : R; p += `${r1(x + r * Math.cos(a))},${r1(y + r * Math.sin(a))} `; }
  return `<polygon points="${p}" fill="${f}"/>`;
};
const flower = (x, y, f, c) => [0, 1, 2, 3, 4].map(i => circ(r1(x + 2.3 * Math.cos(i * 1.257)), r1(y + 2.3 * Math.sin(i * 1.257)), 1.7, f)).join('') + circ(x, y, 1.3, c);
const flake = (x, y, f) => `<path d="M${x - 3},${y}h6M${x - 1.5},${y - 2.6}l3,5.2M${x + 1.5},${y - 2.6}l-3,5.2" stroke="${f}" stroke-width=".9" stroke-linecap="round"/>`;

const PAT = {
  righe: (a, b) => [8, 8, `<rect width="3.2" height="8" fill="${b}"/>`],
  marinara: (a, b) => [9, 9, `<rect width="9" height="3.4" fill="${b}"/>`],
  gessato: (a, b) => [9, 9, `<rect x="4" width="1" height="9" fill="${b}"/>`],
  pois: (a, b) => [11, 11, circ(2.8, 2.8, 2, b) + circ(8.3, 8.3, 2, b)],
  vichy: (a, b) => [8, 8, `<rect width="4" height="8" fill="${b}" opacity=".5"/><rect width="8" height="4" fill="${b}" opacity=".5"/>`],
  tartan: (a, b) => [18, 18, `<rect x="3" width="6" height="18" fill="${b}" opacity=".45"/><rect y="3" width="18" height="6" fill="${b}" opacity=".45"/><rect x="13" width="1.2" height="18" fill="#fff" opacity=".5"/><rect y="13" width="18" height="1.2" fill="#fff" opacity=".5"/><rect x="15.5" width=".8" height="18" fill="#000" opacity=".3"/><rect y="15.5" width="18" height=".8" fill="#000" opacity=".3"/>`],
  fiori: (a, b) => [18, 18, flower(4.5, 4.5, b, shade(b, 0.65)) + flower(13.5, 13.5, b, shade(b, 0.65)) + circ(13, 4, 0.9, shade(b, 0.4)) + circ(4, 13, 0.9, shade(b, 0.4))],
  cuori: (a, b) => [14, 14, heart(3.5, 4, 0.8, b) + heart(10.5, 11, 0.8, b)],
  stelle: (a, b) => [16, 16, star(4, 4, 3, b) + star(12, 12, 3, b) + circ(12, 3.5, 0.7, b) + circ(4, 12.5, 0.7, b)],
  zigzag: (a, b) => [12, 8, `<path d="M-1,6.7 L3,2 L6,6 L9,2 L13,6.7" fill="none" stroke="${b}" stroke-width="2"/>`],
  neve: (a, b) => [15, 15, flake(4, 4, b) + flake(11.5, 11.5, b) + circ(11.5, 3.5, 0.7, b) + circ(3.5, 11.5, 0.7, b)],
  piedipoule: (a, b) => [8, 8, `<path d="M0,0h4v4h-4z M4,2l2,-2h2l-4,4z M0,6l2,-2h2l-4,4z M4,4h2l-2,2z" fill="${b}"/>`],
  tropicale: (a, b) => [24, 24, `<path d="M3,14 q6,-11 15,-9 q-4,11 -15,9z" fill="${b}"/><path d="M13,23 q4,-7 10,-5 q-3,7 -10,5z" fill="${shade(b, -0.25)}"/><path d="M2,5 q3,-4 7,-3 q-2,4 -7,3z" fill="${shade(b, 0.3)}"/>`],
  scacchi: (a, b) => [12, 12, `<rect width="6" height="6" fill="${b}"/><rect x="6" y="6" width="6" height="6" fill="${b}"/>`],
  diagonali: (a, b) => [10, 10, `<path d="M-2,10 L10,-2 M3,15 L15,3 M-7,5 L5,-7" stroke="${b}" stroke-width="3"/>`],
  losanghe: (a, b) => [14, 20, `<path d="M7,0 L14,10 L7,20 L0,10Z" fill="${b}" opacity=".85"/><path d="M0,0 L14,20 M14,0 L0,20" stroke="${shade(b, -0.3)}" stroke-width=".6"/>`],
  abeti: (a, b) => [16, 16, `<path d="M4,1 L7.5,7 L.5,7Z M12,9 L15.5,15 L8.5,15Z" fill="${b}"/><rect x="3.4" y="7" width="1.2" height="1.6" fill="${shade(b, -0.4)}"/><rect x="11.4" y="15" width="1.2" height="1" fill="${shade(b, -0.4)}"/>` + circ(12, 3.5, 0.9, '#d4af37') + circ(4, 12.5, 0.9, '#d4af37')],
  farfalle: (a, b) => [18, 18, `<path d="M5,5 C1,1 0,7 4,7 C0,9 3,12 5,8 C7,12 10,9 6,7 C10,7 9,1 5,5Z M13,13 C9,9 8,15 12,15 C8,17 11,20 13,16 C15,20 18,17 14,15 C18,15 17,9 13,13Z" fill="${b}"/>`],
  ragnatele: (a, b) => [20, 20, `<g fill="none" stroke="${b}" stroke-width=".5"><path d="M0,0L10,10M10,0V10M20,0L10,10M0,10H10"/><path d="M3,3Q6,1.5 10,3.5 M5,5Q7.5,3 10,5.8 M3.5,7Q2,5.5 1,3.5 M6,8Q4,6.5 3,4.8"/></g>`],
  zellige: (a, b) => [18, 18, `<g fill="${b}"><rect x="4.5" y="4.5" width="9" height="9"/><rect x="4.5" y="4.5" width="9" height="9" transform="rotate(45 9 9)"/></g><circle cx="9" cy="9" r="2.4" fill="${a}"/><path d="M0,0L2.6,2.6M18,0L15.4,2.6M0,18L2.6,15.4M18,18L15.4,15.4" stroke="${b}" stroke-width="1"/>`],
  pixel: (a, b) => [16, 16, `<path d="M2,2H4V0H6V2H8V4H6V6H4V4H2Z M10,8H12V10H14V8H16V12H14V14H12V12H10Z" fill="${b}"/><rect x="11" y="2" width="2" height="2" fill="${b}" opacity=".55"/><rect x="3" y="11" width="2" height="2" fill="${b}" opacity=".55"/>`],
  onde: (a, b) => [16, 8, `<path d="M0,4 Q4,0 8,4 T16,4" fill="none" stroke="${b}" stroke-width="2"/>`],
  animalier: (a, b) => [20, 20, [[5, 5, 20], [14, 9, -30], [8, 15, 60], [17, 17, 10], [16, 2, 80]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="3" ry="2.1" fill="${b}" transform="rotate(${r} ${x} ${y})"/><ellipse cx="${x + 0.3}" cy="${y}" rx="1.5" ry="0.9" fill="${shade(a, -0.22)}" transform="rotate(${r} ${x} ${y})"/>`).join('')],
};
const patDef = (id, pat, a, b) => { const [w, h, inner] = PAT[pat](a, b); return `<pattern id="${id}" patternUnits="userSpaceOnUse" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="${a}"/>${inner}</pattern>`; };

// effetti dei tessuti, condivisi: vanno inseriti una sola volta nella pagina
export const FX_DEFS = `
<linearGradient id="fx-cyl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".32"/><stop offset=".16" stop-color="#000" stop-opacity=".08"/><stop offset=".36" stop-color="#fff" stop-opacity=".2"/><stop offset=".5" stop-color="#fff" stop-opacity=".04"/><stop offset=".78" stop-color="#000" stop-opacity=".1"/><stop offset="1" stop-color="#000" stop-opacity=".34"/></linearGradient>
<filter id="fx-3d" x="-12%" y="-6%" width="124%" height="116%" color-interpolation-filters="sRGB">
  <feGaussianBlur in="SourceAlpha" stdDeviation="2.8" result="b"/>
  <feDiffuseLighting in="b" surfaceScale="4.4" diffuseConstant="1.18" lighting-color="#fff" result="d"><feDistantLight azimuth="225" elevation="52"/></feDiffuseLighting>
  <feComposite in="SourceGraphic" in2="d" operator="arithmetic" k1="1.06" result="lit"/>
  <feSpecularLighting in="b" surfaceScale="4.4" specularConstant=".6" specularExponent="16" lighting-color="#fff" result="sp"><feDistantLight azimuth="225" elevation="40"/></feSpecularLighting>
  <feComposite in="sp" in2="SourceAlpha" operator="in" result="spi"/>
  <feComposite in="lit" in2="SourceAlpha" operator="in" result="liti"/>
  <feComposite in="liti" in2="spi" operator="arithmetic" k2="1" k3=".55" result="shaded"/>
  <feGaussianBlur in="SourceAlpha" stdDeviation="1.3" result="sb"/><feOffset in="sb" dx="1" dy="1.6" result="so"/>
  <feComponentTransfer in="so" result="sh"><feFuncA type="linear" slope=".3"/></feComponentTransfer>
  <feMerge><feMergeNode in="sh"/><feMergeNode in="shaded"/></feMerge>
</filter>
<filter id="fx-3ds" x="-12%" y="-6%" width="124%" height="116%" color-interpolation-filters="sRGB">
  <feGaussianBlur in="SourceAlpha" stdDeviation="3.2" result="b"/>
  <feDiffuseLighting in="b" surfaceScale="2.6" diffuseConstant="1.15" lighting-color="#fff" result="d"><feDistantLight azimuth="225" elevation="55"/></feDiffuseLighting>
  <feComposite in="SourceGraphic" in2="d" operator="arithmetic" k1="1.04" result="lit"/>
  <feSpecularLighting in="b" surfaceScale="2.6" specularConstant=".32" specularExponent="22" lighting-color="#fff" result="sp"><feDistantLight azimuth="225" elevation="42"/></feSpecularLighting>
  <feComposite in="sp" in2="SourceAlpha" operator="in" result="spi"/>
  <feComposite in="lit" in2="SourceAlpha" operator="in" result="liti"/>
  <feComposite in="liti" in2="spi" operator="arithmetic" k2="1" k3=".5"/>
</filter>
<filter id="fx-ds" x="-15%" y="-8%" width="130%" height="120%"><feDropShadow dx="0" dy="1.1" stdDeviation="1" flood-color="#2a1b2e" flood-opacity=".24"/></filter>
<pattern id="fx-curl" patternUnits="userSpaceOnUse" width="9" height="9"><path d="M1,5 a3,3 0 1 1 6,0 a2,2 0 1 1 -4,0" fill="none" stroke="#000" stroke-opacity=".2" stroke-width=".8"/><path d="M5,1 a2,2 0 1 1 3,2" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width=".7"/></pattern>
<linearGradient id="fx-vol" gradientUnits="userSpaceOnUse" x1="34" y1="0" x2="166" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".2"/><stop offset=".3" stop-color="#000" stop-opacity=".06"/><stop offset=".46" stop-color="#fff" stop-opacity=".1"/><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset=".75" stop-color="#000" stop-opacity=".08"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></linearGradient>
<pattern id="fx-hair" patternUnits="userSpaceOnUse" width="5" height="40"><path d="M1.2,0V40" stroke="#000" stroke-opacity=".14" stroke-width=".7"/><path d="M3.6,0V40" stroke="#fff" stroke-opacity=".17" stroke-width=".6"/></pattern>
<linearGradient id="fx-sheen" x1="0" y1="0" x2="1" y2=".3"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".38" stop-color="#fff" stop-opacity=".4"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".14"/></linearGradient>
<linearGradient id="fx-leather" x1="0" y1="0" x2="1" y2=".2"><stop offset="0" stop-color="#000" stop-opacity=".2"/><stop offset=".3" stop-color="#fff" stop-opacity=".45"/><stop offset=".42" stop-color="#fff" stop-opacity="0"/><stop offset=".72" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></linearGradient>
<linearGradient id="fx-velvet" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".32"/><stop offset=".3" stop-color="#000" stop-opacity="0"/><stop offset=".65" stop-color="#fff" stop-opacity=".1"/><stop offset="1" stop-color="#000" stop-opacity=".32"/></linearGradient>
<pattern id="fx-knit" patternUnits="userSpaceOnUse" width="4" height="5"><path d="M0,0l2,4l2,-4" fill="none" stroke="#000" stroke-opacity=".16" stroke-width=".7"/><path d="M0,1l2,4l2,-4" fill="none" stroke="#fff" stroke-opacity=".2" stroke-width=".5"/></pattern>
<pattern id="fx-wool" patternUnits="userSpaceOnUse" width="6" height="6"><circle cx="1" cy="1" r=".6" fill="#fff" fill-opacity=".28"/><circle cx="4" cy="4" r=".6" fill="#000" fill-opacity=".13"/><circle cx="4.5" cy="1" r=".4" fill="#000" fill-opacity=".1"/></pattern>
<pattern id="fx-denim" patternUnits="userSpaceOnUse" width="3" height="3"><path d="M0,3L3,0" stroke="#fff" stroke-opacity=".24" stroke-width=".6"/></pattern>
<pattern id="fx-tweed" patternUnits="userSpaceOnUse" width="5" height="5"><path d="M0,0L5,5M5,0L0,5" stroke="#fff" stroke-opacity=".24" stroke-width=".6"/><circle cx="2.5" cy="0" r=".6" fill="#000" fill-opacity=".22"/></pattern>
<pattern id="fx-sparkle" patternUnits="userSpaceOnUse" width="10" height="10"><circle cx="2" cy="2" r=".9" fill="#fff" fill-opacity=".85"/><circle cx="7" cy="5" r=".7" fill="#fff" fill-opacity=".55"/><circle cx="4" cy="8" r=".8" fill="#fff" fill-opacity=".7"/><circle cx="8.5" cy="9" r=".5" fill="#000" fill-opacity=".2"/><path d="M6,1.5h2M7,.5v2" stroke="#fff" stroke-opacity=".9" stroke-width=".4"/></pattern>
<pattern id="fx-lace" patternUnits="userSpaceOnUse" width="7" height="7"><circle cx="3.5" cy="3.5" r="2.2" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width=".7"/><circle cx="0" cy="0" r="1" fill="#fff" fill-opacity=".45"/><circle cx="7" cy="7" r="1" fill="#fff" fill-opacity=".45"/></pattern>
<pattern id="fx-fur" patternUnits="userSpaceOnUse" width="5" height="6"><path d="M1,0l.8,3M3.5,2l.8,3.5" stroke="#fff" stroke-opacity=".4" stroke-width=".8" stroke-linecap="round"/><path d="M2.2,3l.6,2.5" stroke="#000" stroke-opacity=".16" stroke-width=".7"/></pattern>
<pattern id="fx-straw" patternUnits="userSpaceOnUse" width="4" height="4"><path d="M0,2h4M2,0v4" stroke="#000" stroke-opacity=".18" stroke-width=".6"/></pattern>
<pattern id="fx-net" patternUnits="userSpaceOnUse" width="5" height="5"><path d="M0,0L5,5M5,0L0,5" stroke="#000" stroke-opacity=".75" stroke-width=".5"/></pattern>`;

const edge = c => { const [r, g, b] = hex2rgb(c); return r + g + b < 170 ? shade(c, 0.32) : shade(c, -0.32); };
function paint(it) {
  const a = it.c1 || '#cccccc', b = it.c2 || '#ffffff';
  let defs = '', fill = a;
  if (it.pat && it.pat !== 'unita' && PAT[it.pat]) {
    const id = `p-${it.pat}-${a.slice(1)}-${b.slice(1)}`;
    defs = `<defs>${patDef(id, it.pat, a, b)}</defs>`; fill = `url(#${id})`;
  }
  const fx = it.fab ? fabric(it.fab)?.fx : null;
  return { fill, stroke: edge(a), defs, fx: fx === 'sheer' ? null : fx, op: fx === 'sheer' ? 0.8 : null, c1: a, c2: b };
}
const flat = c => ({ fill: c, stroke: edge(c) });
const P = (d, pt, extra = '') => `<path d="${d}" fill="${pt.fill}" stroke="${pt.stroke}" stroke-width="1" stroke-linejoin="round"${pt.op ? ` fill-opacity="${pt.op}"` : ''} ${extra}/>` + (pt.fx ? `<path d="${d}" fill="url(#fx-${pt.fx})"/>` : '') + d.split(/(?=M)/).map(sp => `<path d="${sp}" fill="url(#fx-cyl)"/>`).join('');
const Ln = (d, c, w = 1, extra = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"${extra.includes('stroke-linecap') ? '' : ' stroke-linecap="round"'} stroke-linejoin="round" ${extra}/>`;
const bow = (x, y, k, c) => { const p = flat(c); return P(`M${x},${y} L${x - 8 * k},${y - 5 * k} L${x - 8 * k},${y + 5 * k}Z M${x},${y} L${x + 8 * k},${y - 5 * k} L${x + 8 * k},${y + 5 * k}Z`, p) + circ(x, y, 2 * k, c, `stroke="${p.stroke}" stroke-width=".8"`); };

/* ---------- corpo ---------- */
const TORSO = 'L93,76 L93,89 C87,95 74,94 68,100 L74,122 C73,132 76,150 81,165 C76,178 70,190 70,204 C70,235 76,290 79,320 C76,340 76,370 84,432 L83,447 C82.5,457 86,466 89,466 C92.5,466 95.5,457 95,447 L93,432 C97,380 97,345 96,320 C97,290 99,250 100,226';
const ARM = 'M68,100 C61,103 58,118 57,136 C56,150 54,160 53,174 C52,194 50,212 49,228 C46,236 45,248 48,256 C50,261 54,261 56,256 C58,250 59,242 59,234 C61,214 65,194 66,176 C68,158 72,140 74,124Z';
const LEG = 'M70,204 C70,235 76,290 79,320 C76,340 76,370 84,432 L83,447 C82.5,457 86,466 89,466 C92.5,466 95.5,457 95,447 L93,432 C97,380 97,345 96,320 C97,290 99,250 100,226 L100,200Z';
const HEAD = 'M77,44 C77,13 123,13 123,44 C123,60 113,74 100,74 C87,74 77,60 77,44Z';

function body(skin) {
  const pt = { fill: skin, stroke: shade(skin, -0.25) };
  return P(pair(ARM), pt) + P(pair('M58.5,236 C62.5,240 63,247 60,251 L58,246Z'), pt) + Ln(pair('M50.6,250 L51.6,257.5 M53.4,251 L54.2,258.5'), pt.stroke, 0.6, 'opacity=".6"')
    + P(sym('100,76', TORSO), pt) + `<path d="M93,80 Q100,87 107,80 L107,86 Q100,92 93,86Z" fill="${shade(skin, -0.16)}"/>`
    + Ln(pair('M88,98 Q93,100.6 98.5,99.2'), pt.stroke, 0.7, 'opacity=".55"') + Ln('M100,178 L100,181.5', pt.stroke, 0.9) + Ln(pair('M83,318 Q87.5,322 92,318'), pt.stroke, 0.7, 'opacity=".45"');
}
function bodyBack(skin) {
  const pt = { fill: skin, stroke: shade(skin, -0.25) };
  return P(pair(ARM), pt) + P(pair('M58.5,236 C62.5,240 63,247 60,251 L58,246Z'), pt) + P(sym('100,76', TORSO), pt)
    + Ln(pair('M86,108 Q90,118 94,122'), pt.stroke, 0.6, 'opacity=".4"') + Ln('M100,90 L100,160', pt.stroke, 0.6, 'opacity=".3"') + Ln(pair('M83,318 Q87.5,314 92,318'), pt.stroke, 0.6, 'opacity=".35"');
}
function headBase(skin) {
  const pt = { fill: skin, stroke: shade(skin, -0.25) };
  return `<ellipse cx="77" cy="50" rx="3" ry="5" fill="${skin}" stroke="${pt.stroke}"/><ellipse cx="123" cy="50" rx="3" ry="5" fill="${skin}" stroke="${pt.stroke}"/>` + P(HEAD, pt);
}
function face(m) {
  const dark = shade(m.hair, -0.45), sk = shade(m.skin, -0.3), ring = shade(m.eyes, -0.45);
  // o = verso esterno del viso: -1 occhio a sinistra, +1 a destra
  const eye = (x, o) => { const xi = x - 4.9 * o, xo = x + 4.9 * o;
    return (m.shadow ? `<path d="M${xi},48.2 Q${x},39.6 ${xo + 1.6 * o},46.6 Q${x},43.4 ${xi},48.2Z" fill="${m.shadow}" opacity=".7"/>` : '') + `<path d="M${xi},48.6 Q${x},42.6 ${xo},48.4 Q${x},53 ${xi},48.6Z" fill="#fff"/>` + circ(x, 48.1, 2.7, m.eyes, `stroke="${ring}" stroke-width=".6"`) + circ(x, 48.1, 1.15, '#111') + circ(x - 1, 47, 0.85, '#fff') + circ(x + 0.9, 49.1, 0.4, '#fff', 'opacity=".8"')
      + Ln(`M${xi},48.6 Q${x},42.6 ${xo},48.4 L${xo + 1.9 * o},46.4`, '#1c1210', 1.5) + Ln(`M${xi + 0.6 * o},49.2 Q${x},53 ${xo},48.8`, sk, 0.6)
      + Ln(`M${x - 4.7 * o},41.2 Q${x + 1.6 * o},37.9 ${x + 5.8 * o},40.6`, dark, 1.7); };
  let fr = '';
  if (m.freckles) for (const [x, y] of [[86, 54.5], [88.5, 56], [91, 54.8], [93.5, 56.2], [89.5, 53.6], [96, 55.2]]) fr += circ(x, y, 0.45, sk, 'opacity=".7"') + circ(200 - x, y, 0.45, sk, 'opacity=".7"');
  const lid = x => `<path d="M${x - 5.2},48.7 Q${x},42.2 ${x + 5.2},48.5 Q${x},51.2 ${x - 5.2},48.7Z" fill="${m.skin}"/>` + Ln(`M${x - 5},49.3 Q${x},51.4 ${x + 5},49.1`, '#1c1210', 1.2);
  const seed = [...(m.id || 'x')].reduce((a, c) => a + c.charCodeAt(0), 0);
  return eye(90.5, -1) + eye(109.5, 1) + `<g class="lids" style="animation-delay:-${(seed % 37) / 10}s;animation-duration:${4.2 + (seed % 5) * 0.6}s">${lid(90.5)}${lid(109.5)}</g>`
    + Ln('M98.4,57.3 Q100,59.1 101.6,57.3', sk, 0.9) + Ln('M101.9,50.5 Q102.9,54.2 102,56.4', sk, 0.6, 'opacity=".45"')
    + `<ellipse cx="85.5" cy="57.5" rx="4.6" ry="2.7" fill="#ff7a8a" opacity=".3"/><ellipse cx="114.5" cy="57.5" rx="4.6" ry="2.7" fill="#ff7a8a" opacity=".3"/>` + fr
    + `<path d="M94.2,64 Q97.3,61.5 100,62.9 Q102.7,61.5 105.8,64 Q100,65.5 94.2,64Z" fill="${shade(m.lips, -0.14)}"/><path d="M94.2,64 Q100,70.8 105.8,64 Q100,65.5 94.2,64Z" fill="${m.lips}"/><ellipse cx="100" cy="66.7" rx="2.1" ry=".7" fill="#fff" opacity=".4"/>`;
}
const undies = () => P(sym('100,113', 'L76,113 L75,124 C76,130 78,134 79,137 L100,137'), flat('#f6efe9')) + P(sym('100,197', 'L71,197 C70,205 72,212 77,216 C86,219 96,222 100,228'), flat('#f6efe9'));

const FRONT = {
  centro: 'M76,50 C70,6 130,6 124,50 C121,36 112,27 100,27 C88,27 79,36 76,50Z',
  lato: 'M76,54 C68,4 132,4 124,54 C123,42 119,33 112,27 C104,38 88,43 76,54Z',
  frangia: 'M76,52 C70,6 130,6 124,52 C123,47 122,44 121,41 C114,44 86,44 79,41 C78,44 77,47 76,52Z',
};
function hair(m) {
  const pt = { ...flat(m.hair), fx: m.style === 'afro' ? 'wool' : m.style === 'ricci' ? 'curl' : 'hair' }, st = m.style;
  const short = sym('100,10', 'C81,8 73,26 74,52 L79,62 L100,62');
  let back = '', front = FRONT.centro, over = '';
  if (st === 'liscio') back = sym('100,9', 'C80,7 71,24 72,50 L68,150 C80,158 92,160 100,160');
  else if (st === 'mosso') { back = sym('100,8', 'C78,6 69,24 71,50 C65,70 76,84 67,100 C61,118 74,130 65,150 C78,162 92,160 100,162'); front = FRONT.lato; }
  else if (st === 'onde') { back = sym('100,8', 'C78,6 68,26 70,52 C62,76 74,96 64,118 C58,140 72,150 66,172 C80,180 92,176 100,178'); front = FRONT.lato; }
  else if (st === 'bob') { back = sym('100,9', 'C80,7 70,24 71,52 C70,72 73,84 80,88 L100,88'); front = FRONT.frangia; }
  else if (st === 'frangia') { back = sym('100,9', 'C80,7 70,24 71,52 C70,80 70,100 72,118 C82,124 92,124 100,124'); front = FRONT.frangia; }
  else if (st === 'chignon') back = `M111,9 A11,11 0 1 1 89,9 A11,11 0 1 1 111,9Z ` + short;
  else if (st === 'coda') { back = short + ' M110,12 C142,6 146,60 136,116 C131,122 124,114 127,104 C133,64 128,34 108,24Z'; front = FRONT.lato; }
  else if (st === 'afro') { back = 'M137,38 A37,37 0 1 1 63,38 A37,37 0 1 1 137,38Z'; front = 'M76,50 C66,2 134,2 124,50 C120,38 112,30 100,30 C88,30 80,38 76,50Z'; }
  else if (st === 'pixie') { back = short; front = FRONT.lato; }
  else if (st === 'corto') { back = sym('100,10', 'C81,8 71,26 72,52 C72,64 75,72 80,76 L100,76'); front = FRONT.lato; }
  else if (st === 'lunghissimi') back = sym('100,9', 'C80,7 71,24 72,50 L65,214 C80,224 92,226 100,226');
  else if (st === 'ricci') {
    back = sym('100,6', 'C74,2 62,24 64,52 C56,62 62,74 58,84 C52,96 60,106 56,118 C50,130 60,140 56,152 C52,164 62,170 66,176 C80,184 92,182 100,184');
    front = 'M76,52 C66,2 134,2 124,52 C120,40 114,34 108,31 C104,36 96,36 92,31 C86,34 80,40 76,52Z';
  } else if (st === 'codini') {
    back = short + ' ' + pair('M77,36 C56,34 46,62 54,102 C56,110 64,108 64,100 C62,76 68,58 79,50Z');
    over += circ(75.5, 42, 3.2, '#e8a0b4', 'stroke="#c9788f" stroke-width=".6"') + circ(124.5, 42, 3.2, '#e8a0b4', 'stroke="#c9788f" stroke-width=".6"');
  }
  else if (st === 'trecce') {
    back = short;
    for (let i = 0; i < 9; i++) over += `<ellipse cx="${r1(73 - i * 0.5)}" cy="${62 + i * 11}" rx="5" ry="6.6" fill="${pt.fill}" stroke="${pt.stroke}"/><ellipse cx="${r1(127 + i * 0.5)}" cy="${62 + i * 11}" rx="5" ry="6.6" fill="${pt.fill}" stroke="${pt.stroke}"/>`;
    over += circ(68.5, 163, 3, '#e8a0b4') + circ(131.5, 163, 3, '#e8a0b4');
  }
  const shine = Ln('M86,20 Q94,13 106,15', shade(m.hair, 0.35), 1.6, 'opacity=".55"') + Ln('M81,30 Q83,22 88,18', shade(m.hair, 0.5), 0.9, 'opacity=".4"');
  return { back: back ? P(back, pt) : '', front: P(front, pt) + shine, over };
}

/* ---------- capi ---------- */
const NECK = {
  vittoriano: ['100,79', 'L92,79 L91,92'], giro: ['100,99', 'C94,99 90,96 88,92'], v: ['100,127', 'L89,92'], barca: ['100,97', 'C92,97 84,96 79,95'],
  quadrato: ['100,116', 'L86,116 L86,93'], dolcevita: ['100,79', 'L92,79 L91,92'], camicia: ['100,113', 'L90,91'],
  spalline: ['100,119', 'C92,119 88,114 88,106 L88,93 L84,94 C83,104 78,114 75,124'],
  cuore: ['100,122', 'C96,112 82,109 75,124'], halter: ['100,121', 'L95,88 L91,89 L75,124'],
};
const NECK_Y = { monospalla: 104, vittoriano: 92, giro: 99, v: 127, barca: 97, quadrato: 116, dolcevita: 92, camicia: 113, spalline: 119, cuore: 122, halter: 121 };
const SIDE = {
  aderente: { crop: 'C74,134 76,144 77,150 L100,152', normale: 'C74,134 77,152 80,165 C77,174 73,180 72,187 L100,189', lungo: 'C74,134 77,152 80,165 C76,178 70,190 69,212 L100,215', vita: 'C74,134 77,152 80,166 L100,167' },
  morbida: { crop: 'L72,152 L100,154', normale: 'C72,140 71,170 70,188 L100,190', lungo: 'C71,150 67,190 66,216 L100,219' },
};
const HEM_TOP = { crop: 150, normale: 163, lungo: 212, vita: 163 };
const AO = [[66, 98], [55, 136], [51, 172], [46, 236]], AI = [[79, 126], [68, 176], [61, 236]];
const xAt = (pl, y) => { for (let i = 1; i < pl.length; i++) { const a = pl[i - 1], b = pl[i]; if (y <= b[1]) return a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]); } return pl.at(-1)[0]; };
function sleeveD(k, g = 0) {
  if (k === 'aletta') return 'M78,94 L64,99 L59,119 L79,121Z';
  if (k === 'palloncino') return 'M78,94 C56,90 46,114 53,140 L74,143 L79,126Z';
  if (k === 'campana') return `M78,94 L${66 - g},98 L${55 - g},136 L${51 - g},172 C${48 - g},200 40,224 ${35 - g},240 L${69 + g},243 C66,220 ${67 + g},196 ${68 + g},176 L${79 + g},126Z`;
  const L = { corte: 142, trequarti: 200, lunghe: 235 }[k] || 235;
  let d = 'M78,94';
  for (const [x, y] of AO) if (y < L) d += ` L${x - g},${y}`;
  d += ` L${r1(xAt(AO, L) - g)},${L} L${r1(xAt(AI, L) + g)},${L + 1}`;
  for (const [x, y] of [...AI].reverse()) if (y < L) d += ` L${x + g},${y}`;
  return d + 'Z';
}
const BUST = '<path d="M81,134 Q90,141 100,135 Q110,141 119,134 Q110,138.5 100,137.5 Q90,138.5 81,134Z" fill="#000" opacity=".1"/>';
function bodice(sc, man, lung, fit, pt) {
  const side = (SIDE[fit] || SIDE.aderente)[lung] || SIDE.aderente[lung];
  if (sc === 'monospalla') {
    // una spalla sola: si parte dalla forma simmetrica e si taglia in diagonale la spalla destra
    const d = sym('90,90', 'L73,97 C75,106 74,116 75,124 ' + side).replace('C126,116 125,106 127,97L110,90Z', 'L97,92Z');
    return P(d, pt) + Ln('M96.5,92.5 L124.5,123.5', pt.stroke, 0.7, 'opacity=".5"') + (fit === 'morbida' ? '' : BUST);
  }
  const [start, neck] = NECK[sc] || NECK.giro, sh = !NO_SHOULDER.includes(sc), sleeveless = !sh || man === 'none';
  let segs = neck;
  if (sh) segs += sleeveless ? ' L73,97 C75,106 74,116 75,124' : ' L67,99 C71,106 73,116 75,124';
  segs += ' ' + side;
  let out = sleeveless ? '' : P(pair(sleeveD(man)), pt);
  out += P(sym(start, segs), pt) + (fit === 'morbida' || sc === 'v' || sc === 'cuore' ? '' : BUST);
  if (sc === 'dolcevita') out += Ln('M92,85 Q100,88 108,85', pt.stroke, 0.7);
  if (sc === 'vittoriano') out += Ln('M91.5,79 q1.4,-2.8 2.8,0 q1.4,-2.8 2.8,0 q1.4,-2.8 2.9,0 q1.4,-2.8 2.9,0 q1.4,-2.8 2.8,0 q1.4,-2.8 2.8,0', pt.stroke, 1) + Ln('M92,86 Q100,89 108,86', pt.stroke, 0.7) + Ln('M94,93 L92.5,106 M100,94 L100,108 M106,93 L107.5,106 M88,96 L85,106 M112,96 L115,106', pt.stroke, 0.6, 'opacity=".55"');
  if (sc === 'camicia') out += P(pair('M100,113 L90,90 L83,98 L95,113Z'), pt);
  return out;
}
function buttons(y0, y1, c, step = 12, x = 100) { let out = ''; for (let y = y0; y <= y1; y += step) out += circ(x, y, 1.5, c, `stroke="${edge(c)}" stroke-width=".5"`); return out; }
function neckTrim(sc, c) { const [start, neck] = NECK[sc] || NECK.giro; return Ln(pair('M' + start + neck), c, 2.4); }

const SK = {
  mini: 'C74,176 69,190 69,204 L71,248 L100,250', tubino: 'C74,176 69,190 69,204 C69,250 73,290 76,318 L100,320',
  skater: 'C72,180 60,220 54,246 C70,254 88,250 100,254', midi: 'C70,190 54,270 47,326 C66,336 86,330 100,336',
  plisse: 'C70,190 54,270 47,326 C66,336 86,330 100,336', balze: 'C70,190 54,270 47,326 C56,334 64,326 72,334 C80,338 90,330 100,338',
  ruota: 'C62,180 40,250 30,300 C40,310 48,300 56,312 C64,318 72,306 80,316 C88,320 94,310 100,318',
  maxi: 'C70,195 56,330 48,440 C66,448 86,444 100,448', strascico: 'C70,195 56,330 44,440 C36,458 24,468 16,472 C50,476 80,474 100,474', sirena: 'C74,176 69,190 69,204 C69,260 75,310 79,350 C70,390 58,425 50,446 C68,454 86,450 100,454',
};
const HEM = { strascico: 470, asimmetrica: 300, mini: 248, tubino: 318, skater: 250, midi: 330, plisse: 330, balze: 330, ruota: 312, maxi: 444, sirena: 450 };
const PA = {
  baggy: 'C73,178 66,195 65,215 L61,440 L98,440 L100,228',
  skinny: 'C74,176 69,190 69,204 C69,240 75,290 78,320 C75,345 76,380 83,430 L94,430 C98,380 98,345 97,320 C98,290 99,250 100,228',
  dritti: 'C74,176 68,190 68,204 L72,320 L76,436 L97,436 L98,320 L100,228', palazzo: 'C72,180 64,200 62,230 L52,440 L99,440 L100,228',
  zampa: 'C74,176 69,190 69,204 C69,240 75,290 78,320 C76,370 68,410 62,442 L99,442 C99,400 98,350 97,320 C98,290 99,250 100,228',
  shorts: 'C74,176 68,190 68,204 L67,246 L98,250 L100,228', bermuda: 'C74,176 68,190 68,204 L72,306 L97,308 L100,228',
  culotte: 'C72,180 62,200 60,230 L54,356 L98,358 L100,228', jogger: 'C72,178 66,190 66,206 C66,250 70,330 76,410 L82,424 L94,424 L96,410 C99,350 99,280 100,228',
};
function skirt(f, pt, slit) {
  let out = f === 'asimmetrica'
    ? P('M80,162 L120,162 C126,176 131,190 131,204 C134,258 142,306 150,338 C120,320 90,284 67,254 L69,204 C69,190 74,176 80,162Z', pt) + Ln('M112,176 Q120,250 140,326 M96,174 Q94,230 82,268', pt.stroke, 0.7, 'opacity=".32"')
    : P(sym('100,162', 'L80,162 ' + (SK[f] || SK.mini)), pt);
  if (f === 'plisse') { let d = ''; for (let i = 1; i < 9; i++) d += `M${r1(80 + i * 40 / 9)},166 L${r1(47 + i * 106 / 9)},329 `; out += Ln(d, pt.stroke, 0.7, 'opacity=".7"'); }
  if (f === 'balze') out += Ln('M63,214 Q100,224 137,214 M54,270 Q100,282 146,270', pt.stroke, 0.9);
  if (f === 'ruota') out += Ln('M88,170 L62,300 M112,170 L138,300 M100,170 L100,312', pt.stroke, 0.6, 'opacity=".5"');
  if (slit) { const h = HEM[f] || 250, y0 = r1(h - (h - 166) * 0.48), id = `slit-${f}`;
    out = `<defs><mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="100" width="200" height="400"><rect x="0" y="100" width="200" height="400" fill="#fff"/><path d="M112,${y0} L105,${h + 20} L126,${h + 20}Z" fill="#000"/></mask></defs><g mask="url(#${id})">${out}</g>` + Ln(`M112,${y0} L105.6,${h - 2} M112,${y0} L125,${h - 6}`, pt.stroke, 0.8, 'opacity=".7"'); }
  if (!slit && ['skater', 'midi', 'maxi', 'balze', 'strascico'].includes(f)) { const h = HEM[f]; out += Ln(pair(`M91,172 Q86,${r1(166 + (h - 166) * 0.55)} ${f === 'skater' ? 76 : 72},${h - 6}`) + ` M100,176 L100,${h - 4}`, pt.stroke, 0.7, 'opacity=".32"'); }
  return out;
}

const OUT = {
  corta: { hem: 172, side: 'L74,170' }, blazer: { hem: 208, side: 'C73,140 76,155 78,166 C74,180 70,195 69,208' },
  cardigan: { hem: 216, side: 'C72,150 69,190 68,216' }, cappotto: { hem: 330, side: 'C73,150 74,170 71,205 L63,330', dbl: 1 },
  trench: { hem: 300, side: 'C73,150 76,160 78,166 C72,190 66,250 62,300', dbl: 1, belt: 1 },
  piumino: { hem: 216, side: 'C64,145 64,195 68,216', quilt: 1, g: 4 }, piuminolungo: { hem: 318, side: 'C64,150 62,260 64,318', quilt: 1, g: 4 },
  gilet: { hem: 204, side: 'C73,150 74,180 72,204', sl: 'none' }, kimono: { hem: 256, side: 'L70,256', sl: 'campana', band: 1 },
  mantella: { cape: 1, hem: 222 }, smoking: { hem: 210, side: 'C73,140 76,155 78,166 C74,180 70,195 69,210', satin: 1 },
};

const PRINT_AT = { centro: [100, 128, 1.5], petto: [111, 124, 0.85], basso: [100, 150, 1.1] };
function print(kind, pos, c) {
  if (!kind || kind === 'none') return '';
  const [x, y, k] = PRINT_AT[pos] || PRINT_AT.petto, e = edge(c);
  const g = inner => `<g transform="translate(${x} ${y}) scale(${k})">${inner}</g>`;
  switch (kind) {
    case 'cuore': return g(`<path d="M0,8 C-10,1 -6,-8 0,-3 C6,-8 10,1 0,8Z" fill="${c}" stroke="${e}" stroke-width=".6"/>`);
    case 'stella': return g(star(0, 0, 8, c));
    case 'fiore': return g([0, 1, 2, 3, 4, 5].map(i => circ(r1(5 * Math.cos(i * 1.047)), r1(5 * Math.sin(i * 1.047)), 3.2, c)).join('') + circ(0, 0, 2.6, shade(c, 0.6)));
    case 'albero': return g(`<path d="M0,-10 L7,2 L3,2 L8,9 L-8,9 L-3,2 L-7,2Z" fill="${c}" stroke="${e}" stroke-width=".5"/>` + star(0, -10, 2.6, '#d4af37') + circ(-3, 5, 0.9, '#e23b4e') + circ(3, 0, 0.9, '#fff') + circ(2, 6, 0.9, '#d4af37'));
    case 'farfalla': return g(`<path d="M0,0 C-6,-9 -11,-2 -5,1 C-10,4 -5,9 0,3 C5,9 10,4 5,1 C11,-2 6,-9 0,0Z" fill="${c}" stroke="${e}" stroke-width=".5"/>`);
    case 'teschio': return g(`<path d="M-6,-1 C-6,-9 6,-9 6,-1 C6,2 4,3 3,4 L3,7 L-3,7 L-3,4 C-4,3 -6,2 -6,-1Z" fill="${c}" stroke="${e}" stroke-width=".5"/>` + circ(-2.4, -1.5, 1.6, shade(c, -0.7)) + circ(2.4, -1.5, 1.6, shade(c, -0.7)));
    case 'fulmine': return g(`<path d="M2,-9 L-6,1 L-1,1 L-3,9 L6,-2 L1,-2Z" fill="${c}" stroke="${e}" stroke-width=".6"/>`);
    case 'logo': return g(`<text x="0" y="3" text-anchor="middle" font-family="Didot, 'Bodoni 72', 'Bodoni MT', Georgia, serif" font-size="8" letter-spacing=".4" fill="${c}">O&amp;F</text>`);
  }
  return '';
}

let BACKV = false, LITE = false;
const MIRROR = 'matrix(-1 0 0 1 200 0)';
const backNeck = sc => NO_SHOULDER.includes(sc) ? sc : 'giro';

const D = {
  top(it) {
    const pt = paint(it), o = it.o, y0 = NECK_Y[o.scollo] ?? 99, y1 = HEM_TOP[o.lung] ?? 163;
    if (BACKV) { const b = bodice(backNeck(o.scollo), o.maniche, o.lung, 'morbida', pt); return pt.defs + (o.scollo === 'monospalla' ? `<g transform="${MIRROR}">${b}</g>` : b) + Ln('M100,104 L100,' + (y1 - 6), pt.stroke, 0.5, 'opacity=".3"') + (o.det === 'fiocco' ? bow(100, 104, 0.8, pt.c2) : ''); }
    let out = pt.defs + bodice(o.scollo, o.maniche, o.lung, o.fit, pt);
    if (o.det === 'bottoni') out += buttons(y0 + 8, y1 - 4, pt.c2);
    if (o.det === 'fiocco') out += bow(100, y0 + 4, 0.9, pt.c2);
    if (o.det === 'taschino') out += `<rect x="108" y="124" width="10" height="10" rx="1.5" fill="${pt.c2}" stroke="${edge(pt.c2)}" stroke-width=".7"/>`;
    if (o.det === 'bordi') out += neckTrim(o.scollo, pt.c2);
    out += print(o.det === 'stampa' ? 'cuore' : o.stampa, o.pos, pt.c2);
    return out;
  },
  bottom(it) {
    const pt = paint(it), f = it.o.forma, pants = !!PA[f];
    let out = pt.defs + (pants ? P(sym('100,162', 'L80,162 ' + PA[f]), pt) : skirt(f, pt, it.o.det === 'spacco'));
    out += Ln('M80,168 Q100,170 120,168', pt.stroke, 0.8);
    if (pants && it.o.det === 'banda') out += Ln(pair(f === 'shorts' ? 'M68.5,206 L67.5,244' : f === 'bermuda' ? 'M68.5,206 L71.5,304' : 'M69.5,206 C71,260 75,320 77.5,428'), pt.c2, 2.4, 'stroke-linecap="butt"');
    if (BACKV) {
      if (pants) out += Ln('M100,169 L100,227', pt.stroke, 0.8) + P(pair('M83,178 L95,177 L95,192 Q89,197 83,193Z'), { ...pt, fx: null }) + (it.fab === 'denim' ? Ln(pair('M84.5,180 L93.5,179.5 L93.5,190.5 Q89,194 84.5,191.5Z'), '#f3deb0', 0.6, 'stroke-dasharray="1.5 1.2"') : '');
      if (it.o.det === 'fiocchetti') out += pants ? bow(74, 338, 0.75, pt.c2) + bow(126, 338, 0.75, pt.c2) : bow(100, 166, 0.8, pt.c2);
      return out;
    }
    if (pants) out += Ln('M100,169 L100,227', pt.stroke, 0.8);
    if (pants && !['shorts', 'bermuda'].includes(f)) out += Ln(pair('M81,322 Q86,325 92,322'), pt.stroke, 0.7, 'opacity=".32"');
    if (pants && it.fab === 'denim') out += Ln(pair('M83,171 Q85,186 73,192') + ' M100,172 Q105.5,190 100,207', '#f3deb0', 0.7, 'stroke-dasharray="1.7 1.4"') + Ln(pair('M87,162.5 L87,168.5'), pt.stroke, 2.2) + circ(100, 165.4, 1.4, '#c9a15a');
    if (it.o.det === 'fiocchetti') out += pants ? bow(74, 338, 0.75, pt.c2) + bow(126, 338, 0.75, pt.c2) : bow(88, 166, 0.8, pt.c2);
    if (f === 'jogger') out += Ln(pair('M77,412 L95,412'), pt.stroke, 0.9);
    if (it.o.det === 'tasche') out += Ln(pair('M83,171 Q85,186 74,193'), pt.stroke, 0.9);
    if (it.o.det === 'bottoni') out += pants ? buttons(165.5, 166, pt.c2) : buttons(176, Math.min(HEM[f] - 8, 300), pt.c2, 14);
    return out;
  },
  dress(it) {
    const pt = paint(it), o = it.o, y0 = NECK_Y[o.scollo] ?? 99;
    if (BACKV) { const b = bodice(backNeck(o.scollo), o.maniche, 'vita', 'morbida', pt);
      return pt.defs + skirt(o.gonna, pt, o.det === 'spacco') + (o.scollo === 'monospalla' ? `<g transform="${MIRROR}">${b}</g>` : b) + Ln('M100,103 L100,158', pt.stroke, 0.8, 'stroke-dasharray="2 1.4" opacity=".55"')
        + (o.det === 'fascia' || o.det === 'fiocco' ? P(sym('100,160', 'L80,160 L80,169 L100,170'), flat(pt.c2)) : '') + (o.det === 'fiocco' ? bow(100, 164, 1.3, pt.c2) : ''); }
    let out = pt.defs + skirt(o.gonna, pt, o.det === 'spacco') + bodice(o.scollo, o.maniche, 'vita', 'aderente', pt);
    if (o.det === 'fascia') out += P(sym('100,160', 'L80,160 L80,169 L100,170'), flat(pt.c2));
    if (o.det === 'fiocco') out += P(sym('100,161', 'L80,161 L80,167 L100,168'), flat(pt.c2)) + bow(100, 164, 1.1, pt.c2);
    if (o.det === 'bottoni') out += buttons(y0 + 8, 158, pt.c2);
    return out;
  },
  outer(it) {
    const pt = paint(it), o = it.o, F = OUT[o.forma] || OUT.blazer, closed = BACKV || o.chiusura === 'chiuso', fx = closed ? 100 : 92;
    let out = pt.defs;
    if (F.cape) out += P(pair(`M90,90 L66,96 C52,116 44,170 40,216 C60,224 80,220 ${fx},222 L${fx},134Z`), pt);
    else {
      const sl = F.sl || 'lunghe';
      if (sl !== 'none') out += P(pair(sleeveD(sl, F.g || 1.5)), pt);
      out += P(pair(`M90,90 L${sl === 'none' ? '72,96' : '65,98'} C70,107 72,117 73,126 ${F.side} L${fx},${F.hem} L${fx},134Z`), pt);
    }
    if (F.quilt) { let d = ''; for (let y = 146; y < F.hem - 6; y += 22) d += `M66,${y} L${fx},${y} `; out += Ln(pair(d), pt.stroke, 0.8); }
    if (BACKV) { if (!F.cape) out += P('M89,89 Q100,94 111,89 L100,136Z', { ...pt, fx: null }); out += Ln(`M100,96 L100,${F.hem - 2}`, pt.stroke, 0.8, 'opacity=".6"') + (F.belt ? P(pair('M77,162 L100,162 L100,170 L78,170Z'), flat(shade(pt.c1, -0.18))) : '') + (o.collo === 'pelliccia' ? Ln('M86,90 Q100,98 114,90', pt.c2, 9) : Ln('M88,90 Q100,96 112,90', pt.stroke, 1.4)); return out; }
    if (F.band) out += Ln(pair(`M90,90 L${fx},134 L${fx},256`), pt.c2, 3.4);
    if (F.belt) out += P(pair(`M77,162 L${fx},162 L${fx},170 L78,170Z`), flat(shade(pt.c1, -0.18))) + (closed ? `<rect x="96" y="161" width="8" height="10" rx="1" fill="none" stroke="${pt.c2}" stroke-width="1.4"/>` : '');
    if (o.collo === 'revers') out += P(pair(`M90,90 L80,104 L84,108 L81,113 L${fx},152 L${fx},134Z`), flat(shade(pt.c1, -0.12)));
    if (F.satin) out += P(pair(`M90,90 L80,104 L84,108 L81,113 L${fx},158 L${fx},134Z`), { ...flat(pt.c2), fx: 'sheen' }) + (closed ? circ(100, 162, 1.8, pt.c2) : '');
    if (o.collo === 'pelliccia') out += Ln(pair(`M89,88 C83,104 87,120 ${fx - 1},136`), pt.c2, 10) + Ln(pair(`M89,88 C83,104 87,120 ${fx - 1},136`), shade(pt.c2, 0.35), 7, 'stroke-dasharray="1 3.2"');
    if (closed && !F.band) out += F.dbl ? buttons(152, F.hem - 30, pt.c2, 24, 95) + buttons(152, F.hem - 30, pt.c2, 24, 105) : buttons(146, F.hem - 10, pt.c2, 18);
    return out;
  },
  shoes(it) {
    const pt = paint(it), c2 = pt.c2, S = d => P(pair(d), pt);
    const toe = 'C82,458 86,468 89,468 C92.5,468 96,458 95.5,447', low = 'L96,450 C96,462 93,468 89,468 C85,468 80,462 80,450';
    switch (it.o.forma) {
      case 'ballerine': return S(`M82,446 ${toe} C92,452 86,452 82,446Z`) + circ(88.8, 456, 1.3, c2) + circ(111.2, 456, 1.3, c2);
      case 'decollete': return S(`M82,442 ${toe} C92,450 86,450 82,442Z`) + Ln(pair('M84,449 Q88.7,454 93.5,449'), '#fff', 0.8, 'opacity=".35"');
      case 'mocassini': return S(`M82,440 ${toe} C92,446 86,446 82,440Z`) + Ln(pair('M84,450 L93.5,450'), c2, 1.8);
      case 'sandali': return Ln(pair('M83.5,459 C85,468 92.5,468 94.5,459'), pt.stroke, 2.4) + Ln(pair('M82.5,449 L95,449 M84,437 L93,437'), pt.c1, 2.8);
      case 'infradito': return Ln(pair('M83.5,459 C85,468 92.5,468 94.5,459'), c2, 2.6) + Ln(pair('M89,462 L83.5,447 M89,462 L94.5,447'), pt.c1, 2.2);
      case 'zeppe': return P(pair('M80,456 L97.5,456 L96,470 L82,470Z'), { ...flat(c2), fx: 'straw' }) + Ln(pair('M82.5,448 L95,448 M84,436 L93,436'), pt.c1, 3.4);
      case 'sneakers': return S(`M83,433 L94,433 ${low}Z`) + P(pair('M80.5,455 C82,464 86,470 89,470 C92,470 96,464 96.5,455 C93,462 85,462 80.5,455Z'), { fill: '#fff', stroke: '#b9b9b9' }) + Ln(pair('M85,439 L92,439 M85,444 L92.5,444 M85,449 L93,449'), c2, 1.1);
      case 'sandaligioiello': return Ln(pair('M83.5,459 C85,468 92.5,468 94.5,459'), pt.c1, 1.6) + Ln(pair('M82.5,447 L95,451 M84,437 L93,437 M95,451 L95.5,467'), pt.c1, 1.4) + circ(88.8, 452.5, 1.5, c2) + circ(111.2, 452.5, 1.5, c2) + circ(88.5, 437, 1, c2) + circ(111.5, 437, 1, c2);
      case 'stivaletti': return S(`M81,410 L95,410 ${low}Z`) + Ln(pair('M81,416 L95,416'), pt.stroke, 0.8);
      case 'stivali': return S(`M76,328 L99,328 C99,370 97,400 95,430 ${low} L82,430 C76,400 75,360 76,328Z`);
      case 'cuissard': return S(`M72,286 L100,286 C100,300 98,315 97,322 C99,370 97,400 95,430 ${low} L82,430 C75,395 76,345 78,322 C74,310 72,298 72,286Z`);
      case 'anfibi': return S('M80,402 L96,402 L97,450 C97,461 79,461 79,450Z') + P(pair('M78,456 L98,456 L98,469 L78,469Z'), { fill: '#26262b', stroke: '#000' }) + Ln(pair('M84,412 L92,412 M84,420 L92,420 M84,428 L92,428 M84,436 L92,436'), c2, 1.1);
      case 'doposci': return S('M78,390 L99,390 L99,455 C99,469 77,469 77,455Z') + P(pair('M76,382 L101,382 L101,395 L76,395Z'), { ...flat(c2), fx: 'fur' });
    }
    return '';
  },
  calze(it) {
    const pt = paint(it), f = it.o.forma;
    const foot = 'L83,447 C82.5,457 86,466 89,466 C92.5,466 95.5,457 95,447 L93,432';
    switch (f) {
      case 'velati': return P(pair(LEG), { ...pt, op: 0.38 });
      case 'coprenti': return P(pair(LEG), { ...pt, op: 0.94 });
      case 'rete': return `<path d="${pair(LEG)}" fill="url(#fx-net)"/>`;
      case 'parigine': return P(pair(`M76,298 C78,310 79,315 79,320 C76,340 76,370 84,432 ${foot} C97,380 97,345 96,320 L97,298Z`), pt) + Ln(pair('M76,303 L97,303'), pt.c2, 1.6);
      case 'calzini': return P(pair(`M81,416 L84,432 ${foot} L94,416Z`), pt) + Ln(pair('M81,420 L94,420'), pt.c2, 1.6);
      case 'calzettoni': return P(pair(`M76,345 C76,370 80,405 84,432 ${foot} C96,400 97,370 97,345Z`), { ...pt, fx: 'knit' }) + Ln(pair('M76,350 L97,350'), pt.c2, 2);
    }
    return '';
  },
  cappello(it) {
    const pt = paint(it), c2 = pt.c2, p2 = flat(c2);
    switch (it.o.forma) {
      case 'paglia': return pt.defs + `<ellipse cx="100" cy="27" rx="47" ry="9" fill="${pt.fill}" stroke="${pt.stroke}"/><ellipse cx="100" cy="27" rx="47" ry="9" fill="url(#fx-straw)"/>` + P('M80,27 C80,0 120,0 120,27Z', { ...pt, fx: 'straw' }) + Ln('M80.5,22 Q100,28 119.5,22', c2, 4.5, 'stroke-linecap="butt"');
      case 'fedora': return pt.defs + `<ellipse cx="100" cy="25" rx="35" ry="6.5" fill="${pt.fill}" stroke="${pt.stroke}"/>` + P('M81,25 L84,4 C90,-1 96,3 100,5 C104,3 110,-1 116,4 L119,25Z', pt) + Ln('M81.5,20 Q100,25 118.5,20', c2, 4, 'stroke-linecap="butt"');
      case 'basco': return pt.defs + P('M74,28 C64,8 102,-8 126,8 C136,17 126,30 112,27 C98,22 86,25 74,28Z', pt) + Ln('M104,1 L106,-4', pt.stroke, 1.6);
      case 'cuffia': return pt.defs + P('M76,34 C73,0 127,0 124,34Z', { ...pt, fx: 'knit' }) + P('M73,26 L127,26 L127,37 L73,37Z', { ...p2, fx: 'knit' }) + circ(100, 1, 7.5, c2, `stroke="${p2.stroke}"`) + `<circle cx="100" cy="1" r="7.5" fill="url(#fx-fur)"/>`;
      case 'baseball': return pt.defs + P('M77,31 C76,1 124,1 123,31Z', pt) + P('M78,29 Q100,47 122,29 Q100,35 78,29Z', p2) + circ(100, 7, 1.6, c2);
      case 'cerchietto': return Ln('M77,42 C75,6 125,6 123,42', pt.stroke, 5.4) + Ln('M77,42 C75,6 125,6 123,42', pt.c1, 4);
      case 'fiocco': return pt.defs + bow(115, 16, 1.5, pt.c1);
      case 'bandana': return pt.defs + P('M76,40 C75,14 125,14 124,40 C110,29 90,29 76,40Z', pt) + P('M122,34 L133,30 L130,38 L135,44 L124,40Z', pt);
      case 'fiori': { let out = Ln('M78,36 C80,18 120,18 122,36', '#4f8a5b', 2.4); [[80, 31], [87, 24], [95, 20.5], [105, 20.5], [113, 24], [120, 31]].forEach(([x, y], i) => { out += flower(x, y, i % 2 ? c2 : pt.c1, '#f6d34f'); }); return out; }
      case 'paraorecchie': return Ln('M76,48 C74,4 126,4 124,48', pt.c2, 3.4) + [76, 124].map(x => circ(x, 51, 9, pt.c1, `stroke="${pt.stroke}"`) + `<circle cx="${x}" cy="51" r="9" fill="url(#fx-fur)"/>`).join('');
      case 'babbonatale': return pt.defs + P('M77,30 C79,9 100,-1 118,5 C129,9 135,19 138,31 C131,24 121,20 113,22 L124,30Z', pt) + P('M73,25 L127,25 L127,36 L73,36Z', { ...flat('#fdfaf2'), fx: 'fur' }) + circ(138, 32, 5.5, '#fdfaf2', 'stroke="#d8d0c0"') + '<circle cx="138" cy="32" r="5.5" fill="url(#fx-fur)"/>';
      case 'velo': return (BACKV ? '<path d="M80,14 C64,40 56,110 52,175 L148,175 C144,110 136,40 120,14Z" fill="#fff" fill-opacity=".45" stroke="#e8e0d4" stroke-width=".6"/><path d="M80,14 C64,40 56,110 52,175 L148,175 C144,110 136,40 120,14Z" fill="url(#fx-lace)" opacity=".5"/>'
        : '<path d="' + pair('M88,13 C72,36 64,100 60,172 L76,172 C78,110 80,50 92,17Z') + '" fill="#fff" fill-opacity=".5" stroke="#e8e0d4" stroke-width=".6"/><path d="' + pair('M88,13 C72,36 64,100 60,172 L76,172 C78,110 80,50 92,17Z') + '" fill="url(#fx-lace)" opacity=".5"/>')
        + Ln('M84,16 Q100,8 116,16', pt.c1 === '#f08bb4' ? '#d4af37' : pt.c1, 2.2) + [88, 94, 100, 106, 112].map((x, i) => circ(x, 13.2 - (i === 2 ? 1.6 : i % 2 ? 0.8 : 0), 1.3, '#fffdf7', 'stroke="#d8cdb8" stroke-width=".4"')).join('');
      case 'piume': return [-78, -60, -42, -24, -8, 8, 24, 42, 60, 78].map((a, i) => { const k = 26 + Math.abs(a) * 0.2, c = i % 2 ? c2 : pt.c1; return `<g transform="translate(100 19) rotate(${a})"><path d="M0,0 C-7,${-k * 0.45} -6.5,${-k * 0.9} 0,${-k} C6.5,${-k * 0.9} 7,${-k * 0.45} 0,0Z" fill="${c}" stroke="${edge(c)}" stroke-width=".7"/><path d="M0,-2 L0,${-k + 4}" stroke="${edge(c)}" stroke-width=".6" fill="none"/></g>`; }).join('') + Ln('M79,27 Q100,9 121,27', '#d4af37', 4.4) + [86, 93, 100, 107, 114].map((x, i) => circ(x, 21.6 - [0, 2.2, 3, 2.2, 0][i], 1.7, i % 2 ? c2 : '#fff', 'stroke="#a8842a" stroke-width=".4"')).join('');
      case 'turbante': return pt.defs + P('M75,38 C66,2 134,2 125,38 C113,25 87,25 75,38Z', pt) + Ln('M77,31 C88,14 106,8 121,17 M80,22 C92,10 108,6 118,11 M124,31 C114,18 104,14 97,14', pt.stroke, 1) + circ(100, 20, 3.4, c2, `stroke="${p2.stroke}" stroke-width=".7"`) + circ(99, 19, 1, '#fff', 'opacity=".8"');
      case 'gatto': return Ln('M77,42 C75,6 125,6 123,42', pt.stroke, 4.6) + Ln('M77,42 C75,6 125,6 123,42', pt.c1, 3.2) + P(pair('M80,22 L81,1 L95,12Z'), flat(pt.c1)) + P(pair('M83,17 L83.6,6.5 L90.5,12Z'), flat(c2));
      case 'bucket': return pt.defs + P('M82,25 C83,7 117,7 118,25Z', pt) + P('M80,24 L120,24 L131,36 C110,40 90,40 69,36Z', pt) + Ln('M81,25 L119,25', pt.stroke, 0.8);
      case 'corna': return Ln('M77,42 C75,6 125,6 123,42', '#1d1d24', 3) + P(pair('M84,16 C80,8 80,2 83,-2 C85,4 88,9 90,13Z'), flat(pt.c1));
      case 'veletta': return pt.defs + P('M103,13 C103,4 125,4 125,13 C125,18 103,18 103,13Z', pt) + Ln('M108,8 C112,1 119,1 121,5', pt.c2, 1.6) + circ(106, 11, 2, pt.c2) + (BACKV ? '' : '<path d="M79,26 Q100,17 125,18 L125,47 Q100,55 77,47Z" fill="url(#fx-net)" opacity=".5"/>');
      case 'pinza': return pt.defs + P('M111,9 L129,15 L127,27 L123,21 L120,26 L117,20 L114,24 L110,18Z', pt);
      case 'tiara': return P('M83,24 L87,11 L93,19 L100,4 L107,19 L113,11 L117,24 Q100,18 83,24Z', pt) + circ(100, 9, 2, c2) + circ(88.5, 15, 1.3, c2) + circ(111.5, 15, 1.3, c2) + `<path d="M83,24 L87,11 L93,19 L100,4 L107,19 L113,11 L117,24 Q100,18 83,24Z" fill="url(#fx-sheen)"/>`;
    }
    return '';
  },
  occhiali(it) {
    if (BACKV) return '';
    const c = it.c1 || '#1d1d24', fr = it.c2 || '#1d1d24', f = it.o.forma, op = f === 'vista' ? 0.16 : 0.82;
    if (f === 'maschera') return `<path fill-rule="evenodd" d="${pair('M100,43 C94,38 84,36 75,39 C75,50 81,58 89,57 C95,56 97,52 100,51Z')} ${pair('M85.5,48.5 Q90.5,43.5 95.5,48.5 Q90.5,52.5 85.5,48.5Z')}" fill="${c}"/>` + Ln(pair('M100,43 C94,38 84,36 75,39 C75,50 81,58 89,57 C95,56 97,52 100,51'), fr, 1.2) + Ln(pair('M85.5,48.5 Q90.5,43.5 95.5,48.5 Q90.5,52.5 85.5,48.5Z'), fr, 0.9)
      + circ(100, 42.5, 2, fr) + [[82, 41.5], [88, 40.8], [94, 41.6]].map(([x, y]) => circ(x, y, 0.8, fr) + circ(200 - x, y, 0.8, fr)).join('') + `<path d="M122,40 C126,30 132,24 137,22 C136,31 131,39 124,43Z" fill="${fr}" stroke="${edge(fr)}" stroke-width=".5"/><path d="M121,41 C121,31 124,23 128,17 C130,27 128,36 123,43Z" fill="${c}" stroke="${edge(c)}" stroke-width=".5"/>`;
    const lens = { tondi: 'M84,48.5 C84,39.5 97,39.5 97,48.5 C97,57.5 84,57.5 84,48.5Z', quadrati: 'M84,43 L97,43 L97,54 L84,54Z', vista: 'M84,44 L97,44 L96.5,53 C92,55 88,55 84.5,53Z',
      aviator: 'M83.5,43.5 L97,43.5 C98,52 95,57 90,57 C85,57 83,51 83.5,43.5Z', cateye: 'M81,42 L97,44.5 C97.5,51 94.5,54.5 90,54.5 C85.5,54.5 83,50 84,46Z',
      cuoricini: 'M90.5,57 C80,50 83,40 90.5,45 C98,40 101,50 90.5,57Z', farfalla: 'M97,46 C92,38 79,37 81,46 C82,50 85,51 87,51 C83,54 86,59 91,56 C94,54 97,51 97,46Z' }[f] || '';
    const d = pair(lens);
    return `<path d="${d}" fill="${f === 'vista' ? '#fff' : c}" fill-opacity="${op}" stroke="${fr}" stroke-width="1.4" stroke-linejoin="round"/>` + Ln('M97,46.5 Q100,44.5 103,46.5 M84,46 L77.5,45 M116,46 L122.5,45', fr, 1.2) + Ln(pair('M86.5,45.5 L89.5,44.5'), '#fff', 0.9, 'opacity=".7"');
  },
  orecchini(it) {
    const c = it.c1 || '#d4af37', e = edge(c), both = fn => fn(76.5) + fn(123.5);
    switch (it.o.forma) {
      case 'perle': return both(x => circ(x, 57.5, 2.6, c, `stroke="${e}" stroke-width=".6"`) + circ(x - 0.8, 56.7, 0.8, '#fff', 'opacity=".8"'));
      case 'cerchi': return both(x => `<circle cx="${x}" cy="61" r="5" fill="none" stroke="${c}" stroke-width="1.6"/>`);
      case 'pendenti': return both(x => Ln(`M${x},56 L${x},63`, c, 1) + `<path d="M${x},62 L${x + 2.6},68 L${x},73 L${x - 2.6},68Z" fill="${c}" stroke="${e}" stroke-width=".6"/>`);
      case 'cerchiperla': return both(x => `<circle cx="${x}" cy="60" r="3.7" fill="none" stroke="${c}" stroke-width="1.3"/>` + circ(x, 66.2, 2.5, '#fbf3ea', 'stroke="#cdbfb0" stroke-width=".5"'));
      case 'chandelier': return both(x => Ln(`M${x},56 L${x},60`, c, 0.9) + `<path d="M${x - 4},60 L${x + 4},60 L${x},63.5Z" fill="${c}" stroke="${e}" stroke-width=".4"/>` + [-3, 0, 3].map((d, i) => Ln(`M${x + d},61 L${x + d},${66 + (i % 2) * 3}`, c, 0.7) + circ(x + d, 67 + (i % 2) * 3, 1.3, c, `stroke="${e}" stroke-width=".4"`)).join(''));
      case 'stelle': return both(x => star(x, 59.5, 4.2, c));
    }
    return '';
  },
  collana(it) {
    if (BACKV && it.o.forma !== 'choker') return ['cuffie', 'spilla'].includes(it.o.forma) ? '' : Ln('M93,86 Q100,89 107,86', it.c1 || '#d4af37', 0.9);
    const c = it.c1 || '#d4af37', c2 = it.c2 || '#e23b4e', e = edge(c);
    switch (it.o.forma) {
      case 'perle': { let out = ''; for (let i = 0; i <= 10; i++) { const t = i / 10, x = 90 * (1 - t) * (1 - t) + 2 * 100 * t * (1 - t) + 110 * t * t, y = 92 * (1 - t) * (1 - t) + 2 * 112 * t * (1 - t) + 92 * t * t; out += circ(r1(x), r1(y), 1.7, c, `stroke="${e}" stroke-width=".4"`); } return out; }
      case 'ciondolo': return Ln('M90,92 Q100,112 110,92', c, 0.9) + `<path d="M100,101 L103,105.5 L100,110 L97,105.5Z" fill="${c2}" stroke="${edge(c2)}" stroke-width=".6"/>`;
      case 'choker': return Ln('M93,84 Q100,87 107,84', c, 3.4, 'stroke-linecap="butt"') + circ(100, 86.5, 1.5, c2);
      case 'cuffie': return Ln('M86,92 C86,105 114,105 114,92', e, 4.8) + Ln('M86,92 C86,105 114,105 114,92', c, 3.4) + [84, 116].map(x => `<ellipse cx="${x}" cy="98" rx="6.6" ry="9.2" fill="${c}" stroke="${e}"/><ellipse cx="${x}" cy="98" rx="3.6" ry="5.6" fill="${c2}" opacity=".75"/>`).join('');
      case 'spilla': return [0, 1, 2, 3, 4, 5].map(i => circ(r1(112 + 3.2 * Math.cos(i * 1.047)), r1(119 + 3.2 * Math.sin(i * 1.047)), 1.6, c, `stroke="${e}" stroke-width=".4"`)).join('') + circ(112, 119, 2.2, c2, `stroke="${edge(c2)}" stroke-width=".5"`);
      case 'lunga': return Ln('M89,92 C88,120 94,140 100,146 C106,140 112,120 111,92', c, 1) + circ(100, 147, 3.4, c2, `stroke="${edge(c2)}" stroke-width=".6"`);
    }
    return '';
  },
  sciarpa(it) {
    const pt = { ...paint(it), fx: 'wool' };
    switch (it.o.forma) {
      case 'sciarpa': return pt.defs + P('M91,96 L103,96 L104,152 L90,152Z', pt) + Ln('M91,155 L91,152 M95,156 L95,152 M99,156 L99,152 M103,155 L103,152', pt.stroke, 1) + P('M86,79 C92,86 108,86 114,79 L116,95 C108,103 92,103 84,95Z', pt);
      case 'sciarpone': return pt.defs + P('M84,100 L98,100 L97,172 L82,172Z', pt) + P('M104,100 L116,100 L118,150 L105,150Z', pt) + P('M82,75 C92,84 108,84 118,75 L123,99 C108,112 92,112 77,99Z', pt) + Ln('M80,90 Q100,102 120,90', pt.stroke, 0.8);
      case 'foulard': { const p = { ...pt, fx: 'sheen' }; return pt.defs + P('M106,92 L117,108 L109,107 L104,96Z', p) + P('M89,83 C94,89 106,89 111,83 L112,93 C106,97 94,97 88,93Z', p); }
      case 'stola': { const p2 = { ...pt, fx: 'sheen' }; return pt.defs + P(pair('M71,101 C61,118 58,150 59,184 C61,188 66,189 69,186 C68,152 70,126 79,107Z'), p2); }
      case 'boa': return Ln('M68,108 C78,88 122,88 132,108 M68,108 C62,134 66,160 60,188 M132,108 C136,126 134,140 138,156', pt.c1, 11) + Ln('M68,108 C78,88 122,88 132,108 M68,108 C62,134 66,160 60,188 M132,108 C136,126 134,140 138,156', shade(pt.c1, 0.4), 8, 'stroke-dasharray="1 3.4"');
    }
    return '';
  },
  borsa(it) {
    const pt = paint(it), c2 = pt.c2;
    switch (it.o.forma) {
      case 'tote': return Ln('M142,266 C142,242 158,242 158,266', pt.stroke, 2.2) + P('M133,264 L167,264 L170,304 L130,304Z', pt) + Ln('M133,270 L167,270', c2, 1.2);
      case 'paglia': return Ln('M141,268 C141,240 159,240 159,268', c2, 2.4) + P('M132,266 L168,266 C170,296 162,306 150,306 C138,306 130,296 132,266Z', { ...pt, fx: 'straw' }) + Ln('M132,272 L168,272', c2, 2);
      case 'secchiello': return Ln('M144,266 C144,246 156,246 156,266', pt.stroke, 2) + P('M138,264 L162,264 L166,296 C166,302 134,302 134,296Z', pt) + Ln('M137,271 Q150,277 163,271', c2, 1.4) + circ(150, 275, 1.6, c2);
      case 'mini': return Ln('M145,262 C145,248 155,248 155,262', pt.stroke, 1.8) + P('M141,262 L159,262 L160,277 L140,277Z', pt) + `<rect x="147.5" y="261" width="5" height="4" rx="1" fill="${c2}"/>` + `<path d="M141,262 L159,262 L160,277 L140,277Z" fill="url(#fx-sheen)"/>`;
      case 'pochette': return P('M136,250 L164,246 L166,262 L138,266Z', pt) + Ln('M137,256 L165,252', pt.stroke, 0.8) + circ(151, 254, 1.8, c2) + `<path d="M136,250 L164,246 L166,262 L138,266Z" fill="url(#fx-sheen)"/>`;
      case 'bouquet': return Ln('M146,262 L150,285 M150,262 L150,286 M154,262 L151,285', '#3f7a3a', 1.2) + P('M144,276 L156,276 L153,284 L147,284Z', flat(c2 === '#ffffff' ? '#f4d6cc' : c2)) + [[150, 255], [144, 258], [156, 258], [147, 264], [153, 264], [150, 262], [142, 264], [158, 264]].map(([x, y], i) => circ(x, y, i % 3 ? 3.2 : 3.8, i % 2 ? pt.c1 : '#fffdf7', `stroke="${edge(pt.c1)}" stroke-width=".4"`) + circ(x, y, 1, i % 2 ? shade(pt.c1, -0.25) : '#f4d6cc')).join('') + [[140, 268], [160, 268]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="4" ry="1.6" fill="#5c8f4a" transform="rotate(${x < 150 ? 30 : -30} ${x} ${y})"/>`).join('');
      case 'pipistrello': return Ln('M142,262 C142,248 158,248 158,262', pt.stroke, 1.8) + P('M150,262 C144,258 136,258 130,264 C134,266 136,270 135,274 C140,272 144,274 146,278 L150,272 L154,278 C156,274 160,272 165,274 C164,270 166,266 170,264 C164,258 156,258 150,262Z', pt) + circ(150, 266, 1.6, c2);
      case 'gioiello': return `<ellipse cx="150" cy="255" rx="8.5" ry="5.8" fill="${pt.c1}" stroke="${edge(pt.c1)}"/><ellipse cx="150" cy="255" rx="8.5" ry="5.8" fill="url(#fx-sparkle)"/>` + circ(150, 249.6, 1.7, c2, `stroke="${edge(c2)}" stroke-width=".4"`);
      case 'baguette': return Ln('M126,97 C141,110 143,130 139,150', pt.stroke, 2.6) + P('M124,150 L150,148 C153,160 151,170 148,174 L126,176 C122,168 122,158 124,150Z', pt) + circ(137, 159, 1.7, c2) + `<path d="M124,150 L150,148 C153,160 151,170 148,174 L126,176 C122,168 122,158 124,150Z" fill="url(#fx-sheen)"/>`;
      case 'tracolla': return Ln('M73,98 L128,204', pt.stroke, 2.2) + P('M118,202 L142,202 L142,220 C142,224 118,224 118,220Z', pt) + P('M118,202 L142,202 L140,211 C134,214 126,214 120,211Z', flat(shade(pt.c1, -0.12))) + circ(130, 212, 1.6, c2);
    }
    return '';
  },
  cintura(it) {
    const pt = paint(it), c2 = pt.c2;
    switch (it.o.forma) {
      case 'sottile': return P(sym('100,162', 'L79.5,162 L80,167 L100,168'), pt) + `<rect x="96" y="160.5" width="8" height="8" rx="1.2" fill="none" stroke="${c2}" stroke-width="1.6"/>`;
      case 'alta': return P(sym('100,155', 'L78,155 L79,172 L100,174'), pt) + `<rect x="95" y="157" width="10" height="14" rx="1.5" fill="none" stroke="${c2}" stroke-width="1.8"/>`;
      case 'catena': { let out = ''; for (let x = 81; x <= 119; x += 3.8) out += `<circle cx="${r1(x)}" cy="${r1(165 + Math.sin((x - 81) / 38 * Math.PI) * 2)}" r="1.7" fill="none" stroke="${pt.c1}" stroke-width="1.1"/>`; return out + Ln('M104,167 L106,180', pt.c1, 1.2) + circ(106, 182, 2.2, c2); }
    }
    return '';
  },
  guanti(it) {
    const pt = paint(it), hand = 'C45,238 44,251 48,258 C50,263 55,262 57,257 C59.5,250 60.5,242 60,234';
    switch (it.o.forma) {
      case 'corti': return P(pair(`M47,222 L48,230 ${hand} L61,224Z`), pt) + Ln(pair('M47,224 L61,226'), pt.c2, 1.6);
      case 'muffole': return P(pair('M46,224 L47,232 C41,244 43,262 52,265 C60,265 63,248 61,236 L62,226Z'), { ...pt, fx: 'knit' }) + P(pair('M45,219 L63,221 L62,229 L45,227Z'), { ...flat(pt.c2), fx: 'fur' });
      case 'lunghi': return P(pair(`M51,168 L48,230 ${hand} L67,170Z`), { ...pt, fx: 'sheen' });
    }
    return '';
  },
  bracciale(it) {
    const c = it.c1 || '#d4af37', c2 = it.c2 || '#fff';
    switch (it.o.forma) {
      case 'bangle': return Ln('M140.5,226 L152.5,228', edge(c), 4.4, 'stroke-linecap="butt"') + Ln('M140.5,226 L152.5,228', c, 3.2, 'stroke-linecap="butt"');
      case 'perle': return [141.5, 144.5, 147.5, 150.5].map((x, i) => circ(x, 226.3 + i * 0.5, 1.7, c, `stroke="${edge(c)}" stroke-width=".4"`)).join('');
      case 'orologio': return Ln('M140.5,226 L152.5,228', c, 3, 'stroke-linecap="butt"') + `<rect x="143.5" y="223" width="6" height="7" rx="1.4" fill="${c2}" stroke="${edge(c)}" stroke-width=".9"/>`;
    }
    return '';
  },
};
const draw = it => { try { return it && D[it.cat] ? D[it.cat](it) : ''; } catch (e) { console.error('draw', it, e); return ''; } };

/* ---------- API ---------- */
// la testa è ingrandita e il corpo snellito: proporzioni da bambola di moda senza ridisegnare ogni capo
const HT = 'matrix(1.22 0 0 1.22 -22 -10.1)', BT = 'matrix(.9 0 0 1 10 0)';
const G = (t, s) => s ? `<g transform="${t}">${s}</g>` : '';
const SOFT = s => s && !LITE ? `<g filter="url(#fx-3ds)">${s}</g>` : s;
const HEADCATS = ['cappello', 'occhiali', 'orecchini'];
const BOOT_TOP = { stivali: 328, cuissard: 286, stivaletti: 410, anfibi: 402, doposci: 382 };
export function modelSVG(m, look = {}, { vb = '0 -24 200 498', cls = '', back = false, lite = false } = {}) {
  if (lite && !LITE) { LITE = true; try { return modelSVG(m, look, { vb, cls, back }); } finally { LITE = false; } }
  if (back) { BACKV = true; try { return backSVG(m, look, vb, cls); } finally { BACKV = false; } }
  const L = k => { const d = draw(look[k]); return d ? (LITE ? d : `<g filter="url(#fx-3d)">${d}</g>`) : ''; };
  const h = hair(m), g = look.guanti, top = look.top, bot = look.bottom;
  const topOut = top && (top.o.vita ? top.o.vita === 'fuori' : top.o.lung === 'lungo');
  // pantaloni dentro lo stivale: il pantalone viene tagliato all'altezza del gambale e lo stivale gli passa sopra
  const bootY = bot && bot.o.orlo === 'dentro' && look.shoes ? BOOT_TOP[look.shoes.o.forma] : 0;
  const skirtB = bot && !['shorts', 'skinny', 'dritti', 'palazzo', 'baggy', 'bermuda', 'jogger', 'culotte', 'zampa'].includes(bot.o.forma);
  const bottom = bootY ? `<defs><clipPath id="tuck-${bootY}"><rect x="-20" y="100" width="240" height="${bootY - 92}"/></clipPath></defs><g clip-path="url(#tuck-${bootY})">${L('bottom')}</g>` : L('bottom');
  const lower = bootY ? bottom + L('shoes') : L('shoes') + (skirtB ? `<g class="swk">${bottom}</g>` : bottom);
  const gl = g ? (LITE ? draw(g) : `<g filter="url(#fx-3d)">${draw(g)}</g>`) : '';
  return `<svg class="doll ${cls}" viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMax meet">`
    + '<ellipse cx="100" cy="468" rx="30" ry="4" fill="#000" opacity=".13"/>' + G(HT, `<g class="hairb">${SOFT(h.back)}</g>`)
    + G(BT, `<g class="breath">` + SOFT(body(m.skin)) + undies() + L('calze') + (topOut ? lower + L('top') : L('top') + lower) + `<g class="swk">${L('dress')}</g>` + L('cintura') + L('collana') + L('bracciale')
      + (g && g.o.forma === 'lunghi' ? gl : '') + `<g class="swo">${L('outer')}</g>` + L('sciarpa') + (g && g.o.forma !== 'lunghi' ? gl : '') + '</g>')
    + G(HT, SOFT(headBase(m.skin)) + face(m) + SOFT(h.front + h.over) + L('orecchini') + L('occhiali') + L('cappello')) + G(BT, L('borsa')) + '</svg>';
}
function backSVG(m, look, vb, cls) {
  const L = k => { const d = draw(look[k]); return d ? (LITE ? d : `<g filter="url(#fx-3d)">${d}</g>`) : ''; };
  const h = hair(m), g = look.guanti, top = look.top, bot = look.bottom;
  const topOut = top && (top.o.vita ? top.o.vita === 'fuori' : top.o.lung === 'lungo');
  const bootY = bot && bot.o.orlo === 'dentro' && look.shoes ? BOOT_TOP[look.shoes.o.forma] : 0;
  const bottom = bootY ? `<defs><clipPath id="tuck-${bootY}"><rect x="-20" y="100" width="240" height="${bootY - 92}"/></clipPath></defs><g clip-path="url(#tuck-${bootY})">${L('bottom')}</g>` : L('bottom');
  const lower = bootY ? bottom + L('shoes') : L('shoes') + bottom;
  const gl = g ? (LITE ? draw(g) : `<g filter="url(#fx-3d)">${draw(g)}</g>`) : '';
  // di schiena la mano destra è a sinistra: borsa, bracciale e guanti si specchiano
  return `<svg class="doll ${cls}" viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMax meet">`
    + '<ellipse cx="100" cy="468" rx="30" ry="4" fill="#000" opacity=".13"/>'
    + G(BT, SOFT(bodyBack(m.skin)) + undies() + L('calze') + (topOut ? lower + L('top') : L('top') + lower) + L('dress') + L('cintura') + L('collana') + `<g transform="${MIRROR}">${L('bracciale')}</g>`
      + (g && g.o.forma === 'lunghi' ? gl : '') + L('outer') + L('sciarpa') + (g && g.o.forma !== 'lunghi' ? gl : ''))
    + G(HT, SOFT(headBase(m.skin)) + P('M77,44 C77,13 123,13 123,44 C123,58 117,68 108,71 Q100,73 92,71 C83,68 77,58 77,44Z', { ...flat(m.hair), fx: m.style === 'afro' ? 'wool' : m.style === 'ricci' ? 'curl' : 'hair' }) + h.back + h.over + L('orecchini') + L('cappello')) + `<g transform="${MIRROR}">${G(BT, L('borsa'))}</g>` + '</svg>';
}
export const faceSVG = (m, look = {}) => modelSVG(m, look, { vb: '55 -12 90 104', cls: 'face', lite: true });

const TB = { top: '34 70 132 170', bottom: '26 150 148 310', dress: '10 70 180 392', outer: '26 70 148 280', shoes: '62 404 76 76', calze: '50 196 100 276',
  cappello: '46 -16 108 100', occhiali: '70 28 60 42', orecchini: '62 34 76 50', collana: '66 72 68 90', sciarpa: '50 66 100 126', borsa: '108 190 80 124',
  cintura: '68 142 64 52', guanti: '26 164 60 110', bracciale: '128 208 38 38' };
export function thumbSVG(it) {
  let vb = TB[it.cat];
  const f = it.o.forma || it.o.gonna, head = HEADCATS.includes(it.cat);
  if (it.cat === 'shoes' && ['stivali', 'cuissard', 'doposci', 'anfibi', 'stivaletti'].includes(f)) vb = f === 'cuissard' || f === 'stivali' ? '30 280 140 196' : '52 380 96 96';
  if (it.cat === 'bottom' && ['mini', 'skater', 'shorts'].includes(f)) vb = '40 150 120 120';
  if (it.cat === 'borsa' && f === 'tracolla') vb = '60 90 110 150';
  if (it.cat === 'borsa' && f === 'baguette') vb = '96 86 76 104';
  if (it.cat === 'collana' && f === 'lunga') vb = '60 76 80 96';
  if (head) { const [x, y, w, h] = vb.split(' ').map(Number); vb = [100 + (x - 100) * 1.22, 46 + (y - 46) * 1.22, w * 1.22, h * 1.22].map(r1).join(' '); }
  const pt = { fill: '#eadfd8', stroke: '#d9cbc2' };
  return `<svg class="thumb" viewBox="${vb}" xmlns="http://www.w3.org/2000/svg">` + G(BT, P(pair(ARM), pt) + P(sym('100,76', TORSO), pt) + (head ? '' : draw(it))) + G(HT, P(HEAD, pt) + (head ? draw(it) : '')) + '</svg>';
}
export function swatchSVG(pat, a, b) {
  if (pat === 'unita' || !PAT[pat]) return `<svg viewBox="0 0 30 30"><rect width="30" height="30" rx="6" fill="${a}"/></svg>`;
  const id = `sw-${pat}-${a.slice(1)}-${b.slice(1)}`;
  return `<svg viewBox="0 0 30 30"><defs>${patDef(id, pat, a, b)}</defs><rect width="30" height="30" rx="6" fill="url(#${id})"/></svg>`;
}
export function fxSwatchSVG(fx, c) {
  const o = fx === 'sheer' ? ' fill-opacity=".55"' : '';
  return `<svg viewBox="0 0 30 30"><rect width="30" height="30" rx="6" fill="${c}"${o}/>${fx && fx !== 'sheer' ? `<rect width="30" height="30" rx="6" fill="url(#fx-${fx})"/>` : ''}</svg>`;
}
