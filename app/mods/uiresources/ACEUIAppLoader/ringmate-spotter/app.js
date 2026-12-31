// RingMate 1.5.0 - ringmate-spotter - Your Nordschleife Co-Driver (Assetto Corsa EVO)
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
 const me = ACEUIAppLoader.app("ringmate-spotter");
 const log = m => {
  if (window.RM_DEBUG || /^(Error|Light|High beam|Indicator|Lap |New reference|Finish line|Wrong-way|Slow car|v\d)/.test(m)) {
   try {
    console.log("[RingMate Spotter] " + m);
   } catch (e) {}
  }
 };
 const num = v => typeof v === "number" && isFinite(v) ? v : null;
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
 function enableModels() {
  const M = (window.ksUI || {}).Models, off = M && M.Disabled;
  if (!off || !off.length) return;
  for (const n of [ "ModelUIRadarState", "ModelUIFreeRoamCars" ]) if (off.indexOf(n) >= 0) {
   try {
    M.enable(n);
   } catch (e) {}
  }
 }
 const r = (k, d) => {
  const v = me.recall(k, d);
  return typeof v === "number" && isFinite(v) ? v : d;
 };
 let s = null;
 const _o = {};
 function opt(k) {
  const n = Date.now(), c = _o[k];
  if (c && n - c.t < 1e3) return c.v;
  let v = true;
  try {
   v = ACEUIAppLoader.app("ringmate-hud").recall(k, 1) !== 0;
  } catch (e) {}
  _o[k] = {
   t: n,
   v: v
  };
  return v;
 }
 const SIDE_LONG = 5, NEAR_LONG = 8, MAX_LAT = 5, MIN_LAT = .8;
 function applyWidth() {
  if (!s) return;
  const w = r("w", 30);
  s.box.style.width = w + "vw";
  txt(s.wl, Math.round(w));
  const au = r("auto", 0) === 1;
  s.box.className = au ? "js js-auto" : "js";
  txt(s.au, au ? _L("Only with car", "Nur bei Auto") : _L("Always on", "Immer an"));
 }
 function txt(el, v) {
  if (!el) return;
  const t = "" + v;
  if (t !== el.textContent) el.textContent = t;
 }
 function setBar(el, st) {
  const c = "js-box " + (el === s.L ? "js-l" : "js-r") + (st ? " " + st : "");
  if (el.className !== c) el.className = c;
 }
 function tick() {
  if (!s || s.closed) return;
  try {
   enableModels();
   const rs = window.ModelUIRadarState, a = rs && rs.opponents_data;
   let L = "", R = "";
   if (a && typeof a.length === "number") {
    for (let i = 0; i < a.length; i++) {
     const o = a[i];
     if (!o) continue;
     const ry = num(o.relative_dist_y), rx = num(o.relative_dist_x);
     if (ry === null || rx === null) continue;
     const x = -ry, y = -rx;
     const ax = Math.abs(x), ay = Math.abs(y);
     if (ax < MIN_LAT || ax > MAX_LAT) continue;
     const st = ay <= SIDE_LONG ? "side" : ay <= NEAR_LONG ? "near" : "";
     if (!st) continue;
     if (x < 0) {
      if (L !== "side") L = st;
     } else {
      if (R !== "side") R = st;
     }
    }
   }
   const bs = opt("blindspot");
   s.box.classList.toggle("js-nb", !bs);
   setBar(s.L, bs ? L : "");
   setBar(s.R, bs ? R : "");
  } catch (err) {
   log("Error: " + err);
  }
 }
 const GH = {
  paths: null,
  at: 0,
  h: {},
  my: null,
  show: null,
  test: 0,
  logId: ""
 };
 const SL = {
  show: null,
  test: 0,
  logId: "",
  logAt: 0
 }, S_LAT = 7, S_MAX = 8.5, S_ME = 14, S_GH = 25e3, S_T = 6, S_KEEP = 8.5, S_DIST = 600, S_STAND = 3e3, S_RESP = 4e3, S_NEAR = 3.5;
 const sOpt = () => opt("slowcar");
 const G_LAT = 12, G_ME = 25, G_SPD = 11, G_MAX = 900;
 function gLoop(p) {
  const z = p[p.length - 1], a = p[0], d = Math.hypot(a[0] - z[0], a[1] - z[1]);
  if (d < 5 || d > 2500) return p;
  const r = p.slice(), n = Math.ceil(d / 50);
  for (let i = 1; i < n; i++) r.push([ z[0] + (a[0] - z[0]) * i / n, z[1] + (a[1] - z[1]) * i / n ]);
  let L = 0;
  for (let i = 0; i < p.length && L < 1e3; i++) {
   if (i) L += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
   r.push(p[i]);
  }
  return r;
 }
 function gPaths(now) {
  if (GH.paths && now - GH.at < 1e4) return GH.paths;
  GH.at = now;
  const n = window.RMTRACK ? window.RMTRACK() : [];
  GH.paths = n.map(p => {
   let l0 = 0;
   for (let i = 1; i < p.length; i++) l0 += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
   const l1 = l0 + Math.hypot(p[0][0] - p[p.length - 1][0], p[0][1] - p[p.length - 1][1]);
   p = gLoop(p);
   const c = [ 0 ];
   for (let i = 1; i < p.length; i++) c.push(c[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
   return {
    p: p,
    c: c,
    l0: l0,
    l1: l1
   };
  });
  if (GH.n !== n.length) {
   GH.n = n.length;
   log("Geisterfahrer-Warnung: " + (n.length ? n.length + " Strecke(n) bekannt" : "noch keine Strecke, erst eine Runde fahren"));
  }
  return GH.paths;
 }
 function gProj(T, x, y, s0, s1) {
  const p = T.p, c = T.c;
  let b = null;
  for (let i = 0; i < p.length - 1; i++) {
   if (s0 !== undefined && (c[i + 1] < s0 || c[i] > s1)) continue;
   const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay, L = dx * dx + dy * dy;
   if (!L) continue;
   let t = ((x - ax) * dx + (y - ay) * dy) / L;
   t = t < 0 ? 0 : t > 1 ? 1 : t;
   const d = Math.hypot(ax + t * dx - x, ay + t * dy - y);
   if (!b || d < b.d) {
    const l = Math.sqrt(L);
    b = {
     d: d,
     s: c[i] + t * l,
     tx: dx / l,
     ty: dy / l
    };
   }
  }
  return b;
 }
 function gVel(id, x, y, now) {
  let h = GH.h[id];
  if (!h) {
   GH.h[id] = {
    x: x,
    y: y,
    t: now,
    seen: now,
    vx: 0,
    vy: 0,
    n: 0,
    g: 0,
    sl: 0,
    iv: .7,
    dec: 0,
    tp: now
   };
   return GH.h[id];
  }
  h.seen = now;
  const d = Math.hypot(x - h.x, y - h.y), dt = (now - h.t) / 1e3;
  if (d > .05 && dt >= .15) {
   const v = d / dt;
   const jump = v >= 95 || h.av < 15 && v > h.av + 25 || dt > Math.max(.8, h.iv * 3) && d > 3;
   if (h.gh && !jump && Math.hypot(x - h.gx, y - h.gy) > 1.5) h.gh = false;
   if (!jump && dt < 3) {
    h.vx = (x - h.x) / dt;
    h.vy = (y - h.y) / dt;
    h.n++;
    h.fresh = true;
    h.iv = h.iv * .7 + dt * .3;
    if (h.n > 1 && v < h.av * .8) h.dec = now;
    h.av = h.n < 2 ? v : h.av * .4 + v * .6;
    h.sl = h.av < S_MAX ? h.sl + 1 : 0;
    if (h.sl === 1) h.st = now;
   } else {
    h.n = 0;
    h.g = 0;
    h.sl = 0;
    h.dec = 0;
    h.av = undefined;
    if (jump) {
     h.gh = true;
     h.gt = now;
     h.gx = x;
     h.gy = y;
     h.tp = 0;
    }
   }
   h.x = x;
   h.y = y;
   h.t = now;
  } else if (dt > 2) {
   h.vx = h.vy = 0;
   h.n = 0;
   h.g = 0;
  }
  return h;
 }
 const yes = v => v === true || v === 1;
 function slowCar(T, m, mh, o, h, now) {
  if (!sOpt() || Math.hypot(o.x - mh.x, o.y - mh.y) > S_DIST) return null;
  const keep = SL.show && SL.show.id === o.id, v = mh.vx * m.tx + mh.vy * m.ty;
  if (v < (keep ? S_ME / 2 : S_ME)) return null;
  if (h.gh && now - h.gt < S_GH || now - h.tp < S_RESP) return null;
  const still = now - h.t > Math.max(h.av < 15 || h.t - h.dec < 3e3 ? 1200 : S_STAND, h.iv * 4e3);
  if (!still && (h.sl < 3 || now - h.st < 1e3) && !(keep && h.av < 16)) return null;
  const g = gProj(T, o.x, o.y, m.s - 20, m.s + S_DIST + 50);
  if (!g || g.d > S_LAT || g.s <= m.s + 4) return null;
  if (g.s > T.l0 && g.s < T.l1) return null;
  const al = still ? 0 : (h.vx * g.tx + h.vy * g.ty < 0 ? -1 : 1) * h.av;
  if (al < -3) return null;
  const d = g.s - m.s - v * Math.min(.5, (now - mh.t) / 1e3), t = d / Math.max(1, v - al);
  if (d <= 0 || t > (keep ? S_KEEP : S_T) || !keep && t < 1) return null;
  if (!keep && t > S_NEAR && Math.max(now - h.t, h.sl ? now - h.st : 0) < S_STAND) return null;
  return {
   d: d,
   t: t,
   id: o.id,
   v: al * 3.6,
   me: v * 3.6,
   still: now - h.t >= S_STAND
  };
 }
 function ghostTick() {
  if (!s || s.closed) return;
  const now = Date.now();
  let best = null, slow = null;
  try {
   const fc = window.ModelUIFreeRoamCars, P = fc && fc.positions, D = fc && fc.details || [], paths = gPaths(now);
   if (P && P.length && paths.length) {
    let mine = null;
    const oth = [];
    for (let i = 0; i < P.length; i++) {
     const q = P[i];
     if (!q) continue;
     const x = num(q.coord_x), y = num(q.coord_y);
     if (x === null || y === null || x === 0 && y === 0) continue;
     const d = D[i];
     if (!mine && (yes(q.is_player) || d && yes(d.is_player))) mine = {
      x: x,
      y: y
     }; else oth.push({
      x: x,
      y: y,
      id: d ? d.car_number + "|" + d.player_name : "slot" + i,
      name: d ? d.player_name : "?"
     });
    }
    if (mine) {
     const mh = gVel("me", mine.x, mine.y, now);
     for (const T of paths) {
      const m = gProj(T, mine.x, mine.y);
      if (!m || m.d > G_ME) continue;
      if (mh.vx * m.tx + mh.vy * m.ty < 5) break;
      for (const o of oth) {
       const h = gVel(o.id, o.x, o.y, now);
       const sl = slowCar(T, m, mh, o, h, now);
       if (sl && (!slow || sl.d < slow.d)) slow = sl;
       if (Math.hypot(o.x - mine.x, o.y - mine.y) > G_MAX || h.n < 1) continue;
       const g = gProj(T, o.x, o.y, m.s - 20, m.s + G_MAX);
       if (!g || g.d > G_LAT || g.s <= m.s) {
        h.g = 0;
        continue;
       }
       const al = h.vx * g.tx + h.vy * g.ty, sp = Math.hypot(h.vx, h.vy);
       if (h.fresh) {
        h.fresh = false;
        h.g = al < -G_SPD && al < -.8 * sp ? h.g + 1 : 0;
       }
       if (h.g < 2) continue;
       const dist = g.s - m.s - -al * Math.min(1, (now - h.t) / 1e3);
       if (dist <= 0) continue;
       if (!best || dist < best.d) best = {
        d: dist,
        name: o.name,
        v: -al * 3.6
       };
      }
      break;
     }
    }
    for (const k in GH.h) if (now - GH.h[k].seen > 8e3) delete GH.h[k];
   }
  } catch (e) {
   if (!GH.err) {
    GH.err = 1;
    log("Geist Fehler: " + e);
   }
  }
  if (best) {
   GH.show = {
    d: best.d,
    at: now
   };
   if (GH.logId !== best.name) {
    GH.logId = best.name;
    log("Wrong-way car " + Math.round(best.d) + " m, " + Math.round(best.v) + " km/h");
   }
  } else if (GH.show && now - GH.show.at > 800) {
   GH.show = null;
   GH.logId = "";
  }
  if (slow) {
   if (!SL.show || SL.show.id !== slow.id) SL.t0 = now;
   SL.show = slow;
   slow.at = now;
   if (SL.logId !== slow.id || now - SL.logAt > 2e4) {
    log("Slow car " + Math.round(slow.d) + " m, " + Math.round(slow.v) + " km/h, me " + Math.round(slow.me) + " km/h");
   }
   SL.logId = slow.id;
   SL.logAt = now;
  } else if (SL.show && now - SL.show.at > (SL.show.d < 60 ? 150 : 600)) {
   const h = GH.h[SL.show.id];
   log("Slow car gone: " + Math.round(SL.show.d) + " m, " + ((SL.show.at - SL.t0) / 1e3).toFixed(1) + " s" + (h ? ", " + Math.round(now - h.t > 2500 ? 0 : (h.av || 0) * 3.6) + " km/h" : ""));
   SL.show = null;
  }
  const on = GH.show && opt("wrongway") || now < GH.test;
  if (on) txt(s.gd, GH.show ? Math.max(10, Math.round(GH.show.d / 10) * 10) + " m" : "300 m (Test)");
  const c = "js-ghost" + (on ? " on" + (Math.floor(now / 200) % 2 ? " b" : "") : "");
  if (s.gh.className !== c) s.gh.className = c;
  const son = !on && (SL.show || now < SL.test);
  if (son) txt(s.sd, SL.show ? Math.max(10, Math.round(SL.show.d / 10) * 10) + " m" + (SL.show.still ? _L(", stopped", ", steht") : "") : "200 m (Test)");
  const c2 = "js-ghost js-slow" + (son ? " on" + (SL.show && SL.show.t < 3 && Math.floor(now / 250) % 2 ? " b" : "") : "");
  if (s.sw.className !== c2) s.sw.className = c2;
 }
 function attach(root) {
  if (s && !s.closed && s.root === root) return s;
  s = {
   root: root,
   closed: false
  };
  root.innerHTML = '<div class="js"><div class="js-tb"><button type="button" class="js-b js-mi" data-nodrag>-</button><button type="button" class="js-b js-pl" data-nodrag>+</button>' + '<span class="js-lab">' + _L("Width", "Breite") + '</span><button type="button" class="js-b js-wm" data-nodrag>&lt;</button><span class="js-lab js-wl">30</span><button type="button" class="js-b js-wp" data-nodrag>&gt;</button><button type="button" class="js-b js-au" data-nodrag>' + _L("Always on", "Immer an") + '</button><button type="button" class="js-b js-gt" data-nodrag>' + _L("Warning test", "Warn-Test") + "</button></div>" + '<div class="js-ghost"><b>' + _L("WRONG-WAY DRIVER", "GEISTERFAHRER") + '</b><span class="js-gd"></span></div><div class="js-ghost js-slow"><b>' + _L("SLOW CAR AHEAD", "LANGSAMES AUTO") + '</b><span class="js-sd"></span></div>' + '<div class="js-box js-l"><div class="js-fr"></div><div class="js-t"><span>BLIND SPOT</span></div><div class="js-in"></div><div class="js-u"><span>LEFT</span></div></div>' + '<div class="js-box js-r"><div class="js-fr"></div><div class="js-t"><span>BLIND SPOT</span></div><div class="js-in"></div><div class="js-u"><span>RIGHT</span></div></div></div>';
  const q = x => root.querySelector(x);
  s.box = q(".js");
  s.L = q(".js-l");
  s.R = q(".js-r");
  s.wl = q(".js-wl");
  s.au = q(".js-au");
  s.gh = q(".js-ghost");
  s.gd = q(".js-gd");
  s.sw = q(".js-slow");
  s.sd = q(".js-sd");
  q(".js-gt").onclick = () => {
   GH.test = Date.now() + 3e3;
   SL.test = GH.test + 3e3;
  };
  s.mv = mover(me, root, 35, 42);
  q(".js-mi").onclick = () => s.mv.zoom(-1);
  q(".js-pl").onclick = () => s.mv.zoom(1);
  const chW = d => {
   const w = Math.max(8, Math.min(90, r("w", 30) + d));
   me.remember("w", w);
   applyWidth();
  };
  q(".js-au").onclick = () => {
   me.remember("auto", r("auto", 0) === 1 ? 0 : 1);
   applyWidth();
  };
  q(".js-wm").onclick = () => chW(-2);
  q(".js-wp").onclick = () => chW(2);
  applyWidth();
  s.timer = setInterval(tick, 40);
  s.gti = setInterval(ghostTick, 100);
  return s;
 }
 function detach(x) {
  if (!x) return;
  x.closed = true;
  clearInterval(x.timer);
  clearInterval(x.gti);
  try {
   x.mv && x.mv.stop();
  } catch (e) {}
  if (x.root) x.root.innerHTML = "";
  if (s === x) s = null;
 }
 window.RMHUD = window.RMHUD || {};
 window.RMHUD["ringmate-spotter"] = {
  get: () => ({
   x: me.recall("x", 35),
   y: me.recall("y", 42),
   z: me.recall("z", 1),
   w: me.recall("w", 30),
   auto: me.recall("auto", 0)
  }),
  set: o => {
   if (!o) return;
   [ "x", "y", "z", "w", "auto" ].forEach(k => {
    if (o[k] !== undefined && o[k] !== null) me.remember(k, o[k]);
   });
   if (s && !s.closed) {
    s.mv.apply();
    applyWidth();
   }
  }
 };
 const HELP = {
  bar: ".js-tb",
  last: "",
  t: [ "RingMate - Toter Winkel", "RingMate - Blind spot" ],
  r: [ [ "Kästen", "Boxes", "Links und rechts, wenn ein Auto neben dir ist. Orange heißt nah, Rot direkt neben dir.", "Left and right when a car is beside you. Orange means close, red means right next to you." ], [ "Warnungen", "Warnings", "Geisterfahrer und langsame Autos vor dir. Mit dem Warn-Test siehst du, wie das aussieht.", "Wrong-way drivers and slow cars ahead. Use the warning test to see what it looks like." ], [ "Breite", "Width", "Abstand zwischen den beiden Kästen.", "Distance between the two boxes." ], [ "An und aus", "On and off", "Jede Warnung einzeln in RingMate - Einstellungen.", "Switch each warning in RingMate - Settings." ] ]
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
  rmFont(r, "ringmate-spotter");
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
