{
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const tel = n => "tel:" + n.replace(/[^\d+]/g, "");
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`; };
const nice = d => /^\d{4}-\d\d-\d\d$/.test(d) ? new Date(d + "T12:00").toLocaleDateString("en-CA", {day: "numeric", month: "long", year: "numeric"}) : d;
const BUILT = [MEDICAL, ...GUIDES, ...MANUAL], TRUSTED = new Set([MEDICAL, ...GUIDES]);
const HOSTED = /claude/i.test(location.hostname) || location.protocol === "blob:" || location.protocol === "about:" || self !== top;
// The Command centre runs this app in a frame with this name. See "inside the Command centre" near the end.
const INSIDE = self.name === "command-centre" && self !== top;
const HOME = "https://mkeoshkerian.github.io/emergency/"; // the copy that installs on a phone and opens with no internet

/* ---------- storage: IndexedDB, or memory if the browser refuses ---------- */
const mem = {docs: new Map(), kv: new Map()};
let db = null;
const openDB = () => new Promise(res => {
  try {
    const r = indexedDB.open("lantern", 1);
    r.onupgradeneeded = () => { r.result.createObjectStore("docs", {keyPath: "id"}); r.result.createObjectStore("kv"); };
    r.onsuccess = () => res(r.result); r.onerror = r.onblocked = () => res(null);
    setTimeout(() => res(null), 3000);
  } catch { res(null); }
});
const run = (store, mode, f) => new Promise((res, rej) => {
  const t = db.transaction(store, mode), q = f(t.objectStore(store));
  t.oncomplete = () => res(q && q.result); t.onerror = t.onabort = () => rej(t.error);
});
const getKV = async (k, d) => { const v = db ? await run("kv", "readonly", s => s.get(k)).catch(() => undefined) : mem.kv.get(k); return v === undefined ? d : v; };
const setKV = async (k, v) => { if (db) { try { await run("kv", "readwrite", s => s.put(v, k)); } catch { note("That couldn't be saved. The device may be out of space."); } } else mem.kv.set(k, v); };

/* ---------- state ---------- */
const S = {
  sup: {adults: 2, kids: 2, goal: 3, items: [], gear: {}},
  plan: {address: "", meet: "", out: "", contacts: "", kit: "", other: ""},
  saved: [], zoom: 1, q: "", res: null, pos: null, docs: []
};

/* ---------- library and search ---------- */
const STOP = new Set("a an the and or of to in on at for with from by as is are was were be been being am do does did how what when where which who whom why will would should could can may might must shall i me my we our us you your he she it its they them their this that these those there here if then than so not no isnt arent dont doesnt cant wont im ive about into over after before he his him she her hers think thinks keeps feel feels feeling seems really very up down off there one during any some all just get got go make made way ways need want know tell best good keep use using long much many mean means happen happens work works something someone thing things please help stay".split(" "));
const SYN = {blackout:["power","outage"],outage:["power","blackout"],electricity:["power","electrical"],hydro:["power","electricity"],faucet:["tap"],tap:["faucet"],breaker:["circuit"],fuse:["breaker","circuit"],gfci:["residual"],sink:["drain","trap"],clog:["plunger","drain","trap"],clogged:["plunger","drain","trap"],toilet:["flush"],drill:["bit"],anchor:["plug","wall"],pee:["urine"],poop:["feces","diarrhea"],vomit:["vomiting","gastroenteritis"],puke:["vomiting","gastroenteritis"],flu:["influenza"],cold:["freezing"],earache:["otitis","ear"],lice:["head"],temperature:["fever"],bruise:["contusion"],tent:["shelter","tarp"],shelter:["tent","tarp"],lost:["direction","signal"],rescue:["signal"],north:["direction","compass"],compass:["direction"],navigate:["direction","compass"],drink:["water"],thirsty:["water","dehydration"],purify:["purification","boil"],safe:["purify","purification","drinkable"],clean:["purify","purification"],scared:["fear","anxiety"],afraid:["fear","anxiety"],calm:["stress","anxiety","relax"],panic:["fear","stress","anxiety"],stressed:["stress","anxiety"],fire:["flame","tinder"],light:["ignite","match"],knot:["rope"],rope:["knot"],snow:["ice"],warm:["heat","insulate"],plane:["airplane"],aeroplane:["airplane"],firetruck:["fire","engine"],truck:["engine"],trex:["tyrannosaurus"],space:["solar","star"],bee:["honey","sting"],teeth:["tooth"],leak:["drip"],mould:["mold"],mold:["mould"],colour:["color"],color:["colour"],co:["carbon","monoxide"],hot:["heat","cool","hottest"],frozen:["freeze","freezing"],refreeze:["frozen","freezer"],brita:["filter","jug"],evacuate:["leave","told"],evacuation:["leave"],overnight:["hours","fridge"],gummy:["edibles","cannabis"],weed:["cannabis","edibles"],inside:["indoors"],bbq:["barbecue","indoors"],meat:["beef","chicken"],person:["people","each"],candles:["candle"],generator:["generators"],kid:["child","children"],kids:["child","children"],toddler:["child","children"],son:["child","children"],daughter:["child","children"],infant:["baby"],broken:["broke","bone","splint"],broke:["broken","bone"],arm:["limb"],leg:["limb"],ankle:["sprain"],twisted:["sprain"],nose:["nosebleed"],throwing:["vomiting"],barfing:["vomiting"],runs:["diarrhea"],pedialyte:["rehydration"],shaking:["panicking"],stitches:["cut","gape"],bandage:["wound","dressing"],stung:["sting"],wasp:["sting"],bit:["bite"],bitten:["bite"],rash:["ivy"],tylenol:["acetaminophen"],advil:["ibuprofen"],infected:["infection"]};
const stem = w => {
  if (w.length < 4) return w;
  let s = w.replace(/(ss)es$/, "$1").replace(/ies$/, "y").replace(/([^aeious])s$/, "$1").replace(/([aeio])s$/, "$1");
  s = s.replace(/(ations?|ating|ated|ates?)$/, "at").replace(/(ing|ed|er)$/, (m, a, i) => i >= 3 ? "" : m).replace(/([bdgklmnprt])\1$/, "$1");
  return s.replace(/e$/, "").replace(/y$/, "i");
};
const words = t => t.toLowerCase().replace(/[’']/g, "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").match(/[a-z0-9]+/g) || [];
let P = [], inv = new Map(), avg = 1;

function chunk(doc) {
  const out = [];
  doc.secs.forEach((s, si) => {
    let cur = [], n = 0, from = 0;
    const push = to => { if (cur.length) out.push({doc, si, from, to, h: s.h, t: cur.join("\n")}); cur = []; n = 0; };
    s.p.forEach((p, i) => {
      const len = p.split(" ").length;
      if (n && n + len > 130 && !/:$/.test(cur[cur.length-1])) { push(i); from = i; }
      cur.push(p); n += len;
    });
    push(s.p.length);
  });
  return out;
}
function build() {
  P = S.docs.flatMap(chunk); inv = new Map(); let total = 0;
  P.forEach((p, i) => {
    const tf = new Map(), add = (t, k) => words(t).forEach(w => { if (!STOP.has(w)) { const s = stem(w); tf.set(s, (tf.get(s) || 0) + k); } });
    add(p.t, 1); add(p.h === "Overview" ? "" : p.h, 2.5); add(p.doc.title, 2);
    if (p.si === 0 && p.from === 0) add(p.doc.title, 2.5);
    p.len = words(p.t).length + 8; total += p.len;
    for (const [w, c] of tf) { let a = inv.get(w); if (!a) inv.set(w, a = []); a.push([i, c]); }
  });
  avg = total / (P.length || 1);
}
const idf = w => { const n = inv.get(w)?.length || 0; return Math.log(1 + (P.length - n + .5) / (n + .5)); };
function near(w) { // one-letter typos
  if (w.length < 5) return null;
  let best = null, bn = 0;
  for (const [v, a] of inv) {
    if (Math.abs(v.length - w.length) > 1 || v[0] !== w[0] || a.length <= bn) continue;
    let i = 0, j = 0, e = 0;
    while (i < w.length && j < v.length && e < 2) {
      if (w[i] === v[j]) { i++; j++; continue; }
      e++;
      if (w[i+1] === v[j] && w[i] === v[j+1]) { i += 2; j += 2; }
      else if (w.length > v.length) i++; else if (w.length < v.length) j++; else { i++; j++; }
    }
    if (e + (w.length - i) + (v.length - j) <= 1) { best = v; bn = a.length; }
  }
  return best;
}
function search(q) {
  const raw = [...new Set(words(q).filter(w => !STOP.has(w)))];
  if (!raw.length) return {hits: [], strong: false, terms: []};
  const terms = raw.map(w => {
    let s = stem(w); if (!inv.has(s)) s = near(s) || s;
    return {main: s, alt: (SYN[w] || SYN[w.replace(/s$/, "")] || []).map(stem).filter(x => x !== s)};
  });
  const sc = new Map(), cov = new Map(); let max = 0;
  for (const t of terms) {
    const wt = inv.has(t.main) ? idf(t.main) : Math.log(1 + P.length); max += wt;
    const got = new Map();
    const hit = (w, k) => (inv.get(w) || []).forEach(([i, c]) => {
      const v = k * idf(w) * c * 2.3 / (c + 1.3 * (.3 + .7 * P[i].len / avg));
      if (v > (got.get(i)?.v || 0)) got.set(i, {v, k});
    });
    hit(t.main, 1); t.alt.forEach(a => hit(a, .6));
    for (const [i, g] of got) { sc.set(i, (sc.get(i) || 0) + g.v); cov.set(i, (cov.get(i) || 0) + wt * (g.k === 1 ? 1 : .7)); }
  }
  const all = new Set(terms.flatMap(t => [t.main, ...t.alt]));
  const hits = [...sc].map(([i, v]) => { const c = cov.get(i) / max; return {p: P[i], v: v * (.35 + .65 * c) * (TRUSTED.has(P[i].doc) ? 1.35 : 1), c}; }).sort((a, b) => b.v - a.v);
  const seen = {}, top = [];
  for (const h of hits) { const k = h.p.doc.id; seen[k] = (seen[k] || 0) + 1; if (seen[k] <= 2) top.push(h); if (top.length === 6) break; }
  return {hits: top, strong: !!top[0] && top[0].c >= .6, terms: all};
}
function keySentence(p, terms) {
  const parts = p.t.split(/(?<=[.!?])\s+(?=[A-Z0-9"•])|\n/).filter(x => x.trim().length > 12);
  let best = "", bv = 0;
  parts.forEach((s, i) => {
    const w = new Set(words(s).map(stem)); let v = 0;
    for (const t of terms) if (w.has(t)) v += idf(t);
    v = v / Math.pow(w.size + 10, .25) + (i === 0 ? .15 : 0);
    if (v > bv && !/:$/.test(s)) { bv = v; best = s; }
  });
  return best;
}
function matchCards(q) {
  const w = new Set(words(q)), st = new Set([...w].map(stem));
  const out = [];
  for (const c of CARDS) {
    let v = 0;
    for (const k of c.k) { const ks = words(k); if (ks.every(x => w.has(x) || (x.length > 3 && st.has(stem(x))))) v = Math.max(v, ks.length + (c.red ? .5 : 0)); }
    const tw = words(c.t).filter(x => !STOP.has(x)); if (!v && tw.length && tw.every(x => st.has(stem(x)))) v = 1;
    if (v) out.push({c, v});
  }
  return out.sort((a, b) => b.v - a.v).slice(0, 2).map(x => x.c);
}
async function loadDocs() {
  const mine = db ? await run("docs", "readonly", s => s.getAll()).catch(() => []) : [...mem.docs.values()];
  S.docs = [...BUILT, ...mine]; build();
}
async function putDoc(d) { if (db) await run("docs", "readwrite", s => s.put(d)); else mem.docs.set(d.id, d); }
async function delDoc(id) { if (db) await run("docs", "readwrite", s => s.delete(id)); else mem.docs.delete(id); await loadDocs(); }

/* ---------- reading aloud ---------- */
let talking = null;
function say(text, btn) {
  if (!("speechSynthesis" in self)) { note("This browser can't read aloud."); return; }
  speechSynthesis.cancel();
  if (talking) { talking.textContent = "Listen"; const same = talking === btn; talking = null; if (same) return; }
  talking = btn; btn.textContent = "Stop";
  const bits = text.match(/[^.!?\n]+[.!?]*\s*/g) || [text];
  bits.forEach((b, i) => { const u = new SpeechSynthesisUtterance(b.replace(/•/g, "")); u.lang = "en-CA"; u.rate = .95; if (i === bits.length - 1) u.onend = () => { if (talking === btn) { btn.textContent = "Listen"; talking = null; } }; speechSynthesis.speak(u); });
}
const hush = () => { if ("speechSynthesis" in self) speechSynthesis.cancel(); talking = null; stopBeat(); };

/* ---------- CPR beat, 110 a minute ---------- */
let beatT = null, ac = null;
function stopBeat() { clearTimeout(beatT); beatT = null; }
function startBeat() {
  const dot = $("#dot"), txt = $("#beatx"), b = $("#beatb");
  if (beatT) { stopBeat(); dot.textContent = "110"; dot.className = "dot"; txt.textContent = "Push on every beep."; b.textContent = "Start the beat"; return; }
  try { ac = ac || new (self.AudioContext || self.webkitAudioContext)(); ac.resume(); } catch {}
  b.textContent = "Stop"; let n = 0, at = performance.now();
  const beep = f => { if (!ac) return; try { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; g.gain.setValueAtTime(.35, ac.currentTime); g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + .09); o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + .1); } catch {} };
  const tick = () => {
    if (!dot.isConnected) return stopBeat();
    n++;
    if (n <= 30) { dot.className = "dot on"; dot.textContent = n; txt.textContent = "Push hard. Let the chest come back up."; beep(n === 30 ? 1200 : 820); setTimeout(() => dot.classList.remove("on"), 130); at += 60000 / 110; }
    else { dot.className = "dot br"; dot.textContent = "2 breaths"; txt.textContent = "Tilt the head, lift the chin, 2 breaths. No breaths? Keep pushing."; n = 0; at += 5000; }
    beatT = setTimeout(tick, Math.max(0, at - performance.now()));
  };
  tick();
}

/* ---------- views ---------- */
const V = $("#v");
let noteT;
function note(m) { let el = $("#msg"); if (!el) { el = document.createElement("p"); el.id = "msg"; el.className = "msg"; el.setAttribute("role", "status"); V.append(el); } el.textContent = m; clearTimeout(noteT); noteT = setTimeout(() => { if (el.isConnected) el.textContent = ""; }, 8000); }
const tile = c => `<button class="tile ${c.red ? "" : "h"}" data-go="card-${c.id}"><b>${esc(c.t)}</b><span>${esc(c.s)}</span></button>`;
const callBtns = c => c.call.map((x, i) => `<a class="b ${i ? "" : c.red ? "r" : "p"}" href="${tel(x.num)}">${esc(x.label)}${x.num.length > 3 ? `: ${esc(x.num)}` : x.label.includes(x.num) || x.label.includes("9-8-8") ? "" : `: ${esc(x.num)}`}</a>`).join("");
const srcName = x => /^General/.test(x) ? x : `Based on ${x}`;
const srcLine = (d, si) => `${esc(d.secs[si]?.src ? srcName(d.secs[si].src) : d.source)}${d.date ? `, ${esc(nice(d.date))}` : ""}`;

const guideRow = d => `<div class="pack"><button data-doc="${d.id}" style="flex:1;min-height:44px"><b style="color:var(--link)">${esc(d.title)}</b><span class="sm dim" style="display:block">${esc(d.about || "")}</span></button></div>`;
function viewAsk() {
  if (!S.q) {
    const hurt = ["cpr","choking","bleeding","burn","poison","allergy","co","fire"], home = ["power","fridge","water","noheat","tornado"];
    V.innerHTML = `<section class="sec"><h2>Someone needs help now</h2><div class="tiles">${hurt.map(i => tile(CARDS.find(c => c.id === i))).join("")}</div><p style="margin-top:12px"><a href="#emergency">All emergency cards and phone numbers</a></p></section>
    <section class="sec"><h2>Something's wrong at home</h2><div class="tiles">${home.map(i => tile(CARDS.find(c => c.id === i))).join("")}</div></section>
    <section class="sec"><h2>Read up before you need it</h2><div class="guides">${[...GUIDES, {...MEDICAL, about: "Cuts, fevers, broken bones, dehydration and more"}].map(guideRow).join("")}</div></section>
    ${INSIDE ? `<section class="sec"><h2>For when there's no internet</h2><p class="dim" style="margin-bottom:12px">This copy needs the internet to open. Put the app on your phone and it opens without it.</p><a class="b" href="${HOME}" target="_blank" rel="noopener">Get it for your phone</a></section>` : ""}
    ${S.saved.length ? `<section class="sec more"><h2>Saved answers</h2>${S.saved.map((s, i) => `<button class="m" data-saved="${i}"><b>${esc(s.q)}</b>${esc(s.k.slice(0, 120))}</button>`).join("")}</section>` : ""}`;
    return;
  }
  const r = S.res = search(S.q), cards = matchCards(S.q);
  const urgent = cards.map(c => `<button class="urgent ${c.red ? "" : "h"}" data-go="card-${c.id}"><span><b>${esc(c.t)}</b>${esc(c.s)}</span><i>Open steps</i></button>`).join("");
  // In a crisis, and when an emergency card fits but the library doesn't, show the card alone.
  if (cards.some(c => c.id === "crisis")) { V.innerHTML = cards.filter(c => c.id === "crisis").map(card => `<button class="urgent" data-go="card-crisis"><span><b>You can talk to someone now</b>Call or text 9-8-8 at any hour. Call 911 if anyone is in immediate danger.</span><i>Open</i></button>`).join("") + `<div class="row calls"><a class="b r" href="tel:988">Call or text 9-8-8</a><a class="b" href="tel:911">Call 911</a></div>`; return; }
  if (cards.some(c => c.red)) { V.innerHTML = urgent + (r.strong ? `<div style="height:18px"></div>` + others(r, 0, "From the library") : ""); return; }
  // When a card fits, the card is the answer. Library passages go below it as further reading.
  if (cards.length && r.strong) { V.innerHTML = urgent + `<div style="height:18px"></div>` + others(r, 0, "From the library"); return; }
  if (!r.hits.length || !r.strong) {
    V.innerHTML = urgent + `<div class="weak"><p><b>${cards.length ? "Nothing else in your library is a strong match." : "Your library doesn't have a good answer to this."}</b> ${r.hits.length ? "The closest passages are below. Read them with care." : ""}</p><p class="dim" style="margin:0">Try fewer or different words, or add a file about it from the Library tab.</p></div>` + others(r, 0);
    return;
  }
  const h = r.hits[0], k = keySentence(h.p, r.terms), i = k ? h.p.t.indexOf(k) : -1;
  const tx = i < 0 ? esc(h.p.t) : esc(h.p.t.slice(0, i)) + `<mark>${esc(k)}</mark>` + esc(h.p.t.slice(i + k.length));
  V.innerHTML = urgent + `<div class="ans"><article class="best"><h2>${esc(h.p.doc.title)}${h.p.h !== "Overview" ? `: ${esc(h.p.h)}` : ""}</h2><span class="src dim sm">${srcLine(h.p.doc, h.p.si)}</span><div class="tx">${tx}</div>
   <div class="row"><button class="b p" data-open="0">Read the whole page</button><button class="b" data-say="0">Listen</button><button class="b" data-keep="0">Save</button></div></article>${others(r, 1)}</div>`;
}
const others = (r, from, head) => r.hits.length > from ? `<section class="more"><h2 style="font-size:1.1em;margin-bottom:8px">${head || (from ? "Also worth a look" : "Closest passages")}</h2>${r.hits.slice(from).map((h, i) => `<button class="m" data-open="${i + from}"><b>${esc(h.p.doc.title)}${h.p.h !== "Overview" ? `: ${esc(h.p.h)}` : ""}</b>${esc((keySentence(h.p, r.terms) || h.p.t).slice(0, 170))}<span class="dim sm" style="display:block">${srcLine(h.p.doc, h.p.si)}</span></button>`).join("")}</section>` : "";

function viewDoc(id, si = -1, from = 0, to = 0) {
  const d = S.docs.find(x => x.id === id); if (!d) return go("library");
  V.innerHTML = `<button class="back" data-back>‹ Back</button><article class="doc"><h1>${esc(d.title)}</h1><p class="dim sm">${srcLine(d)}${d.url ? `. <a href="${esc(d.url)}" target="_blank" rel="noopener">Original page</a>` : ""}${d.lic ? `. ${esc(d.lic)}` : ""}</p><div class="row" style="margin:12px 0"><button class="b" data-saydoc="${esc(id)}">Listen</button></div>${d.secs.map((s, i) => `${s.h === "Overview" ? "" : `<h2>${esc(s.h)}</h2>`}${s.src ? `<p class="dim sm">${s.u ? `<a href="${esc(s.u)}" target="_blank" rel="noopener">${esc(srcName(s.src))}</a>` : esc(s.src)}</p>` : ""}${s.p.map((p, j) => `<p${i === si && j >= from && j < to ? ` class="hit"` : ""}>${esc(p)}</p>`).join("")}`).join("")}</article>`;
  const h = $(".hit"); if (h) h.scrollIntoView({block: "center"}); else scrollTo(0, 0);
}

let tab = 0;
function viewCard(id) {
  const c = CARDS.find(x => x.id === id); if (!c) return go("emergency");
  if (tab >= (c.tabs?.length || 1)) tab = 0;
  const st = c.tabs ? c.tabs[tab].st : c.st;
  V.innerHTML = `<div class="card ${c.red ? "red" : ""}"><button class="back" data-back>‹ Back</button><h1>${esc(c.t)}</h1><p class="dim">${esc(c.s)}</p>
  ${c.call.length ? `<div class="row calls">${callBtns(c)}</div>` : `<div style="height:14px"></div>`}
  ${c.red && S.plan.address ? `<p class="here"><b>You're at:</b> ${esc(S.plan.address)}</p>` : ""}
  ${c.tabs ? `<div class="tabs" role="tablist">${c.tabs.map((t, i) => `<button role="tab" aria-selected="${i === tab}" data-tab="${i}">${esc(t.l)}</button>`).join("")}</div>` : ""}
  ${c.beat ? `<div class="beat"><div class="dot" id="dot">110</div><div><p id="beatx" style="margin-bottom:8px">Push on every beep.</p><button class="b r" id="beatb">Start the beat</button></div></div>` : ""}
  <ol class="steps">${st.map(s => `<li>${esc(s)}</li>`).join("")}</ol>
  ${c.no.length ? `<div class="dont"><h2>Don't</h2><ul>${c.no.map(s => `<li>${esc(s)}</li>`).join("")}</ul></div>` : `<div style="height:20px"></div>`}
  <div class="row"><button class="b" data-saycard>Listen</button>${c.g ? `<button class="b" data-doc="${c.g}">Read the full guide</button>` : ""}</div>
  <p class="sm dim" style="margin-top:16px;max-width:64ch">Written from ${c.src.map(s => `<a href="${esc(SRC[s].u)}" target="_blank" rel="noopener">${esc(SRC[s].n)}</a>`).join("; ")}. Checked 22 December 2026. This doesn't replace a first aid course or the 911 operator.</p></div>`;
}
const cardText = c => [c.t, ...(c.tabs ? c.tabs[tab].st : c.st), ...c.no].join(".\n").replace(/\.\./g, ".");

const numsHTML = () => `<div class="nums">${NUMBERS.map(n => `<div><span>${esc(n.d)}<small>${esc(n.s)}</small></span><a href="${tel(n.n)}">${esc(n.n)}</a></div>`).join("")}</div>`;
function viewEmergency() {
  V.innerHTML = `<section class="sec"><h2>Emergency</h2><div class="tiles">${CARDS.filter(c => c.red).map(tile).join("")}</div></section>
  <section class="sec"><h2>At home</h2><div class="tiles">${CARDS.filter(c => !c.red).map(tile).join("")}</div></section>
  <section class="sec"><h2>Numbers to call</h2>${numsHTML()}</section>
  <section class="sec"><h2>Family card</h2><p class="dim">For a sitter, a grandparent or the kids. It stays on this device, and your address shows on every emergency card.${INSIDE ? " The installed app keeps its own. Fill that one in first, because it opens with no internet." : ""}</p>${planForm()}</section>`;
}
const PF = [["address","Home address and unit"],["contacts","Who to call, with numbers"],["meet","Where we meet outside the building"],["out","Where we meet if we can't get home"],["kit","Where the emergency kit is"],["other","Allergies, medicines, anything a helper should know"]];
const planForm = () => `<div class="two">${PF.map(([k, l]) => `<label><span>${l}</span><textarea class="f" rows="2" id="plan-${k}" data-plan="${k}">${esc(S.plan[k])}</textarea></label>`).join("")}</div>`;

/* ---------- supplies ---------- */
const NEED = {water: 4, adult: 2000, kid: 1400};
const calc = () => {
  const s = S.sup, n = s.adults + s.kids; let L = 0, C = 0;
  s.items.forEach(i => { if (!expired(i)) { L += i.q * (i.l || 0); C += i.q * (i.c || 0); } });
  const kc = s.adults * NEED.adult + s.kids * NEED.kid;
  return {n, L, C, wd: n ? L / (n * NEED.water) : 0, fd: kc ? C / kc : 0, needL: n * NEED.water * s.goal, needC: kc * s.goal};
};
const expired = i => i.x && i.x < today();
const soon = i => { if (!i.x || expired(i)) return false; const d = new Date(); d.setDate(d.getDate() + 60); return new Date(i.x + "T12:00") < d; };
const fmt = n => n.toLocaleString("en-CA", {maximumFractionDigits: 1});
const totals = () => {
  const k = calc(), g = S.sup.goal, bar = v => Math.min(100, v / g * 100), days = v => { const f = Math.floor(v * 10) / 10; return `${fmt(f)} ${f === 1 ? "day" : "days"}`; };
  return `<div class="${k.wd < g ? "low" : ""}"><b>${days(k.wd)}</b>of water<div class="meter"><i style="width:${bar(k.wd)}%"></i></div><span class="sm">${k.wd >= g ? `${fmt(k.L)} L, enough for ${g} days` : `${fmt(k.L)} L so far. Add ${fmt(k.needL - k.L)} L to reach ${g} days`}</span></div>
  <div class="${k.fd < g ? "low" : ""}"><b>${days(k.fd)}</b>of food<div class="meter"><i style="width:${bar(k.fd)}%"></i></div><span class="sm">${k.fd >= g ? `${fmt(Math.round(k.C))} calories, enough for ${g} days` : `${fmt(Math.round(k.C))} calories so far. Add ${fmt(Math.round(k.needC - k.C))} to reach ${g} days`}</span></div>`;
};
const step = (k, v, min) => `<span class="num"><button data-step="${k}" data-d="-1" aria-label="Fewer">−</button><output>${v}</output><button data-step="${k}" data-d="1" aria-label="More">+</button></span>`;
const sortItems = () => S.sup.items.map((x, i) => [x, i]).sort((a, b) => (a[0].x || "9") < (b[0].x || "9") ? -1 : (a[0].x || "9") > (b[0].x || "9") ? 1 : a[1] - b[1]);
const itemRow = ([x, i]) => `<div class="it"><span><b>${esc(x.n)}</b>${expired(x) ? `<small class="old">Expired, not counted</small>` : soon(x) ? `<small class="old">Use within 60 days</small>` : ""}</span>${step("i" + i, x.q)}<div class="set sm"><label>${x.l !== undefined && x.c === undefined ? "Litres each" : "Calories each"} <input class="f n" type="number" inputmode="decimal" min="0" step="any" id="it-a-${i}" data-it="${i}" data-k="${x.l !== undefined && x.c === undefined ? "l" : "c"}" value="${x.l !== undefined && x.c === undefined ? x.l : x.c ?? 0}"></label><label>Best before <input class="f" style="width:165px" type="date" id="it-x-${i}" data-it="${i}" data-k="x" value="${esc(x.x || "")}"></label><button class="b" data-rm="${i}">Remove</button></div></div>`;
function viewSupplies() {
  const s = S.sup;
  V.innerHTML = `<section class="sec"><h2>How long would we last?</h2>
   <div class="set"><div>Adults ${step("adults", s.adults)}</div><div>Kids ${step("kids", s.kids)}</div><label>Goal <select class="f" style="width:auto" id="goal">${[3, 7, 14].map(g => `<option value="${g}"${g === s.goal ? " selected" : ""}>${g} days</option>`).join("")}</select></label></div>
   <div class="big" id="tot">${totals()}</div>
   <p class="sm dim">Counts 4 litres of water per person per day, the Government of Canada figure. Food uses planning averages: 2,000 calories for an adult and 1,400 for a child.</p></section>
   <section class="sec"><h2>What's in the tub</h2><div id="items">${s.items.length ? sortItems().map(itemRow).join("") : `<p class="dim">Nothing yet. Tap what you have below to start the count.</p>`}</div></section>
   <section class="sec"><h2>Add food and water</h2><p class="dim">Calories are typical for the size. Correct them from the label.</p><div class="pre">${PRESETS.map((p, i) => `<button data-pre="${i}">${esc(p.n)}</button>`).join("")}</div>
   <form id="addf" class="row" style="margin-top:14px"><input class="f" style="flex:2 1 200px;width:auto" id="add-n" placeholder="Something else" aria-label="Item name"><input class="f n" id="add-v" type="number" inputmode="decimal" min="0" step="any" placeholder="Amount" aria-label="Calories or litres each"><select class="f" style="width:auto" id="add-u" aria-label="Unit"><option value="c">calories each</option><option value="l">litres each</option></select><button class="b p">Add</button></form></section>
   <section class="sec"><h2>Gear</h2><div class="chk">${GEAR.map((g, i) => `<label><input type="checkbox" id="gear-${i}" data-gear="${esc(g)}"${s.gear[g] ? " checked" : ""}><span>${esc(g)}</span></label>`).join("")}</div></section>`;
}

/* ---------- places ---------- */
const dist = (a, b) => { const r = Math.PI / 180, dy = (b.y - a.y) * r, dx = (b.x - a.x) * r, h = Math.sin(dy / 2) ** 2 + Math.cos(a.y * r) * Math.cos(b.y * r) * Math.sin(dx / 2) ** 2; return 12742 * Math.asin(Math.sqrt(h)); };
const bear = (a, b) => { const r = Math.PI / 180, y = Math.sin((b.x - a.x) * r) * Math.cos(b.y * r), x = Math.cos(a.y * r) * Math.sin(b.y * r) - Math.sin(a.y * r) * Math.cos(b.y * r) * Math.cos((b.x - a.x) * r); return (Math.atan2(y, x) / r + 360) % 360; };
const DIR = ["north", "northeast", "east", "southeast", "south", "southwest", "west", "northwest"];
let map = null, mapPin = null;
async function viewPlaces() {
  const at = S.pos, L = PLACES.map(p => ({...p, d: at ? dist(at, p) : 0, b: at ? bear(at, p) : 0})); if (at) L.sort((a, b) => a.d - b.d);
  V.innerHTML = `<section class="sec mapsec"><form id="mf" class="row"><input class="f" id="mq" style="flex:1 1 200px;width:auto" type="search" autocomplete="off" placeholder="Address, corner, station or park" aria-label="Find on the map"><button class="b p">Find</button></form><div id="mr"></div>
   <div class="mapbox"><canvas id="map" tabindex="0" role="application" aria-label="Street map of Toronto. Arrow keys move it, plus and minus zoom."></canvas><div class="mz"><button id="mi" aria-label="Zoom in">+</button><button id="mo" aria-label="Zoom out">−</button><button id="loc" aria-label="Show where I am"${INSIDE ? " hidden" : ""}><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="6.500"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/></svg></button></div></div>
   <p id="mt" class="mt" aria-live="polite">Tap the map to see a street's name. H is a hospital, F a fire hall, P police and L a library.</p></section>
   <section class="sec"><h2>Emergency departments</h2><p class="dim">${at ? "Nearest first, in a straight line from where you were last located." : INSIDE ? "Tap a name to see it on the map." : "GPS works without a signal, so this can still find the nearest one."}</p>${at || INSIDE ? "" : `<p style="margin-bottom:10px"><button class="b p" id="loc2">Sort by where I am</button></p>`}
   <div class="nums">${L.map(p => `<div><span><button class="lk" data-pin="${esc(p.n)}"><b>${esc(p.n)}</b></button><small>${esc(p.a)}${p.s ? ` · ${esc(p.s)}` : ""}</small>${at ? `<small><span class="arrow" style="transform:rotate(${Math.round(p.b)}deg)" aria-hidden="true">↑</span> ${p.d < 10 ? p.d.toFixed(1) : Math.round(p.d)} km ${DIR[Math.round(p.b / 45) % 8]}</small>` : ""}</span><a href="${tel(p.p)}">${esc(p.p)}</a></div>`).join("")}</div>
   <p class="sm dim" style="margin-top:12px">For anything life-threatening, call 911 rather than driving. Arrows point the right way when the top of your screen faces north.</p></section>
   <section class="sec"><h2>Numbers to call</h2>${numsHTML()}</section><p class="sm dim">Streets as of 21 December 2026. Contains information licensed under the Open Government Licence – Toronto.</p>`;
  const cv = $("#map"); await CityMap.load(); if (!cv.isConnected) return;
  const old = map && {...map.view}; map = CityMap.mount(cv, t => { $("#mt").innerHTML = t ? `<b>${esc(t.t)}</b>${t.s ? ` · ${esc(t.s)}` : ""}` : ""; });
  requestAnimationFrame(() => { if (old) map.to(old.x, old.y, old.k); else map.all(); if (mapPin) map.setPin(mapPin); showMe(false); });
}
function showMe(move) {
  if (!S.pos || !map) return; const p = CityMap.at(S.pos.y, S.pos.x); map.setMe({...p, r: S.pos.r}); if (!move) return;
  map.to(p.x, p.y, .7); const n = CityMap.near(p.x, p.y); $("#mt").innerHTML = n && n.d < 400 ? `<b>You're near ${esc(n.st)}</b>${n.x ? `, closest cross street ${esc(n.x)}` : ""}. Tell 911 this if you don't know the address.` : "You're outside the City of Toronto, which is as far as this map goes.";
}
function pinTo(r) {
  mapPin = r; map.setPin(r); map.to(r.x, r.y, r.z || 1); let far = ""; if (S.pos) { const m = CityMap.at(S.pos.y, S.pos.x), d = Math.hypot(m.x - r.x, m.y - r.y); far = `. ${d < 1000 ? Math.round(d / 10) * 10 + " m" : (d / 1000).toFixed(1) + " km"} from you in a straight line`; }
  $("#mt").innerHTML = `<b>${esc(r.t)}</b>${r.s ? ` · ${esc(r.s)}` : ""}${far}`; $("#mr").innerHTML = "";
}
let found = [];
function findPlace(q) { found = CityMap.find(q); if (found.length === 1) return pinTo(found[0]); $("#mr").innerHTML = found.length ? `<div class="more">${found.map((r, i) => `<button class="m" data-mr="${i}"><b>${esc(r.t)}</b><span class="dim sm">${esc(r.s)}</span></button>`).join("")}</div>` : `<p style="padding:10px 0">Nothing found. Try a street name, an address such as 100 Queen St W, or a corner such as Yonge and Sheppard.</p>`; }

/* ---------- library ---------- */
function viewLibrary() {
  const mine = S.docs.filter(d => d.kind !== "built-in"), kb = mine.reduce((a, d) => a + (d.size || 0), 0);
  V.innerHTML = `<section class="sec"><h2>Library</h2><p class="dim">${CARDS.length} emergency cards, ${GUIDES.length} home guides, the medical chapter, ${MANUAL.length} outdoor survival chapters and ${mine.length} ${mine.length === 1 ? "page" : "pages"} you've added${kb ? ` (${fmt(kb / 1e6)} MB)` : ""}.</p><p id="ready"></p></section>
    <section class="sec"><h2>Home guides</h2>${GUIDES.map(guideRow).join("")}</section>
  <section class="sec"><h2>Add your own files</h2><label class="drop" id="drop"><input type="file" id="files" multiple accept=".pdf,.docx,.txt,.md,.csv,.html,.htm"><b>Choose files</b> or drop them here<br><span class="sm dim">PDF, Word, text, Markdown or CSV. They're read on this device and go nowhere else.</span></label></section>
  ${mine.length ? `<section class="sec"><h2>What you've added</h2>${mine.sort((a, b) => a.title.localeCompare(b.title)).map(d => `<div class="pack"><button data-doc="${esc(d.id)}" style="flex:1;min-height:44px"><b style="color:var(--link)">${esc(d.title)}</b><span class="sm dim" style="display:block">${srcLine(d)}</span></button><button class="b" data-del="${esc(d.id)}">Remove</button></div>`).join("")}</section>` : ""}
  <section class="sec"><h2>Medical chapter</h2><div class="pack"><button data-doc="medical" style="flex:1;min-height:44px"><b style="color:var(--link)">${esc(MEDICAL.title)}</b><span class="sm dim" style="display:block">${MEDICAL.secs.length} topics, from cuts and fevers to splints and dehydration. Checked 22 December 2026</span></button></div></section>
  <section class="sec"><h2>Outdoor survival manual</h2>${MANUAL.map(d => `<div class="pack"><button data-doc="${d.id}" style="flex:1;min-height:44px"><b style="color:var(--link)">${esc(d.title)}</b></button></div>`).join("")}<p class="sm dim" style="margin-top:10px">From the open-source SurvivalManual project, based on a 2002 US Army field manual. Its old medical advice is replaced by the medical chapter above. The wild-plant and combat sections are left out.</p></section>
  <section class="sec"><h2>Backup</h2><p class="dim">${INSIDE ? "Clearing your browser data erases supplies, the family card and added pages. You can bring them in from the installed app with a backup saved there." : "Clearing your browser data erases supplies, the family card and added pages. A backup file brings them back or moves them to another phone."}</p><div class="row">${INSIDE ? "" : `<button class="b" id="exp"${HOSTED ? " disabled" : ""}>Save a backup</button>`}<label class="b" style="cursor:pointer">Restore<input type="file" id="imp" accept=".json" style="position:absolute;opacity:0;width:1px;height:1px"></label></div></section>`;
  status();
}
/* ---------- your own files ---------- */
const script = src => new Promise((res, rej) => {
  const inl = document.querySelector(`script[data-lib="${src}"]`), s = document.createElement("script");
  if (inl) { s.textContent = inl.textContent; document.head.append(s); res(); } else { s.src = src; s.onload = res; s.onerror = () => rej(Error("load")); document.head.append(s); }
});
async function readPDF(f) {
  if (!self.pdfjsLib) { await script("pdf.worker.min.js"); await script("pdf.min.js"); }
  const pdf = await pdfjsLib.getDocument({data: await f.arrayBuffer(), isEvalSupported: false, disableFontFace: true}).promise, secs = [];
  for (let i = 1; i <= pdf.numPages; i++) {
    const c = await (await pdf.getPage(i)).getTextContent(); const L = []; let line = "", y = null;
    for (const it of c.items) { const ny = it.transform[5]; if (y !== null && Math.abs(ny - y) > 3) { L.push([line, Math.abs(ny - y)]); line = ""; } line += it.str; y = ny; }
    L.push([line, 0]);
    const gaps = L.map(x => x[1]).filter(x => x > 0).sort((a, b) => a - b), g = gaps[gaps.length >> 1] || 12, p = []; let b = "";
    for (const [t, d] of L) { if (t.trim()) b += (b ? " " : "") + t.trim(); if (d > g * 1.35 && b) { p.push(b); b = ""; } }
    if (b) p.push(b);
    if (p.length) secs.push({h: `Page ${i}`, p: p.flatMap(split)});
  }
  return secs;
}
async function readDocx(f) {
  const a = new Uint8Array(await f.arrayBuffer()), v = new DataView(a.buffer); let e = a.length - 22; while (e > 0 && v.getUint32(e, true) !== 0x06054b50) e--;
  let o = v.getUint32(e + 16, true); const n = v.getUint16(e + 10, true);
  for (let i = 0; i < n; i++) {
    const nl = v.getUint16(o + 28, true), nm = new TextDecoder().decode(a.subarray(o + 46, o + 46 + nl));
    if (nm === "word/document.xml") {
      const lo = v.getUint32(o + 42, true), st = lo + 30 + v.getUint16(lo + 26, true) + v.getUint16(lo + 28, true), dat = a.subarray(st, st + v.getUint32(o + 20, true));
      const xml = v.getUint16(o + 10, true) ? await new Response(new Blob([dat]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).text() : new TextDecoder().decode(dat);
      const x = new DOMParser().parseFromString(xml, "text/xml"), W = "http://schemas.openxmlformats.org/wordprocessingml/2006/main", secs = []; let c = {h: "Overview", p: []};
      for (const p of x.getElementsByTagNameNS(W, "p")) {
        let t = ""; for (const r of p.getElementsByTagNameNS(W, "*")) t += r.localName === "t" ? r.textContent : r.localName === "tab" || r.localName === "br" ? " " : "";
        t = t.trim(); if (!t) continue;
        if (/heading|title/i.test(p.getElementsByTagNameNS(W, "pStyle")[0]?.getAttributeNS(W, "val") || "")) { if (c.p.length) secs.push(c); c = {h: t, p: []}; } else c.p.push(...split(t));
      }
      if (c.p.length) secs.push(c); return secs;
    }
    o += 46 + nl + v.getUint16(o + 30, true) + v.getUint16(o + 32, true);
  }
  return [];
}
const split = p => { if (p.split(" ").length <= 130) return [p]; const o = []; let b = ""; for (const s of p.match(/[^.!?]+[.!?]*\s*/g) || [p]) { if (b && (b + s).split(" ").length > 110) { o.push(b.trim()); b = ""; } b += s; } if (b.trim()) o.push(b.trim()); return o; };
function readText(t) {
  const secs = []; let c = {h: "Overview", p: []}, b = "";
  const fl = () => { if (b) { c.p.push(...split(b)); b = ""; } };
  for (const l of t.replace(/\r/g, "").split("\n")) {
    const m = l.match(/^#{1,5}\s+(.*)/);
    if (m) { fl(); if (c.p.length) secs.push(c); c = {h: m[1], p: []}; } else if (!l.trim()) fl(); else if (/^\s*([-*•]|\d+[.)])\s/.test(l)) { fl(); b = l.trim(); } else b += (b ? " " : "") + l.trim();
  }
  fl(); if (c.p.length) secs.push(c); return secs;
}
async function addFiles(L) {
  let ok = 0; const bad = [];
  for (const f of L) {
    note(`Reading ${f.name}…`);
    try {
      const x = f.name.split(".").pop().toLowerCase();
      const secs = x === "pdf" ? await readPDF(f) : x === "docx" ? await readDocx(f) : x === "csv" ? [{h: "Overview", p: (await f.text()).split(/\r?\n/).filter(r => r.trim()).map(r => r.replace(/,/g, ", "))}] : /^html?$/.test(x) ? readText(new DOMParser().parseFromString(await f.text(), "text/html").body.innerText) : ["txt", "md", "markdown"].includes(x) ? readText(await f.text()) : null;
      if (!secs?.length) { bad.push(`${f.name} (${x === "pdf" ? "no text in it, so it's probably a scan" : "couldn't find any text"})`); continue; }
      await putDoc({id: "f-" + f.name, title: f.name.replace(/\.[^.]+$/, ""), source: "Your file", date: today(), kind: "file", secs, size: secs.reduce((a, s) => a + s.p.join("").length, 0)}); ok++;
    } catch (e) { console.error(e); bad.push(`${f.name} (couldn't be read)`); }
  }
  await loadDocs(); viewLibrary(); note(`${ok} ${ok === 1 ? "file" : "files"} added.${bad.length ? ` Not added: ${bad.join("; ")}.` : ""}`);
}

/* ---------- backup ---------- */
function backup() {
  const b = new Blob([JSON.stringify({lantern: 1, date: today(), sup: S.sup, plan: S.plan, saved: S.saved, docs: S.docs.filter(d => d.kind !== "built-in")})], {type: "application/json"}), a = document.createElement("a");
  a.href = URL.createObjectURL(b); a.download = `emergency-app-backup-${today()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); note("Backup saved to your downloads.");
}
async function restore(f) {
  try {
    const j = JSON.parse(await f.text()); if (!j.lantern) throw 0;
    for (const k of ["sup", "plan", "saved"]) if (j[k]) { S[k] = Array.isArray(j[k]) ? j[k] : {...S[k], ...j[k]}; await setKV(k, S[k]); }
    for (const d of j.docs || []) if (d.id && d.title && Array.isArray(d.secs)) await putDoc(d);
    await loadDocs(); viewLibrary(); note("Backup restored.");
  } catch { note("That isn't an Emergency App backup file."); }
}

/* ---------- installing it on a phone or laptop ---------- */
let offer = null; // Chrome's own install question, once it's willing to ask it
const installed = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
const canInstall = () => !HOSTED && self.isSecureContext && location.protocol.startsWith("http") && !installed();
addEventListener("beforeinstallprompt", e => { e.preventDefault(); offer = e; status(); });
addEventListener("appinstalled", () => { offer = null; $("#inst").hidden = true; note("Installed. It's called Emergency on your home screen."); });
$("#inst").onclick = async () => {
  if (offer) { const o = offer; offer = null; o.prompt(); await o.userChoice.catch(() => {}); return; }
  note(/iphone|ipad/i.test(navigator.userAgent) ? "Tap the Share button, then Add to Home Screen." : "Open the browser's menu (three dots), then tap Add to home screen, then Install."); $("#msg").scrollIntoView({block: "center"});
};

/* ---------- status ---------- */
let swReady = false;
function status() {
  const off = navigator.onLine === false; $("#inst").hidden = !canInstall(); $("#net").textContent = off ? (INSIDE ? "Offline" : "No signal") : INSIDE || canInstall() ? "" : HOSTED ? "Preview" : location.protocol === "file:" || swReady ? "Ready offline" : "Online";
  const r = $("#ready"); if (r) r.textContent = INSIDE ? "Opening this from the Command centre needs the internet. The installed app doesn't." : HOSTED ? "This is a preview and needs internet to open. The installed app doesn't." : location.protocol === "file:" ? "You're using the offline file. It opens with no internet." : swReady ? "Ready with no internet. Turn on airplane mode and try it." : "Getting ready for offline use. Keep this open for a moment.";
}

/* ---------- routing and events ---------- */
const cur = () => location.hash.slice(1) || "ask-page";
let trail = [];
const go = h => { if (cur() === h) render(); else location.hash = h; };
function render() {
  hush(); const h = cur(), v = h.startsWith("card-") ? "card" : h.startsWith("doc") ? "doc" : h;
  $("#top").classList.toggle("slim", v !== "ask-page" || !!S.q); $("#ask").hidden = v !== "ask-page";
  document.querySelectorAll("nav a").forEach(a => a.dataset.v === (v === "card" ? "emergency" : v === "doc" ? (S.from === "library" ? "library" : "ask-page") : v) ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
  if (v === "card") { viewCard(h.slice(5)); } else if (v === "doc") viewDoc(...(S.doc || [""])); else ({emergency: viewEmergency, supplies: viewSupplies, places: viewPlaces, library: viewLibrary}[v] || viewAsk)();
  if (v !== "doc") scrollTo(0, 0);
}
addEventListener("hashchange", () => { tab = 0; render(); });
const ask = q => { S.q = q.trim(); $("#qi").value = S.q; if (cur() === "ask-page") render(); else location.hash = "ask-page"; };
$("#qf").addEventListener("submit", e => { e.preventDefault(); ask($("#qi").value); $("#qi").blur(); });
$("#qi").addEventListener("input", e => { if (!e.target.value && S.q) { S.q = ""; render(); } });
const EX = ["How do I stop bleeding?", "What food do I throw out?", "How do I make water safe?", "How do we stay warm?", "How do I signal for help?"];
$("#ex").innerHTML = EX.map(x => `<button data-ex="${esc(x)}">${esc(x)}</button>`).join("");
$("#zoom").onclick = () => { S.zoom = S.zoom >= 1.4 ? 1 : +(S.zoom + .2).toFixed(1); document.documentElement.style.setProperty("--z", S.zoom); setKV("zoom", S.zoom); };
document.querySelector('nav a[data-v="ask-page"]').addEventListener("click", () => { if (S.q) { S.q = ""; $("#qi").value = ""; if (cur() === "ask-page") render(); } });
const openDoc = (...a) => { S.doc = a; S.from = cur() === "library" ? "library" : "ask-page"; go("doc"); };
const saveSup = () => setKV("sup", S.sup);

document.addEventListener("click", async e => {
  const t = e.target.closest("button"); if (!t) return; const d = t.dataset;
  if (d.ex) ask(d.ex);
  else if (d.go) go(d.go);
  else if ("back" in d) history.length > 1 ? history.back() : go("ask-page");
  else if (d.open) { const p = S.res.hits[+d.open].p; openDoc(p.doc.id, p.si, p.from, p.to); }
  else if (d.doc) openDoc(d.doc);
  else if (d.saved) { const s = S.saved[+d.saved]; ask(s.q); }
  else if (d.say) say(S.res.hits[+d.say].p.t, t);
  else if (d.saydoc) { const x = S.docs.find(y => y.id === d.saydoc); say(x.secs.map(s => (s.h === "Overview" ? "" : s.h + ".\n") + s.p.join("\n")).join("\n"), t); }
  else if ("saycard" in d) say(cardText(CARDS.find(c => "card-" + c.id === cur())), t);
  else if (d.keep) { const h = S.res.hits[+d.keep]; if (!S.saved.some(s => s.q === S.q)) { S.saved.unshift({q: S.q, k: keySentence(h.p, S.res.terms) || h.p.t}); await setKV("saved", S.saved); } t.textContent = "Saved"; }
  else if (d.tab) { stopBeat(); tab = +d.tab; const y = scrollY; viewCard(cur().slice(5)); scrollTo(0, y); $(`[data-tab="${tab}"]`).focus(); }
  else if (t.id === "beatb") startBeat();
  else if (t.id === "mi") map?.zoom(1.7); else if (t.id === "mo") map?.zoom(1 / 1.7);
  else if (d.mr) pinTo(found[+d.mr]);
  else if (d.pin) { pinTo({...CityMap.find(d.pin)[0], z: .8}); scrollTo({top: 0}); }
  else if (d.del || d.rm) {
    if (!t.dataset.sure) { t.dataset.sure = 1; t.textContent = "Tap again"; setTimeout(() => { if (t.isConnected) { delete t.dataset.sure; t.textContent = "Remove"; } }, 3500); return; }
    if (d.del) { await delDoc(d.del); viewLibrary(); } else { S.sup.items.splice(+d.rm, 1); saveSup(); keepY(viewSupplies); }
  }
  else if (d.step) {
    const k = d.step, n = +d.d, s = S.sup;
    if (k[0] === "i") { const it = s.items[+k.slice(1)]; it.q = Math.max(0, it.q + n); t.parentNode.querySelector("output").textContent = it.q; }
    else { s[k] = Math.max(k === "adults" ? 1 : 0, Math.min(20, s[k] + n)); t.parentNode.querySelector("output").textContent = s[k]; }
    saveSup(); $("#tot").innerHTML = totals();
  }
  else if (d.pre) { const p = PRESETS[+d.pre], x = S.sup.items.find(i => i.n === p.n && !i.x); x ? x.q++ : S.sup.items.push({...p, q: 1}); saveSup(); keepY(viewSupplies); }
  else if (t.id === "loc" || t.id === "loc2") {
    if (!navigator.geolocation) return note("This browser can't share your location."); $("#mt").textContent = "Finding you…";
    navigator.geolocation.getCurrentPosition(p => { S.pos = {y: p.coords.latitude, x: p.coords.longitude, r: p.coords.accuracy}; setKV("pos", S.pos); if (cur() === "places") viewPlaces().then(() => requestAnimationFrame(() => requestAnimationFrame(() => showMe(true)))); }, () => { const m = $("#mt"); if (m) m.textContent = (HOSTED ? "Location doesn't work here. It does in the installed app." : "Couldn't get your location. Allow location for this app, and try near a window."); }, {enableHighAccuracy: true, timeout: 40000, maximumAge: 60000});
  }
  else if (t.id === "exp") backup();
});
const keepY = f => { const y = scrollY; f(); scrollTo(0, y); };
document.addEventListener("submit", e => {
  if (e.target.id === "mf") { e.preventDefault(); findPlace($("#mq").value); $("#mq").blur(); }
  if (e.target.id === "addf") { e.preventDefault(); const n = $("#add-n").value.trim(), v = parseFloat($("#add-v").value) || 0; if (!n) return $("#add-n").focus(); S.sup.items.push({n, q: 1, [$("#add-u").value]: v}); saveSup(); keepY(viewSupplies); }
});
let planT;
document.addEventListener("input", e => {
  const d = e.target.dataset;
  if (d.plan) { S.plan[d.plan] = e.target.value; clearTimeout(planT); planT = setTimeout(() => setKV("plan", S.plan), 250); }
  if (d.it) { const it = S.sup.items[+d.it]; it[d.k] = d.k === "x" ? e.target.value : parseFloat(e.target.value) || 0; saveSup(); $("#tot").innerHTML = totals(); }
});
document.addEventListener("change", e => {
  const t = e.target;
  if (t.id === "goal") { S.sup.goal = +t.value; saveSup(); $("#tot").innerHTML = totals(); }
  if (t.dataset.gear) { S.sup.gear[t.dataset.gear] = t.checked; saveSup(); }
  if (t.dataset.k === "x") keepY(viewSupplies);
  if (t.id === "files" && t.files.length) addFiles([...t.files]);
  if (t.id === "imp" && t.files[0]) restore(t.files[0]);
});
for (const x of ["dragover", "drop"]) document.addEventListener(x, e => { if (e.dataTransfer?.types.includes("Files")) { e.preventDefault(); if (x === "drop" && e.target.closest?.("#drop")) addFiles([...e.dataTransfer.files]); } });
addEventListener("online", status); addEventListener("offline", status);

/* ---------- inside the Command centre: a Close button, its theme, its help with links, and silence once closed ---------- */
if (INSIDE) {
  const tell = (what, more) => parent.postMessage({emergency: what, ...more}, "*");
  // Claude's viewer only follows links for the page itself, so this frame follows its own # links and hands over the rest
  document.addEventListener("click", e => {
    const h = e.target.closest("a[href]")?.getAttribute("href"); if (!h) return; e.preventDefault();
    if (h[0] === "#") go(h.slice(1)); else tell("link", {href: h});
  });
  document.documentElement.classList.add("inside"); $("#close").hidden = false; $("#close").onclick = () => tell("close");
  addEventListener("keydown", e => { if (e.key === "Escape") tell("close"); });
  addEventListener("message", e => {
    if (e.source !== parent || !e.data) return;
    if ("theme" in e.data) { if (e.data.theme) document.documentElement.dataset.theme = e.data.theme; else delete document.documentElement.dataset.theme; }
    if (e.data.closed) hush();
  });
  for (const w of [400, 700]) document.fonts?.load(`${w} 17px Atkinson`).catch(() => {}); // while out of sight, so they're here if the connection goes
  tell("ready");
}

(async () => {
  S.docs = BUILT; build(); render(); status();
  db = await openDB();
  for (const k of ["sup", "plan", "saved", "zoom", "pos"]) { const v = await getKV(k); if (v !== undefined) S[k] = v && typeof v === "object" && !Array.isArray(v) && S[k] ? {...S[k], ...v} : v; }
  document.documentElement.style.setProperty("--z", S.zoom);
  await loadDocs(); if (!document.activeElement || document.activeElement === document.body) render(); status();
  navigator.storage?.persist?.().catch(() => {});
  if ("serviceWorker" in navigator && /^https?:/.test(location.protocol) && !HOSTED) navigator.serviceWorker.register("sw.js").then(() => navigator.serviceWorker.ready).then(() => { swReady = true; status(); }).catch(() => {});
})();
self.APP = {search, matchCards, keySentence, S};
}
