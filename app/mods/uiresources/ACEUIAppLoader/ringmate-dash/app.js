// RingMate 1.5.0 - ringmate-dash - Your Nordschleife Co-Driver (Assetto Corsa EVO)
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
 const me = ACEUIAppLoader.app("ringmate-dash");
 const log = m => {
  if (window.RM_DEBUG || /^(Error|Light|High beam|Indicator|Lap |New reference|Finish line|Wrong-way|Slow car|v\d)/.test(m)) {
   try {
    console.log("[RingMate Dash] " + m);
   } catch (e) {}
  }
 };
 const num = v => typeof v === "number" && isFinite(v) ? v : null;
 const yes = v => v === true || v === 1;
 function own(c) {
  if (!c) return false;
  const p = c.is_player_car;
  if (p === false || p === 0) return false;
  const f = v => v === undefined || v === null || v === -1 ? "" : String(v).trim(), mine = f(c.player_car_id), cam = f(c.focused_car_id);
  return mine && cam ? mine === cam : !!p;
 }
 function gearTxt(v, ev) {
  if (v === null || v === undefined || v === "") return "-";
  if (v === -1 || v === "-1") return "R";
  if (v === 0 || v === "0") return "N";
  if (ev && (v === 1 || v === "1")) return "D";
  return String(v);
 }
 function txt(el, v) {
  if (!el) return;
  const t = "" + v;
  if (t !== el.textContent) el.textContent = t;
 }
 function findKey(o, re) {
  if (!o || typeof o !== "object") return null;
  for (const k of Object.keys(o)) {
   if (re.test(k) && num(o[k]) !== null) return k;
  }
  return null;
 }
 function fmtLap(ms) {
  if (num(ms) === null || ms <= 0) return "--";
  const t = Math.round(ms), m = Math.floor(t / 6e4), r = ((t - m * 6e4) / 1e3).toFixed(3);
  return m + ":" + (r.length < 6 ? "0" : "") + r;
 }
 const COL = {
  g: "#2fd36b",
  y: "#ffd23f",
  r: "#ff4a5f",
  b: "#3d8bff",
  off: "#262d35"
 };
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
 let s = null;
 function attach(root) {
  if (s && !s.closed && s.root === root) return s;
  s = {
   root: root,
   closed: false,
   chipSig: ""
  };
  root.innerHTML = '<div class="jd"><div class="jd-tb"><button type="button" class="jd-b jd-mi" data-nodrag>-</button><button type="button" class="jd-b jd-pl" data-nodrag>+</button><button type="button" class="jd-b jd-sty" data-nodrag></button></div><div class="jd-leds"></div>' + '<div class="jd-main"><div class="jd-l"><span class="jd-spd">0</span><span class="jd-u">km/h</span><span class="jd-rpm">0 <span class="jd-u">rpm</span></span><span class="jd-drs">DRS</span></div>' + '<div class="jd-gear">N</div>' + '<div class="jd-r"><span class="jd-rl">' + _L("Fuel", "Sprit") + '</span><span class="jd-rv">--</span><span class="jd-rs"></span></div></div>' + '<div class="jd-ers"><div class="jd-ersh"><span>ERS</span><span class="jd-ersm"></span></div><div class="jd-bar"><div class="jd-fill"></div></div></div>' + '<div class="jd-chips"></div><div class="jd-warn"></div></div>';
  const q = x => root.querySelector(x);
  s.box = q(".jd");
  s.sty = q(".jd-sty");
  s.spd = q(".jd-spd");
  s.rpm = q(".jd-rpm");
  s.drs = q(".jd-drs");
  s.gear = q(".jd-gear");
  s.rl = q(".jd-rl");
  s.rv = q(".jd-rv");
  s.rs = q(".jd-rs");
  s.ers = q(".jd-ers");
  s.ersm = q(".jd-ersm");
  s.fill = q(".jd-fill");
  s.chips = q(".jd-chips");
  s.warn = q(".jd-warn");
  const leds = q(".jd-leds");
  s.leds = [];
  for (let i = 0; i < 15; i++) {
   const d = document.createElement("div");
   d.className = "jd-led";
   leds.appendChild(d);
   s.leds.push(d);
  }
  const applyStyle = () => {
   const st = me.recall("style", "gt3");
   s.box.classList.toggle("f1", st === "f1");
   txt(s.sty, st === "f1" ? _L("Formula", "Formel") : "GT3");
  };
  s.sty.onclick = () => {
   me.remember("style", me.recall("style", "gt3") === "f1" ? "gt3" : "f1");
   applyStyle();
  };
  applyStyle();
  s.mv = mover(me, root, 36, 70);
  s.applyStyle = applyStyle;
  q(".jd-mi").onclick = () => s.mv.zoom(-1);
  q(".jd-pl").onclick = () => s.mv.zoom(1);
  s.timer = setInterval(tick, 33);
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
 let dmgLog = "", dmgAt = 0;
 function dmg(o) {
  let mx = 0;
  const walk = (v, d) => {
   if (d > 4 || v === null || v === undefined) return;
   if (typeof v === "number" && isFinite(v)) {
    const x = v > 1.5 ? v / 100 : v;
    if (x > mx) mx = x;
   } else if (typeof v === "object") {
    for (const k in v) {
     if (k !== "__Type") walk(v[k], d + 1);
    }
   }
  };
  walk(o, 0);
  return Math.min(1, mx);
 }
 function tick() {
  if (!s || s.closed) return;
  try {
   const src = window.ModelCurrentCar, mine = own(src), c = mine ? src : {};
   const lf = c.low_frequency || {};
   const mod = lf.electronics_is_modifiable || {};
   const e = lf.electronics || {};
   const f1 = me.recall("style", "gt3") === "f1";
   const ev = lf.engine_type === "electric_motor";
   const spd = num(c.display_speed_kmh) !== null ? c.display_speed_kmh : num(c.speed);
   txt(s.spd, spd === null ? "--" : Math.round(spd));
   s.rpm.firstChild.nodeValue = (num(c.rpm) === null || ev ? "--" : Math.round(c.rpm)) + " ";
   txt(s.gear, gearTxt(c.gear, ev));
   const p = num(c.rpm_percent), shift = !ev && yes(c.is_change_up_rpm), lim = !ev && yes(c.is_rpm_limiter_on);
   const cnt = p === null ? 0 : Math.max(0, Math.min(15, Math.floor((p - .55) / .45 * 15 + 1e-8)));
   const flash = (shift || lim) && Date.now() % 300 < 150;
   for (let i = 0; i < 15; i++) {
    let col = "off";
    if (shift || lim) {
     col = lim ? "r" : "b";
    } else if (i < cnt) {
     col = f1 ? i < 5 ? "g" : i < 10 ? "r" : "b" : i < 5 ? "g" : i < 9 ? "y" : i < 11 ? "r" : "b";
    }
    const bg = shift || lim ? flash ? COL.off : COL[col] : COL[col];
    if (s.leds[i].style.backgroundColor !== bg) s.leds[i].style.backgroundColor = bg;
   }
   const hasDrs = [ mod.is_drs_open, e.is_drs_open, c.is_drs_available ].some(v => v === true || v > 0);
   s.drs.className = "jd-drs" + (mine && hasDrs ? yes(e.is_drs_open) ? " open" : yes(c.is_drs_available) ? " ready" : "" : "");
   txt(s.drs, yes(e.is_drs_open) ? _L("DRS OPEN", "DRS OFFEN") : "DRS");
   const dk = num(c.delta_time_ms) !== null && num(lf.best_laptime_ms) > 0 && num(c.current_lap_time_ms) > 0 ? "delta_time_ms" : null;
   if (dk) {
    txt(s.rl, "Delta");
    const d = c[dk];
    const sec = d / 1e3;
    txt(s.rv, (sec > 0 ? "+" : sec < 0 ? "-" : "") + Math.abs(sec).toFixed(3));
    s.rv.style.color = sec < 0 ? "#2fd36b" : sec > 0 ? "#ff4a5f" : "#eef1f4";
    const lk = "current_lap_time_ms";
    txt(s.rs, lk ? fmtLap(c[lk]) : "");
   } else {
    txt(s.rl, _L("Fuel", "Sprit"));
    s.rv.style.color = "#eef1f4";
    const fl = num(c.fuel_liter_current_quantity);
    txt(s.rv, fl === null ? "--" : fl.toFixed(1) + " L");
    const lp = num(c.laps_possible_with_fuel);
    txt(s.rs, lp === null || lp < 0 ? "" : lp.toFixed(1) + _L(" laps", " Runden"));
   }
   const ek = findKey(c, /ers.*(charge|battery|soc|level)|battery.*(charge|level|percent)|kers/i) || findKey(lf, /ers.*(charge|battery|soc)|battery/i);
   const ersOn = f1 && !!ek;
   s.ers.classList.toggle("on", ersOn);
   if (ersOn) {
    let v = num(c[ek]);
    if (v === null) v = num(lf[ek]);
    if (v !== null) {
     const pc = v <= 1.001 ? v * 100 : v;
     s.fill.style.width = Math.max(0, Math.min(100, pc)) + "%";
    }
    const mk = Object.keys(e).find(k => /ers.*(mode|deploy)/i.test(k));
    txt(s.ersm, mk && num(e[mk]) !== null ? _L("Mode ", "Modus ") + (e[mk] + 1) : "");
   }
   const chips = [];
   const lvl = (k, l, off) => {
    if (num(e[k]) !== null && (mod[k] > 0 || e[k] > 0)) chips.push([ l, e[k] + off ]);
   };
   lvl("tc_level", "TC", 0);
   Object.keys(e).forEach(k => {
    if (/^tc.*(2|cut|slip)/i.test(k) && k !== "tc_level") lvl(k, "TC2", 0);
   });
   lvl("abs_level", "ABS", 0);
   Object.keys(e).forEach(k => {
    if (/^esc/i.test(k)) lvl(k, "ESC", 0);
   });
   if (num(e.brake_bias) !== null && (mod.brake_bias > 0 || e.brake_bias > 0)) chips.push([ "BB", (e.brake_bias * 100).toFixed(1) ]);
   if (mod.engine_map_level > 0 && num(e.engine_map_level) !== null) chips.push([ "MAP", e.engine_map_level + 1 ]);
   if (dk) {
    const fl = num(c.fuel_liter_current_quantity);
    if (fl !== null) chips.push([ _L("Fuel", "Sprit"), fl.toFixed(1) ]);
   }
   const W = [];
   const wt = num(c.water_temperature_c), ot = num(c.oil_temperature);
   if (mine && wt !== null && wt > 108) W.push([ _L("Water ", "Wasser ") + Math.round(wt) + "°", wt > 118 ? "r" : "o" ]);
   if (mine && ot !== null && ot > 135) W.push([ _L("Oil ", "Öl ") + Math.round(ot) + "°", ot > 150 ? "r" : "o" ]);
   const dm = mine ? dmg(c.car_damage) : 0;
   if (dm > .02) W.push([ _L("Damage ", "Schaden ") + Math.round(dm * 100) + "%", dm > .25 ? "r" : "o" ]);
   const wsig = W.map(x => x.join(":")).join("|");
   if (wsig !== s.wsig) {
    s.wsig = wsig;
    s.warn.innerHTML = W.map(x => '<span class="jd-w ' + x[1] + '">' + x[0] + "</span>").join("");
    s.warn.style.display = W.length ? "flex" : "none";
   }
   const sig = chips.map(x => x[0]).join("|");
   if (sig !== s.chipSig) {
    s.chipSig = sig;
    s.chips.innerHTML = chips.map(x => '<div class="jd-chip"><i>' + x[0] + "</i><b></b></div>").join("");
    s.chips.style.display = chips.length ? "flex" : "none";
   }
   const bs = s.chips.querySelectorAll("b");
   chips.forEach((x, i) => {
    if (bs[i]) txt(bs[i], mine ? x[1] : "--");
   });
  } catch (err) {
   log("Error: " + err);
  }
 }
 window.RMHUD = window.RMHUD || {};
 window.RMHUD["ringmate-dash"] = {
  get: () => ({
   x: me.recall("x", 36),
   y: me.recall("y", 70),
   z: me.recall("z", 1),
   style: me.recall("style", "gt3")
  }),
  set: o => {
   if (!o) return;
   [ "x", "y", "z", "style" ].forEach(k => {
    if (o[k] !== undefined && o[k] !== null) me.remember(k, o[k]);
   });
   if (s && !s.closed) {
    s.mv.apply();
    s.applyStyle();
   }
  }
 };
 const HELP = {
  bar: ".jd-tb",
  last: "",
  t: [ "RingMate - Dash", "RingMate - Dash" ],
  r: [ [ "Anzeige", "Display", "Gang, Tempo, Drehzahl, Sprit und die Einstellungen, die dein Auto hat.", "Gear, speed, revs, fuel and the settings your car offers." ], [ "Lichter", "Lights", "Werden mit der Drehzahl mehr. Blinken heißt hochschalten.", "More lights with rising revs. Flashing means shift up." ], [ "GT3 / Formel", "GT3 / Formula", "Zwei Designs. Die Reifen-Anzeige wechselt mit.", "Two designs. The tyre window follows." ], [ "Gespeichert", "Saved", "Nur Platz, Größe und Design.", "Only position, size and design." ] ]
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
  rmFont(r, "ringmate-dash");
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
