// RingMate 1.5.0 - ringmate-gap - Your Nordschleife Co-Driver (Assetto Corsa EVO)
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
 const me = ACEUIAppLoader.app("ringmate-gap");
 const log = m => {
  if (window.RM_DEBUG || /^(Error|Light|High beam|Indicator|Lap |New reference|Finish line|Wrong-way|Slow car|v\d)/.test(m)) {
   try {
    console.log("[RingMate Gap] " + m);
   } catch (e) {}
  }
 };
 const num = v => typeof v === "number" && isFinite(v) ? v : null;
 const yes = v => v === true || v === 1;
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
 function enableModels() {
  const M = (window.ksUI || {}).Models, off = M && M.Disabled;
  if (!off || !off.length) return;
  for (const n of [ "ModelUIFreeRoamCars", "ModelUIFreeRoamState", "ModelCarsOnTrack", "ModelCurrentCar" ]) if (off.indexOf(n) >= 0) {
   try {
    M.enable(n);
   } catch (e) {}
  }
 }
 function cars() {
  const fc = window.ModelUIFreeRoamCars, pos = fc && fc.positions;
  if (pos && typeof pos.length === "number" && pos.length) {
   const det = fc.details || [], out = [];
   let me_ = null;
   for (let i = 0; i < pos.length; i++) {
    const p = pos[i];
    if (!p) continue;
    const x = num(p.coord_x), y = num(p.coord_y);
    if (x === null || y === null || x === 0 && y === 0) continue;
    const d = i < det.length ? det[i] : null;
    const n = d && d.car_number;
    const o = {
     id: n !== null && n !== undefined ? String(n) : "slot" + i,
     x: x,
     y: y,
     me: yes(p.is_player) || !!(d && yes(d.is_player))
    };
    if (o.me && !me_) me_ = o; else out.push(o);
   }
   if (me_) return {
    me: me_,
    others: out,
    src: "freeroamcars"
   };
  }
  const fr = window.ModelUIFreeRoamState;
  let a = fr && Array.isArray(fr.cars_on_freeroam) ? fr.cars_on_freeroam : [];
  let src = "freeroam";
  if (!a.length) {
   const ct = window.ModelCarsOnTrack;
   a = ct && Array.isArray(ct.cars_on_track) ? ct.cars_on_track : [];
   src = "track";
  }
  const out = [];
  let me_ = null;
  for (const c of a) {
   if (!c) continue;
   const x = num(c.coord_x), y = num(c.coord_y);
   if (x === null || y === null || x === 0 && y === 0 && !(yes(c.is_player) || yes(c.is_focused))) continue;
   const o = {
    id: String(c.car_number),
    x: x,
    y: y,
    me: yes(c.is_player) || yes(c.is_focused)
   };
   if (o.me && !me_) me_ = o; else out.push(o);
  }
  return {
   me: me_,
   others: out,
   src: src
  };
 }
 const RED_M = 30;
 const hist = {};
 let scale = num(me.recall("scale", 0)) || 0;
 let calN = 0, last = null, head = null, dumped = false, lastLog = 0, prevD = null, prevT = 0, trend = "";
 function tick() {
  if (!s || s.closed) return;
  try {
   enableModels();
   const now = Date.now(), c = cars();
   if (!c.me) {
    vis(false);
    txt(s.v, "--");
    s.v.innerHTML = "--";
    txt(s.t, "");
    return;
   }
   const car = window.ModelCurrentCar || {};
   const sp = [ num(car.display_speed_ms), car.display_speed_kmh / 3.6 ].find(v => v !== null && v === v) ?? null;
   if (last) {
    const dt = (now - last.t) / 1e3, dx = c.me.x - last.x, dy = c.me.y - last.y, d = Math.hypot(dx, dy);
    if (dt >= .25) {
     if (d > 0) {
      if (sp !== null && sp > 3) head = {
       x: dx / d,
       y: dy / d
      };
      if (sp !== null && sp > 15 && dt < 2) {
       const est = sp * dt / d;
       if (est > 0 && isFinite(est)) {
        scale = calN < 5 ? (scale * calN + est) / (calN + 1) : scale * .9 + est * .1;
        calN++;
        if (calN % 40 === 5) {
         me.remember("scale", Math.round(scale * 1e4) / 1e4);
        }
       }
      }
     }
     last = {
      x: c.me.x,
      y: c.me.y,
      t: now
     };
    }
   } else last = {
    x: c.me.x,
    y: c.me.y,
    t: now
   };
   if (now - lastLog > 6e4 && calN > 5) {
    lastLog = now;
    log("Kalibrierung: 1 Einheit = " + scale.toFixed(4) + " m (" + calN + " Messungen)");
   }
   const k = scale > 0 ? scale : 1;
   for (const o of c.others) {
    const h = hist[o.id];
    if (!h) {
     hist[o.id] = {
      x: o.x,
      y: o.y,
      t: now,
      spd: null,
      vx: 0,
      vy: 0,
      seen: now,
      moved: now
     };
     continue;
    }
    h.seen = now;
    const dd = Math.hypot(o.x - h.x, o.y - h.y);
    if (dd > .01) {
     const dt = (now - h.t) / 1e3;
     if (dt > .05 && dd < 300) {
      const vx = (o.x - h.x) / dt, vy = (o.y - h.y) / dt;
      if (h.spd === null) {
       h.vx = vx;
       h.vy = vy;
      } else {
       h.vx = h.vx * .5 + vx * .5;
       h.vy = h.vy * .5 + vy * .5;
      }
      h.spd = Math.hypot(h.vx, h.vy) * k;
     }
     h.x = o.x;
     h.y = o.y;
     h.t = now;
     h.moved = now;
    } else if (now - h.moved > 4e3) {
     h.spd = 0;
     h.vx = 0;
     h.vy = 0;
    }
    const age = Math.min(1.5, (now - h.t) / 1e3);
    o.x = h.x + h.vx * age;
    o.y = h.y + h.vy * age;
   }
   let best = null, cur = null;
   if (head) {
    for (const o of c.others) {
     const h = hist[o.id];
     if (!h || h.spd === null || h.spd < 5) continue;
     const rx = o.x - c.me.x, ry = o.y - c.me.y;
     const along = rx * head.x + ry * head.y;
     if (along >= 0) continue;
     const side = Math.abs(rx * head.y - ry * head.x);
     if (side > Math.abs(along) * 2 + 40 / k) continue;
     const d = Math.hypot(rx, ry) * k;
     if (d > 3e3) continue;
     const cand = {
      d: d,
      id: o.id
     };
     if (o.id === s.lastId) cur = cand;
     if (!best || d < best.d) best = cand;
    }
   }
   if (cur && best && best.id !== cur.id && best.d > cur.d - 15) best = cur;
   if (best) {
    s.lostAt = 0;
   } else {
    if (!s.lostAt) s.lostAt = now;
    if (s.lastShown !== undefined && now - s.lostAt < 1500) return;
   }
   vis(!!best);
   if (!best) {
    s.v.innerHTML = "--";
    txt(s.t, head ? _L("clear", "frei") : "");
    s.box.style.borderColor = "#2a3139";
    prevD = null;
    s.lastShown = undefined;
    s.lastId = null;
    return;
   }
   if (best.id !== s.lastId || s.sm === undefined) s.sm = best.d; else s.sm = s.sm * .7 + best.d * .3;
   const d = s.sm;
   s.lastShown = d;
   s.v.innerHTML = d >= 1e3 ? (d / 1e3).toFixed(2) + "<small>km</small>" : Math.round(d) + "<small>m</small>";
   const near = d < RED_M, col = near ? "#ff4a5f" : "#2a3139";
   if (s.box.style.borderColor !== col) s.box.style.borderColor = col;
   s.v.style.color = near ? "#ff4a5f" : "#2fd36b";
   if (best.id !== s.lastId) {
    prevD = d;
    prevT = now;
    trend = "";
   } else if (now - prevT >= 2e3) {
    const rate = (prevD - d) / ((now - prevT) / 1e3);
    trend = rate > 1.5 ? "holt auf" : rate < -1.5 ? "faellt zurueck" : "gleich";
    prevD = d;
    prevT = now;
   }
   s.lastId = best.id;
   txt(s.t, trend === "holt auf" ? _L("closing in", "holt auf") : trend === "faellt zurueck" ? _L("dropping back", "fällt zurück") : trend ? _L("steady", "gleich") : "");
  } catch (err) {
   log("Error: " + err);
  }
 }
 let s = null;
 function vis(v) {
  const c = v ? "jg" : "jg jg-no";
  if (s.box.className !== c) s.box.className = c;
 }
 function attach(root) {
  if (s && !s.closed && s.root === root) return s;
  s = {
   root: root,
   closed: false
  };
  root.innerHTML = '<div class="jg jg-no"><div class="jg-tb"><button type="button" class="jg-b jg-mi" data-nodrag>-</button><button type="button" class="jg-b jg-pl" data-nodrag>+</button></div><div class="jg-l">' + _L("BEHIND YOU", "HINTER DIR") + '</div><div class="jg-v">--</div><div class="jg-t"></div></div>';
  const q = x => root.querySelector(x);
  s.box = q(".jg");
  s.v = q(".jg-v");
  s.t = q(".jg-t");
  s.mv = mover(me, root, 44, 3);
  q(".jg-mi").onclick = () => s.mv.zoom(-1);
  q(".jg-pl").onclick = () => s.mv.zoom(1);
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
 window.RMHUD = window.RMHUD || {};
 window.RMHUD["ringmate-gap"] = {
  get: () => ({
   x: me.recall("x", 44),
   y: me.recall("y", 3),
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
  bar: ".jg-tb",
  last: "",
  t: [ "RingMate - Hinter dir", "RingMate - Behind you" ],
  r: [ [ "Zahl", "Number", "Abstand zum nächsten Auto hinter dir in Metern. Rot heißt sehr nah.", "Distance to the next car behind you in metres. Red means very close." ], [ "Darunter", "Below", "Ob das Auto aufholt, gleich bleibt oder zurückfällt.", "Whether it is catching up, steady or falling back." ], [ "Ausgeblendet", "Hidden", "Ist keiner hinter dir, verschwindet das Fenster.", "The window disappears when nobody is behind you." ] ]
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
  rmFont(r, "ringmate-gap");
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
