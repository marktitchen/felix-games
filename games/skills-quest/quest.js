// Felix's Pearl Quest. The fixed questions and all spoken lines are in data.js; this file makes the rest, runs the quest and draws the results.
'use strict';
const $ = i => document.getElementById(i), rnd = n => Math.floor(Math.random() * n), pick = a => a[rnd(a.length)];
const shuffle = a => { a = [...a]; for (let i = a.length; i > 1;) { const j = rnd(i--); [a[i], a[j]] = [a[j], a[i]] } return a };
const esc = t => String(t).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const svg = (box, inner, more = '') => `<svg viewBox="${box}" aria-hidden="true" ${more}>${inner}</svg>`;

// ---------- drawings ----------
// Eyes have a flat, slanted lid: s is 1 for a left eye, -1 for a right eye, 0 for level
const eye = (x, y, r = 7, s = 0) => { const h = -.3 * r, m = .3 * s, A = 1 + m * m, B = m * h, D = Math.sqrt(B * B - A * (h * h - r * r)), X = [(-B - D) / A, (-B + D) / A], P = X.map(v => `${(x + v).toFixed(1)} ${(y + h + m * v).toFixed(1)}`);
  return `<path d="M${P[0]}L${P[1]}A${r} ${r} 0 1 1 ${P[0]}z" fill="#fff"/><circle cx="${x + s * r * .16}" cy="${y + r * .28}" r="${r * .44}" fill="#0b1a24"/><circle cx="${x + s * r * .16 + r * .16}" cy="${y + r * .12}" r="${r * .14}" fill="#fff"/><path d="M${P[0]}L${P[1]}" stroke="#0b1a24" stroke-width="${r * .42}" stroke-linecap="round"/>`; };
const smile = (x, y, w, c) => `<path d="M${x - w} ${y + 1}q${w * 1.1} ${w * .8} ${w * 2} ${-w * .35}" fill="none" stroke="${c}" stroke-width="3.500" stroke-linecap="round"/>`;
const PALS = {
  octopus: `<g fill="none" stroke="#5c2aa0" stroke-width="10" stroke-linecap="round"><path d="M30 60c-4 18-14 16-22 12M38 64c0 20-10 26-20 24M62 64c0 20 10 26 20 24M70 60c4 18 14 16 22 12M46 66c2 14-2 24-8 28M54 66c-2 14 2 24 8 28"/></g><path d="M22 44C20 10 80 10 78 44c0 16-10 26-28 26S22 60 22 44z" fill="#7f3fd0"/><path d="M32 26c6-8 16-10 24-8" stroke="#c9a2f5" stroke-width="5" fill="none" stroke-linecap="round"/>${eye(40, 44, 8, 1)}${eye(61, 44, 8, -1)}${smile(50, 57, 7, '#3f1778')}`,
  crab: `<g fill="none" stroke="#8f1820" stroke-width="5" stroke-linecap="round"><path d="M22 66l-12 8M25 74l-9 11M78 66l12 8M75 74l9 11M26 54L14 42M74 54l12-12M41 42V28M59 42V28"/></g><path d="M14 44C2 38 2 22 12 16c0 8 4 10 6 10 2-3 2-6 1-10 11 5 11 22-5 28zM86 44c12-6 12-22 2-28 0 8-4 10-6 10-2-3-2-6-1-10-11 5-11 22 5 28z" fill="#b8232c"/><ellipse cx="50" cy="60" rx="31" ry="22" fill="#e23b40"/><ellipse cx="42" cy="49" rx="12" ry="4" fill="#ff9a94"/>${eye(41, 27, 8, 1)}${eye(59, 27, 8, -1)}${smile(50, 64, 10, '#7c1218')}`,
  jelly: `<g fill="none" stroke="#b8307a" stroke-width="5" stroke-linecap="round"><path d="M28 52c-6 12 6 18 0 34M42 54c-5 14 6 20 0 38M58 54c5 14-6 20 0 38M72 52c6 12-6 18 0 34"/></g><path d="M16 52C14 4 86 4 84 52c-6 7-11 0-17 0s-11 7-17 0-11 0-17 0-11 7-17 0z" fill="#e0458f"/><path d="M28 28c5-9 13-12 22-12" stroke="#ff9dca" stroke-width="5" fill="none" stroke-linecap="round"/>${eye(40, 36, 7, 1)}${eye(60, 36, 7, -1)}${smile(50, 44, 6, '#8a1450')}`,
  puffer: `<g fill="#f0a000"><path d="M50 6l5 14H45zM22 16l13 9-9 7zM78 16l-4 16-9-7zM50 96l5-14H45zM22 86l4-15 9 7zM74 71l4 15-13-8zM84 40l14-12c2 14 2 28 0 42L84 60z"/></g><circle cx="50" cy="51" r="34" fill="#f2a900"/><path d="M19 58c4 34 58 34 62 0-16 10-46 10-62 0z" fill="#fff3cf"/><g fill="#d98a00"><circle cx="50" cy="26" r="3"/><circle cx="62" cy="30" r="3"/><circle cx="38" cy="30" r="3"/><circle cx="73" cy="44" r="3"/></g>${eye(36, 46, 8, 1)}${eye(60, 46, 8, -1)}<ellipse cx="48" cy="61" rx="6" ry="5" fill="#a84300"/><path d="M66 58c8-5 13-2 13 3s-6 8-13 3z" fill="#f0a000"/>`,
  whale: `<g fill="none" stroke="#c5efff" stroke-width="5" stroke-linecap="round"><path d="M40 28V16c0-7-10-8-12-2M40 16c0-7 10-8 12-2"/></g><path d="M74 58c4-10 4-18 2-24 8 1 10 5 11 9 2-4 6-7 12-6-1 14-8 22-18 26z" fill="#1f479f"/><path d="M4 60c0-22 18-32 38-32 26 0 36 18 46 30 0 20-20 32-46 32C18 90 4 78 4 60z" fill="#2f63d6"/><path d="M6 68c18 8 44 8 66 2-6 13-18 20-34 20C20 90 9 82 6 68z" fill="#e3efff"/><path d="M20 74v10M31 76v13M42 76v13" stroke="#a9c5f2" stroke-width="2.500"/>${eye(26, 54, 7, -1)}${smile(16, 65, 6, '#15337d')}<path d="M52 66c10 0 14 8 10 16-8 0-13-7-10-16z" fill="#1f479f"/>`,
  turtle: `<g fill="#58b85a"><path d="M36 68c-4 14-14 20-22 18 0-10 6-20 14-24zM74 66c2 12 10 18 18 16 0-8-4-16-10-22z"/><path d="M34 52c-6-2-6-20-18-20S0 42 2 50s10 12 20 12z"/></g><path d="M24 62c2-52 62-50 66 2-16 10-50 10-66-2z" fill="#2c8f63"/><path d="M46 34l12-6 12 6 2 13-14 8-14-8zM44 47l-15 8M72 47l14 8M58 55v12M46 34l-6-7M70 34l7-7" fill="#46b07d" stroke="#1d6a49" stroke-width="2.500" stroke-linejoin="round"/><path d="M22 62c16 10 54 10 70 2 1 5 0 8-4 9-18 6-46 5-62-2-4-2-5-5-4-9z" fill="#ffd98a"/>${eye(13, 43, 6.5, -1)}${smile(10, 52, 4, '#1c5b2a')}`,
  seahorse: `<path d="M60 40c14 8 16 30 0 40-10 6-22 2-20-8 2-7 12-6 11 1" fill="none" stroke="#ff8b1f" stroke-width="11" stroke-linecap="round"/><path d="M64 46c14 0 18 14 8 22z" fill="#f2a900"/><path d="M40 12l6 8 6-10 4 11 10-6-1 12 9 3-7 7z" fill="#f2a900"/><path d="M68 32c0 12-6 20-16 20-6 0-10-3-13-7l-22 3c-6 0-6-9 0-10l19-4c0-12 8-18 18-18 9 0 14 7 14 16z" fill="#ff8b1f"/><path d="M50 52c12 0 20 8 20 18-6 8-16 8-20 0-4-8-4-13 0-18z" fill="#ffab54"/><path d="M52 58h16M52 65h18M54 72h13" stroke="#e06d00" stroke-width="2.500" stroke-linecap="round"/>${eye(47, 31, 7, -1)}`,
  star: `<path d="M50 5c5 0 8 24 14 28s29-1 31 5-17 18-19 25 9 27 4 31-22-11-30-11-25 15-30 11 6-24 4-31S3 44 5 38s25-1 31-5S45 5 50 5z" fill="#ee5a28"/><g fill="#ffc2a3"><circle cx="50" cy="19" r="3"/><circle cx="17" cy="42" r="3"/><circle cx="83" cy="42" r="3"/><circle cx="29" cy="82" r="3"/><circle cx="71" cy="82" r="3"/></g>${eye(40, 46, 8, 1)}${eye(60, 46, 8, -1)}${smile(50, 60, 8, '#8c2a08')}`
};
const pal = (k, more) => svg('0 0 100 100', PALS[k], more);
const PEARL = '<defs><radialGradient id="pg" cx=".35" cy=".3"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#ffeaf1"/><stop offset="1" stop-color="#d9aac4"/></radialGradient></defs><circle cx="20" cy="20" r="17" fill="url(#pg)"/><ellipse cx="14" cy="12" rx="5" ry="3.500" fill="#fff"/>';
const FISHC = { red: ['#e8353c', '#a81720'], blue: ['#2d7bf0', '#134da8'], green: ['#2fa84f', '#176b2e'], yellow: ['#ffc21f', '#c98500'], orange: ['#ff8b1f', '#d15f00'], purple: ['#9a5be0', '#6229a8'] };
// one fish; o changes a single detail for the "spot the different one" game
function fish(c, o = {}) {
  const [a, b] = FISHC[c], n = o.stripes ?? 2;
  return svg('0 0 100 80', `<g ${o.flip ? 'transform="matrix(-1 0 0 1 100 0)"' : ''}><path d="${o.tail ? 'M72 40c12-4 20-18 24-10 3 6 3 14 0 20-4 8-12-6-24-10z' : 'M72 40l25-22c-5 14-5 30 0 44z'}" fill="${b}"/>${o.nofin ? '' : `<path d="M32 18C40 2 60 4 64 20z" fill="${b}"/>`}<path d="M38 62c6 12 18 10 22-2z" fill="${b}"/><ellipse cx="43" cy="40" rx="37" ry="25" fill="${a}"/>${n > 0 ? '<path d="M40 15.500c5 15 5 34 0 49h8c5-15 5-34 0-49z" fill="#fff"/>' : ''}${n > 1 ? '<path d="M59 18c5 13 5 31 0 44l7-4c4-11 4-25 0-36z" fill="#fff"/>' : ''}${o.shut ? '<path d="M14 33q7 6 14 0" fill="none" stroke="#123c48" stroke-width="3.500" stroke-linecap="round"/>' : eye(21, 33, 7.5)}<path d="${o.sad ? 'M12 51q7-7 14-1' : 'M12 47q7 8 14 1'}" fill="none" stroke="#123c48" stroke-width="3" stroke-linecap="round"/></g>`);
}
const MARK = { star: 'M50 34l6 13 14 2-10 10 2 14-12-7-12 7 2-14-10-10 14-2z', moon: 'M56 34a20 20 0 100 38 23 23 0 010-38z', heart: 'M50 73C20 55 32 34 43 37c4 1 6 4 7 7 1-3 3-6 7-7 11-3 23 18-7 36z' };
function box(t) {
  const [c, m] = t.split(' '), [a, b] = FISHC[c];
  return svg('0 0 100 90', `<path d="M8 34C8 12 20 8 30 8h40c10 0 22 4 22 26z" fill="${b}"/><rect x="8" y="30" width="84" height="54" rx="6" fill="${a}"/><path d="M8 30h84" stroke="#ffe08a" stroke-width="5"/><circle cx="50" cy="55" r="25" fill="#fff"/><path d="${MARK[m]}" fill="#123c48"/>`);
}

// ---------- patterns ----------
const COL = ['#e8353c', '#1f74e8', '#ffb400', '#1f9d55', '#8d46dc'];
const SHAPE = {
  circle: '<circle r="44"/>', square: '<rect x="-39" y="-39" width="78" height="78" rx="5"/>', triangle: '<path d="M0-44L46 38H-46z"/>', diamond: '<path d="M0-48L40 0 0 48-40 0z"/>',
  star: '<path d="M0-48l14 31 34 4-25 23 7 34L0 27l-30 17 7-34-25-23 34-4z"/>', cross: '<path d="M-15-44h30v29h29v30H15v29h-30V15h-29v-30h29z"/>', arrow: '<path d="M0-46L38-4H16v46h-32V-4h-22z"/>', drop: '<path d="M0-48c14 26 32 36 32 58a32 32 0 01-64 0c0-22 18-32 32-58z"/>'
};
const SPOTS = { 1: [[0, 0, 1]], 2: [[-24, 0, .48], [24, 0, .48]], 3: [[0, -23, .44], [-25, 22, .44], [25, 22, .44]], 4: [[-24, -24, .44], [24, -24, .44], [-24, 24, .44], [24, 24, .44]], 5: [[-28, -28, .36], [28, -28, .36], [0, 0, .36], [-28, 28, .36], [28, 28, .36]] };
const SEGS = [[0, 0, 2, 0], [2, 0, 2, 2], [0, 2, 2, 2], [0, 0, 0, 2], [1, 0, 1, 2], [0, 1, 2, 1], [0, 0, 2, 2], [2, 0, 0, 2]];
const token = t => svg('-55 -55 110 110', t.seg != null
  ? SEGS.map((l, i) => t.seg >> i & 1 ? `<path d="M${l[0] * 40 - 40} ${l[1] * 40 - 40}L${l[2] * 40 - 40} ${l[3] * 40 - 40}" stroke="#0b2a45" stroke-width="9" stroke-linecap="round"/>` : '').join('')
  : SPOTS[t.n].map(([x, y, k]) => `<g transform="translate(${x} ${y}) rotate(${t.r}) scale(${k * t.z})" fill="${t.f ? '#fff' : COL[t.c]}" stroke="${COL[t.c]}" stroke-width="${t.f ? 13 : 0}" stroke-linejoin="round">${SHAPE[t.s]}</g>`).join(''));
const T = o => ({ s: 'circle', c: 0, n: 1, z: 1, r: 0, f: 0, ...o }), key = o => JSON.stringify(o);
const ROUND = { circle: 360, square: 90, diamond: 180, cross: 90 };
const ROW = n => shuffle(Object.keys(SHAPE).filter(s => s != 'arrow')).slice(0, n), COLS = n => shuffle([0, 1, 2, 3, 4]).slice(0, n);
// wrong answers: change one thing about the right one, using what else is on show
function decoys(ans, seen, extra = []) {
  const near = [], far = [];
  for (const k in ans) for (const v of new Set(seen.map(t => t[k]))) if (v !== ans[k]) near.push({ ...ans, [k]: v });
  for (const t of seen) far.push(t); far.push(T({ ...ans, c: (ans.c + 1) % 5 }), T({ ...ans, c: (ans.c + 2) % 5 }), T({ ...ans, c: (ans.c + 3) % 5 }));
  const used = new Set([key(ans)]), out = [];
  for (const t of [...extra, ...shuffle(near), ...shuffle(far)]) if (out.length < 3 && !used.has(key(t))) { used.add(key(t)); out.push(t) }
  return out;
}
function patterns(l) {
  let cells, ans, cols, bad, extra = [];
  if (l <= 2) {
    const [a, b, c] = ROW(3).map((s, i) => T({ s, c: i })), cs = COLS(3); [a, b, c].forEach((t, i) => t.c = cs[i]);
    const unit = l == 1 ? [a, b] : pick([[a, b, c], [a, a, b], [a, b, b]]), len = l == 1 ? 5 + rnd(2) : 6 + rnd(2), at = i => unit[i % unit.length];
    cells = Array.from({ length: len }, (_, i) => at(i)); ans = at(len); cols = len + 1; extra = [a, b, c].filter(t => key(t) != key(ans));
  } else if (l == 3) {
    const kind = pick(['n', 'r', 'z']), base = T({ s: kind == 'r' ? 'arrow' : ROW(1)[0], c: rnd(5) }), back = rnd(2);
    const row = (kind == 'n' ? [1, 2, 3, 4, 5] : kind == 'r' ? [0, 90, 180, 270, 0] : [.25, .45, .65, .85, 1.05]).map(v => ({ ...base, [kind]: v }));
    if (back) row.reverse(); const from = rnd(2), seq = row.slice(from, from + 4);
    ans = seq.pop(); cells = seq; cols = 4; extra = shuffle(row.filter(t => key(t) != key(ans)));
  } else if (l <= 5) {
    const [s1, s2] = ROW(2), [c1, c2, c3] = COLS(3), rules = shuffle([{ f: 1 }, { n: 3 }, { z: .5 }, { c: c3 }]), ch = l == 4 ? rules[0] : { ...rules[0], ...rules[1] };
    const a = T({ s: s1, c: c1 }), b = T({ s: s2, c: c2 }); cells = [a, { ...a, ...ch }, b]; ans = { ...b, ...ch }; cols = 2;
  } else if (l <= 7) {
    const s = ROW(3), c = COLS(3), f = rnd(2); cells = [];
    for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) cells.push(l == 6 ? T({ s: s[r], c: c[k] }) : T({ s: s[(r + k) % 3], c: c[(r + 2 * k) % 3], n: f ? k + 1 : r + 1 }));
    ans = cells.pop(); cols = 3;
  } else {
    const bits = () => { let m; do m = 1 + rnd(255); while ([...m.toString(2)].filter(x => x == 1).length < 2 || [...m.toString(2)].filter(x => x == 1).length > 4); return m };
    let a, b; cells = []; for (let r = 0; r < 3; r++) { do { a = bits(); b = bits() } while (!(a & b) || !(a ^ b) || a == (a | b) || b == (a | b)); cells.push(a, b, a ^ b) } // lines in both pictures vanish
    const x = cells.pop(), used = [x]; for (const m of [a | b, a & b, x ^ 1 << rnd(8), x ^ 1 << rnd(8), a, b]) if (m && !used.includes(m) && used.length < 4) used.push(m);
    cells = cells.map(seg => ({ seg })); [ans, ...bad] = used.map(seg => ({ seg })); cols = 3;
  }
  bad ??= decoys(ans, cells, extra);
  const w = 120, h = Math.ceil((cells.length + 1) / cols), put = (inner, i) => `<svg x="${i % cols * w + 8}" y="${Math.floor(i / cols) * w + 8}" width="104" height="104"${inner.slice(4)}`;
  const grid = l >= 4 ? cells.concat(0).map((_, i) => `<rect x="${i % cols * w + 3}" y="${Math.floor(i / cols) * w + 3}" width="114" height="114" rx="14" fill="none" stroke="#c4d7e6" stroke-width="3"/>`).join('') : '';
  const i = cells.length, gap = `<rect x="${i % cols * w + 7}" y="${Math.floor(i / cols) * w + 7}" width="106" height="106" rx="14" fill="#fff3cf" stroke="#ff5f52" stroke-width="5" stroke-dasharray="12 9"/><text x="${i % cols * w + 60}" y="${Math.floor(i / cols) * w + 84}" text-anchor="middle" font-family="Baloo 2,sans-serif" font-weight="800" font-size="68" fill="#ff5f52">?</text>`;
  return { say: l <= 3 ? LINES.next : LINES.gap, stage: svg(`0 0 ${cols * w} ${h * w}`, grid + cells.map((t, i) => put(token(t), i)).join('') + gap), opts: [ans, ...bad].map(token) };
}

// ---------- shapes ----------
const norm = p => { const x = Math.min(...p.map(c => c[0])), y = Math.min(...p.map(c => c[1])); return p.map(c => [c[0] - x, c[1] - y]).sort((a, b) => a[0] - b[0] || a[1] - b[1]) };
const spin = (p, k) => { for (; k--;) p = p.map(([x, y]) => [-y, x]); return norm(p) }, flip = p => norm(p.map(([x, y]) => [-x, y]));
const canon = p => [0, 1, 2, 3].map(k => key(spin(p, k))).sort()[0];
const free = p => p.map(([x, y]) => [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]).flat().filter(c => !p.some(d => d[0] == c[0] && d[1] == c[1]));
function poly(n) { let p = [[0, 0]]; while (p.length < n) p.push(pick(free(p))); return norm(p) }
const joined = p => { const seen = [p[0]], has = (a, c) => a.some(d => d[0] == c[0] && d[1] == c[1]); for (const c of seen) for (const d of p) if (Math.abs(c[0] - d[0]) + Math.abs(c[1] - d[1]) == 1 && !has(seen, d)) seen.push(d); return seen.length == p.length };
function nudge(p) { for (; ;) { const i = rnd(p.length), q = p.filter((_, k) => k != i); if (!joined(q)) continue; const r = norm([...q, pick(free(q))]); if (canon(r) != canon(p) && canon(r) != canon(flip(p))) return r } }
function polySVG(p, col, turn = 0, unit) {
  const w = Math.max(...p.map(c => c[0])) + 1, h = Math.max(...p.map(c => c[1])) + 1, R = unit || Math.hypot(w, h) * 10 + 2;
  return svg(`${-R} ${-R} ${2 * R} ${2 * R}`, `<g transform="rotate(${turn}) translate(${-w * 10} ${-h * 10})" fill="${col}" stroke="#fff" stroke-width="1.500">${p.map(([x, y]) => `<rect x="${x * 20}" y="${y * 20}" width="20" height="20" rx="2"/>`).join('')}</g>`);
}
const fourOf = make => { for (; ;) { const o = make(), k = o.map(key); if (new Set(k).size == 4) return o } };
const gridSVG = (cells, w, h, col, more = '') => svg(`-4 -4 ${w * 20 + 8} ${h * 20 + 8}`, Array.from({ length: w * h }, (_, i) => `<rect x="${i % w * 20}" y="${Math.floor(i / w) * 20}" width="20" height="20" fill="${cells.some(c => c[0] == i % w && c[1] == Math.floor(i / w)) ? col : '#eef5fa'}" stroke="#b9cfe0"/>`).join('') + more);
const paper = holes => svg('-6 -6 92 92', `<rect width="80" height="80" rx="3" fill="#ffd58a" stroke="#c98a1c" stroke-width="2"/>` + holes.map(([x, y]) => `<circle cx="${x * 20 + 10}" cy="${y * 20 + 10}" r="6.500" fill="#0b2a45"/>`).join(''));
const inSVG = (s, x, y, w, h) => `<svg x="${x}" y="${y}" width="${w}" height="${h}"${s.slice(4)}`;
const sortC = a => a.map(c => [...c]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).filter((c, i, l) => !i || key(c) != key(l[i - 1]));
function shapes(l) {
  const col = COL[pick([0, 1, 3, 4])];
  if ([1, 3, 5, 7].includes(l)) {
    const n = { 1: 4, 3: 4, 5: 5, 7: 6 }[l], mirrored = l >= 5; let p;
    do p = poly(n); while (mirrored ? canon(p) == canon(flip(p)) || Math.max(...p.flat()) > 3 : new Set([0, 1, 2, 3].map(k => key(spin(p, k)))).size < 4);
    const ans = l == 1 ? p : spin(p, l == 3 ? pick([1, 2, 3]) : rnd(4));
    const o = fourOf(() => l == 1 ? [p, nudge(p), nudge(p), nudge(p)] : mirrored ? [ans, spin(flip(p), rnd(4)), spin(flip(p), rnd(4)), spin(nudge(p), rnd(4))] : [ans, spin(nudge(p), rnd(4)), spin(nudge(p), rnd(4)), spin(nudge(p), rnd(4))]);
    const U = Math.max(...o.map(q => Math.hypot(Math.max(...q.map(c => c[0])) + 1, Math.max(...q.map(c => c[1])) + 1))) * 10 + 2;
    return { say: l == 1 ? LINES.same : LINES.turn, stage: polySVG(p, col), opts: o.map((q, i) => polySVG(q, col, l == 7 ? pick([35, 55, 125, 145, 215, 235, 305]) : 0, l == 7 ? U : U * .92)) };
  }
  if (l == 2) {
    const N = 4, p = poly(4), w = Math.max(...p.map(c => c[0])), h = Math.max(...p.map(c => c[1])), x = rnd(N - w), y = rnd(N - h), hole = p.map(c => [c[0] + x, c[1] + y]);
    const o = fourOf(() => [p, nudge(p), nudge(p), nudge(p)]);
    return { say: LINES.hole, stage: gridSVG(sortC(Array.from({ length: 16 }, (_, i) => [i % 4, i >> 2]).filter(c => !hole.some(d => key(d) == key(c)))), 4, 4, col), opts: o.map(q => polySVG(q, col, 0, 42)) };
  }
  if (l == 4) {
    const all = Array.from({ length: 12 }, (_, i) => [i % 3, Math.floor(i / 3)]), m = a => sortC(a.map(([x, y]) => [2 - x, y])), up = a => sortC(a.map(([x, y]) => [x, 3 - y]));
    const o = fourOf(() => { const p = sortC(shuffle(all).slice(0, 5)), a = m(p); return [a, p, up(a), up(p)] }), p = o[1];
    return { say: LINES.mirror, stage: svg('0 0 170 96', inSVG(gridSVG(p, 3, 4, col), 0, 4, 68, 88) + '<path d="M85 0v96" stroke="#0b2a45" stroke-width="3" stroke-dasharray="7 5"/><rect x="100" y="8" width="60" height="80" rx="4" fill="#fff3cf" stroke="#ff5f52" stroke-width="2.500" stroke-dasharray="6 5"/><text x="130" y="62" text-anchor="middle" font-size="40" font-weight="800" font-family="Baloo 2,sans-serif" fill="#ff5f52">?</text>'), opts: o.map(q => gridSVG(q, 3, 4, col)) };
  }
  // folding: left half goes over to the right, then (step 8) the top half goes down
  const twice = l == 8, spots = []; for (let x = 2; x < 4; x++) for (let y = twice ? 2 : 0; y < 4; y++) spots.push([x, y]);
  let h; const o = fourOf(() => {
    h = shuffle(spots).slice(0, 2); const L = a => a.map(([x, y]) => [3 - x, y]), U = a => a.map(([x, y]) => [x, 3 - y]), shift = a => a.map(([x, y]) => [x - 2, y]), lift = a => a.map(([x, y]) => [x, y - 2]);
    const once = [...h, ...L(h)], slid = [...h, ...shift(h)];
    return (twice ? [[...once, ...U(once)], once, [...slid, ...lift(slid)], [...once, ...lift(once)]] : [once, h, slid, [...h, ...U(L(h))]]).map(sortC)
  });
  const sheet = (x, y, w, ht, ghost) => (ghost || '') + `<rect x="${x}" y="${y}" width="${w}" height="${ht}" fill="#ffd58a" stroke="#c98a1c" stroke-width="2"/>`, dash = (x, y, w, ht) => `<rect x="${x}" y="${y}" width="${w}" height="${ht}" fill="none" stroke="#8fb0c8" stroke-width="1.500" stroke-dasharray="5 4"/>`;
  const steps = [sheet(0, 0, 80, 80) + '<path d="M40 0v80" stroke="#c98a1c" stroke-dasharray="4 4"/><path d="M16 44c10-22 36-22 48-4m1-13-1 13-13-2" fill="none" stroke="#ff5f52" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>'];
  if (twice) steps.push(sheet(40, 0, 40, 80, dash(0, 0, 40, 80)) + '<path d="M40 40h40" stroke="#c98a1c" stroke-dasharray="4 4"/><path d="M54 16c18 8 18 34 5 46m0-13 0 13 13 0" fill="none" stroke="#ff5f52" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>');
  steps.push((twice ? sheet(40, 40, 40, 40, dash(0, 0, 80, 80)) : sheet(40, 0, 40, 80, dash(0, 0, 40, 80))) + h.map(([x, y]) => `<circle cx="${x * 20 + 10}" cy="${y * 20 + 10}" r="6.500" fill="#0b2a45"/>`).join(''));
  return { say: LINES.fold, stage: svg(`-4 -4 ${steps.length * 104 - 16} 88`, steps.map((s, i) => `<g transform="translate(${i * 104} 0)">${s}</g>${i ? `<path d="M${i * 104 - 17} 34l7 6-7 6" fill="none" stroke="#0b2a45" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>` : ''}`).join('')), opts: o.map(paper) };
}
const EYES = [[4, 2, () => 0], [8, 4, { flip: 1 }], [12, 4, { stripes: 0 }], [16, 6, { tail: 1 }], [20, 5, { stripes: 1 }], [24, 6, { nofin: 1 }], [30, 6, { sad: 1 }], [35, 7, { shut: 1 }]];
function eyes(l) {
  const [n, c, d] = EYES[l - 1], [a, b] = shuffle(Object.keys(FISHC)), at = rnd(n);
  return { say: LINES.different, at, cols: c, shoal: Array.from({ length: n }, (_, i) => i != at ? fish(a) : l == 1 ? fish(b) : fish(a, d)) };
}

// ---------- how good is he at this? ----------
// Ability is measured on the same 1-8 scale as the steps. After each answer the page works out how likely every ability is,
// allowing for lucky guesses, and asks the next question near the edge of what he can do.
const GRID = Array.from({ length: 95 }, (_, i) => i / 10);
const chance = (a, l, g) => g + (.97 - g) / (1 + Math.exp(-1.8 * (a - l + .2)));
function judge(log) {
  const w = GRID.map(a => log.reduce((p, q) => p * (q.ok ? chance(a, q.l, q.g) : 1 - chance(a, q.l, q.skip ? 0 : q.g)), Math.exp(-(((a - 3.8) / 2.8) ** 2) / 2)));
  const sum = w.reduce((a, b) => a + b), mean = GRID.reduce((s, a, i) => s + a * w[i], 0) / sum;
  return { at: mean, give: Math.sqrt(GRID.reduce((s, a, i) => s + (a - mean) ** 2 * w[i], 0) / sum) };
}
const nextStep = log => log.length ? Math.max(1, Math.min(8, Math.round(judge(log).at - .2), Math.max(...log.map(q => q.l)) + 2)) : 1;
const stepOf = r => Math.max(1, Math.min(8, Math.round(r.at)));
const COUNT = 9;

// ---------- saving: on this device at once, and to the page's own store so any of the owner's devices can show it ----------
const KEY = 'pearlquest-v1';
let save = { round: 1, runs: {}, seen: {} }; try { save = { ...save, ...JSON.parse(localStorage.getItem(KEY)) } } catch (e) { }
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(save)) } catch (e) { } };
let db = null, stored = 'wait';
const good = r => r && AREAS.some(a => a.id == r.area) && Array.isArray(r.log) && r.log.every(q => q.l >= 1 && q.l <= 8) && r.log.length && isFinite(r.when) && r.round >= 1;
const push = async id => { if (db && save.runs[id]) { const { synced, ...r } = save.runs[id]; await db.doc('runs/' + id).set(r); if (save.runs[id]) save.runs[id].synced = 1; keep() } };
const pushRound = () => db?.doc('state/round').set({ n: save.round }).catch(() => { });
(async () => {
  try { db = await window.claude?.use('db') } catch (e) { } if (!db) { stored = 'device'; return redrawAll() }
  const trouble = () => { stored = 'device'; redrawAll() };
  db.doc('state/round').onSnapshot(s => { const n = s.exists && +s.data().n; if (n > save.round) { save.round = n; keep(); redrawAll() } else if (!s.metadata?.fromCache && save.round > (n || 1)) pushRound() }, trouble);
  db.collection('runs').limit(1000).onSnapshot(s => {
    const there = {}; for (const d of s.docs) if (good(d.data())) there[d.id] = { ...d.data(), synced: 1 };
    if (!s.metadata?.fromCache) { for (const id in save.runs) if (!there[id] && save.runs[id].synced) delete save.runs[id]; stored = 'all' }
    Object.assign(save.runs, there); keep(); redrawAll();
    if (!s.metadata?.fromCache) for (const id in save.runs) if (!save.runs[id].synced) push(id).catch(trouble);
  }, trouble);
})();
const runsOf = a => Object.entries(save.runs).filter(([, r]) => r.area == a).map(([id, r]) => ({ id, ...r })).sort((x, y) => x.when - y.when);
let trying = false; const tried = new Set();
const won = a => trying ? tried.has(a) : runsOf(a).some(r => r.round == save.round);

// ---------- sound ----------
let ac, out;
function wake() { if (!ac) { try { ac = new (window.AudioContext || webkitAudioContext)(); out = ac.createGain(); out.gain.value = .45; out.connect(ac.destination) } catch (e) { return } } if (ac.state != 'running') ac.resume().catch(() => { }) }
// ---- sound in silent mode ----
// iPhone and iPad mute Web Audio in silent mode. Two things switch the page to "playback" sound, which is heard anyway:
// the audio session type (newer iOS), and a silent looping clip started by a tap (iOS 18 and earlier).
// iOS only lets sound start as a finger lifts, so this runs on every lift, tap and key press.
function silentModeFix(getPlayer,dropPlayer,wakePlayer){
  const IOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform=='MacIntel'&&navigator.maxTouchPoints>1);
  const playback=()=>{try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}};
  let clip=null,checking=0;
  function silentClip(){
    if(!IOS)return;
    if(!clip){
      const n=22050,b=new Uint8Array(44+n).fill(128),v=new DataView(b.buffer),w=(o,t)=>[...t].forEach((c,i)=>b[o+i]=c.charCodeAt(0));
      w(0,'RIFF');v.setUint32(4,36+n,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,n,true);v.setUint32(28,n,true);v.setUint16(32,1,true);v.setUint16(34,8,true);w(36,'data');v.setUint32(40,n,true);
      let t='';for(const x of b)t+=String.fromCharCode(x);
      clip=document.createElement('audio');clip.setAttribute('playsinline','');clip.setAttribute('x-webkit-airplay','deny');clip.disableRemotePlayback=true;clip.preload='auto';clip.loop=true;clip.src='data:audio/wav;base64,'+btoa(t);
    }
    if(clip.paused){const q=clip.play();if(q)q.catch(()=>{})}
  }
  function unlock(){
    playback();silentClip();wakePlayer();
    const a=getPlayer();if(!a||checking)return;
    const t0=a.currentTime;
    checking=setTimeout(()=>{checking=0;       // a player that says it runs but is stuck is swapped for a new one
      if(a===getPlayer()&&!document.hidden&&a.state=='running'&&a.currentTime==t0){try{a.close()}catch(e){}dropPlayer();wakePlayer()}},900);
  }
  playback();
  for(const k of['touchend','pointerup','click','keydown','app:sound'])addEventListener(k,unlock,true);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)clip?.pause()});
}

silentModeFix(() => ac, () => { ac = null }, wake);
addEventListener('pointerdown', wake, true);
function tone(f, d = .15, o = {}) { if (!ac) return; const t = ac.currentTime + (o.at || 0), k = ac.createOscillator(), v = ac.createGain(); k.type = o.type || 'sine'; k.frequency.setValueAtTime(f, t); if (o.to) k.frequency.exponentialRampToValueAtTime(o.to, t + d); v.gain.setValueAtTime(o.v || .3, t); v.gain.exponentialRampToValueAtTime(.001, t + d); k.connect(v); v.connect(out); k.start(t); k.stop(t + d) }
const SHELL = [262, 294, 330, 392, 440, 523, 587, 659, 784];
const plop = () => tone(420, .16, { to: 800, v: .35 }), fanfare = () => [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, .4, { at: i * .11, type: 'triangle' }));
// voice.mp3 holds every line back to back; clips.js says where each one is. A copied mp3 can gain a tag at its front, so count from the end.
const slug = t => t.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 120);
const packSize = Math.max(...Object.values(CLIPS).map(c => c[0] + c[1]));
let turn = 0, playing = null, pack;
const fetchPack = () => pack ??= fetch('voice.mp3').then(r => { if (!r.ok) throw 0; return r.arrayBuffer() }).catch(() => { pack = null; return null });
fetchPack();
const quiet = () => { turn++; try { playing?.stop() } catch (e) { } playing = null; try { speechSynthesis.cancel() } catch (e) { } };
const wait = ms => new Promise(r => setTimeout(r, ms));
// says each line in order; "~k" is a letter sound. Answers true if it got to the end.
async function talk(...lines) {
  quiet(); wake(); const my = turn;
  for (const t of lines) {
    if (!t) continue; const c = CLIPS[t[0] == '~' ? 'snd-' + t.slice(1) : slug(t)], all = c && await fetchPack(); if (my != turn) return false;
    let buf = null; try { if (all && ac) { const at = all.byteLength - packSize + c[0]; buf = await ac.decodeAudioData(all.slice(at, at + c[1])) } } catch (e) { }
    if (my != turn) return false;
    await new Promise(done => {
      if (buf) { playing = ac.createBufferSource(); playing.buffer = buf; playing.connect(ac.destination); playing.onended = done; playing.start(); setTimeout(done, buf.duration * 1000 + 400) }
      else if (t[0] == '~') done();
      else try { const u = new SpeechSynthesisUtterance(t); u.lang = 'en-GB'; u.rate = .9; u.onend = u.onerror = done; speechSynthesis.speak(u); setTimeout(done, 1500 + t.length * 75) } catch (e) { done() }
    });
    if (my != turn) return false; if (t[0] == '~') await wait(260); if (my != turn) return false;
  }
  return true;
}

// ---------- the quest ----------
let Q = null, view = 'reef';
function show(v) { view = v; for (const i of ['reef', 'quest', 'prize', 'adult']) $(i).hidden = i != v; scrollTo(0, 0) }
const RAYS = '<svg class="rays" viewBox="0 0 100 70" preserveAspectRatio="none" aria-hidden="true"><g fill="#fff" opacity=".07"><path d="M10 0h9L6 70H-14zM36 0h12l-4 70H20zM66 0h8l18 70H72z"/></g><path d="M0 63c20-6 32 3 50 0s34-5 50 0v7H0z" fill="#1b1766"/><path d="M0 67c26-4 40 2 60 0s28-2 40 0v3H0z" fill="#100d3c"/></svg>';
for (const i of ['reef', 'quest']) $(i).insertAdjacentHTML('afterbegin', RAYS);
function reef() {
  show('reef'); const n = AREAS.filter(a => won(a.id)).length;
  $('pearls').innerHTML = AREAS.map((a, i) => svg('0 0 40 40', i < n ? PEARL : '<circle cx="20" cy="20" r="15" fill="none" stroke="#ffffff99" stroke-width="3"/>')).join('');
  $('pearls').ariaLabel = n + ' of 8 pearls';
  $('pals').innerHTML = AREAS.map((a, i) => `<button class="pal" data-a="${a.id}" aria-label="${a.name}${won(a.id) ? ', done' : ''}">${pal(a.who, `style="--d:${-i * .7}s"`)}${won(a.id) ? svg('0 0 40 40', PEARL, 'class="won"') : ''}</button>`).join('');
  $('trial').hidden = !trying;
}
$('pals').onclick = e => { const b = e.target.closest('.pal'); if (!b) return; plop(); won(b.dataset.a) ? talk(LINES.got) : begin(b.dataset.a) };
$('trial').onclick = () => { quiet(); trying = false; adult() };
function begin(id) { Q = { area: AREAS.find(a => a.id == id), log: [], used: new Set(), t: Date.now() }; show('quest'); intro() }
async function intro() {
  const me = Q; dots(); me.item = null; $('opts').innerHTML = ''; $('stage').className = ''; $('stage').innerHTML = pal(Q.area.who, 'class="talk"'); $('dunno').style.visibility = $('again').style.visibility = 'hidden';
  await talk(Q.area.hello, LINES.start); if (Q == me && view == 'quest' && !me.item) ask();
}
$('stage').onclick = () => { if (Q && !Q.item) { quiet(); ask() } }; // an impatient tap skips the hello
const dots = () => { $('dots').innerHTML = Array.from({ length: COUNT }, (_, i) => `<i class="${i < Q.log.length ? 'on' : ''}"></i>`).join(''); $('dots').ariaLabel = `${Q.log.length} of ${COUNT} done` };
function fixed(id, l) { // one not asked yet this time, and if possible never asked before
  const all = FIXED[id][l - 1], fresh = all.map((_, i) => i).filter(i => !Q.used.has(l + '.' + i)); if (!fresh.length) return null;
  const seen = i => save.seen[id + l + i] || 0, low = Math.min(...fresh.map(seen)), i = pick(fresh.filter(i => seen(i) == low));
  Q.used.add(l + '.' + i); if (!trying) { save.seen[id + l + i] = seen(i) + 1; keep() } return all[i];
}
function make(id, l) {
  if (id == 'patterns') return { l, ...patterns(l) }; if (id == 'shapes') return { l, ...shapes(l) };
  if (id == 'eyes') return { l, ...eyes(l) }; if (id == 'memory') return { l, say: LINES.watch, seq: shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8]).slice(0, l + 1) };
  let f, L = l; for (const d of [0, 1, -1, 2, -2, 3, -3]) if (l + d >= 1 && l + d <= 8 && (f = fixed(id, L = l + d))) break;
  const many = (e, n) => `<div class="many">${`<span>${e}</span>`.repeat(n)}</div>`, s = f.show || {}, num = typeof f.opts[0] == 'number', opt = f.boxes ? box : f.fish ? c => fish(c) : esc;
  const stage = s.many ? many(...s.many) : s.sum ? `<div class="plus">${many(s.sum[0], s.sum[1])}<b>+</b>${many(s.sum[0], s.sum[2])}</div>` : s.fish ? `<div class="plus">${s.fish.map(c => `<div style="width:22vmin">${fish(c)}</div>`).join('')}</div>`
    : s.text ? `<div class="txt">${esc(s.text)}</div>` : f.read ? `<div class="txt ${f.read.includes(' ') ? 'long' : ''}">${esc(f.read)}</div>` : pal(Q.area.who, 'class="talk"');
  return { l: L, say: f.say, sounds: f.blend, stage, num, opts: f.opts.map(opt), named: f.opts, note: f.read ? `Read "${f.read}"` : f.blend ? `Joined ${f.blend.join('-')} into "${f.word}"` : f.why ? 'Odd one out: ' + f.why : f.say, long: !Object.values(LINES).includes(f.say) || !!f.blend };
}
function ask() {
  const me = Q, l = nextStep(Q.log), it = Q.item = make(Q.area.id, l), st = $('stage'); Q.locked = false; Q.since = 0;
  $('dunno').style.visibility = $('again').style.visibility = ''; st.className = it.shoal ? 'wide' : ''; st.style.cursor = '';
  it.g = it.seq ? 0 : 1 / (it.shoal?.length || it.opts.length); $('opts').className = it.opts?.length > 4 ? 'six' : ''; $('opts').innerHTML = '';
  if (it.shoal) {
    st.innerHTML = `<div id="shoal" style="--c:${it.cols}">${it.shoal.map((f, i) => `<button data-i="${i}" aria-label="Fish ${i + 1}">${f}</button>`).join('')}</div>`;
    clearTimeout(Q.timer); Q.timer = setTimeout(() => Q == me && me.item == it && view == 'quest' && answer(null), 30000);
  } else if (it.seq) shells(it);
  else {
    st.innerHTML = it.stage; it.order = shuffle(it.opts.map((_, i) => i));
    if (it.num) it.order.sort((a, b) => it.named[a] - it.named[b]);
    $('opts').innerHTML = it.order.map(i => `<button class="opt ${it.num ? 'num' : ''}" data-i="${i}" aria-label="${it.named ? it.named[i] : 'Answer'}">${it.opts[i]}</button>`).join('');
  }
  speak(true);
}
async function speak(first) {
  const it = Q.item, me = Q; if (!it) return; if (it.seq) return playShells(it);
  if (first && it.long) $('foot').classList.add('wait'); else $('foot').classList.remove('wait'); if (first) Q.since = performance.now();
  const lead = first && Q.log.length && Q.log.length % 3 == 0 ? CHEERS[Q.log.length / 3 % CHEERS.length] : '';
  await talk(lead, it.say, ...(it.sounds || []).map(s => '~' + s)); if (Q != me || me.item != it) return;
  if ($('foot').classList.contains('wait')) { $('foot').classList.remove('wait'); Q.since = performance.now() }
}
$('again').onclick = () => { if (Q?.item && !Q.locked && !(Q.item.seq && Q.item.busy)) Q.item.seq ? talk(Q.area.hello) : speak(false) };
$('dunno').onclick = () => { if (Q?.item && !Q.locked && !Q.item.busy) { quiet(); answer(null) } };
$('back').onclick = () => { quiet(); clearTimeout(Q?.timer); Q = null; reef() };
$('opts').onclick = e => { const b = e.target.closest('.opt'); if (b && Q?.item && !Q.locked && !$('foot').classList.contains('wait')) answer(+b.dataset.i, b) };
$('stage').addEventListener('click', e => {
  if (!Q?.item || Q.locked) return; const b = e.target.closest('button'); if (!b) return;
  if (Q.item.shoal) answer(+b.dataset.i, b);
  else if (Q.item.seq && !Q.item.busy) {
    const i = +b.dataset.i, it = Q.item; tone(SHELL[i], .3, { type: 'triangle' }); b.classList.add('lit'); setTimeout(() => b.classList.remove('lit'), 260);
    const right = it.seq[it.done.length] == i; it.done.push(i); if (!right) it.miss = 1; if (it.done.length == it.seq.length) answer(it.miss ? -1 : 0);
  }
});
// The tap gets the same plop whether it was right or wrong, so a wrong answer never feels bad and never gives the answer away.
async function answer(i, b) {
  const me = Q, it = me.item, ok = i != null && i == (it.at ?? 0); me.locked = true; clearTimeout(me.timer); quiet(); plop(); b?.classList.add('hit'); $('foot').classList.remove('wait');
  const e = { l: it.l, ok, g: +it.g.toFixed(3), t: Math.round((performance.now() - me.since) / 100) / 10 }; if (i == null) e.skip = 1; if (it.note) e.q = it.note; if (it.named && i > 0) e.said = String(it.named[i]); me.log.push(e); dots();
  await wait(it.seq ? 700 : 480); if (Q != me) return; me.log.length < COUNT ? ask() : finish();
}
const SPOT = [[16, 22], [47, 15], [80, 24], [30, 49], [63, 45], [89, 58], [13, 77], [46, 81], [74, 82]];
function shells(it) { $('stage').innerHTML = `<div id="shells" class="look">${SPOT.map(([x, y], i) => `<button data-i="${i}" aria-label="Shell ${i + 1}" style="left:${x}%;top:${y}%">${svg('0 0 100 100', '<path class="s1" d="M50 92C20 84 2 58 8 36 16 12 34 8 50 8s34 4 42 28c6 22-12 48-42 56z"/><path class="s2" d="M50 86V14M44 86C30 66 24 44 28 20M56 86c14-20 20-42 16-66M38 86C22 72 14 56 12 40M62 86c16-14 24-30 26-46" fill="none" stroke-width="4" stroke-linecap="round"/>')}</button>`).join('')}</div>` }
async function playShells(it) {
  const me = Q; it.busy = true; it.done = []; const on = () => Q == me && me.item == it && view == 'quest'; $('dunno').style.visibility = $('again').style.visibility = 'hidden';
  await talk(LINES.watch); await wait(350);
  for (const i of it.seq) { if (!on()) return; const b = $('shells').children[i]; b.classList.add('lit'); tone(SHELL[i], .5, { type: 'triangle' }); await wait(650); b.classList.remove('lit'); await wait(230) }
  if (!on()) return; it.busy = false; me.since = performance.now(); $('shells').classList.remove('look'); $('dunno').style.visibility = $('again').style.visibility = ''; talk(LINES.go);
}
function finish() {
  const a = Q.area, r = judge(Q.log);
  if (trying) tried.add(a.id); else { const id = 'r' + Date.now().toString(36) + rnd(1e6).toString(36); save.runs[id] = { area: a.id, round: save.round, when: Date.now(), at: +r.at.toFixed(2), give: +r.give.toFixed(2), log: Q.log }; keep(); push(id).catch(() => { }) }
  Q = null; const all = AREAS.every(x => won(x.id)); show('prize'); fanfare();
  $('prize').innerHTML = RAYS + `<div style="position:relative;display:flex;align-items:end;gap:10px">${pal(a.who, 'class="talk"')}${svg('0 0 40 40', PEARL, 'class="pearl"')}</div><button class="rnd" id="onward" style="position:relative" aria-label="Carry on"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 13l5 5L20 6"/></svg></button>`;
  $('onward').onclick = () => { quiet(); reef() }; talk(LINES.pearl, all && LINES.all);
}

// ---------- for grown-ups ----------
$('grown').onclick = () => { $('gate').hidden = false; $('nogate').focus() }; $('nogate').onclick = () => { $('gate').hidden = true };
$('gate').querySelector('.row').onclick = e => { const t = e.target.closest('button')?.textContent; if (!t) return; $('gate').hidden = true; if (t == 42) { quiet(); trying = false; adult() } };
const PLAY = { marble: ['Marble Run', 'marble-run'], blocks: ['Block Builder', 'block-builder'], piano: ['Octo Piano', 'octo-piano'], island: ["Felix's Learning Island", 'felix-game'], submarine: ['Submarine Rescue', 'submarine-rescue'], phonics: ["Felix's Phonics Keyboard", 'phonics-keyboard'] };
const STAGE = ['Reception', 'Year 1', 'Year 2', 'Year 3 and up'], day = t => new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1], lower = a => a.name[0].toLowerCase() + a.name.slice(1);
// strengths and gaps are judged against his own average, and only when the gap is bigger than the wobble in a short test
function verdict() {
  const got = AREAS.map(a => { const rs = runsOf(a.id), r = rs.at(-1); return r && { a, r: { ...r, ...judge(r.log) }, was: rs.at(-2) && judge(rs.at(-2).log) } }).filter(Boolean);
  const avg = got.reduce((s, x) => s + x.r.at, 0) / (got.length || 1);
  for (const x of got) { const d = x.r.at - avg; x.tag = got.length < 3 || Math.abs(d) < Math.max(.8, x.r.give) ? '' : d > 0 ? 'best' : 'work' } return got;
}
function adult() {
  show('adult'); const open = new Set([...$('adult').querySelectorAll('details[open]')].map(d => d.dataset.a)), got = verdict().sort((x, y) => y.r.at - x.r.at), n = got.length;
  const best = got.filter(x => x.tag == 'best'), work = got.filter(x => x.tag == 'work').reverse(), left = AREAS.filter(a => !got.some(x => x.a == a));
  const title = !n ? 'Felix has not started yet' : n < 3 ? `${n} of 8 areas done so far` : best.length && work.length ? `Felix is strongest at ${list(best.slice(0, 2).map(x => lower(x.a)))}` : best.length ? `Felix stands out at ${list(best.slice(0, 2).map(x => lower(x.a)))}` : work.length ? `Felix is steady in most areas` : 'Felix is about even across the areas';
  const sub = !n ? 'Each sea friend asks nine questions and takes about two or three minutes. Two or three friends a day is plenty, when he is fresh. Let him answer by himself, even when he is stuck: he hears the same sound for right and wrong.'
    : n < 3 ? 'Once he has done three, this page starts comparing them.' : (work.length ? `Most room to grow: ${list(work.map(x => lower(x.a)))}. ` : 'Nothing is clearly behind the rest. ') + (left.length ? `Still to do: ${list(left.map(lower))}.` : '');
  const row = x => {
    const { a, r, was, tag } = x, s = stepOf(r), quick = r.log.filter(q => !q.ok && !q.skip && q.t < 1.2 && a.id != 'memory').length, ok = r.log.filter(q => q.ok).length, tip = tag == 'best' || s >= 7 ? a.up : a.down, g = PLAY[a.game];
    return `<details class="a ${tag}" data-a="${a.id}" ${open.has(a.id) ? 'open' : ''}><summary>${pal(a.who)}<span>${a.name}</span><div class="track"><i style="width:${Math.min(100, Math.max(4, r.at / 8 * 100))}%"></i>${was ? `<b style="left:${Math.min(100, was.at / 8 * 100)}%" title="Last time"></b>` : ''}</div><em>${tag == 'best' ? 'Strong' : tag == 'work' ? 'Practise' : 'Step ' + s + ' of 8'}</em></summary><div class="in"><p>${a.what} He got ${ok} of ${r.log.length} right on ${day(r.when)}, settling around step ${s}: ${lower({ name: a.steps[s - 1] })}.</p>${quick > 2 ? `<p><b>He may have been rushing.</b> ${quick} wrong answers came in about a second, so this could be lower than he can really do.</p>` : ''}<p><b>What helps:</b> ${tip}${g ? ` <a href="#app-play-${g[1]}">${esc(g[0])}</a> uses this too.` : ''}</p><ol>${r.log.map(q => `<li class="${q.ok ? '' : 'no'}"><b>${q.ok ? '✓' : q.skip ? '?' : '✗'}</b><span>${esc(q.q || a.steps[q.l - 1])}${q.said ? ` <small>(tapped ${esc(q.said)})</small>` : ''}</span><small>step ${q.l}</small></li>`).join('')}</ol></div></details>`
  };
  const past = Object.entries(save.runs).sort((x, y) => y[1].when - x[1].when);
  $('adult').innerHTML = `<div class="head"><nav><button class="btn" id="toquest">Back to the quest</button><button class="btn line" id="tryout">Try it yourself without saving</button></nav><h1>${title}</h1><p>${sub}</p></div><div class="body">
  ${n ? `<div class="axis"><div>${STAGE.map(s => `<span>${s}</span>`).join('')}</div></div>${got.map(row).join('')}<p>Tap a row to see each question and what helps.${got.some(x => x.was) ? ' The dark line is his result last time.' : ''}</p>` : `<div>${AREAS.map(a => `<details class="a" data-a="${a.id}"><summary>${pal(a.who)}<span>${a.name}</span><span></span><em>Not done</em></summary><div class="in"><p>${a.what}</p></div></details>`).join('')}</div>`}
  <section class="two"><div><h3>What this can tell you</h3><p>Where he is stronger and weaker compared with himself, and which kind of question trips him up. Questions get harder when he is right and easier when he is wrong, so everyone gets some wrong.</p><p>The steps go from what most children meet in Reception up to Year 3 and beyond. Number and reading steps are based on the school curriculum in England. The others are a sensible guess.</p></div><div><h3>What it can't</h3><p>It is not an IQ test and gives no IQ score, because it has not been tried out on thousands of children. One tired afternoon can move a result by a step or two.</p><p>If a result worries you, or he seems far ahead, his teacher is the best first person to ask.</p></div></section>
  <section><h2>Do it again</h2><p>Leave a couple of months between goes so he does not remember the answers. A fresh go empties the pearls but keeps every result here.</p><button class="btn hot" id="fresh">Start a fresh go</button> <span id="said" role="status"></span></section>
  ${past.length ? `<section><h2>Every go so far</h2><ul class="gos">${past.map(([id, r]) => `<li><span><b>${AREAS.find(a => a.id == r.area).name}</b>, ${day(r.when)}, step ${stepOf(judge(r.log))}</span><button data-del="${esc(id)}">Remove</button></li>`).join('')}</ul></section>` : ''}
  <p><small>${stored == 'all' ? 'Results are saved with this page, so you can open it on your own phone to see them.' : stored == 'wait' ? 'Checking for results from your other devices…' : 'Results are kept on this device only.'}</small></p></div>`;
  $('toquest').onclick = () => reef(); $('tryout').onclick = () => { trying = true; tried.clear(); reef() };
  $('fresh').onclick = () => { if (!Object.values(save.runs).some(r => r.round == save.round)) return $('said').textContent = 'The pearls are already empty.'; save.round++; keep(); pushRound(); $('said').textContent = 'Ready. All eight pearls are waiting again.' };
}
$('adult').addEventListener('click', e => {
  const b = e.target.closest('[data-del]'); if (!b) return; const id = b.dataset.del; if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Tap again to remove for good'; return }
  delete save.runs[id]; keep(); db?.doc('runs/' + id).delete().catch(() => { }); adult();
});
function redrawAll() { if (view == 'adult') adult(); else if (view == 'reef') reef() }
reef();
