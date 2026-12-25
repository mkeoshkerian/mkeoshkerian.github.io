// Draws the offline street map on a canvas and finds addresses, corners and places in it.
const CityMap = (() => {
  const KX = Math.cos(43.7 * Math.PI / 180) * 111320 / 1e5, KY = 110574 / 1e5; // metres per map unit
  let M = null;
  async function load() {
    if (M) return M;
    const z = Uint8Array.from(atob(TOMAP.b), c => c.charCodeAt(0));
    const a = new Uint8Array(await new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer());
    let i = 0; const v = () => { let r = 0, s = 1, b; do { b = a[i++]; r += (b & 127) * s; s *= 128; } while (b > 127); return r; }, zz = () => { const n = v(); return n & 1 ? -(n + 1) / 2 : n / 2; };
    const n = v(), segs = new Array(n); let x = 0, y = 0, k = 0;
    const pts = c => { const p = new Float32Array(c * 2); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (let j = 0; j < c; j++) { x += zz(); y += zz(); const X = x * KX, Y = y * KY; p[j * 2] = X; p[j * 2 + 1] = Y; if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y; } return {p, x0, y0, x1, y1}; };
    for (let j = 0; j < n; j++) { const f = a[i++]; k += zz(); const s = pts(v()); s.c = f & 15; s.o = f >> 5; s.n = k; if (f & 16) { const l = v(), l2 = l + zz(), r = v(); s.a = [l, l2, r, r + zz()]; } segs[j] = s; }
    const m = v(), polys = [];
    for (let j = 0; j < m; j++) { const t = a[i++], nm = v(), c = v(), rs = []; for (let q = 0; q < c; q++) rs.push(pts(v())); polys.push({t, n: nm, rs, ...{x0: rs[0].x0, x1: rs[0].x1, y0: rs[0].y0, y1: rs[0].y1}}); }
    const flat = q => Float32Array.from(q.flat().map((c, j) => c * (j & 1 ? KY : KX)));
    const norms = TOMAP.names.map(norm), streets = new Map();
    segs.forEach(s => { if (s.n && s.c < 8) { let l = streets.get(s.n); if (!l) streets.set(s.n, l = []); l.push(s); } });
    M = {segs, polys, names: TOMAP.names, norms, streets, bound: TOMAP.bound.map(flat), lines: TOMAP.lines.map(l => ({n: l[0], c: "#" + l[1], p: flat(l[2])})), poi: TOMAP.poi.map(p => ({k: p[0], t: p[1], s: p[2], x: p[3] * KX, y: p[4] * KY}))};
    PLACES.forEach(p => M.poi.push({k: "h", t: p.n, s: p.a, ...at(p.y, p.x)}));
    return M;
  }
  const at = (lat, lon) => ({x: (lon - TOMAP.x) * 1e5 * KX, y: (lat - TOMAP.y) * 1e5 * KY});
  const TY = {street: "st", avenue: "ave", av: "ave", road: "rd", drive: "dr", boulevard: "blvd", crescent: "cres", court: "crt", ct: "crt", place: "pl", square: "sq", terrace: "ter", gate: "gt", grove: "grv", lane: "lane", gardens: "gdns", circle: "crcl", parkway: "pkwy", trail: "trl", highway: "highway", hwy: "highway", heights: "hts", north: "n", south: "s", east: "e", west: "w", saint: "st", mount: "mount", mt: "mount"};
  const norm = s => s.toLowerCase().replace(/['’.]/g, "").replace(/[^a-z0-9]+/g, " ").trim().split(" ").map(w => TY[w] || w).join(" ");
  function street(q) { // ids of the streets that best match
    q = norm(q); if (!q) return [];
    const ex = [], ty = [], pre = [], bare = /^(.*?) (st|ave|rd|dr|blvd|cres|crt|pl|sq|ter|lane|gdns|crcl|pkwy|way|gt|hts|grv|trl|mews|path)( [nsew])?$/;
    for (const id of M.streets.keys()) { const n = M.norms[id], m = n.match(bare); if (n === q) ex.push(id); else if (n.replace(/ [nsew]$/, "") === q || m && (m[1] === q || m[1] + (m[3] || "") === q)) ty.push(id); else if (n.startsWith(q)) pre.push(id); }
    const len = id => M.streets.get(id).length;
    return ex.length ? ex : ty.length ? ty.sort((a, b) => len(b) - len(a)) : pre.sort((a, b) => len(b) - len(a));
  }
  const along = (s, f) => { const p = s.p; let L = 0; const d = []; for (let i = 2; i < p.length; i += 2) { const q = Math.hypot(p[i] - p[i-2], p[i+1] - p[i-1]); d.push(q); L += q; } let t = f * L; for (let i = 0; i < d.length; i++) { if (t <= d[i] || i === d.length - 1) { const u = d[i] ? Math.min(1, t / d[i]) : 0; return {x: p[i*2] + (p[i*2+2] - p[i*2]) * u, y: p[i*2+1] + (p[i*2+3] - p[i*2+1]) * u}; } t -= d[i]; } };
  const ends = s => [[s.p[0], s.p[1]], [s.p[s.p.length-2], s.p[s.p.length-1]]];
  function corners(A, B) {
    const E = new Map(), out = []; A.forEach(id => M.streets.get(id).forEach(s => ends(s).forEach(e => E.set(Math.round(e[0]) + "," + Math.round(e[1]), id))));
    B.forEach(id => M.streets.get(id).forEach(s => ends(s).forEach(e => { const a = E.get(Math.round(e[0]) + "," + Math.round(e[1])); if (a && a !== id && !out.some(o => Math.hypot(o.x - e[0], o.y - e[1]) < 60)) out.push({t: `${M.names[a]} and ${M.names[id]}`, s: "Corner", x: e[0], y: e[1], z: 1.2}); })));
    return out;
  }
  function find(q) {
    q = q.trim().replace(/,?\s*(toronto|north york|scarborough|etobicoke|york|east york|on|ontario)\b.*$/i, "").replace(/^(unit|apt|suite)\s*\S+\s*,?\s*/i, ""); if (!q) return [];
    const pair = q.split(/\s+(?:and|at)\s+|\s*[&\/@]\s*/i);
    if (pair.length === 2) { const c = corners(street(pair[0]).slice(0, 6), street(pair[1]).slice(0, 6)); if (c.length) return c.slice(0, 6); }
    const m = q.match(/^(\d+)[a-z]?\s+(.+)$/i);
    if (m) {
      const n = +m[1], ids = street(m[2]).slice(0, 6), out = []; let close = null;
      for (const id of ids) for (const s of M.streets.get(id)) if (s.a) for (const [lo, hi] of [[s.a[0], s.a[1]], [s.a[2], s.a[3]]]) {
        if (!lo && !hi) continue; const a = Math.min(lo, hi), b = Math.max(lo, hi);
        if (n >= a && n <= b && (n - a) % 2 === 0) { if (!out.some(o => o.id === id)) out.push({id, t: `${n} ${M.names[id]}`, s: "Address, about here", ...along(s, b > a ? (n - a) / (b - a) : .5), z: 1.6}); }
        else { const d = Math.min(Math.abs(n - a), Math.abs(n - b)); if (!close || d < close.d) close = {d, id, t: `Near ${n} ${M.names[id]}`, s: `Closest number on file is ${Math.abs(n - a) < Math.abs(n - b) ? a : b}`, ...along(s, .5), z: 1.2}; }
      }
      if (out.length) return out; if (close && close.d < 60) return [close];
    }
    const nq = norm(q), P = M.poi.filter(p => norm(p.t).includes(nq) || norm(p.s) === nq).sort((a, b) => norm(a.t).indexOf(nq) - norm(b.t).indexOf(nq) || "hsflp".indexOf(a.k) - "hsflp".indexOf(b.k)).slice(0, 5).map(p => ({...p, s: KIND[p.k] + (p.s ? ", " + p.s : ""), z: 1}));
    const S = street(q).slice(0, 5).map(id => { const L = M.streets.get(id), s = L[L.length >> 1]; return {t: M.names[id], s: "Street", ...along(s, .5), z: .5, id}; });
    const K = M.polys.filter(p => p.n && p.t < 2 && M.norms[p.n].includes(nq)).slice(0, 3).map(p => ({t: M.names[p.n], s: p.t ? "Cemetery" : "Park", x: (p.x0 + p.x1) / 2, y: (p.y0 + p.y1) / 2, z: .6}));
    return [...P, ...S, ...K].slice(0, 8);
  }
  const KIND = {h: "Hospital", s: "Subway or LRT station", f: "Fire hall", p: "Police station", l: "Library"};
  const base = id => M.norms[id].replace(/ [nsew]$/, "");
  function near(x, y) { // nearest street and cross street
    let b = null, bd = 1e9;
    for (const s of M.segs) { if (!s.n || s.c > 5 || x < s.x0 - 400 || x > s.x1 + 400 || y < s.y0 - 400 || y > s.y1 + 400) continue; const p = s.p; for (let i = 2; i < p.length; i += 2) { const dx = p[i] - p[i-2], dy = p[i+1] - p[i-1], L = dx*dx + dy*dy, t = L ? Math.max(0, Math.min(1, ((x - p[i-2]) * dx + (y - p[i-1]) * dy) / L)) : 0, d = Math.hypot(x - p[i-2] - t*dx, y - p[i-1] - t*dy); if (d < bd) { bd = d; b = s; } } }
    if (!b) return null;
    let c = null, cd = 1e9; const E = new Map(); [...M.streets.keys()].filter(i => base(i) === base(b.n)).forEach(i => M.streets.get(i).forEach(s => ends(s).forEach(e => E.set(Math.round(e[0]) + "," + Math.round(e[1]), e))));
    for (const s of M.segs) if (s.n && base(s.n) !== base(b.n) && s.c < 6 && Math.abs(s.x0 - x) < 2500 && Math.abs(s.y0 - y) < 2500) for (const e of ends(s)) if (E.has(Math.round(e[0]) + "," + Math.round(e[1]))) { const d = Math.hypot(e[0] - x, e[1] - y); if (d < cd) { cd = d; c = s; } }
    return {st: M.names[b.n], x: c ? M.names[c.n] : "", d: bd};
  }
  function mount(cv, onTap) {
    const X = cv.getContext("2d"); let W = 1, H = 1, view = {x: 23000, y: 14500, k: .02}, me = null, pin = null, raf = 0, T;
    const dark = () => { const c = getComputedStyle(document.body).backgroundColor.match(/\d+/g); return +c[0] + +c[1] + +c[2] < 300; };
    const LIGHT = {land: "#f3f5f7", out: "#dfe4ea", park: "#cfe6c6", cem: "#dbe6d3", water: "#a9d3f2", case: "#b9c3ce", r: ["#f0a030", "#f0a030", "#ffd977", "#ffe9ab", "#fff", "#fff", "#e6eaee"], trail: "#6f9c62", rail: "#8b96a3", ink: "#1d2b3a", halo: "#fff", pk: "#3d6b30", wt: "#1d5f8f"};
    const DARK = {land: "#132033", out: "#0b1523", park: "#1b3a2a", cem: "#22362d", water: "#0e3d63", case: "#0b1523", r: ["#b9731a", "#b9731a", "#8a7434", "#5f5a3a", "#3c4d63", "#33435a", "#26354a"], trail: "#4c7a52", rail: "#5b6b7e", ink: "#e9f0f8", halo: "#0b1523", pk: "#9ccf8c", wt: "#8fc8f0"};
    const sx = x => (x - view.x) * view.k + W / 2, sy = y => H / 2 - (y - view.y) * view.k;
    const line = p => { X.moveTo(sx(p[0]), sy(p[1])); for (let i = 2; i < p.length; i += 2) X.lineTo(sx(p[i]), sy(p[i+1])); };
    const draw = () => {
      raf = 0; if (!cv.isConnected) return; const C = T = dark() ? DARK : LIGHT, k = view.k, hw = W / 2 / k, hh = H / 2 / k, x0 = view.x - hw, x1 = view.x + hw, y0 = view.y - hh, y1 = view.y + hh, inV = o => o.x1 >= x0 && o.x0 <= x1 && o.y1 >= y0 && o.y0 <= y1;
      X.fillStyle = C.out; X.fillRect(0, 0, W, H); X.lineJoin = X.lineCap = "round";
      X.fillStyle = C.land; X.beginPath(); M.bound.forEach(b => { line(b); X.closePath(); }); X.fill();
      for (const t of [0, 1, 2]) { X.fillStyle = [C.park, C.cem, C.water][t]; for (const p of M.polys) { if (p.t !== t || !inV(p) || (p.x1 - p.x0) * k < 2) continue; X.beginPath(); p.rs.forEach(r => { line(r.p); X.closePath(); }); X.fill("evenodd"); } }
      const vis = [[], [], [], [], [], [], [], [], [], []], min = [0, .03, 0, .013, .028, .06, .22, .16, .02, .03]; for (const s of M.segs) if (k >= min[s.c] && inV(s)) vis[s.c].push(s);
      const st = (c, col, w, dash) => { if (!vis[c].length) return; X.strokeStyle = col; X.lineWidth = w; X.setLineDash(dash || []); X.beginPath(); vis[c].forEach(s => line(s.p)); X.stroke(); X.setLineDash([]); };
      st(9, C.water, Math.max(1, 5 * k)); st(7, C.trail, 1.3, [4, 3]); st(8, C.rail, 1.4, [7, 3]);
      const w = [18, 9, 17, 14, 11, 9, 5].map((m, i) => Math.max([2.4, 1.2, 1.7, 1.2, .9, .7, .6][i], m * k));
      if (k > .1) for (const c of [6, 5, 4, 3, 2, 1, 0]) st(c, C.case, w[c] + 1.6);
      for (const c of [6, 5, 4, 3, 2, 1, 0]) st(c, k <= .1 && c > 2 && !dark() ? "#cdd5dd" : C.r[c], w[c]);
      for (const l of M.lines) { X.strokeStyle = l.c; X.globalAlpha = k > .3 ? .55 : .95; X.lineWidth = k > .3 ? 4 : 2.6; X.beginPath(); line(l.p); X.stroke(); X.globalAlpha = 1; }
      const box = [], free = (a, b, c, d) => !box.some(o => a < o[2] && c > o[0] && b < o[3] && d > o[1]) && (box.push([a, b, c, d]), true), text = (t, x, y, col, f) => { X.font = f; X.lineWidth = 3.4; X.strokeStyle = C.halo; X.strokeText(t, x, y); X.fillStyle = col; X.fillText(t, x, y); };
      X.textAlign = "center"; X.textBaseline = "middle";
      const sees = {h: 0, s: .022, f: .1, p: .1, l: .1}, BG = {h: "#0b4ea2", s: "#fff", f: "#c4161c", p: "#22384f", l: "#6a3fa0"}, LT = {h: "H", f: "F", p: "P", l: "L"};
      for (const kk of "hsfpl") for (const p of M.poi) { if (p.k !== kk || k < sees[kk] || p.x < x0 || p.x > x1 || p.y < y0 || p.y > y1) continue; const a = sx(p.x), b = sy(p.y), r = kk === "h" ? 11 : kk === "s" ? (k > .06 ? 5 : 3) : 9; if (!free(a - r, b - r, a + r, b + r) && kk !== "h") continue; X.fillStyle = BG[kk]; X.strokeStyle = kk === "s" ? "#1d2b3a" : "#fff"; X.lineWidth = 1.8; X.beginPath(); kk === "s" ? X.arc(a, b, r, 0, 7) : X.roundRect(a - r, b - r, 2 * r, 2 * r, 4); X.fill(); X.stroke(); if (LT[kk]) { X.fillStyle = "#fff"; X.font = `700 ${r * 1.35}px Atkinson,sans-serif`; X.fillText(LT[kk], a, b + 1); }
        if (k > (kk === "h" ? .035 : kk === "s" ? .05 : .3)) { X.font = "700 13px Atkinson,sans-serif"; const tw = X.measureText(p.t).width; if (free(a - tw / 2, b + r + 1, a + tw / 2, b + r + 17)) text(p.t, a, b + r + 10, C.ink, "700 13px Atkinson,sans-serif"); } }
      const last = new Map(), minL = [.02, 9, .035, .07, .13, .3, 1.1, .7, 9, .2];
      for (const c of [0, 2, 3, 4, 5, 6, 7, 9]) { if (k < minL[c]) continue; const fs = c < 4 ? 13.5 : 12.5, f = `${c < 4 ? 700 : 400} ${fs}px Atkinson,sans-serif`; X.font = f;
        for (const s of vis[c]) { const t = M.names[s.n]; if (!t || t.endsWith("Ramp")) continue; const p = s.p, i = Math.max(2, (p.length >> 2) * 2), a = sx((p[i] + p[i-2]) / 2), b = sy((p[i+1] + p[i-1]) / 2); if (a < 10 || a > W - 10 || b < 10 || b > H - 10) continue; const L = last.get(s.n); if (L && L.some(o => Math.hypot(o[0] - a, o[1] - b) < 260)) continue;
          let g = Math.atan2(-(p[p.length-1] - p[1]), p[p.length-2] - p[0]); if (g > Math.PI / 2) g -= Math.PI; if (g < -Math.PI / 2) g += Math.PI; const tw = X.measureText(t).width, bw = Math.abs(Math.cos(g)) * tw / 2 + 7, bh = Math.abs(Math.sin(g)) * tw / 2 + 7; if (!free(a - bw, b - bh, a + bw, b + bh)) continue;
          (L || last.set(s.n, []).get(s.n)).push([a, b]); X.save(); X.translate(a, b); X.rotate(g); text(t, 0, 0, c === 9 ? C.wt : c === 7 ? C.pk : C.ink, f); X.restore(); } }
      for (const p of M.polys) if (p.n && inV(p) && (p.x1 - p.x0) * k > 110) { const t = M.names[p.n], a = sx((p.x0 + p.x1) / 2), b = sy((p.y0 + p.y1) / 2); X.font = "italic 13px Atkinson,sans-serif"; const tw = X.measureText(t).width; if (tw < (p.x1 - p.x0) * k && free(a - tw / 2, b - 8, a + tw / 2, b + 8)) text(t, a, b, p.t === 2 ? C.wt : C.pk, "italic 13px Atkinson,sans-serif"); }
      if (me) { const a = sx(me.x), b = sy(me.y); X.fillStyle = "#1a73e833"; X.beginPath(); X.arc(a, b, Math.max(14, (me.r || 0) * k), 0, 7); X.fill(); X.fillStyle = "#1a73e8"; X.strokeStyle = "#fff"; X.lineWidth = 3; X.beginPath(); X.arc(a, b, 8, 0, 7); X.fill(); X.stroke(); }
      if (pin) { const a = sx(pin.x), b = sy(pin.y); X.fillStyle = "#c4161c"; X.strokeStyle = "#fff"; X.lineWidth = 2; X.beginPath(); X.moveTo(a, b); X.bezierCurveTo(a - 5, b - 13, a - 13, b - 17, a - 13, b - 26); X.arc(a, b - 26, 13, Math.PI, 0); X.bezierCurveTo(a + 13, b - 17, a + 5, b - 13, a, b); X.fill(); X.stroke(); X.fillStyle = "#fff"; X.beginPath(); X.arc(a, b - 26, 4.5, 0, 7); X.fill(); }
      const u = [50, 100, 200, 500, 1000, 2000, 5000, 10000].find(m => m * k > 55) || 10000; X.strokeStyle = C.halo; X.lineWidth = 5; for (let q = 0; q < 2; q++) { X.beginPath(); X.moveTo(14, H - 14); X.lineTo(14 + u * k, H - 14); X.stroke(); X.strokeStyle = C.ink; X.lineWidth = 2; } X.textAlign = "left"; text(u >= 1000 ? u / 1000 + " km" : u + " m", 14, H - 26, C.ink, "13px Atkinson,sans-serif");
    };
    const go = () => { if (!raf) raf = requestAnimationFrame(draw); };
    const clamp = () => { view.k = Math.max(.007, Math.min(4, view.k)); view.x = Math.max(-2000, Math.min(48000, view.x)); view.y = Math.max(-3000, Math.min(34000, view.y)); };
    const zoom = (f, a = W / 2, b = H / 2) => { const mx = view.x + (a - W / 2) / view.k, my = view.y - (b - H / 2) / view.k; view.k *= f; clamp(); view.x = mx - (a - W / 2) / view.k; view.y = my + (b - H / 2) / view.k; clamp(); go(); };
    const scale = () => cv.currentCSSZoom || 1; // the page is scaled up when Chrome shows a phone the desktop width
    const spot = e => { const r = cv.getBoundingClientRect(), z = scale(); return [(e.clientX - r.left) / z, (e.clientY - r.top) / z]; };
    const fit = () => { const r = cv.getBoundingClientRect(), z = scale(), d = Math.min(3, (devicePixelRatio || 1) * z); W = r.width / z; H = r.height / z; cv.width = W * d; cv.height = H * d; X.setTransform(d, 0, 0, d, 0, 0); go(); };
    new ResizeObserver(fit).observe(cv); matchMedia("(prefers-color-scheme:dark)").addEventListener("change", go);
    const P = new Map(); let moved = 0, tap = 0;
    cv.addEventListener("pointerdown", e => { cv.setPointerCapture(e.pointerId); P.set(e.pointerId, spot(e)); if (P.size === 1) moved = 0; });
    cv.addEventListener("pointermove", e => { const o = P.get(e.pointerId); if (!o) return; const n = spot(e);
      if (P.size === 1) { view.x -= (n[0] - o[0]) / view.k; view.y += (n[1] - o[1]) / view.k; moved += Math.hypot(n[0] - o[0], n[1] - o[1]); clamp(); go(); }
      else if (P.size === 2) { const z = [...P].find(q => q[0] !== e.pointerId)[1], d0 = Math.hypot(o[0] - z[0], o[1] - z[1]), d1 = Math.hypot(n[0] - z[0], n[1] - z[1]); view.x -= (n[0] - o[0]) / 2 / view.k; view.y += (n[1] - o[1]) / 2 / view.k; moved = 99; if (d0 > 5) zoom(d1 / d0, (n[0] + z[0]) / 2, (n[1] + z[1]) / 2); }
      P.set(e.pointerId, n); });
    const up = e => { if (!P.delete(e.pointerId)) return; if (e.type === "pointerup" && !P.size && moved < 8) { const [a, b0] = spot(e); if (e.timeStamp - tap < 320) { zoom(2, a, b0); tap = 0; return; } tap = e.timeStamp; const x = view.x + (a - W / 2) / view.k, y = view.y - (b0 - H / 2) / view.k; let b = null, bd = 18 / view.k; for (const p of M.poi) { const d = Math.hypot(p.x - x, p.y - y); if (d < bd && view.k > .02) { bd = d; b = p; } } onTap(b ? {t: b.t, s: KIND[b.k] + (b.s ? ", " + b.s : "")} : view.k > .08 ? (n => n && n.d < 120 ? {t: n.st, s: n.x ? "Closest cross street: " + n.x : ""} : null)(near(x, y)) : null); } };
    cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
    cv.addEventListener("wheel", e => { e.preventDefault(); zoom(Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0018)), ...spot(e)); }, {passive: false});
    cv.addEventListener("keydown", e => { const s = 90 / view.k, m = {ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, s], ArrowDown: [0, -s]}[e.key]; if (m) { view.x += m[0]; view.y += m[1]; clamp(); go(); } else if (e.key === "+" || e.key === "=") zoom(1.5); else if (e.key === "-") zoom(1 / 1.5); else return; e.preventDefault(); });
    return {view, zoom, to(x, y, k) { view.x = x; view.y = y; if (k) view.k = k; clamp(); go(); }, setMe(p) { me = p; go(); }, setPin(p) { pin = p; go(); }, all() { const k = Math.min(W / 45000, H / 30000); this.to(23000, 14800, k); }};
  }
  return {load, mount, find, near, at};
})();
