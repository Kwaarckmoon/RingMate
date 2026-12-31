// RingMate 1.5.0 - ringmate-tyres - Your Nordschleife Co-Driver (Assetto Corsa EVO)
// (c) 2026 Kwaarckmoon. Free to use. Please do not re-upload, share modified versions or sell.
// License: https://github.com/Kwaarckmoon/RingMate/blob/main/LICENSE
// Official: https://github.com/Kwaarckmoon/RingMate
// Unofficial fan project, not affiliated with KUNOS Simulazioni.
(function() {
 "use strict";
 let _lg = "en", _lt = 0;
 function _L(en, de) {
  const n = Date.now();
  if (n - _lt > 3e3) {
   _lt = n;
   try {
    _lg = ACEUIAppLoader.app("ringmate-hud").recall("lang", "en");
   } catch (e) {}
  }
  return _lg === "de" ? de : en;
 }
 (function() {
  if (window.__rmSave) return;
  const S = window.__rmSave = {
   t: 0,
   l: 0,
   n: 0,
   ms: 0,
   e: 0
  };
  setInterval(() => {
   if (S.e > 3) return;
   try {
    const H = window.HUD, P = ACEUIAppLoader.persist;
    if (!H || !P || typeof H.elementModified !== "function" || typeof P.writeStore !== "function") return;
    if (!H.__rmSave) {
     const o = H.elementModified;
     H.elementModified = function(id, d) {
      try {
       if (/^hud_ringmate/.test(id) && !/\.(ztab|zlin|zideal|zord|ztop|sort|slot|tab|day|welt)$/.test(id)) {
        const r = P.readHud ? P.readHud(id) : null;
        if (!r || JSON.stringify(r) !== JSON.stringify(d)) S.t = Date.now();
       }
      } catch (e) {
       S.t = Date.now();
      }
      return o.apply(this, arguments);
     };
     H.__rmSave = 1;
    }
    const n = Date.now(), c = window.ModelCurrentCar, fast = !!c && c.display_speed_kmh > 15;
    if (!S.t || n - S.l < (fast ? 3e4 : 2e3) || n - S.t < 2500 && n - S.l < 6e4) return;
    const k = H.storageKey, D = H.StoredData, old = typeof k === "string" && k ? P.readStore(k) : null, cnt = d => {
     let z = 0;
     for (const a in d.layouts) z += Object.keys(d.layouts[a].elements || {}).length;
     return z;
    };
    S.t = 0;
    if (!old || !old.layouts || !D || !D.layouts || cnt(D) < cnt(old)) return;
    const a = performance.now();
    P.writeStore(k, D);
    S.l = n;
    S.n++;
    S.ms = performance.now() - a;
   } catch (e) {
    S.e++;
   }
  }, 1e3);
 })();
 const me = ACEUIAppLoader.app("ringmate-tyres");
 const log = m => {
  if (window.RM_DEBUG || /^(Error|Light|High beam|Indicator|Lap |New reference|Finish line|Wrong-way|Slow car|v\d)/.test(m)) {
   try {
    console.log("[RingMate Tyres] " + m);
   } catch (e) {}
  }
 };
 const num = v => typeof v === "number" && isFinite(v) ? v : null;
 function own(c) {
  if (!c) return false;
  const p = c.is_player_car;
  if (p === false || p === 0) return false;
  const f = v => v === undefined || v === null || v === -1 ? "" : String(v).trim(), mine = f(c.player_car_id), cam = f(c.focused_car_id);
  return mine && cam ? mine === cam : !!p;
 }
 function txt(el, v) {
  if (!el) return;
  const t = "" + v;
  if (t !== el.textContent) el.textContent = t;
 }
 function mover(me, root, dx, dy) {
  const r = (k, d) => {
   const v = me.recall(k, d);
   return typeof v === "number" && isFinite(v) ? v : d;
  };
  const m = {};
  m.apply = () => {
   const x = r("x", dx), y = r("y", dy), z = r("z", 1);
   root.style.left = x + "%";
   root.style.top = y + "%";
   root.style.transformOrigin = "0 0";
   root.style.transform = z === 1 ? "" : "scale(" + z + ")";
  };
  m.zoom = d => {
   const z = Math.round(Math.max(.5, Math.min(2, r("z", 1) + d * .1)) * 10) / 10;
   me.remember("z", z);
   m.apply();
  };
  let drag = null;
  const nod = t => {
   while (t && t !== root) {
    if (t.hasAttribute && t.hasAttribute("data-nodrag")) return true;
    t = t.parentElement;
   }
   return false;
  };
  const hit = (hx, hy) => {
   try {
    const a = document.getElementById("rm-gv"), b = document.getElementById("rm-gh");
    if (a) a.style.backgroundColor = hx ? "rgba(60,255,110,1)" : "rgba(255,60,60,.85)";
    if (b) b.style.backgroundColor = hy ? "rgba(60,255,110,1)" : "rgba(255,60,60,.85)";
   } catch (e) {}
  };
  const mv = e => {
   if (!drag) return;
   const W = window.innerWidth || 1, H = window.innerHeight || 1;
   let x = Math.max(-5, Math.min(98, drag.sx + (e.clientX - drag.cx) / W * 100)), y = Math.max(-5, Math.min(98, drag.sy + (e.clientY - drag.cy) / H * 100)), hx = 0, hy = 0;
   if (window.RMHUD_SNAP) {
    try {
     const b = root.getBoundingClientRect(), bw = b.width / W * 100, bh = b.height / H * 100;
     if (Math.abs(x + bw / 2 - 50) < 1800 / W) {
      x = 50 - bw / 2;
      hx = 1;
     }
     if (Math.abs(y + bh / 2 - 50) < 1800 / H) {
      y = 50 - bh / 2;
      hy = 1;
     }
    } catch (er) {}
   }
   drag.x = x;
   drag.y = y;
   root.style.left = x + "%";
   root.style.top = y + "%";
   hit(hx, hy);
  };
  const up = () => {
   if (!drag) return;
   hit(0, 0);
   me.remember("x", Math.round(drag.x * 100) / 100);
   me.remember("y", Math.round(drag.y * 100) / 100);
   drag = null;
   document.removeEventListener("mousemove", mv);
   document.removeEventListener("mouseup", up);
  };
  root.addEventListener("mousedown", e => {
   if (e.button !== 0 || nod(e.target)) return;
   drag = {
    cx: e.clientX,
    cy: e.clientY,
    sx: r("x", dx),
    sy: r("y", dy),
    x: r("x", dx),
    y: r("y", dy)
   };
   document.addEventListener("mousemove", mv);
   document.addEventListener("mouseup", up);
   e.preventDefault();
  });
  m.stop = () => {
   up();
  };
  m.apply();
  return m;
 }
 const COLS = [ "#3d8bff", "#2fd3c0", "#2fd36b", "#ffd23f", "#ff8a3d", "#ff4a5f" ];
 const WIN = {
  wet: [ 35, 50, 77, 79, 85 ],
  slick: [ 55, 70, 100, 105, 112 ],
  street: [ 40, 60, 95, 102, 110 ]
 };
 function kind(cmp) {
  const u = String(cmp || "").toUpperCase();
  if (/WET|RAIN|INTER|^W|^I/.test(u)) return "wet";
  if (/SLICK|SOFT|MEDIUM|HARD|^S$|^M$|^H$|^S\b|^M\b|^H\b/.test(u)) return "slick";
  return "street";
 }
 function tcol(c, k) {
  const t = num(c);
  if (t === null || t <= 0) return "#262d35";
  const w = WIN[k] || WIN.street;
  if (t < w[0]) return COLS[0];
  if (t < w[1]) return COLS[1];
  if (t <= w[2]) return COLS[2];
  if (t <= w[3]) return COLS[3];
  if (t <= w[4]) return COLS[4];
  return COLS[5];
 }
 const CMP = {
  S: "#ff4a5f",
  SOFT: "#ff4a5f",
  M: "#ffd23f",
  MEDIUM: "#ffd23f",
  H: "#eef1f4",
  HARD: "#eef1f4",
  I: "#2fd36b",
  INTER: "#2fd36b",
  W: "#3d8bff",
  WET: "#3d8bff"
 };
 function style() {
  try {
   const d = window.RMHUD && window.RMHUD["ringmate-dash"];
   if (d) return d.get().style === "f1" ? "f1" : "gt3";
  } catch (e) {}
  return me.recall("style", "gt3") === "f1" ? "f1" : "gt3";
 }
 let dumped = false, s = null;
 const SPIN = 6, SL = {
  max: {
   lf: 0,
   rf: 0,
   lr: 0,
   rr: 0
  },
  lk: 0,
  sp: 0,
  h: [ 0, 0, 0, 0 ],
  at: Date.now()
 };
 const W = [ "lf", "rf", "lr", "rr" ];
 function attach(root) {
  if (s && !s.closed && s.root === root) return s;
  s = {
   root: root,
   closed: false
  };
  let g = "";
  W.forEach(w => {
   g += '<div class="jt-t jt-' + w + '"><div class="jt-bw"><span class="jt-bi"><span class="jt-bc"></span></span><span class="jt-br">--</span></div><div class="jt-sw"><div class="jt-s"><div class="jt-z l"></div><div class="jt-z c"></div><div class="jt-z r"></div></div><div class="jt-fx"></div></div><div class="jt-v">--</div><div class="jt-p">--</div></div>';
  });
  root.innerHTML = '<div class="jt gt3"><div class="jt-tb"><button type="button" class="jt-b jt-mi" data-nodrag>-</button><button type="button" class="jt-b jt-pl" data-nodrag>+</button></div>' + '<div class="jt-h"><span>' + _L("TYRES", "REIFEN") + '</span><span class="jt-cmp">-</span></div><div class="jt-g">' + g + "</div></div>";
  const q = x => root.querySelector(x);
  s.box = q(".jt");
  s.cmp = q(".jt-cmp");
  s.t = {};
  W.forEach(w => {
   const e = q(".jt-" + w);
   s.t[w] = {
    el: e,
    ev: 0,
    ek: "",
    l: e.querySelector(".l"),
    c: e.querySelector(".c"),
    r: e.querySelector(".r"),
    v: e.querySelector(".jt-v"),
    p: e.querySelector(".jt-p"),
    br: e.querySelector(".jt-br"),
    bi: e.querySelector(".jt-bi"),
    bc: e.querySelector(".jt-bc")
   };
  });
  s.mv = mover(me, root, 62, 74);
  q(".jt-mi").onclick = () => s.mv.zoom(-1);
  q(".jt-pl").onclick = () => s.mv.zoom(1);
  s.timer = setInterval(tick, 100);
  return s;
 }
 function detach(x) {
  if (!x) return;
  x.closed = true;
  clearInterval(x.timer);
  try {
   x.mv && x.mv.stop();
  } catch (e) {}
  if (x.root) x.root.innerHTML = "";
  if (s === x) s = null;
 }
 function bg(el, c) {
  if (el.style.backgroundColor !== c) el.style.backgroundColor = c;
 }
 function tick() {
  if (!s || s.closed) return;
  try {
   const st = style();
   const cl = "jt " + st;
   if (s.box.className !== cl) s.box.className = cl;
   const src = window.ModelCurrentCar, mine = own(src), c = mine ? src : {};
   const pc = v => {
    v = num(v);
    return v === null ? 0 : v > 1.5 ? v / 100 : v;
   }, gas = pc(c.gas_percent), brk = pc(c.brake_percent);
   W.forEach(w => {
    const d = c["tyre_" + w] || {}, t = s.t[w];
    const kd = kind(w === "lr" || w === "rr" ? d.tyre_compound_rear || d.tyre_compound_front : d.tyre_compound_front);
    const core0 = num(d.tyre_temperature_c), zl = num(d.tyre_temperature_left), zc = num(d.tyre_temperature_center), zr = num(d.tyre_temperature_right);
    if (core0 === null || zl === null || zc === null || zr === null || core0 <= 0) {
     bg(t.l, tcol(null, kd));
     bg(t.c, tcol(null, kd));
     bg(t.r, tcol(null, kd));
    } else {
     const e = t.ema || (t.ema = {
      l: zl,
      c: zc,
      r: zr
     });
     const A = .06;
     e.l += (zl - e.l) * A;
     e.c += (zc - e.c) * A;
     e.r += (zr - e.r) * A;
     const m = (e.l + e.c + e.r) / 3;
     bg(t.l, tcol(core0 + (e.l - m), kd));
     bg(t.c, tcol(core0 + (e.c - m), kd));
     bg(t.r, tcol(core0 + (e.r - m), kd));
    }
    if (t.v.style.color !== "#ffffff") t.v.style.color = "#ffffff";
    const core = num(d.tyre_temperature_c);
    txt(t.v, core === null ? "--" : Math.round(core) + "°");
    const p = num(d.tyre_pression);
    txt(t.p, p === null || p <= 0 ? "--" : p < 6 ? p.toFixed(2) + " bar" : p.toFixed(1) + " psi");
    const b = num(d.brake_temperature_c);
    txt(t.br, b === null || b <= 0 ? "--" : Math.round(b) + "°");
    const bc = b === null || b <= 0 ? "#8d97a2" : b < 150 ? "#5aa9ff" : b <= 650 ? "#c7ced6" : b <= 800 ? "#ffb340" : "#ff4a5f";
    if (t.br.style.color !== bc) {
     t.br.style.color = bc;
     t.bi.style.borderColor = bc;
     t.bc.style.backgroundColor = bc;
    }
    const sl = num(d.slip), nowT = Date.now();
    if (sl !== null && sl > SL.max[w]) SL.max[w] = sl;
    if (sl !== null && gas > .5) {
     if (sl > 2) SL.h[0]++;
     if (sl > 4) SL.h[1]++;
     if (sl > 6) SL.h[2]++;
     if (sl > 10) SL.h[3]++;
    }
    let ev = "";
    if (d.lock === true || d.lock === 1) ev = "lk"; else if (sl !== null && sl > SPIN && gas > .5 && brk < .05) ev = "sp";
    if (ev) {
     t.ev = nowT;
     t.ek = ev;
     if (ev === "lk") SL.lk++; else SL.sp++;
    }
    const k2 = "jt-t jt-" + w + (t.ek ? " c-" + t.ek : "") + (nowT - t.ev < 120 ? " fl" : "");
    if (t.el.className !== k2) t.el.className = k2;
   });
   const f = c.tyre_lf || {};
   const cmp = String(f.tyre_compound_front || "").trim();
   txt(s.cmp, cmp ? cmp.slice(0, st === "f1" ? 1 : 6).toUpperCase() : "-");
   const cc = CMP[cmp.toUpperCase()] || CMP[cmp.slice(0, 1).toUpperCase()] || "#8d97a2";
   if (s.cmp.style.borderColor !== cc) s.cmp.style.borderColor = cc;
  } catch (err) {
   log("Error: " + err);
  }
 }
 window.RMHUD = window.RMHUD || {};
 window.RMHUD["ringmate-tyres"] = {
  get: () => ({
   x: me.recall("x", 62),
   y: me.recall("y", 74),
   z: me.recall("z", 1)
  }),
  set: o => {
   if (!o) return;
   [ "x", "y", "z" ].forEach(k => {
    if (o[k] !== undefined && o[k] !== null) me.remember(k, o[k]);
   });
   if (s && !s.closed) s.mv.apply();
  }
 };
 const HELP = {
  bar: ".jt-tb",
  last: "",
  t: [ "RingMate - Reifen", "RingMate - Tyres" ],
  r: [ [ "Farbe", "Colour", "Blau ist zu kalt, Grün passt, Gelb bis Rot ist zu heiß. Passt sich an Slicks, Regen- und Straßenreifen an.", "Blue is too cold, green is good, yellow to red is too hot. Adapts to slicks, wets and road tyres." ], [ "Zahlen", "Numbers", "Temperatur im Reifenkern, darunter der Druck. Neben dem Scheiben-Symbol steht die Bremstemperatur.", "Core temperature, tyre pressure below. Next to the disc symbol is the brake temperature." ], [ "Aufblitzen", "Flash", "Das Rad blockiert oder dreht durch.", "The wheel locks up or spins." ], [ "Gespeichert", "Saved", "Nur Platz und Größe.", "Only position and size." ] ]
 };
 function rmHelp(root, CF) {
  try {
   const HP = CF || HELP;
   const bar = root.querySelector(HP.bar);
   if (!bar || bar.querySelector(".rmq")) return;
   const q = document.createElement("div");
   q.className = "rmq";
   q.setAttribute("data-nodrag", "");
   q.textContent = "?";
   if (HP.last && bar.querySelector(HP.last)) bar.insertBefore(q, bar.querySelector(HP.last)); else bar.appendChild(q);
   const hide = () => {
    const b = document.getElementById("rm-help");
    if (b) b.style.display = "none";
   };
   const show = () => {
    let b = document.getElementById("rm-help");
    if (!b) {
     b = document.createElement("div");
     b.id = "rm-help";
     document.body.appendChild(b);
    }
    const k = _lg === "de" ? 0 : 1;
    _L("", "");
    b.innerHTML = '<div class="rmh-t">' + HP.t[k] + "</div>" + HP.r.map(r => '<div class="rmh-r"><div class="rmh-k">' + r[k] + '</div><div class="rmh-v">' + r[k + 2] + "</div></div>").join("");
    b.style.display = "block";
    const place = () => {
     if (b.style.display !== "block") return;
     const W = window.innerWidth, H = window.innerHeight, r = q.getBoundingClientRect(), w = Math.max(b.offsetWidth, Math.ceil(H * .37)), h = b.offsetHeight > 20 ? b.offsetHeight : Math.round(H * (.03 + .067 * HP.r.length)), g = Math.round(H * .008);
     const o = [].slice.call(root.querySelectorAll("*")).concat(root).map(e => e.getBoundingClientRect()).filter(e => e.width > 8 && e.height > 8), R = [ Math.min.apply(null, o.map(e => e.left)), Math.min.apply(null, o.map(e => e.top)), Math.max.apply(null, o.map(e => e.right)), Math.max.apply(null, o.map(e => e.bottom)) ];
     let x, y = Math.max(g, Math.min(H - h - g, R[1]));
     if (R[2] + g + w < W - g) x = R[2] + g; else if (R[0] - g - w > g) x = R[0] - g - w; else {
      x = Math.max(g, Math.min(W - w - g, r.left + r.width / 2 - w / 2));
      y = r.bottom + g;
      if (y + h > H - g) y = Math.max(g, r.top - h - g);
     }
     b.style.left = Math.round(x) + "px";
     b.style.top = Math.round(y) + "px";
    };
    place();
    setTimeout(place, 40);
    setTimeout(place, 150);
   };
   q.addEventListener("mouseenter", show);
   q.addEventListener("mouseleave", hide);
   root.addEventListener("mouseleave", hide);
  } catch (e) {
   log("Error: help " + e);
  }
 }
 function rmFont(el, id) {
  let n = 0;
  const iv = setInterval(() => {
   if (++n > 20 || !el || !el.isConnected && n > 3) {
    clearInterval(iv);
    return;
   }
   try {
    const f = window.getComputedStyle(el).fontFamily;
    if (!f) return;
    clearInterval(iv);
    const k = "rm-font-" + id;
    if (document.getElementById(k)) return;
    const s = document.createElement("style");
    s.id = k;
    s.textContent = "#" + id + " button" + (id === "ringmate-hud" ? ",#rm-chatbar button" : "") + "{font-family:" + f + " !important;}";
    (document.head || document.body).appendChild(s);
   } catch (e) {
    clearInterval(iv);
   }
  }, 300);
 }
 me.mount(r => {
  rmFont(r, "ringmate-tyres");
  _L("", "");
  const h = {
   r: r,
   x: attach(r),
   lg: _lg
  };
  rmHelp(r);
  h.t = setInterval(() => {
   try {
    _L("", "");
    if (_lg !== h.lg) {
     h.lg = _lg;
     const b = document.getElementById("rm-help");
     if (b) b.style.display = "none";
     detach(h.x);
     h.x = attach(r);
     rmHelp(r);
    }
   } catch (e) {
    log("Error: " + e);
   }
  }, 1e3);
  return h;
 }, h => {
  if (!h) return;
  clearInterval(h.t);
  detach(h.x);
 });
 log("v1.5.0 loaded");
})();
