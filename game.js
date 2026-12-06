(() => {
"use strict";
const C = window.CONFIG;
const $ = (s, r = document) => r.querySelector(s);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const rand = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];

for (const [k, v] of Object.entries(C.colors)) document.documentElement.style.setProperty("--" + k, v);

const stage = $("#stage");
const STEPS = ["invite", "day", "time", "place", "food", "ending", "card"];
const ICONS = ["💌", "📅", "⏰", "📍", "🍜", "🌙", "💖"];
let answers = {}, easy = false, soundOn = C.sound, current = null, timers = [];
const later = (fn, ms) => timers.push(setTimeout(fn, ms));   // tự huỷ khi đổi màn

/* ---------- Âm thanh (tạo bằng Web Audio, không cần file) ---------- */
let ac;
function tone(freq, dur = .12, when = 0, type = "sine", slide = 0) {
  if (!soundOn) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === "suspended") ac.resume();
    const t = ac.currentTime + when, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
    g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur);
  } catch (e) { /* trình duyệt không hỗ trợ thì im lặng */ }
}
const sfx = {
  dodge: () => tone(300, .18, 0, "triangle", 900),
  win:   () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .18, i * .09, "triangle")),
  meow:  () => { tone(750, .18, 0, "sawtooth", 1000); tone(1000, .25, .17, "sawtooth", 500); },
  tick:  () => [0, .12, .24, .36].forEach(t => tone(1500, .04, t, "square"))
};
function soundLabel() { $("#soundBtn").textContent = soundOn ? "🔊" : "🔇"; }
$("#soundBtn").onclick = () => { soundOn = !soundOn; soundLabel(); sfx.win(); };
soundLabel();

/* ---------- Thông báo ---------- */
let toastT;
function toast(msg) {
  const t = $("#toast"); t.textContent = msg; t.classList.add("show");
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 2300);
}

/* ---------- Hạt: tim & pháo hoa ---------- */
const cv = $("#fx"), ctx = cv.getContext("2d");
let parts = [], raf = 0;
function resize() { const d = Math.min(devicePixelRatio || 1, 2); cv.width = innerWidth * d; cv.height = innerHeight * d; ctx.setTransform(d, 0, 0, d, 0, 0); }
addEventListener("resize", resize); resize();
function burst(x, y, n = 30, glyphs = ["❤️", "💖", "✨", "⭐"]) {
  for (let i = 0; i < n; i++) {
    const a = rand(0, Math.PI * 2), s = rand(2, 8);
    parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 2, life: rand(50, 90), size: rand(14, 28), g: glyphs && pick(glyphs), color: pick([C.colors.rose, "#ffb02e", "#8f6bff", "#ff7eb3"]) });
  }
  if (!raf) raf = requestAnimationFrame(draw);
}
function draw() {
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  parts = parts.filter(p => --p.life > 0);
  for (const p of parts) {
    p.x += p.vx; p.y += p.vy; p.vy += .13; p.vx *= .98;
    ctx.globalAlpha = Math.min(1, p.life / 30);
    if (p.g) { ctx.font = p.size + "px serif"; ctx.fillText(p.g, p.x, p.y); }
    else { ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, p.size / 6, 0, 7); ctx.fill(); }
  }
  raf = parts.length ? requestAnimationFrame(draw) : 0;
}

/* ---------- Nền & mèo đuổi chuột ---------- */
for (let i = 0; i < 7; i++) {
  const s = el("i", "", pick(["💗", "⭐", "🌸", "🍓", "🧁", "✈️", "🎈"]));
  s.style.cssText = `left:${rand(0, 95)}%;font-size:${rand(14, 28)}px;animation-duration:${rand(12, 26)}s;animation-delay:-${rand(0, 25)}s`;
  $("#sky").append(s);
}
function chase() {
  if ($(".chaser") || document.hidden) return;
  const c = el("div", "chaser");
  c.append(el("span", "", "🐈"), el("span", "", "🐁"));
  document.body.append(c); sfx.meow();
  c.addEventListener("animationend", e => { if (e.target === c) c.remove(); });
}
setInterval(() => { if (current === "place" || current === "food") chase(); }, 9000);

function catSVG(small) {
  return `<svg class="cat${small ? " small" : ""}" viewBox="0 0 200 190" role="img" aria-label="Mèo đang mong chờ">
  <path class="tail" d="M150 165 q45 0 35 -48" fill="none" stroke="#f4a65f" stroke-width="16" stroke-linecap="round"/>
  <ellipse cx="100" cy="153" rx="55" ry="34" fill="#ffc387"/>
  <path d="M45 68 L45 14 L85 40Z M155 68 L155 14 L115 40Z" fill="#ffc387" stroke="#ffc387" stroke-width="8" stroke-linejoin="round"/>
  <path d="M52 48 L52 27 L70 39Z M148 48 L148 27 L130 39Z" fill="#ff9dbb"/>
  <ellipse cx="100" cy="90" rx="68" ry="57" fill="#ffd3a3"/>
  <g class="eyes"><circle cx="73" cy="90" r="13" fill="#4a2c4f"/><circle cx="127" cy="90" r="13" fill="#4a2c4f"/>
  <circle cx="78" cy="85" r="5" fill="#fff"/><circle cx="132" cy="85" r="5" fill="#fff"/><circle cx="69" cy="96" r="2" fill="#fff"/><circle cx="123" cy="96" r="2" fill="#fff"/></g>
  <ellipse cx="52" cy="112" rx="11" ry="6" fill="#ff9dbb"/><ellipse cx="148" cy="112" rx="11" ry="6" fill="#ff9dbb"/>
  <path d="M94 106 h12 l-6 7Z" fill="#e8497a"/>
  <path d="M100 113 q-6 12 -15 4 M100 113 q6 12 15 4 M45 100 L12 94 M45 108 L14 114 M155 100 L188 94 M155 108 L186 114" fill="none" stroke="#4a2c4f" stroke-width="3" stroke-linecap="round"/>
  <ellipse cx="76" cy="176" rx="17" ry="11" fill="#ffd3a3"/><ellipse cx="124" cy="176" rx="17" ry="11" fill="#ffd3a3"/></svg>`;
}

/* ---------- Cơ chế mèo vờn chuột ----------
   Mỗi màn có một "ngân sách" trò né. Hết ngân sách, chạm hụt nhiều,
   bật chế độ dễ hoặc bấm bỏ qua thì mọi thẻ đứng yên. */
let game = null;
const [DMIN, DMAX] = C.dodges || [3, 5];
const NOPE = C.blocked || [
  "Món này anh giấu rồi, chọn cái khác nha 🙈", "Mèo đang ngồi lên cái này mất rồi 🐱",
  "Ui, cái này hết vé rồi công chúa ơi 🎫", "Chuột gặm mất rồi, tiếc ghê 🐭"];

function createGame(arena, cards, key, taunts, onWin, tricks, multi) {
  const g = { multi, arena, cards, total: Math.floor(rand(DMIN, DMAX + 1)), left: 0, used: 0, misses: 0, busyUntil: performance.now() + 500, done: false, tricks, taunts };
  g.left = easy ? 0 : g.total;
  game = g;
  const skip = el("button", "skip", "Mèo ơi tha em! (bỏ qua thử thách)");
  skip.onclick = () => { calm(g); toast("Rồi rồi, đứng yên cho em chọn nè 🐱"); };
  g.skip = skip;
  arena.after(skip);
  if (!g.left) skip.hidden = true;

  cards.forEach(card => card.addEventListener("click", e => {
    if (g.done) return;
    if (card._blocked) { nope(g, card); return; }
    // e.detail === 0 là chọn bằng bàn phím: không né để ai cũng chơi được
    if (g.left > 0 && e.detail !== 0) { trick(g, card, true); return; }
    card.classList.remove("ghost");
    if (g.multi) {
      // chọn nhiều: chạm lần nữa để bỏ chọn
      calm(g);
      const on = card.classList.toggle("win");
      card.setAttribute("aria-pressed", on);
      if (on) sfx.win();
      onWin(card, cards.filter(c => c.classList.contains("win")));
      if (!on) return;
    } else {
      g.done = true; card.classList.add("win");
      arena.classList.add("done"); skip.hidden = true;
    }
    const r = card.getBoundingClientRect();
    burst(r.x + r.width / 2, r.y + r.height / 2, 25);
    if (!g.multi) { sfx.win(); onWin(card); }
  }));

  arena.addEventListener("click", e => {
    if (g.done || !g.left || e.target.closest(".choice")) return;
    if (++g.misses >= C.missesBeforeMercy) calm(g);
  });

  // Máy tính: né khi con trỏ đến gần (xử lý tối đa 1 lần mỗi khung hình)
  let mouse = null;
  arena.addEventListener("pointermove", e => {
    if (e.pointerType !== "mouse" || g.done) return;
    const queued = mouse; mouse = e;
    if (queued) return;
    requestAnimationFrame(() => {
      const { clientX: x, clientY: y } = mouse; mouse = null;
      const dist = c => {
        const r = c.getBoundingClientRect();
        return Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom));
      };
      const over = cards.find(c => c._blocked && !c._gone && dist(c) === 0);
      if (over) return nope(g, over);
      if (!g.left || performance.now() < g.busyUntil) return;
      const near = cards.find(c => !c._blocked && dist(c) < 14);
      if (near) trick(g, near, false);
    });
  });
}

function trick(g, card, clicked) {
  const now = performance.now();
  if (now < g.busyUntil) return;
  g.busyUntil = now + 800;
  const kind = g.tricks[g.used % g.tricks.length];
  g.used++; g.left--;
  sfx.dodge(); puff(card); react(pick(["😹", "🙀", "😼", "😻"]));
  toast(g.taunts[(g.used - 1) % g.taunts.length]);

  if (kind === "swap" && g.cards.length > 1) swap(g, card);
  else if (kind === "vanish") {
    card.classList.add("ghost");
    later(() => { flee(g, card); }, 350);
    later(() => card.classList.remove("ghost"), 750);
  } else if (kind === "fake") later(() => { flee(g, card); sfx.dodge(); }, clicked ? 120 : 300);
  else flee(g, card);

  if ((g.used === 2) && (current === "place" || current === "food")) chase();
  if (!g.left) {
    g.skip.hidden = true;
    later(() => { if (!g.done) home(g); }, 1600);
  }
}

// Thẻ anh không tích: rê hoặc chạm vào là tan dần, chỗ trống giữ nguyên
function nope(g, card) {
  if (card._gone) return;
  card._gone = true; card.classList.add("gone"); card.setAttribute("aria-disabled", "true");
  puff(card); sfx.dodge(); react("😼"); toast(pick(NOPE));
}

// Mèo bình luận viên & khói bụi
function react(face) {
  const m = $(".mascot"); if (!m) return;
  m.textContent = face; m.classList.remove("jump"); void m.offsetWidth; m.classList.add("jump");
}
function puff(card) {
  const r = card.getBoundingClientRect();
  const p = el("span", "puff", pick(["💨", "🐾", "💦", "✨", "😜"]));
  p.style.left = r.left + r.width / 2 - 18 + "px"; p.style.top = r.top + r.height / 2 - 18 + "px";
  document.body.append(p); setTimeout(() => p.remove(), 800);
}

const offset = c => [c._x || 0, c._y || 0];
function move(c, x, y) { c._x = x; c._y = y; c.style.translate = `${x}px ${y}px`; c.classList.toggle("moved", !!(x || y)); }
function home(g) { g.cards.forEach(c => { if (!c.classList.contains("win")) move(c, 0, 0); }); }
function calm(g) { g.calmed = true; g.left = 0; g.skip.hidden = true; home(g); g.cards.forEach(c => c.classList.remove("ghost")); }

// Chạy đến một chỗ mới, luôn nằm trong khu vực chơi và trong màn hình
function flee(g, card) {
  if (g.done || g.calmed) return;
  g.cards.forEach(c => { if (c !== card) move(c, 0, 0); });
  const a = g.arena.getBoundingClientRect(), r = card.getBoundingClientRect();
  const [ox, oy] = offset(card);
  // vị trí gốc, không phụ thuộc animation đang chạy
  const hx = a.left + card.offsetLeft, hy = a.top + card.offsetTop;
  const w = card.offsetWidth, h = card.offsetHeight, pad = 8;
  const minX = Math.max(a.left, 0) + pad, maxX = Math.min(a.right, document.documentElement.clientWidth) - w - pad;
  let minY = Math.max(a.top, 0) + pad, maxY = Math.min(a.bottom, innerHeight) - h - pad;
  if (maxY < minY) { minY = a.top + pad; maxY = a.bottom - h - pad; }
  let best = [0, 0], far = -1;
  for (let i = 0; i < 12; i++) {
    const x = rand(minX, Math.max(minX, maxX)), y = rand(minY, Math.max(minY, maxY));
    const d = Math.hypot(x - (hx + ox), y - (hy + oy));
    if (d > far) { far = d; best = [x - hx, y - hy]; }
    if (d > Math.min(160, r.width * 1.3)) break;
  }
  move(card, ...best);
}

// Hai thẻ đổi chỗ cho nhau
function swap(g, card) {
  home(g);
  const other = pick(g.cards.filter(c => c !== card && !c._gone));
  if (!other) return flee(g, card);
  const dx = other.offsetLeft - card.offsetLeft, dy = other.offsetTop - card.offsetTop;
  move(card, dx, dy); move(other, -dx, -dy);
}

/* ---------- Lấy danh sách từ Google Sheet (nếu có) ----------
   Tab trống hoặc tải lỗi thì giữ nguyên danh sách trong config.js */
async function loadSheet() {
  if (!C.sendUrl) return;
  try {
    const data = await (await fetch(C.sendUrl, { signal: AbortSignal.timeout(6000) })).json();
    // Có ít nhất 1 dòng được tích thì chỉ các dòng đó chọn được; không tích gì = chọn thoải mái
    const apply = (name, nameCol, set) => {
      const ticks = (data.chon && data.chon[name]) || [];
      const list = (data[name] || []).map((r, i) => ({ r: r.map(x => String(x).trim()), ok: !!ticks[i] }))
        .filter(x => x.r[nameCol]);
      if (!list.length) return;
      const any = list.some(x => x.ok);
      set(list.map(x => ({ r: x.r, ok: any ? x.ok : true })));
    };
    apply("Ngày", 0, l => C.dates.custom = l.map(x => ({ name: x.r[0], ok: x.ok })));
    apply("Giờ", 0, l => C.time.options = l.map(x => ({ name: x.r[0], ok: x.ok })));
    apply("Địa điểm", 1, l => C.place.options = l.map(x => ({ icon: x.r[0], name: x.r[1], ok: x.ok })));
    apply("Quán ăn", 1, l => C.food.options = l.map(x => ({ icon: x.r[0], name: x.r[1], shop: x.r[2] || "", ok: x.ok })));
    apply("Cuối buổi", 1, l => C.ending.options = l.map(x => ({ icon: x.r[0], name: x.r[1], ok: x.ok })));
  } catch (e) { console.warn("Không tải được Sheet, dùng config.js", e); }
}
let ready;

/* ---------- Các màn ---------- */
function show(step) {
  timers.forEach(clearTimeout); timers = [];
  game = null; current = step;
  $("#toast").classList.remove("show");
  const i = STEPS.indexOf(step);
  $("#progress").replaceChildren(...ICONS.map((ic, n) => el("span", n <= i ? "on" : "", ic)));
  const mount = () => {
    const s = el("section", "screen");
    stage.replaceChildren(s); scrollTo(0, 0);
    if (step === "invite") invite(s);
    else if (step === "card") card(s);
    else choose(s, step);
  };
  const old = $(".screen");
  if (old) { old.classList.add("leave"); later(mount, 240); } else mount();
}
const nextStep = () => show(STEPS[STEPS.indexOf(current) + 1]);

function invite(s) {
  s.innerHTML = catSVG();
  s.append(el("h1", "", C.invite.title));
  const arena = el("div", "arena"), row = el("div", "invite-btns");
  const busy = el("button", "choice", C.invite.busy), free = el("button", "choice", C.invite.free);
  row.append(busy, free); arena.append(row); s.append(arena);
  const go = btn => {
    const r = btn.getBoundingClientRect();
    burst(r.x + r.width / 2, r.y, 55, ["❤️", "💕", "💖"]); sfx.win();
    later(() => ready.then(() => { if (current === "invite") nextStep(); }), 900);
  };
  // chỉ nút "busy" né; nút đồng ý bấm là ăn ngay
  createGame(arena, [busy], "invite", C.invite.taunts, () => go(busy), ["flee", "fake", "flee"]);
  const g = game;
  free.onclick = () => { if (g.done) return; g.done = true; g.skip.hidden = true; free.classList.add("win"); go(free); };
}

function weekendDates() {
  if (C.dates.custom.length) return C.dates.custom.map(x => ({ name: x.name || x, value: x.name || x, ok: x.ok }));
  const names = ["Chủ Nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];
  const out = [], d = new Date();
  for (let i = 0; i < 90 && out.length < C.dates.count && C.dates.weekdays.length; i++) {
    d.setDate(d.getDate() + 1);
    if (!C.dates.weekdays.includes(d.getDay())) continue;
    const date = `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}`;
    out.push({ icon: "🗓️", name: names[d.getDay()], sub: date, value: `${names[d.getDay()]}, ${date}` });
  }
  return out;
}

function choose(s, key) {
  const conf = C[key];
  s.append(el("h2", "", conf.title), el("p", "hint", conf.hint), el("div", "mascot", "🐱"));
  const options = key === "day" ? weekendDates()
    : key === "time" ? conf.options.map(x => {
        const t = x.name || x;
        return { name: t, value: t, ok: x.ok, icon: parseInt(t, 10) < 12 ? "🌤️" : "🌇" };
      })
    : conf.options.map(o => ({ ...o, sub: o.shop, value: o.shop ? `${o.name} (${o.shop})` : o.name }));
  const arena = el("div", "arena");
  const grid = el("div", "grid" + (key === "time" ? " three" : key === "place" || key === "food" ? " wide" : ""));
  const cards = options.map(o => {
    const b = el("button", "choice" + (key === "time" ? " big" : ""));
    if (o.icon) b.append(el("span", "ico", o.icon));
    b.append(el("span", "", o.name));
    if (o.sub) b.append(el("small", "", o.sub));
    b._value = o.value;
    b._blocked = o.ok === false;
    return b;
  });
  grid.append(...cards); arena.append(grid); s.append(arena);
  const tricks = {
    day:    ["flee", "vanish"],
    time:   ["swap", "flee", "fake"],
    place:  ["flee", "swap", "fake", "vanish"],
    food:   ["fake", "vanish", "swap", "flee"],
    ending: ["swap", "fake", "flee"]
  }[key];
  const multi = (C.multi || ["place"]).includes(key);
  if (multi) s.querySelector(".hint").textContent += " (chọn được nhiều chỗ đó!)";
  let result, next;
  createGame(arena, cards, key, conf.taunts, (chosen, all) => {
    const list = all || [chosen];
    answers[key] = list.map(c => c._value).join(", ");
    react(list.length ? "🥳" : "🐱");
    if (list.includes(chosen)) toast(conf.win);
    if (!next) {
      cards.forEach(c => { if (c !== chosen) move(c, 0, 0); });
      if (key === "time") {
        const o = el("div", "overlay"); o.append(el("div", "clock", "⏰")); s.append(o);
        sfx.tick(); later(() => o.remove(), 1300);
      }
      result = el("p", "hint");
      next = el("button", "next", "Đi tiếp thôi →");
      next.onclick = () => { next.disabled = true; game.done = true; nextStep(); };
      s.append(result, next);
      later(() => next.scrollIntoView({ behavior: "smooth", block: "nearest" }), 100);
    }
    result.textContent = list.length ? `✔ ${answers[key]}` : "Chọn ít nhất một chỗ nha";
    next.hidden = !list.length;
  }, tricks, multi);

  // Thỉnh thoảng hai thẻ tự đổi chỗ (chỉ khi còn thử thách)
  if (key === "place") {
    const g = game;
    const idle = () => later(() => {
      if (g.done || !g.left || g.cards.filter(c => !c._gone).length < 2) return;
      if (performance.now() > g.busyUntil) { g.busyUntil = performance.now() + 500; const free = g.cards.filter(c => !c._gone); swap(g, pick(free)); later(() => { if (!g.done) home(g); }, 1400); }
      idle();
    }, 3500);
    idle();
  }
}

function card(s) {
  const box = el("div", "envelope"), t = el("article", "ticket");
  t.append(el("h2", "", C.card.title));
  const dl = el("dl");
  [["📅 Ngày hẹn", answers.day], ["⏰ Xuất phát", answers.time], ["📍 Đi chơi", answers.place], ["🍜 Ăn uống", answers.food], ["🌙 Cuối buổi", answers.ending]]
    .forEach(([k, v]) => { const d = el("div"); d.append(el("dt", "", k), el("dd", "", v)); dl.append(d); });
  t.append(dl); box.append(t);
  const party = el("div", "party");
  ["🐱", "🎉", "🐭", "🥳"].forEach(x => party.append(el("span", "", x)));
  const row = el("div", "row"), yes = el("button", "main-btn", C.card.agree), again = el("button", "main-btn alt", C.card.restart);
  row.append(yes, again); s.append(party, box, row);
  again.onclick = restart;
  const notice = el("p", "hint", C.card.notice);
  if (C.sendUrl) row.before(notice);
  const fireworks = n => { for (let i = 0; i < n; i++) later(() => { burst(rand(.15, .85) * innerWidth, rand(.1, .5) * innerHeight, 45, null); tone(rand(150, 300), .2, 0, "triangle", 60); }, i * 450); };
  fireworks(6); sfx.win(); chase();
  later(() => burst(innerWidth / 2, innerHeight * .8, 35, ["❤️", "💕"]), 700);

  yes.onclick = () => {
    yes.remove(); sfx.win(); fireworks(8); chase();
    burst(innerWidth / 2, innerHeight / 2, 80, ["❤️", "💖", "💕"]);
    const msg = el("p", "final", C.card.final), send = el("button", "main-btn", C.card.send);
    send.onclick = async () => {
      const text = `Em chốt lịch hẹn rồi nè 💌\n📅 ${answers.day}\n⏰ ${answers.time}\n📍 ${answers.place}\n🍜 ${answers.food}\n🌙 ${answers.ending}`;
      try {
        if (navigator.share) await navigator.share({ text });
        else { await navigator.clipboard.writeText(text); toast("Đã chép! Dán vào tin nhắn gửi anh nhé 💌"); }
      } catch (e) {
        if (e.name !== "AbortError") toast("Chưa gửi được, em chụp màn hình gửi anh nha 📸");
      }
    };
    row.before(msg);
    if (C.sendUrl) deliver(notice, row, send);
    else row.prepend(send);
    later(() => row.scrollIntoView({ behavior: "smooth", block: "nearest" }), 100);
  };
}

// Tự gửi lựa chọn đến Google Sheet + email; lỗi thì cho thử lại hoặc gửi tay
async function deliver(status, row, manual) {
  status.textContent = C.card.sending;
  const data = { ...answers };
  try {
    const res = await fetch(C.sendUrl, { method: "POST", body: JSON.stringify(data), signal: AbortSignal.timeout(20000) });
    if ((await res.text()).trim() !== "ok") throw new Error("bad reply");
    status.textContent = C.card.sent;
  } catch (e) {
    status.textContent = C.card.failed;
    row.prepend(manual);
  }
}

function restart() { answers = {}; parts = []; show("invite"); }

$("#easyBtn").onclick = e => {
  easy = !easy;
  e.currentTarget.setAttribute("aria-pressed", easy);
  if (game && !game.done) {
    if (easy) calm(game);
    else { game.calmed = false; game.left = Math.max(0, game.total - game.used); game.skip.hidden = !game.left; }
  }
  toast(easy ? "Chế độ dễ: không ai chạy nữa 🐢" : "Mèo vờn chuột trở lại 😼");
};
// Xoay máy / đổi cỡ cửa sổ: kéo thẻ về chỗ cũ để không lọt ra ngoài
addEventListener("resize", () => { if (game && !game.done) home(game); });

ready = loadSheet();
show("invite");
})();
