// RingMate 1.5.0 - ringmate-damage - Your Nordschleife Co-Driver (Assetto Corsa EVO)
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
 const me = ACEUIAppLoader.app("ringmate-damage");
 const log = m => {
  if (window.RM_DEBUG || /^(Error|Light|High beam|Indicator|Lap |New reference|Finish line|Wrong-way|Slow car|v\d)/.test(m)) {
   try {
    console.log("[RingMate Damage] " + m);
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
 const PARTS = [ [ "front", "Front" ], [ "rear", "Heck" ], [ "left", "Links" ], [ "right", "Rechts" ], [ "center", "Mitte" ], [ "suspension_lf", "Aufhängung VL" ], [ "suspension_rf", "Aufhängung VR" ], [ "suspension_lr", "Aufhängung HL" ], [ "suspension_rr", "Aufhängung HR" ] ];
 const r = (k, d) => {
  const v = me.recall(k, d);
  return typeof v === "number" && isFinite(v) ? v : d;
 };
 const GREY = "#2a3037";
 function mySvg() {
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 200" width="100%" height="100%">' + '<rect data-rmd="suspension_lf" x="2" y="30" width="12" height="28" rx="4" fill="#3a434c"/><rect data-rmd="suspension_rf" x="86" y="30" width="12" height="28" rx="4" fill="#3a434c"/>' + '<rect data-rmd="suspension_lr" x="1" y="142" width="12" height="29" rx="4" fill="#3a434c"/><rect data-rmd="suspension_rr" x="87" y="142" width="12" height="29" rx="4" fill="#3a434c"/>' + '<path data-rmd="front" d="M50,4 C66,4 79,9 85,21 C88,29 89,37 89,46 L11,46 C11,37 12,29 15,21 C21,9 34,4 50,4 Z" fill="' + GREY + '"/>' + '<path data-rmd="left" d="M11,46 L30,46 L30,154 L10,154 C12,136 16,118 15,100 C14,82 11,64 11,46 Z" fill="' + GREY + '"/>' + '<path data-rmd="right" d="M89,46 L70,46 L70,154 L90,154 C88,136 84,118 85,100 C86,82 89,64 89,46 Z" fill="' + GREY + '"/>' + '<path data-rmd="center" d="M30,46 L70,46 L70,154 L30,154 Z" fill="' + GREY + '"/>' + '<path data-rmd="rear" d="M10,154 L90,154 C90,170 88,182 81,190 C71,197 29,197 19,190 C12,182 10,170 10,154 Z" fill="' + GREY + '"/>' + '<path d="M33,64 C40,58 60,58 67,64 L64,84 C56,81 44,81 36,84 Z" fill="#2b3238"/><path d="M36,126 C44,128 56,128 64,126 L66,142 C56,146 44,146 34,142 Z" fill="#2b3238"/>' + "</svg>";
 }
 function buildCar() {
  const nat = document.querySelector(".damage-panel svg");
  let html, src;
  if (nat) {
   html = nat.outerHTML.replace(/id="damage_/g, 'data-rmd="').replace(/\sid="[^"]*"/g, "").replace(/\s(style|class)="[^"]*"/g, "");
   src = "Original";
  } else {
   html = mySvg();
   src = "eigene Zeichnung";
  }
  s.car.innerHTML = html;
  s.parts = {};
  const all = s.car.getElementsByTagName("*");
  for (let i = 0; i < all.length; i++) {
   const k = all[i].getAttribute && all[i].getAttribute("data-rmd");
   if (k) {
    (s.parts[k] = s.parts[k] || []).push({
     el: all[i],
     f: /^suspension/.test(k) ? "#5d656d" : GREY
    });
   }
  }
  const sv = s.car.getElementsByTagName("svg")[0];
  if (sv) {
   sv.setAttribute("width", "100%");
   sv.setAttribute("height", "100%");
  }
  s.csig = "";
  log("Auto-Grafik: " + src + ", Teile: " + Object.keys(s.parts).join(","));
 }
 let s = null, lastMax = 0, hitAt = 0;
 const col = v => v < .02 ? "" : v < .15 ? "#f5c542" : v < .4 ? "#ff8a3d" : "#ff4a5f";
 function tick() {
  if (!s || s.closed) return;
  try {
   const c = window.ModelCurrentCar, D = own(c) && c.car_damage ? c.car_damage : {};
   let mx = 0, list = [];
   const C = {};
   PARTS.forEach(([k, lab]) => {
    let v = num(D["damage_" + k]);
    if (v === null) v = 0;
    if (v > 1.5) v /= 100;
    if (v > mx) mx = v;
    const cc = col(v);
    C[k] = cc;
    if (v >= .02) list.push([ lab, v, cc ]);
   });
   if (!s.parts || !s.native && Date.now() - s.built > 5e3 && document.querySelector(".damage-panel svg")) {
    s.native = !!document.querySelector(".damage-panel svg");
    s.built = Date.now();
    buildCar();
   }
   const csig = JSON.stringify(C);
   if (csig !== s.csig) {
    s.csig = csig;
    for (const k in s.parts) {
     const cc = C[k];
     s.parts[k].forEach(p => p.el.setAttribute("fill", cc || p.f));
    }
   }
   if (mx > lastMax + .01) {
    hitAt = Date.now();
    log("Neuer Schaden: " + list.map(x => x[0] + " " + Math.round(x[1] * 100) + "%").join(", "));
   }
   lastMax = mx;
   txt(s.tot, mx >= .02 ? Math.round(mx * 100) + "%" : "OK");
   s.tot.style.color = mx >= .02 ? col(mx) : "#3ddc84";
   for (const k in s.lab) {
    let v = num(D["damage_" + k]);
    if (v === null) v = 0;
    if (v > 1.5) v /= 100;
    const t = v >= .02 ? Math.round(v * 100) + "%" : "";
    txt(s.lab[k], t);
    const cc = k === "center" ? "#ffffff" : col(v) || "#c7ced6";
    if (s.lab[k].style.color !== cc) s.lab[k].style.color = cc;
    const vis = t ? "" : "none";
    if (k === "center" && s.lab[k].style.display !== vis) s.lab[k].style.display = vis;
   }
   const auto = r("auto", 0) === 1, cls = "dm" + (auto ? " dm-auto" : "") + (mx >= .02 ? " dm-has" : " dm-idle") + (Date.now() - hitAt < 2500 ? " dm-hit" : "");
   if (s.box.className !== cls) s.box.className = cls;
  } catch (e) {
   log("Error: " + e);
  }
 }
 function applyMode() {
  if (!s) return;
  txt(s.au, r("auto", 0) === 1 ? _L("Only when damaged", "Nur bei Schaden") : _L("Always on", "Immer an"));
 }
 function attach(root) {
  if (s && !s.closed && s.root === root) return s;
  s = {
   root: root,
   closed: false,
   sig: ""
  };
  root.innerHTML = '<div class="dm"><div class="dm-tb"><button type="button" class="dm-b dm-mi" data-nodrag>-</button><button type="button" class="dm-b dm-pl" data-nodrag>+</button><button type="button" class="dm-b dm-au" data-nodrag>' + _L("Always on", _L("Always on", "Immer an")) + "</button></div>" + '<div class="dm-h"><span>' + _L("DAMAGE", "SCHADEN") + '</span><b class="dm-tot">OK</b></div>' + '<div class="dm-stage"><div class="dm-car"></div>' + '<b class="dl dl-front"></b><b class="dl dl-rear"></b><b class="dl dl-left"></b><b class="dl dl-right"></b><b class="dl dl-center"></b>' + '<b class="dl ds dl-slf"></b><b class="dl ds dl-srf"></b><b class="dl ds dl-slr"></b><b class="dl ds dl-srr"></b></div></div>';
  const q = x => root.querySelector(x);
  s.box = q(".dm");
  s.tot = q(".dm-tot");
  s.lab = {
   front: q(".dl-front"),
   rear: q(".dl-rear"),
   left: q(".dl-left"),
   right: q(".dl-right"),
   center: q(".dl-center"),
   suspension_lf: q(".dl-slf"),
   suspension_rf: q(".dl-srf"),
   suspension_lr: q(".dl-slr"),
   suspension_rr: q(".dl-srr")
  };
  s.au = q(".dm-au");
  s.car = q(".dm-car");
  s.mv = mover(me, root, 80, 40);
  q(".dm-mi").onclick = () => s.mv.zoom(-1);
  q(".dm-pl").onclick = () => s.mv.zoom(1);
  s.au.onclick = () => {
   me.remember("auto", r("auto", 0) === 1 ? 0 : 1);
   applyMode();
  };
  applyMode();
  s.timer = setInterval(tick, 200);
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
 window.RMHUD["ringmate-damage"] = {
  get: () => ({
   x: me.recall("x", 80),
   y: me.recall("y", 40),
   z: me.recall("z", 1),
   auto: me.recall("auto", 0)
  }),
  set: o => {
   if (!o) return;
   [ "x", "y", "z", "auto" ].forEach(k => {
    if (o[k] !== undefined && o[k] !== null) me.remember(k, o[k]);
   });
   if (s && !s.closed) {
    s.mv.apply();
    applyMode();
   }
  }
 };
 const HELP = {
  bar: ".dm-tb",
  last: "",
  t: [ "RingMate - Schaden", "RingMate - Damage" ],
  r: [ [ "Farbe", "Colour", "Gelb ist wenig Schaden, Orange mittel, Rot schwer. Die Zahl oben ist der schlimmste Wert.", "Yellow is light damage, orange medium, red heavy. The number on top is the worst value." ], [ "Immer an / Nur bei Schaden", "Always on / Only when damaged", "Klick auf den Knopf, um zu wechseln.", "Click the button to switch." ], [ "Gespeichert", "Saved", "Nur Platz, Größe und dieser Modus.", "Only position, size and this mode." ] ]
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
  rmFont(r, "ringmate-damage");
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
