// RingMate 1.4.0 - ringmate-laps - Your Nordschleife Co-Driver (Assetto Corsa EVO)
// (c) 2026 Kwaarckmoon. Free to use, see LICENSE. Unofficial, not affiliated with KUNOS Simulazioni.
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
 const me = ACEUIAppLoader.app("ringmate-laps");
 const log = m => {
  if (window.RM_DEBUG || /^(Error|Light|High beam|Indicator|Lap |New reference|Finish line|Wrong-way|Slow car|v\d)/.test(m)) {
   try {
    console.log("[RingMate Laps] " + m);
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
 function cls(el, c) {
  if (el && el.className !== c) el.className = c;
 }
 const p2 = n => (n < 10 ? "0" : "") + n, p3 = n => ("00" + n).slice(-3);
 function clockOf(t) {
  const m = Math.floor(t / 6e4), r = t - m * 6e4, sc = Math.floor(r / 1e3);
  return {
   m: m,
   sc: sc,
   ms: r - sc * 1e3
  };
 }
 function fmt(ms) {
  if (num(ms) === null || ms <= 0) return "--:--.---";
  const c = clockOf(Math.round(ms));
  return c.m + ":" + p2(c.sc) + "." + p3(c.ms);
 }
 function fmtD(d) {
  const c = clockOf(Math.abs(Math.round(d)));
  return (d < 0 ? "-" : "+") + (c.m ? c.m + ":" + p2(c.sc) : c.sc) + "." + p3(c.ms);
 }
 function fmtS(ms) {
  if (num(ms) === null) return "--";
  const a = Math.abs(ms) / 1e3;
  return (ms < 0 ? "-" : "+") + a.toFixed(a < 10 ? 2 : 1);
 }
 function fmtSec(ms) {
  if (num(ms) === null || ms <= 0) return "--";
  ms = Math.round(ms);
  const m = Math.floor(ms / 6e4), sx = ms % 6e4 / 1e3;
  return m ? m + ":" + sx.toFixed(1).padStart(4, "0") : sx.toFixed(2);
 }
 function hk(t) {
  let h = 7;
  for (let i = 0; i < t.length; i++) h = h * 31 + t.charCodeAt(i) | 0;
  return (h >>> 0).toString(36);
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
 const OTHER = "Other", PER_CAR = 200, KEEP_TOP = 25, KEEP_LAST = 5, KEEP_CARS = 10, SUF24 = " - 24h", SUFGP = " - GP", suf = y => y === "24h" ? SUF24 : y === "GP" ? SUFGP : "";
 let laps = [];
 try {
  const t = me.recall("laps", "");
  if (typeof t === "string" && t) laps = JSON.parse(t) || [];
 } catch (e) {
  laps = [];
 }
 const baseOf = l => l && typeof l.car === "string" && l.car ? l.car : OTHER;
 const carOf = l => baseOf(l) + suf(l && l.lay);
 function trim() {
  const by = {};
  laps.forEach(l => {
   (by[carOf(l)] = by[carOf(l)] || []).push(l);
  });
  let keep = [];
  Object.keys(by).forEach(k => {
   const g = by[k];
   const top = g.slice().sort((x, y) => x.t - y.t).slice(0, KEEP_TOP), n = g.length;
   keep = keep.concat(g.filter((l, i) => i >= n - PER_CAR || top.indexOf(l) >= 0));
  });
  keep.sort((x, y) => (x.at || 0) - (y.at || 0));
  laps = keep;
  const la = {};
  laps.forEach(l => {
   la[baseOf(l)] = l.at || 0;
  });
  const top = Object.keys(la).sort((a, b) => la[b] - la[a]).slice(0, KEEP_CARS), gz = {};
  laps.forEach(l => {
   if (l.z) (gz[carOf(l)] = gz[carOf(l)] || []).push(l);
  });
  Object.keys(gz).forEach(q => {
   const a = gz[q], b = bestLap(a), ok = top.indexOf(baseOf(a[0])) >= 0;
   a.forEach((l, i) => {
    if (!ok || l !== b && i < a.length - KEEP_LAST) delete l.z;
   });
  });
 }
 function save() {
  try {
   trim();
   me.remember("laps", JSON.stringify(laps));
  } catch (e) {}
 }
 function lapsOf(k) {
  return laps.filter(l => carOf(l) === k);
 }
 function bestLap(arr) {
  let b = null;
  for (const l of arr) {
   if (!b || l.t < b.t) b = l;
  }
  return b;
 }
 const refCache = {}, bsCache = {};
 function getRef(g) {
  if (!(g in refCache)) {
   try {
    const t = me.recall("ref_" + hk(g), "");
    refCache[g] = typeof t === "string" && t ? JSON.parse(t) : null;
   } catch (e) {
    refCache[g] = null;
   }
  }
  return refCache[g];
 }
 function setRef(g, r) {
  refCache[g] = r;
  try {
   me.remember("ref_" + hk(g), JSON.stringify({
    t: r.t,
    p: r.p,
    b: r.b
   }));
  } catch (e) {}
 }
 function getBS(g) {
  if (!(g in bsCache)) {
   try {
    const t = me.recall("bs_" + hk(g), "");
    bsCache[g] = typeof t === "string" && t ? JSON.parse(t) : [ null, null, null, null, null ];
   } catch (e) {
    bsCache[g] = [ null, null, null, null, null ];
   }
  }
  return bsCache[g];
 }
 function setBS(g, a) {
  bsCache[g] = a;
  try {
   me.remember("bs_" + hk(g), JSON.stringify(a));
  } catch (e) {}
 }
 function refBI(r) {
  if (r._bi) return r._bi;
  const P = r.p, bi = [];
  (r.b || []).forEach(b => {
   let bk = 0, bd = 1e18;
   for (let i = 0; i < P.length; i++) {
    const d = (P[i][0] - b[0]) * (P[i][0] - b[0]) + (P[i][1] - b[1]) * (P[i][1] - b[1]);
    if (d < bd) {
     bd = d;
     bk = i;
    }
   }
   bi.push(bk);
  });
  r._bi = bi;
  let d = 0;
  const cum = [ 0 ];
  for (let i = 1; i < P.length; i++) {
   d += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
   cum.push(d);
  }
  r._km = bi.map(i => cum[i] / 1e3).concat([ d / 1e3 ]);
  return bi;
 }
 function makeBounds(P) {
  const b = [];
  for (let k = 1; k <= 4; k++) {
   const q = P[Math.min(P.length - 1, Math.round(k * (P.length - 1) / 5))];
   b.push([ q[0], q[1] ]);
  }
  return b;
 }
 const today = () => {
  const d = new Date;
  return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
 };
 let day = {
  d: today(),
  n: 0,
  m: 0
 };
 try {
  const t = me.recall("day", "");
  if (typeof t === "string" && t) {
   const o = JSON.parse(t);
   if (o && o.d === day.d) day = o;
  }
 } catch (e) {}
 let daySaved = Date.now();
 function dayAdd(m, n) {
  if (day.d !== today()) day = {
   d: today(),
   n: 0,
   m: 0
  };
  day.m += m;
  day.n += n;
  if (n || Date.now() - daySaved > 3e4) {
   daySaved = Date.now();
   try {
    me.remember("day", JSON.stringify(day));
   } catch (e) {}
  }
 }
 let ids = {};
 try {
  const t = me.recall("ids", "");
  if (typeof t === "string" && t) ids = JSON.parse(t) || {};
 } catch (e) {}
 function carId() {
  try {
   const c = window.ModelCurrentCar, i = c && c.player_car_id;
   return typeof i === "string" && i.length > 20 && !/^[0-]+$/.test(i) ? i : "";
  } catch (e) {
   return "";
  }
 }
 function learnId(i, n) {
  if (!i || !n || ids[i] === n) return;
  ids[i] = n;
  try {
   me.remember("ids", JSON.stringify(ids));
  } catch (e) {}
  let k = 0;
  laps.forEach(l => {
   if (!l.car && l.cid === i) {
    l.car = n;
    k++;
   }
  });
  if (k) {
   save();
   if (s) s.sig = "";
  }
  log("Auto gemerkt: " + n + (k ? " (" + k + " Runden zugeordnet)" : ""));
 }
 let idK = "", idN = 0, carCache = "", carAt = 0, carLogged = false;
 const startAt = Date.now();
 let s = null;
 function str(v) {
  return typeof v === "string" && v.trim() ? v.trim() : "";
 }
 const UP = {
  lms: "LMS",
  gt: "GT",
  rs: "RS",
  gts: "GTS",
  amg: "AMG",
  bmw: "BMW",
  ktm: "KTM",
  csl: "CSL",
  gtam: "GTAm",
  sto: "STO",
  mx: "MX",
  v6: "V6",
  v8: "V8",
  v10: "V10",
  zl1: "ZL1",
  sf25: "SF25"
 };
 function prettyCar(id) {
  return id.replace(/^ks_/i, "").split("_").filter(Boolean).map(w => UP[w] || (/\d/.test(w) || w.length === 1 ? w.toUpperCase() : w.charAt(0).toUpperCase() + w.slice(1))).join(" ");
 }
 function curCar() {
  const now = Date.now();
  if (now - carAt < 2e3) return carCache;
  carAt = now;
  let n = "";
  try {
   const c = window.ModelCurrentCar || {}, lf = c.low_frequency || {};
   [ "car_display_name", "car_name", "display_name", "car_model_name", "model_name" ].some(k => (n = str(c[k]) || str(lf[k])) !== "");
   if (!n) {
    const dh = lf.display_htmls;
    if (dh && typeof dh.length === "number") for (let i = 0; i < dh.length; i++) {
     const m = /cars[\\\/](ks_[a-z0-9_]+)/i.exec(String(dh[i] || ""));
     if (m && !/common_assets/i.test(dh[i])) {
      n = prettyCar(m[1]);
      break;
     }
    }
   }
   if (!n) {
    const fr = window.ModelUIFreeRoamCars, d = fr && fr.details;
    if (d && typeof d.length === "number") for (let i = 0; i < d.length; i++) {
     const x = d[i];
     if (x && (x.is_player === true || x.is_player === 1)) {
      n = str(x.car_name) || str(x.car_display_name);
      break;
     }
    }
   }
   const id = carId();
   if (n) {
    const k = id + n;
    if (k === idK) {
     if (++idN >= 4) learnId(id, n);
    } else {
     idK = k;
     idN = 0;
    }
   } else if (id && ids[id]) n = ids[id];
   if (!carLogged && (n || now - startAt > 15e3)) {
    carLogged = true;
    log('Auto erkannt: "' + n + '"');
   }
  } catch (e) {}
  if (n && n !== carCache) {
   log("Auto: " + n);
   if (s) {
    s.vcar = null;
    s.vlay = null;
    s.sig = "";
   }
  }
  carCache = n;
  return n;
 }
 function speedKmh(c) {
  const v = num(c && c.display_speed_kmh);
  if (v !== null) return v;
  const m = num(c && c.speed);
  return m === null ? 0 : m;
 }
 function addLap(t, why, extra) {
  if (!(t > (extra && extra.lay === "GP" ? 8e4 : 29e4) && t < 36e5)) return null;
  const car = curCar(), e = {
   t: Math.round(t),
   at: Date.now(),
   car: car || undefined
  };
  if (!car) {
   const i = carId();
   if (i) e.cid = i;
  }
  if (extra) {
   if (extra.lay) e.lay = extra.lay;
   if (extra.sec) e.sec = extra.sec;
   if (extra.vmax) e.vmax = extra.vmax;
   if (extra.vavg) e.vavg = extra.vavg;
   if (extra.vz) e.vz = extra.vz;
   if (extra.fu) e.fu = extra.fu;
   if (extra.z) e.z = extra.z;
  }
  laps.push(e);
  save();
  dayAdd(0, 1);
  log("Lap " + fmt(t) + " (" + why + ", " + carOf(e) + (e.sec ? ", sectors " + e.sec.map(x => x === null ? "-" : (x / 1e3).toFixed(2)).join("/") : "") + ")");
  if (s) s.sig = "";
  return e;
 }
 function commitRun(run, t, why) {
  const sec = run.sec && run.sec.every(x => num(x) !== null && x > 0) ? run.sec.map(x => Math.round(x)) : null;
  if (sec) {
   const sum4 = sec[0] + sec[1] + sec[2] + sec[3];
   sec[4] = Math.round(t - sum4);
   if (sec[4] <= 0) sec.length = 0;
  }
  const g = curCar() ? curCar() + suf(run.lay) : OTHER + suf(run.lay);
  const prevBest = bestLap(lapsOf(g));
  oldBest(g, run.lay);
  const z = run.g ? zonesOf(run.g, t) : null, zg = z && z.filter(v => v === null).length <= 3 ? z : null;
  if (s) s.zb0 = getZB(g, run.lay);
  if (zg) addZB(g, run.lay, zg);
  const e = addLap(t, why, {
   lay: run.lay,
   sec: sec && sec.length === 5 ? sec : null,
   vmax: run.vmax ? Math.round(run.vmax) : 0,
   vavg: run.vavg ? Math.round(run.vavg) : 0,
   vz: run.vz ? Math.round(run.vz) : 0,
   fu: run.fu ? Math.round(run.fu * 100) / 100 : 0,
   z: zg
  });
  if (!e) return;
  if (zg) addTR(g, e, run.tr);
  const isBest = !prevBest || t < prevBest.t;
  const ref = getRef(g);
  if (run.p && run.p.length > 20 && (!ref || t < ref.t - 1)) {
   const r = {
    t: Math.round(t),
    p: run.p,
    b: ref && ref.b ? ref.b : makeBounds(run.p)
   };
   setRef(g, r);
   log("New reference lap " + g + " (" + fmt(t) + ", " + run.p.length + " points)");
  }
  if (e.sec) {
   const bs = getBS(g).slice();
   let ch = false;
   e.sec.forEach((x, k) => {
    if (bs[k] === null || x < bs[k]) {
     bs[k] = x;
     ch = true;
    }
   });
   if (ch) setBS(g, bs);
  }
  if (s) {
   s.vcar = null;
   s.vlay = null;
   s.flash = {
    until: Date.now() + 15e3,
    best: isBest
   };
   s.sig = "";
  }
 }
 const ZN = [ [ "Tiergarten", 3329, 5419, -.62, .785 ], [ "Hohenrain", 3173, 5638, -.679, .734 ], [ "T13", 2956, 5798, -.866, .5 ], [ "Sabine-Schmitz-Kurve", 2827, 5745, -.715, -.699 ], [ "Hatzenbachbogen", 2612, 5786, -.644, .765 ], [ "Hatzenbach", 2350, 5818, -.901, -.434 ], [ "Hocheichen", 1769, 5548, -.991, -.134 ], [ "Quiddelbacher Höhe", 1592, 5380, -.821, -.571 ], [ "Flugplatz", 1251, 5091, -.636, -.772 ], [ "Kottenborn", 1189, 4639, .186, -.983 ], [ "Schwedenkreuz", 1085, 4010, -.387, -.922 ], [ "Aremberg", 814, 3660, -.907, -.421 ], [ "Fuchsröhre", 843, 3478, .925, -.379 ], [ "Adenauer Forst", 1415, 2969, .392, -.92 ], [ "Metzgesfeld", 1590, 2483, .793, -.609 ], [ "Kallenhard", 1754, 1817, -.827, -.563 ], [ "Spiegelkurve", 1761, 1665, .881, -.474 ], [ "Miss-Hit-Miss", 1907, 1514, .301, -.954 ], [ "Wehrseifen", 2237, 1434, .819, .573 ], [ "Breidscheid", 2502, 1472, .998, -.064 ], [ "Ex-Mühle", 2870, 1358, .043, -.999 ], [ "Lauda-Linksknick", 3069, 1217, .951, -.308 ], [ "Bergwerk", 3485, 1066, .806, -.593 ], [ "Kesselchen", 3647, 1212, -.082, .997 ], [ "Mutkurve", 4779, 1893, .831, .556 ], [ "Klostertal", 5143, 1896, .838, -.545 ], [ "Steilstrecke", 5473, 1729, .989, -.145 ], [ "Karussell", 5509, 1893, -.792, .611 ], [ "Hohe Acht", 5522, 1924, .866, -.5 ], [ "Hedwigshöhe", 6214, 1499, .966, .259 ], [ "Wippermann", 6380, 1581, .667, .745 ], [ "Eschbach", 6594, 1715, .673, .74 ], [ "Brünnchen", 6705, 2111, .958, .286 ], [ "Eiskurve", 6650, 2362, -.995, -.1 ], [ "Pflanzgarten I", 6433, 2507, -.573, .819 ], [ "Pflanzgarten II", 6251, 3005, -.953, .303 ], [ "Stefan-Bellof-S", 6033, 3224, -.451, .893 ], [ "Schwalbenschwanz", 5586, 3507, -.946, .325 ], [ "Kleines Karussell", 5159, 3496, -.823, .567 ], [ "Galgenkopf", 5230, 3718, .948, .318 ], [ "Döttinger Höhe", 5274, 4116, -.871, .49 ] ], ZG = [ [ "GP Start/Ziel|GP start/finish", 2893, 5842, -.74, .673 ], [ "Mercedes-Arena", 2299, 6436, -.804, .594 ], [ "Ford-Kurve", 2112, 6626, -.228, .974 ], [ "Dunlop-Kehre", 2058, 7057, -.889, .457 ], [ "Schumacher-S", 1826, 7180, .741, -.672 ], [ "Michelin-Kurve", 1952, 6826, .276, -.961 ], [ "Warsteiner-Kurve", 1964, 6452, -.935, -.354 ], [ "Advan-Bogen", 1950, 6266, .648, -.761 ], [ "NGK-Schikane|NGK chicane", 2369, 5994, .978, -.211 ], [ "Nordschleife-Zufahrt|Nordschleife link", 2728, 5842, .98, -.198 ] ];
 const iSS = ZN.findIndex(z => z[0] === "Sabine-Schmitz-Kurve");
 const ZL = {
  "": {
   n0: "Antoniusbuche",
   g: ZN
  },
  "24h": {
   n0: "Antoniusbuche",
   g: ZN.slice(0, 2).concat(ZG, ZN.slice(iSS))
  },
  GP: {
   n0: "Start/Ziel|Start/finish",
   g: ZG.slice(1).map(z => /^Nordschleife/.test(z[0]) ? [ "Coca-Cola-Kurve" ].concat(z.slice(1)) : z)
  }
 };
 const zNames = y => [ ZL[y].n0 ].concat(ZL[y].g.map(z => z[0]));
 const zNm = n => {
  const a = n.split("|");
  return a.length > 1 && typeof _lg !== "undefined" && _lg !== "de" ? a[1] : a[0];
 };
 function gateTimes(y, P, grob) {
  const G = ZL[y].g, out = G.map(() => null), n = P.length;
  let gi = 0;
  const D = (i, j) => Math.max(.1, Math.hypot(P[j][0] - P[i][0], P[j][1] - P[i][1]));
  const slope = i => {
   const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1);
   let d = 0;
   for (let k = a; k < b; k++) d += D(k, k + 1);
   return (P[b][2] - P[a][2]) / d;
  };
  for (let i = 0; i < n - 1 && gi < G.length; i++) {
   const a = P[i], b = P[i + 1];
   for (let k = gi; k < Math.min(G.length, gi + 3); k++) {
    const z = G[k], sa = (a[0] - z[1]) * z[3] + (a[1] - z[2]) * z[4], sb = (b[0] - z[1]) * z[3] + (b[1] - z[2]) * z[4];
    if (!(sa < 0 && sb >= 0)) continue;
    const f = sa / (sa - sb), x = a[0] + (b[0] - a[0]) * f, q = a[1] + (b[1] - a[1]) * f;
    if (Math.abs((x - z[1]) * z[4] - (q - z[2]) * z[3]) > 40) continue;
    let t = a[2] + (b[2] - a[2]) * f;
    if (grob) {
     const d = D(i, i + 1), f2 = f * f, f3 = f2 * f;
     t = (2 * f3 - 3 * f2 + 1) * a[2] + (f3 - 2 * f2 + f) * d * slope(i) + (3 * f2 - 2 * f3) * b[2] + (f3 - f2) * d * slope(i + 1);
    }
    out[k] = t;
    gi = k + 1;
    k = gi - 1;
   }
  }
  return out;
 }
 function zonesOf(gt, t) {
  const T = [ 0 ].concat(gt, [ t ]), z = [];
  for (let i = 0; i < T.length - 1; i++) {
   const a = T[i], b = T[i + 1];
   z.push(a === null || b === null || b <= a ? null : Math.round(b - a));
  }
  return z;
 }
 const zbCache = {}, zOk = (z, y) => Array.isArray(z) && z.length === ZL[y].g.length + 1;
 function getZB(g, y) {
  if (!(g in zbCache)) {
   let v = null;
   try {
    const t = me.recall("zb_" + hk(g), "");
    v = typeof t === "string" && t ? JSON.parse(t) : null;
   } catch (e) {}
   zbCache[g] = v;
  }
  return zOk(zbCache[g], y) ? zbCache[g] : null;
 }
 function addZB(g, y, z) {
  if (!zOk(z, y)) return;
  const o = getZB(g, y), b = o ? o.slice() : z.map(() => null);
  let ch = !o;
  z.forEach((v, i) => {
   if (v !== null && v > 200 && (b[i] === null || v < b[i] && v > b[i] * .5)) {
    b[i] = v;
    ch = true;
   }
  });
  if (ch) {
   zbCache[g] = b;
   try {
    me.remember("zb_" + hk(g), JSON.stringify(b));
   } catch (e) {}
  }
 }
 const zDone = {};
 function oldBest(g, y) {
  if (zDone[g]) return;
  zDone[g] = 1;
  try {
   const r = getRef(g);
   if (!r || !r.p || r.p.length < 20) return;
   const l = laps.find(q => carOf(q) === g && Math.abs(q.t - r.t) < 2);
   if (!l || zOk(l.z, y)) return;
   const z = zonesOf(gateTimes(y, r.p, true), r.t);
   if (z.filter(v => v === null).length > 3) return;
   l.z = z;
   addZB(g, y, z);
   save();
   if (s) s.sig = "";
  } catch (e) {
   log("Error: " + e);
  }
 }
 const TS = 10, TA = (() => {
  let a = "";
  for (let i = 35; i < 127; i++) if (i !== 92) a += String.fromCharCode(i);
  return a;
 })(), TB = TA.length, TI = {};
 for (let i = 0; i < TB; i++) TI[TA[i]] = i;
 const pct = v => {
  v = num(v);
  if (v === null) return 0;
  return Math.max(0, Math.min(100, v > 1.5 ? v : v * 100));
 };
 function pedals(c, v) {
  return [ Math.max(0, v || 0), pct(c && c.gas_percent), pct(c && c.brake_percent) ];
 }
 const tEnc = (v, g, b) => {
  const n = (Math.min(399, Math.round(v)) * 21 + Math.round(g / 5)) * 21 + Math.round(b / 5);
  return TA[Math.floor(n / TB / TB)] + TA[Math.floor(n / TB) % TB] + TA[n % TB];
 };
 function tDec(t) {
  const o = [];
  if (typeof t !== "string") return o;
  for (let i = 0; i + 2 < t.length; i += 3) {
   let n = (TI[t[i]] * TB + TI[t[i + 1]]) * TB + TI[t[i + 2]];
   if (!(n >= 0)) return [];
   const b = n % 21;
   n = (n - b) / 21;
   const g = n % 21;
   o.push([ (n - g) / 21, g * 5, b * 5 ]);
  }
  return o;
 }
 function traceOf(q, gt, ta, te) {
  const n = q.length, d = [ 0 ];
  if (n < 50) return null;
  for (let i = 1; i < n; i++) d.push(d[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]));
  const at = t => {
   let a = 0, b = n - 1;
   if (t <= q[0][2]) return 0;
   if (t >= q[b][2]) return d[b];
   while (b - a > 1) {
    const m = a + b >> 1;
    if (q[m][2] <= t) a = m; else b = m;
   }
   return d[a] + (d[b] - d[a]) * (t - q[a][2]) / Math.max(1, q[b][2] - q[a][2]);
  };
  const T = [ ta ].concat(gt, [ te ]), out = [];
  let k = 0;
  for (let i = 0; i < T.length - 1; i++) {
   if (T[i] === null || T[i + 1] === null || T[i + 1] <= T[i]) {
    out.push("");
    continue;
   }
   const a = at(T[i]), b = at(T[i + 1]), m = Math.max(1, Math.round((b - a) / TS));
   let s2 = "";
   k = 0;
   {
    let lo = 0, hi = n - 1;
    while (hi - lo > 1) {
     const c = lo + hi >> 1;
     if (d[c] <= a) lo = c; else hi = c;
    }
    k = lo;
   }
   for (let j = 0; j < m; j++) {
    const x = a + (b - a) * j / m;
    while (k < n - 2 && d[k + 1] < x) k++;
    const f = Math.max(0, Math.min(1, (x - d[k]) / Math.max(.01, d[k + 1] - d[k]))), P = q[k], Q = q[k + 1], w = c => (P[c] || 0) + ((Q[c] || 0) - (P[c] || 0)) * f;
    s2 += tEnc(w(3), w(4), w(5));
   }
   out.push(s2);
  }
  return out;
 }
 const trCache = {};
 function getTR(g) {
  if (!(g in trCache)) {
   let v = null;
   try {
    const t = me.recall("tr_" + hk(g), "");
    v = typeof t === "string" && t ? JSON.parse(t) : null;
   } catch (e) {}
   trCache[g] = v && typeof v === "object" ? v : {};
  }
  return trCache[g];
 }
 function addTR(g, e, tr) {
  if (!tr || !e) return;
  try {
   const o = getTR(g), A = lapsOf(g);
   o[e.at] = tr;
   const have = A.filter(l => o[l.at]), keep = have.slice().sort((a, b) => a.t - b.t).slice(0, 2).concat(have.slice(-2)).map(l => String(l.at)), n = {};
   Object.keys(o).forEach(k => {
    if (keep.indexOf(k) >= 0) n[k] = o[k];
   });
   trCache[g] = n;
   me.remember("tr_" + hk(g), JSON.stringify(n));
   let L = [];
   try {
    const t = me.recall("trl", "");
    L = typeof t === "string" && t ? JSON.parse(t) : [];
   } catch (x) {}
   if (!Array.isArray(L)) L = [];
   const h = hk(g);
   L = [ h ].concat(L.filter(x => x !== h));
   L.slice(6).forEach(x => {
    me.remember("tr_" + x, "");
    for (const c in trCache) if (hk(c) === x) delete trCache[c];
   });
   me.remember("trl", JSON.stringify(L.slice(0, 6)));
  } catch (x) {
   log("Error: " + x);
  }
 }
 function dropTR(g) {
  try {
   delete trCache[g];
   if (me.recall("tr_" + hk(g), "")) me.remember("tr_" + hk(g), "");
  } catch (e) {}
 }
 function traceCmp(g, y, arr, X) {
  const T = getTR(g);
  return X && T[X.at] ? bestLap(arr.filter(l => l !== X && T[l.at] && zOk(l.z, y))) : null;
 }
 function zoneTrace(T, i) {
  const a = tDec(T[i]);
  if (!a.length) return null;
  const p = i > 0 ? tDec(T[i - 1]).slice(-10) : [];
  return {
   lead: p.length,
   z: a,
   all: p.concat(a)
  };
 }
 function brakeAt(r) {
  const A = r.all;
  for (let i = 1; i < A.length - 1; i++) if (A[i][2] >= 15 && A[i - 1][2] < 15 && A[i + 1][2] >= 15) {
   const f = (15 - A[i - 1][2]) / Math.max(1, A[i][2] - A[i - 1][2]);
   return (i - 1 + f - r.lead) * TS;
  }
  return null;
 }
 const T24 = {
  flash: 0,
  hist: [],
  zeroSince: 0,
  lines: null,
  track: null,
  state: "idle",
  lastP: null,
  rec: null,
  lap: null,
  doneRun: null,
  stat: {
   n: 0,
   sum: 0,
   max: 0
  },
  statAt: Date.now(),
  msg: ""
 };
 try {
  const t = me.recall("tflines", "");
  if (typeof t === "string" && t) T24.lines = JSON.parse(t);
 } catch (e) {}
 try {
  const t = me.recall("track24b", "");
  if (typeof t === "string" && t) T24.track = JSON.parse(t);
 } catch (e) {}
 const DEF_TF = [ [ 3570, 5163 ], [ 3529, 5194 ], [ 3491, 5228 ], [ 3455, 5265 ], [ 3420, 5305 ], [ 3388, 5344 ], [ 3355, 5385 ], [ 3323, 5425 ], [ 3292, 5467 ], [ 3264, 5511 ], [ 3237, 5558 ], [ 3208, 5601 ], [ 3173, 5639 ], [ 3138, 5675 ], [ 3107, 5716 ], [ 3081, 5760 ], [ 3032, 5774 ], [ 2982, 5780 ], [ 2941, 5809 ], [ 2891, 5803 ], [ 2853, 5770 ], [ 2817, 5734 ], [ 2785, 5695 ], [ 2755, 5654 ], [ 2706, 5644 ], [ 2674, 5684 ], [ 2652, 5730 ], [ 2626, 5773 ], [ 2589, 5807 ], [ 2546, 5833 ], [ 2498, 5852 ], [ 2447, 5857 ], [ 2398, 5845 ], [ 2353, 5820 ], [ 2308, 5797 ], [ 2260, 5782 ], [ 2209, 5773 ], [ 2158, 5770 ], [ 2108, 5777 ], [ 2058, 5787 ], [ 2013, 5765 ], [ 1983, 5725 ], [ 1957, 5680 ], [ 1917, 5649 ], [ 1886, 5609 ], [ 1858, 5567 ], [ 1810, 5550 ], [ 1760, 5546 ], [ 1710, 5537 ], [ 1675, 5500 ], [ 1665, 5450 ], [ 1635, 5408 ], [ 1594, 5378 ], [ 1552, 5350 ], [ 1509, 5321 ], [ 1467, 5293 ], [ 1425, 5264 ], [ 1384, 5234 ], [ 1345, 5199 ], [ 1311, 5162 ], [ 1278, 5123 ], [ 1245, 5084 ], [ 1212, 5044 ], [ 1180, 5005 ], [ 1151, 4962 ], [ 1133, 4915 ], [ 1125, 4865 ], [ 1129, 4814 ], [ 1144, 4764 ], [ 1164, 4718 ], [ 1182, 4669 ], [ 1193, 4620 ], [ 1200, 4570 ], [ 1204, 4519 ], [ 1206, 4467 ], [ 1203, 4414 ], [ 1199, 4361 ], [ 1191, 4310 ], [ 1180, 4260 ], [ 1165, 4210 ], [ 1148, 4162 ], [ 1128, 4115 ], [ 1108, 4069 ], [ 1088, 4021 ], [ 1068, 3973 ], [ 1049, 3925 ], [ 1030, 3877 ], [ 1008, 3830 ], [ 982, 3787 ], [ 950, 3747 ], [ 912, 3713 ], [ 867, 3685 ], [ 822, 3664 ], [ 776, 3643 ], [ 732, 3617 ], [ 710, 3571 ], [ 731, 3526 ], [ 775, 3502 ], [ 824, 3485 ], [ 871, 3468 ], [ 919, 3447 ], [ 963, 3423 ], [ 1006, 3394 ], [ 1045, 3362 ], [ 1086, 3331 ], [ 1127, 3297 ], [ 1164, 3262 ], [ 1199, 3226 ], [ 1237, 3190 ], [ 1274, 3156 ], [ 1312, 3123 ], [ 1348, 3084 ], [ 1379, 3042 ], [ 1404, 2996 ], [ 1425, 2950 ], [ 1444, 2902 ], [ 1452, 2851 ], [ 1449, 2801 ], [ 1455, 2751 ], [ 1484, 2709 ], [ 1523, 2678 ], [ 1535, 2630 ], [ 1511, 2585 ], [ 1526, 2537 ], [ 1564, 2503 ], [ 1604, 2473 ], [ 1645, 2442 ], [ 1682, 2408 ], [ 1717, 2371 ], [ 1752, 2334 ], [ 1788, 2297 ], [ 1825, 2263 ], [ 1861, 2227 ], [ 1895, 2190 ], [ 1927, 2149 ], [ 1953, 2106 ], [ 1968, 2056 ], [ 1968, 2004 ], [ 1956, 1953 ], [ 1941, 1904 ], [ 1911, 1863 ], [ 1861, 1855 ], [ 1811, 1849 ], [ 1767, 1826 ], [ 1726, 1797 ], [ 1690, 1762 ], [ 1689, 1711 ], [ 1729, 1680 ], [ 1775, 1659 ], [ 1819, 1634 ], [ 1860, 1603 ], [ 1892, 1564 ], [ 1906, 1516 ], [ 1921, 1468 ], [ 1945, 1424 ], [ 1979, 1385 ], [ 2022, 1357 ], [ 2073, 1349 ], [ 2122, 1361 ], [ 2166, 1385 ], [ 2208, 1413 ], [ 2249, 1442 ], [ 2288, 1474 ], [ 2316, 1516 ], [ 2361, 1539 ], [ 2393, 1500 ], [ 2439, 1478 ], [ 2490, 1473 ], [ 2541, 1469 ], [ 2593, 1466 ], [ 2644, 1467 ], [ 2694, 1476 ], [ 2744, 1488 ], [ 2795, 1494 ], [ 2840, 1469 ], [ 2863, 1424 ], [ 2871, 1374 ], [ 2872, 1323 ], [ 2902, 1281 ], [ 2948, 1259 ], [ 2996, 1241 ], [ 3044, 1225 ], [ 3094, 1209 ], [ 3142, 1196 ], [ 3192, 1186 ], [ 3242, 1176 ], [ 3291, 1167 ], [ 3341, 1154 ], [ 3387, 1135 ], [ 3430, 1108 ], [ 3470, 1076 ], [ 3510, 1045 ], [ 3554, 1019 ], [ 3604, 1014 ], [ 3642, 1047 ], [ 3652, 1096 ], [ 3652, 1147 ], [ 3648, 1197 ], [ 3644, 1248 ], [ 3644, 1298 ], [ 3647, 1349 ], [ 3654, 1400 ], [ 3666, 1449 ], [ 3683, 1496 ], [ 3708, 1540 ], [ 3742, 1577 ], [ 3782, 1610 ], [ 3824, 1638 ], [ 3869, 1662 ], [ 3916, 1682 ], [ 3965, 1702 ], [ 4013, 1718 ], [ 4064, 1727 ], [ 4115, 1727 ], [ 4167, 1724 ], [ 4219, 1723 ], [ 4271, 1728 ], [ 4323, 1734 ], [ 4373, 1740 ], [ 4423, 1746 ], [ 4472, 1754 ], [ 4521, 1764 ], [ 4569, 1777 ], [ 4617, 1794 ], [ 4663, 1815 ], [ 4706, 1843 ], [ 4747, 1874 ], [ 4789, 1902 ], [ 4832, 1928 ], [ 4877, 1951 ], [ 4925, 1967 ], [ 4977, 1970 ], [ 5027, 1960 ], [ 5074, 1938 ], [ 5117, 1913 ], [ 5159, 1884 ], [ 5200, 1853 ], [ 5239, 1820 ], [ 5279, 1786 ], [ 5322, 1759 ], [ 5371, 1745 ], [ 5421, 1738 ], [ 5472, 1730 ], [ 5522, 1721 ], [ 5571, 1709 ], [ 5621, 1715 ], [ 5640, 1762 ], [ 5617, 1807 ], [ 5578, 1840 ], [ 5536, 1870 ], [ 5497, 1903 ], [ 5457, 1934 ], [ 5414, 1961 ], [ 5377, 1995 ], [ 5405, 2037 ], [ 5442, 2003 ], [ 5472, 1962 ], [ 5512, 1929 ], [ 5557, 1905 ], [ 5605, 1889 ], [ 5653, 1875 ], [ 5703, 1863 ], [ 5752, 1855 ], [ 5801, 1843 ], [ 5845, 1819 ], [ 5885, 1788 ], [ 5921, 1751 ], [ 5951, 1709 ], [ 5967, 1662 ], [ 5963, 1611 ], [ 5969, 1561 ], [ 5993, 1517 ], [ 6025, 1477 ], [ 6070, 1454 ], [ 6120, 1464 ], [ 6166, 1485 ], [ 6215, 1500 ], [ 6265, 1512 ], [ 6314, 1527 ], [ 6356, 1554 ], [ 6387, 1593 ], [ 6423, 1629 ], [ 6470, 1650 ], [ 6521, 1660 ], [ 6566, 1685 ], [ 6600, 1722 ], [ 6633, 1760 ], [ 6656, 1804 ], [ 6658, 1854 ], [ 6641, 1901 ], [ 6620, 1947 ], [ 6605, 1996 ], [ 6611, 2047 ], [ 6644, 2086 ], [ 6690, 2106 ], [ 6739, 2118 ], [ 6778, 2150 ], [ 6791, 2199 ], [ 6796, 2251 ], [ 6797, 2301 ], [ 6776, 2347 ], [ 6730, 2369 ], [ 6679, 2364 ], [ 6629, 2358 ], [ 6579, 2353 ], [ 6528, 2361 ], [ 6493, 2397 ], [ 6475, 2445 ], [ 6447, 2488 ], [ 6415, 2528 ], [ 6389, 2573 ], [ 6373, 2622 ], [ 6369, 2673 ], [ 6373, 2725 ], [ 6375, 2776 ], [ 6376, 2827 ], [ 6377, 2878 ], [ 6364, 2927 ], [ 6333, 2968 ], [ 6290, 2994 ], [ 6240, 3006 ], [ 6192, 3023 ], [ 6151, 3055 ], [ 6117, 3092 ], [ 6084, 3131 ], [ 6057, 3173 ], [ 6033, 3219 ], [ 6012, 3265 ], [ 5984, 3308 ], [ 5949, 3344 ], [ 5907, 3373 ], [ 5863, 3400 ], [ 5819, 3429 ], [ 5772, 3452 ], [ 5721, 3465 ], [ 5671, 3478 ], [ 5623, 3494 ], [ 5574, 3513 ], [ 5526, 3530 ], [ 5476, 3543 ], [ 5426, 3545 ], [ 5376, 3530 ], [ 5334, 3502 ], [ 5296, 3469 ], [ 5249, 3452 ], [ 5201, 3467 ], [ 5159, 3495 ], [ 5118, 3523 ], [ 5080, 3557 ], [ 5071, 3607 ], [ 5100, 3648 ], [ 5140, 3681 ], [ 5186, 3704 ], [ 5234, 3721 ], [ 5283, 3734 ], [ 5331, 3750 ], [ 5372, 3779 ], [ 5401, 3821 ], [ 5418, 3869 ], [ 5429, 3919 ], [ 5428, 3970 ], [ 5409, 4017 ], [ 5373, 4054 ], [ 5332, 4083 ], [ 5287, 4108 ], [ 5242, 4134 ], [ 5197, 4159 ], [ 5154, 4185 ], [ 5110, 4211 ], [ 5065, 4238 ], [ 5021, 4264 ], [ 4977, 4290 ], [ 4933, 4316 ], [ 4893, 4340 ], [ 4846, 4366 ], [ 4795, 4397 ], [ 4738, 4431 ] ];
 const DEF_24 = [ [ 3570, 5164 ], [ 3528, 5194 ], [ 3489, 5228 ], [ 3453, 5266 ], [ 3421, 5305 ], [ 3388, 5345 ], [ 3356, 5384 ], [ 3324, 5425 ], [ 3292, 5467 ], [ 3263, 5511 ], [ 3239, 5556 ], [ 3209, 5599 ], [ 3174, 5636 ], [ 3139, 5672 ], [ 3109, 5713 ], [ 3085, 5758 ], [ 3038, 5774 ], [ 2987, 5778 ], [ 2944, 5805 ], [ 2903, 5836 ], [ 2864, 5869 ], [ 2828, 5904 ], [ 2794, 5941 ], [ 2759, 5979 ], [ 2725, 6017 ], [ 2690, 6053 ], [ 2655, 6090 ], [ 2619, 6126 ], [ 2582, 6163 ], [ 2547, 6199 ], [ 2511, 6237 ], [ 2473, 6276 ], [ 2437, 6312 ], [ 2402, 6348 ], [ 2366, 6384 ], [ 2328, 6417 ], [ 2288, 6447 ], [ 2245, 6474 ], [ 2201, 6450 ], [ 2219, 6403 ], [ 2248, 6361 ], [ 2247, 6310 ], [ 2210, 6275 ], [ 2159, 6269 ], [ 2107, 6281 ], [ 2061, 6303 ], [ 2039, 6349 ], [ 2077, 6382 ], [ 2127, 6390 ], [ 2142, 6438 ], [ 2132, 6487 ], [ 2121, 6537 ], [ 2111, 6586 ], [ 2099, 6636 ], [ 2086, 6685 ], [ 2069, 6732 ], [ 2053, 6781 ], [ 2045, 6831 ], [ 2063, 6878 ], [ 2108, 6907 ], [ 2154, 6930 ], [ 2166, 6979 ], [ 2129, 7014 ], [ 2082, 7034 ], [ 2037, 7056 ], [ 1995, 7085 ], [ 1956, 7116 ], [ 1920, 7150 ], [ 1887, 7188 ], [ 1856, 7230 ], [ 1830, 7273 ], [ 1804, 7317 ], [ 1762, 7346 ], [ 1722, 7315 ], [ 1739, 7267 ], [ 1776, 7232 ], [ 1814, 7199 ], [ 1851, 7164 ], [ 1887, 7128 ], [ 1920, 7090 ], [ 1943, 7045 ], [ 1945, 6995 ], [ 1935, 6945 ], [ 1936, 6895 ], [ 1948, 6845 ], [ 1962, 6796 ], [ 1979, 6746 ], [ 1997, 6698 ], [ 2015, 6649 ], [ 2031, 6600 ], [ 2045, 6550 ], [ 2039, 6500 ], [ 2002, 6465 ], [ 1953, 6452 ], [ 1906, 6432 ], [ 1878, 6390 ], [ 1886, 6340 ], [ 1918, 6299 ], [ 1951, 6260 ], [ 1984, 6222 ], [ 2016, 6182 ], [ 2048, 6141 ], [ 2083, 6102 ], [ 2121, 6069 ], [ 2165, 6041 ], [ 2213, 6021 ], [ 2262, 6008 ], [ 2312, 5998 ], [ 2362, 5988 ], [ 2411, 5977 ], [ 2460, 5965 ], [ 2510, 5951 ], [ 2558, 5937 ], [ 2599, 5908 ], [ 2629, 5868 ], [ 2672, 5841 ], [ 2723, 5832 ], [ 2772, 5823 ], [ 2816, 5799 ], [ 2828, 5750 ], [ 2798, 5710 ], [ 2767, 5670 ], [ 2728, 5639 ], [ 2684, 5663 ], [ 2663, 5710 ], [ 2639, 5755 ], [ 2605, 5794 ], [ 2559, 5826 ], [ 2513, 5847 ], [ 2462, 5856 ], [ 2412, 5849 ], [ 2365, 5827 ], [ 2320, 5802 ], [ 2272, 5784 ], [ 2221, 5774 ], [ 2171, 5770 ], [ 2120, 5774 ], [ 2072, 5787 ], [ 2023, 5773 ], [ 1989, 5736 ], [ 1965, 5691 ], [ 1927, 5658 ], [ 1893, 5620 ], [ 1868, 5576 ], [ 1821, 5555 ], [ 1771, 5549 ], [ 1721, 5542 ], [ 1682, 5510 ], [ 1667, 5462 ], [ 1644, 5417 ], [ 1604, 5384 ], [ 1561, 5356 ], [ 1518, 5329 ], [ 1476, 5300 ], [ 1434, 5271 ], [ 1392, 5240 ], [ 1353, 5207 ], [ 1317, 5172 ], [ 1284, 5133 ], [ 1252, 5092 ], [ 1220, 5052 ], [ 1187, 5012 ], [ 1155, 4971 ], [ 1134, 4923 ], [ 1126, 4873 ], [ 1128, 4821 ], [ 1142, 4772 ], [ 1162, 4724 ], [ 1180, 4677 ], [ 1193, 4627 ], [ 1201, 4575 ], [ 1205, 4525 ], [ 1206, 4474 ], [ 1204, 4422 ], [ 1200, 4370 ], [ 1192, 4318 ], [ 1183, 4268 ], [ 1169, 4217 ], [ 1152, 4167 ], [ 1132, 4118 ], [ 1110, 4072 ], [ 1090, 4026 ], [ 1070, 3978 ], [ 1051, 3931 ], [ 1033, 3883 ], [ 1012, 3836 ], [ 987, 3791 ], [ 957, 3749 ], [ 918, 3713 ], [ 874, 3688 ], [ 827, 3666 ], [ 781, 3646 ], [ 737, 3621 ], [ 714, 3576 ], [ 733, 3529 ], [ 776, 3502 ], [ 824, 3486 ], [ 872, 3469 ], [ 920, 3448 ], [ 964, 3424 ], [ 1006, 3393 ], [ 1045, 3361 ], [ 1085, 3330 ], [ 1125, 3298 ], [ 1164, 3263 ], [ 1201, 3225 ], [ 1238, 3189 ], [ 1275, 3155 ], [ 1314, 3121 ], [ 1350, 3083 ], [ 1381, 3041 ], [ 1404, 2997 ], [ 1425, 2951 ], [ 1442, 2903 ], [ 1451, 2852 ], [ 1450, 2800 ], [ 1456, 2749 ], [ 1485, 2708 ], [ 1524, 2677 ], [ 1535, 2628 ], [ 1512, 2584 ], [ 1526, 2535 ], [ 1565, 2501 ], [ 1607, 2470 ], [ 1647, 2439 ], [ 1687, 2405 ], [ 1723, 2368 ], [ 1757, 2331 ], [ 1793, 2295 ], [ 1830, 2261 ], [ 1867, 2225 ], [ 1901, 2187 ], [ 1932, 2145 ], [ 1957, 2100 ], [ 1969, 2049 ], [ 1967, 1998 ], [ 1954, 1948 ], [ 1941, 1899 ], [ 1907, 1861 ], [ 1857, 1855 ], [ 1806, 1848 ], [ 1762, 1822 ], [ 1720, 1793 ], [ 1687, 1754 ], [ 1697, 1705 ], [ 1738, 1675 ], [ 1783, 1653 ], [ 1828, 1626 ], [ 1868, 1593 ], [ 1897, 1551 ], [ 1909, 1502 ], [ 1929, 1454 ], [ 1956, 1410 ], [ 1991, 1375 ], [ 2036, 1352 ], [ 2086, 1352 ], [ 2134, 1367 ], [ 2178, 1392 ], [ 2221, 1421 ], [ 2263, 1451 ], [ 2299, 1487 ], [ 2324, 1531 ], [ 2374, 1528 ], [ 2407, 1489 ], [ 2456, 1474 ], [ 2507, 1470 ], [ 2557, 1468 ], [ 2607, 1466 ], [ 2658, 1469 ], [ 2708, 1479 ], [ 2758, 1492 ], [ 2809, 1492 ], [ 2849, 1460 ], [ 2868, 1412 ], [ 2870, 1362 ], [ 2874, 1311 ], [ 2911, 1276 ], [ 2956, 1254 ], [ 3004, 1237 ], [ 3053, 1221 ], [ 3103, 1207 ], [ 3153, 1194 ], [ 3202, 1183 ], [ 3251, 1173 ], [ 3302, 1163 ], [ 3351, 1150 ], [ 3397, 1130 ], [ 3440, 1102 ], [ 3482, 1071 ], [ 3523, 1040 ], [ 3567, 1015 ], [ 3618, 1015 ], [ 3646, 1057 ], [ 3653, 1108 ], [ 3651, 1159 ], [ 3646, 1210 ], [ 3644, 1261 ], [ 3646, 1312 ], [ 3650, 1363 ], [ 3658, 1413 ], [ 3672, 1463 ], [ 3693, 1510 ], [ 3722, 1554 ], [ 3758, 1590 ], [ 3798, 1621 ], [ 3843, 1648 ], [ 3889, 1670 ], [ 3937, 1689 ], [ 3986, 1708 ], [ 4034, 1722 ], [ 4084, 1729 ], [ 4135, 1729 ], [ 4186, 1727 ], [ 4237, 1727 ], [ 4289, 1730 ], [ 4341, 1735 ], [ 4393, 1741 ], [ 4445, 1749 ], [ 4496, 1758 ], [ 4548, 1771 ], [ 4597, 1785 ], [ 4646, 1805 ], [ 4691, 1832 ], [ 4733, 1862 ], [ 4773, 1893 ], [ 4817, 1920 ], [ 4862, 1943 ], [ 4909, 1963 ], [ 4959, 1971 ], [ 5009, 1964 ], [ 5056, 1945 ], [ 5100, 1920 ], [ 5142, 1893 ], [ 5183, 1863 ], [ 5223, 1832 ], [ 5262, 1799 ], [ 5302, 1768 ], [ 5349, 1748 ], [ 5399, 1739 ], [ 5450, 1732 ], [ 5500, 1724 ], [ 5550, 1714 ], [ 5600, 1707 ], [ 5639, 1739 ], [ 5631, 1789 ], [ 5596, 1826 ], [ 5554, 1856 ], [ 5514, 1888 ], [ 5474, 1920 ], [ 5432, 1950 ], [ 5390, 1978 ], [ 5383, 2028 ], [ 5433, 2026 ], [ 5456, 1980 ], [ 5490, 1943 ], [ 5533, 1917 ], [ 5580, 1898 ], [ 5628, 1883 ], [ 5677, 1869 ], [ 5728, 1858 ], [ 5778, 1850 ], [ 5826, 1831 ], [ 5867, 1802 ], [ 5904, 1768 ], [ 5937, 1730 ], [ 5961, 1686 ], [ 5968, 1636 ], [ 5964, 1585 ], [ 5980, 1537 ], [ 6009, 1495 ], [ 6046, 1461 ], [ 6096, 1455 ], [ 6143, 1475 ], [ 6191, 1494 ], [ 6241, 1506 ], [ 6290, 1519 ], [ 6337, 1542 ], [ 6375, 1575 ], [ 6407, 1615 ], [ 6448, 1644 ], [ 6496, 1658 ], [ 6545, 1671 ], [ 6586, 1702 ], [ 6618, 1743 ], [ 6649, 1785 ], [ 6662, 1834 ], [ 6650, 1883 ], [ 6628, 1928 ], [ 6611, 1976 ], [ 6605, 2027 ], [ 6628, 2071 ], [ 6670, 2100 ], [ 6719, 2113 ], [ 6766, 2134 ], [ 6791, 2178 ], [ 6794, 2229 ], [ 6798, 2279 ], [ 6790, 2329 ], [ 6753, 2364 ], [ 6702, 2370 ], [ 6651, 2363 ], [ 6601, 2355 ], [ 6551, 2354 ], [ 6506, 2377 ], [ 6483, 2422 ], [ 6462, 2468 ], [ 6431, 2508 ], [ 6402, 2549 ], [ 6382, 2595 ], [ 6369, 2646 ], [ 6371, 2698 ], [ 6375, 2750 ], [ 6375, 2802 ], [ 6378, 2853 ], [ 6373, 2903 ], [ 6351, 2950 ], [ 6314, 2984 ], [ 6269, 3006 ], [ 6222, 3024 ], [ 6173, 3037 ], [ 6137, 3072 ], [ 6102, 3108 ], [ 6070, 3148 ], [ 6046, 3193 ], [ 6027, 3240 ], [ 6002, 3286 ], [ 5970, 3325 ], [ 5931, 3358 ], [ 5888, 3384 ], [ 5846, 3412 ], [ 5803, 3438 ], [ 5755, 3457 ], [ 5706, 3469 ], [ 5657, 3483 ], [ 5608, 3501 ], [ 5558, 3519 ], [ 5509, 3533 ], [ 5458, 3543 ], [ 5407, 3542 ], [ 5360, 3523 ], [ 5323, 3490 ], [ 5282, 3459 ], [ 5231, 3456 ], [ 5185, 3477 ], [ 5144, 3506 ], [ 5104, 3537 ], [ 5069, 3573 ], [ 5078, 3623 ], [ 5115, 3658 ], [ 5156, 3687 ], [ 5202, 3706 ], [ 5249, 3723 ], [ 5297, 3740 ], [ 5344, 3756 ], [ 5382, 3789 ], [ 5407, 3833 ], [ 5422, 3881 ], [ 5430, 3932 ], [ 5423, 3982 ], [ 5399, 4028 ], [ 5364, 4064 ], [ 5322, 4092 ], [ 5277, 4115 ], [ 5233, 4139 ], [ 5190, 4165 ], [ 5146, 4192 ], [ 5102, 4219 ], [ 5058, 4245 ], [ 5014, 4271 ], [ 4970, 4298 ], [ 4927, 4324 ], [ 4883, 4351 ], [ 4840, 4377 ], [ 4795, 4404 ], [ 4752, 4430 ], [ 4752, 4430 ] ];
 const DEF_LINES = {
  s: {
   x: 3569.6887,
   y: 5162.5547,
   nx: -.8306,
   ny: .5569
  },
  f: {
   x: 4738,
   y: 4431,
   nx: -.859,
   ny: .512
  }
 }, DEF_24CP = {
  cps: [ [ 2096, 6285 ], [ 2046, 6526 ], [ 2267, 5783 ], [ 1193, 4324 ], [ 1472, 2721 ], [ 2319, 1525 ], [ 3755, 1586 ], [ 5606, 1817 ], [ 6618, 1952 ], [ 5717, 3466 ] ],
  len: 24328
 };
 if (!T24.lines) T24.lines = JSON.parse(JSON.stringify(DEF_LINES));
 if (!T24.track) T24.track = DEF_24CP;
 const CP_R = 70, LINE_LAT = 45, JUMP = 400, MIN24 = 22500, PSTEP = 50, REF_R = 45;
 const GPL = {
  x: 2511.2,
  y: 6230.3,
  nx: -.697,
  ny: .717
 }, GPC = [ [ 2107, 6281 ], [ 1762, 7346 ], [ 2038, 6526 ], [ 1886, 6340 ], [ 2834, 5880 ] ], GPMIN = 4700, GPMAX = 5700;
 T24.gp = null;
 T24.jobs = [];
 T24.lay = "";
 T24.mixed = false;
 T24.avg = 40;
 function fine(ln, t0) {
  const W = Math.min(1500, Math.max(700, T24.avg * 4));
  let q = [];
  for (const h of T24.hist) if (Math.abs(h.t - t0) <= W) q.push([ (h.x - ln.x) * ln.nx + (h.y - ln.y) * ln.ny, h.t - t0 ]);
  for (let r = 0; r < 3; r++) {
   const n = q.length;
   if (n < 4 || !q.some(p => p[0] < 0) || !q.some(p => p[0] > 0)) return t0;
   const sc = Math.max.apply(null, q.map(p => Math.abs(p[0])));
   if (!(sc > 3)) return t0;
   const S = [ 0, 0, 0, 0, 0 ], Y = [ 0, 0, 0 ];
   q.forEach(p => {
    const d = p[0] / sc;
    let m = 1;
    for (let i = 0; i < 5; i++) {
     S[i] += m;
     if (i < 3) Y[i] += m * p[1];
     m *= d;
    }
   });
   const det = (a, b, c, d, e, f, g, h, i) => a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g), Q = det(S[0], S[1], S[2], S[1], S[2], S[3], S[2], S[3], S[4]);
   if (Math.abs(Q) < 1e-9) return t0;
   const A = det(Y[0], S[1], S[2], Y[1], S[2], S[3], Y[2], S[3], S[4]) / Q, B = det(S[0], Y[0], S[2], S[1], Y[1], S[3], S[2], Y[2], S[4]) / Q, C = det(S[0], S[1], Y[0], S[1], S[2], Y[1], S[2], S[3], Y[2]) / Q;
   let wi = -1, wd = 60;
   q.forEach((p, i) => {
    const d = p[0] / sc, e = Math.abs(p[1] - (A + B * d + C * d * d));
    if (e > wd) {
     wd = e;
     wi = i;
    }
   });
   if (wi >= 0 && r < 2) {
    q.splice(wi, 1);
    continue;
   }
   return Math.abs(A) <= Math.max(120, T24.avg * 2) ? t0 + A : t0;
  }
  return t0;
 }
 const later = (t0, fn, fin) => T24.jobs.push({
  at: t0 + Math.min(1500, Math.max(700, T24.avg * 4)),
  fn: fn,
  fin: fin
 });
 function startFine(L, ln) {
  const a = L.t0;
  later(a, () => {
   const d = fine(ln, a) - a;
   L.t0 = a + d;
   L.fd = d;
  });
 }
 function enable24() {
  const M = (window.ksUI || {}).Models, off = M && M.Disabled;
  if (!off || !off.length) return;
  for (const n of [ "ModelUIFreeRoamCars" ]) if (off.indexOf(n) >= 0) {
   try {
    M.enable(n);
   } catch (e) {}
  }
 }
 function myPos() {
  const fr = window.ModelUIFreeRoamCars, P = fr && fr.positions, D = fr && fr.details;
  if (!P || typeof P.length !== "number") return null;
  for (let i = 0; i < P.length; i++) {
   const p = P[i], d = D && D[i];
   if (!p) continue;
   const me_ = p.is_player === true || p.is_player === 1 || d && (d.is_player === true || d.is_player === 1);
   if (!me_) continue;
   const x = num(p.coord_x), y = num(p.coord_y);
   if (x === null || y === null || x === 0 && y === 0) return null;
   return {
    x: x,
    y: y
   };
  }
  return null;
 }
 function segDist(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy;
  let t = L ? ((px - ax) * dx + (py - ay) * dy) / L : 0;
  t = Math.max(0, Math.min(1, t));
  const qx = ax + t * dx - px, qy = ay + t * dy - py;
  return Math.sqrt(qx * qx + qy * qy);
 }
 function crossLine(a, b, ln) {
  if (!ln) return null;
  const sa = (a.x - ln.x) * ln.nx + (a.y - ln.y) * ln.ny, sb = (b.x - ln.x) * ln.nx + (b.y - ln.y) * ln.ny;
  if (!(sa < 0 && sb >= 0)) return null;
  const f = sa / (sa - sb), x = a.x + (b.x - a.x) * f, y = a.y + (b.y - a.y) * f, lat = Math.abs((x - ln.x) * ln.ny - (y - ln.y) * ln.nx);
  if (lat > LINE_LAT) return null;
  return a.t + (b.t - a.t) * f;
 }
 function msg24(m) {
  if (T24.msg !== m) {
   T24.msg = m;
   log("24h: " + m);
  }
 }
 function posAt(t) {
  const H = T24.hist;
  if (!H.length) return null;
  if (t <= H[0].t) return H[0];
  for (let i = 1; i < H.length; i++) {
   if (H[i].t >= t) {
    const a = H[i - 1], b = H[i], f = (t - a.t) / Math.max(1, b.t - a.t);
    return {
     x: a.x + (b.x - a.x) * f,
     y: a.y + (b.y - a.y) * f
    };
   }
  }
  return H[H.length - 1];
 }
 function learnLine(kind, t) {
  const p = posAt(t), q = posAt(t - 1500);
  if (!p || !q) return;
  const d = Math.hypot(p.x - q.x, p.y - q.y);
  if (d < 15) {
   log("24h: " + kind + " nicht gelernt (zu langsam)");
   return;
  }
  const df = DEF_LINES[kind];
  if (Math.hypot(df.x - p.x, df.y - p.y) > 400) return;
  const o0 = T24.lines[kind], pd = T24.pend = T24.pend || {};
  if (o0 && Math.hypot(o0.x - p.x, o0.y - p.y) >= 60) {
   const q0 = pd[kind];
   pd[kind] = {
    x: p.x,
    y: p.y
   };
   if (!q0 || Math.hypot(q0.x - p.x, q0.y - p.y) > 40) {
    log((kind === "s" ? "Start" : "Finish") + " line: outlier ignored at " + Math.round(p.x) + "/" + Math.round(p.y));
    return;
   }
  }
  pd[kind] = null;
  const old = T24.lines[kind];
  T24.lines[kind] = {
   x: Math.round(p.x * 10) / 10,
   y: Math.round(p.y * 10) / 10,
   nx: (p.x - q.x) / d,
   ny: (p.y - q.y) / d
  };
  if (old && Math.hypot(old.x - p.x, old.y - p.y) < 60) T24.lines[kind] = {
   x: (old.x + p.x) / 2,
   y: (old.y + p.y) / 2,
   nx: T24.lines[kind].nx,
   ny: T24.lines[kind].ny
  };
  try {
   me.remember("tflines", JSON.stringify(T24.lines));
  } catch (e) {}
  log((kind === "s" ? "Start" : "Ziel") + "linie gelernt bei " + Math.round(p.x) + "/" + Math.round(p.y));
  if (s) s.sig = "";
 }
 function clock24(cur, now) {
  if (cur === null) return;
  if (cur <= 0) {
   if (!T24.lap) T24.mixed = false;
   if (!T24.zeroSince) T24.zeroSince = now;
   return;
  }
  if (T24.zeroSince && now - T24.zeroSince > 800 && cur < 4e3) learnLine("s", now - cur);
  T24.zeroSince = 0;
 }
 function finish24(resetAt, curAfter) {
  learnLine("f", resetAt - curAfter);
 }
 function startRec() {
  if (!T24.lines.s || !T24.lines.f) {
   msg24("Geht noch nicht: erst 1 normale Touristenfahrten-Runde fahren (Start " + (T24.lines.s ? "ok" : _L("missing", "fehlt")) + ", Ziel " + (T24.lines.f ? "ok" : _L("missing", "fehlt")) + ")");
   T24.flash = Date.now();
   return;
  }
  T24.state = "waitRec";
  T24.rec = null;
  msg24("Bereit - beim nächsten Überfahren vom Start beginnt die Aufnahme");
 }
 function newLap(t0, cur, lay) {
  const c = window.ModelCurrentCar;
  return {
   f0: own(c) ? num(c.fuel_liter_current_quantity) : null,
   t0: t0,
   lay: lay || "",
   gl: false,
   fd: 0,
   hit: 0,
   dist: 0,
   q: [ [ cur.x, cur.y, cur.t ].concat(pedals(c, own(c) ? speedKmh(c) : 0)) ],
   p: [ [ Math.round(cur.x), Math.round(cur.y), Math.round(cur.t - t0) ] ],
   vmax: 0,
   ri: -1,
   rk: "",
   ref: null,
   on: false,
   delta: null,
   sec: [ null, null, null, null, null ],
   sk: 0,
   ss: 0
  };
 }
 function matchRef(L, cur, now) {
  const car = curCar() || OTHER, g = car + suf(L.lay), ref = getRef(g);
  if (!ref || !ref.p || ref.p.length < 20) {
   L.on = false;
   L.delta = null;
   L.ref = null;
   return;
  }
  if (L.rk !== g) {
   L.rk = g;
   L.ref = ref;
   L.ri = -1;
   L.sec = [ null, null, null, null, null ];
   L.sk = -1;
  }
  const P = ref.p, n = P.length;
  let bi = -1, bd = 1e18;
  const lo = L.ri < 0 ? 0 : Math.max(0, L.ri - 3), hi = L.ri < 0 ? L.lay === "GP" && L.dist < 600 ? Math.min(n - 2, 16) : n - 2 : Math.min(n - 2, L.ri + 40);
  for (let i = lo; i <= hi; i++) {
   const d = segDist(cur.x, cur.y, P[i][0], P[i][1], P[i + 1][0], P[i + 1][1]);
   if (d < bd) {
    bd = d;
    bi = i;
   }
  }
  if (bd > REF_R && L.ri >= 0) {
   for (let i = 0; i <= n - 2; i++) {
    const d = segDist(cur.x, cur.y, P[i][0], P[i][1], P[i + 1][0], P[i + 1][1]);
    if (d < bd) {
     bd = d;
     bi = i;
    }
   }
  }
  if (bi < 0 || bd > REF_R) {
   if (L.on && L.ri >= n - 5 && bd < 400) return;
   L.on = false;
   L.delta = null;
   return;
  }
  const a = P[bi], b = P[bi + 1], dx = b[0] - a[0], dy = b[1] - a[1], LL = dx * dx + dy * dy;
  let f = LL ? ((cur.x - a[0]) * dx + (cur.y - a[1]) * dy) / LL : 0;
  f = Math.max(0, Math.min(1, f));
  const rt = a[2] + (b[2] - a[2]) * f, el = now - L.t0;
  const BI = refBI(ref);
  if (L.sk < 0) {
   L.sk = 0;
   while (L.sk < 4 && bi >= BI[L.sk]) L.sk++;
   L.ss = el;
   L.ssOk = L.sk === 0;
   if (L.ssOk) L.ss = 0;
  }
  while (L.sk < 4 && bi >= BI[L.sk]) {
   L.sec[L.sk] = L.ssOk ? el - L.ss : null;
   L.ss = el;
   L.ssOk = true;
   L.sk++;
  }
  L.ri = bi;
  L.on = true;
  L.delta = el - rt;
 }
 function finishLap(L, tf, cur, now) {
  const t = tf - L.t0, tr = T24.track;
  const is24 = !!(tr && L.hit >= tr.cps.length && L.dist > tr.len * .85), isTF = !L.lay && !L.gl && !(tr && L.hit >= 1) && L.dist > 15e3, isGP = L.lay === "GP" && L.hit >= GPC.length && L.dist > GPMIN && L.dist < GPMAX;
  L.p.push([ Math.round(cur.x), Math.round(cur.y), Math.round(t) ]);
  let sec = null;
  if (L.sk === 4 && L.sec.slice(0, 4).every(x => x !== null && x > 0)) {
   sec = L.sec.slice(0, 4);
   sec.push(t - L.ss);
  }
  const c = window.ModelCurrentCar, mine = own(c), fNow = mine ? num(c.fuel_liter_current_quantity) : null, vz = mine ? speedKmh(c) : 0;
  const fu = L.f0 !== null && fNow !== null && L.f0 - fNow > .05 ? L.f0 - fNow : null;
  const run = {
   t: t,
   lay: isGP ? "GP" : is24 ? "24h" : "",
   sec: sec,
   vmax: L.vmax,
   vavg: L.dist / (t / 1e3) * 3.6,
   vz: vz,
   fu: fu,
   p: L.p,
   at: now
  };
  if (is24 || isTF || isGP) try {
   L.q.push([ cur.x, cur.y, cur.t ].concat(pedals(c, vz)));
   const gt = gateTimes(run.lay, L.q);
   run.g = gt.map(x => x === null ? null : x - L.t0);
   run.tr = traceOf(L.q, gt, L.t0, tf);
  } catch (e) {
   log("Error: " + e);
  }
  if (is24 || isGP) later(tf, () => {
   const e = fine(isGP ? GPL : T24.lines.f, tf) - L.t0, d = e - t;
   run.t = e;
   if (run.sec) run.sec[4] += d;
   run.p[run.p.length - 1][2] = Math.round(e);
   commitRun(run, e, run.lay);
  }, 1); else if (isTF) T24.doneRun = run; else if (L.lay !== "GP") log("Ziel ohne gültige Runde (Kontrollpunkte " + L.hit + (tr ? "/" + tr.cps.length : "") + ", " + (L.dist / 1e3).toFixed(1) + " km)");
  return isGP;
 }
 function tick24() {
  try {
   enable24();
   const p = myPos(), now = Date.now();
   for (let i = 0; i < T24.jobs.length; i++) if (now >= T24.jobs[i].at) {
    const f = T24.jobs.splice(i--, 1)[0].fn;
    try {
     f();
    } catch (e) {
     log("Error: " + e);
    }
   }
   if (!p) return;
   const prev = T24.lastP, cc = window.ModelCurrentCar, mine = own(cc), v0 = T24.v0 || 0, v1 = mine ? speedKmh(cc) : 0;
   T24.v0 = v1;
   {
    const fu = mine ? num(cc.fuel_liter_current_quantity) : null, ac = T24.anc;
    if (!ac || Math.hypot(ac.x - p.x, ac.y - p.y) > 3) T24.anc = {
     x: p.x,
     y: p.y,
     t: now
    };
    if (T24.gp && (fu !== null && T24.fuel !== null && T24.fuel !== undefined && fu > T24.fuel + .5 || now - T24.anc.t > 6e4)) {
     T24.gp = null;
     log("GP-Runde abgebrochen (Tank oder Stand)");
    }
    if (fu !== null) T24.fuel = fu;
   }
   if (prev && prev.x === p.x && prev.y === p.y) return;
   const cur = {
    x: p.x,
    y: p.y,
    t: now
   };
   T24.lastP = cur;
   T24.hist.push(cur);
   if (T24.hist.length > 400) T24.hist.splice(0, 100);
   if (!prev) return;
   const dt = now - prev.t;
   if (dt < 1e3) T24.avg += (dt - T24.avg) * .1;
   T24.stat.n++;
   T24.stat.sum += dt;
   if (dt > T24.stat.max) T24.stat.max = dt;
   if (now - T24.statAt > 6e4) {
    T24.statAt = now;
    log("Positions-Takt: Ø " + (T24.stat.n ? Math.round(T24.stat.sum / T24.stat.n) : 0) + " ms, max " + T24.stat.max + " ms");
    T24.stat = {
     n: 0,
     sum: 0,
     max: 0
    };
   }
   const step = Math.hypot(cur.x - prev.x, cur.y - prev.y);
   let jump = step > JUMP || mine && step > 15 + Math.max(v0, v1) / 3.6 * dt / 1e3 * 2;
   if (jump && mine && step <= 90 && T24.lap && !T24.lap.lay && !T24.lap.gl) {
    const L = T24.lap, k = num(cc.current_lap_time_ms);
    if (k !== null && k > 1e3 && Math.abs(k - (now - L.t0)) < 2500) {
     jump = false;
     T24.hist = [ cur ];
     T24.jobs = T24.jobs.filter(j => j.fin);
     T24.gp = null;
     L.rs = (L.rs || 0) + 1;
     log("Reset auf die Strecke - Runde laeuft weiter");
    }
   }
   if (jump) {
    T24.hist = [ cur ];
    T24.jobs = T24.jobs.filter(j => j.fin);
    if (T24.lap) log("Teleport - Runde abgebrochen");
    T24.lap = null;
    T24.gp = null;
    T24.mixed = false;
    if (T24.state === "rec") {
     T24.state = "waitRec";
     T24.rec = null;
     msg24("Aufnahme abgebrochen (Teleport) - wartet wieder auf den Start");
    }
    return;
   }
   if (step < 200) dayAdd(step, 0);
   const S = T24.lines.s, F = T24.lines.f, ts = crossLine(prev, cur, S), tf = crossLine(prev, cur, F), tg = crossLine(prev, cur, GPL), c = window.ModelCurrentCar, v = own(c) ? speedKmh(c) : 0;
   if (T24.state === "waitRec" && ts !== null) {
    T24.rec = {
     t0: ts,
     pts: [ {
      x: Math.round(cur.x),
      y: Math.round(cur.y)
     } ],
     dist: 0
    };
    T24.state = "rec";
    msg24("Aufnahme läuft - Runde mit GP-Abstecher bis ins Touristenfahrten-Ziel fahren");
   } else if (T24.state === "rec") {
    const r = T24.rec;
    r.dist += step;
    const lp = r.pts[r.pts.length - 1];
    if (Math.hypot(cur.x - lp.x, cur.y - lp.y) >= 100) r.pts.push({
     x: Math.round(cur.x),
     y: Math.round(cur.y)
    });
    if (tf !== null) {
     if (r.dist < MIN24) {
      T24.state = "waitRec";
      T24.rec = null;
      msg24("Nur " + (r.dist / 1e3).toFixed(1) + " km - das war eine normale Runde ohne GP. Wartet wieder auf den Start");
     } else {
      const n = r.pts.length, cps = [];
      for (let k = 1; k <= 10; k++) {
       const q = r.pts[Math.min(n - 1, Math.round(k * n / 11))];
       cps.push([ q.x, q.y ]);
      }
      T24.track = {
       cps: cps,
       len: Math.round(r.dist)
      };
      try {
       me.remember("track24b", JSON.stringify(T24.track));
      } catch (e) {}
      T24.state = "idle";
      T24.rec = null;
      msg24("24h-Runde gespeichert (" + (T24.track.len / 1e3).toFixed(1) + " km) - ab jetzt wird gemessen");
      if (T24.lap) T24.lap.hit = T24.track.cps.length;
      if (s) s.sig = "";
     }
    } else T24.msg = "Aufnahme läuft: " + (r.dist / 1e3).toFixed(1) + " km";
   }
   const tr = T24.track;
   if (T24.lap) {
    const L = T24.lap;
    L.dist += step;
    if (step > .5) L.q.push([ cur.x, cur.y, cur.t ].concat(pedals(c, v)));
    if (v > L.vmax) L.vmax = v;
    if (tr) while (L.hit < tr.cps.length && segDist(tr.cps[L.hit][0], tr.cps[L.hit][1], prev.x, prev.y, cur.x, cur.y) < CP_R) L.hit++;
    const lp = L.p[L.p.length - 1];
    if (Math.hypot(cur.x - lp[0], cur.y - lp[1]) >= PSTEP) L.p.push([ Math.round(cur.x), Math.round(cur.y), Math.round(now - L.t0) ]);
    if (tg !== null) {
     if (L.gl) {
      T24.lap = null;
      T24.mixed = true;
      log("GP-Kurs - Nordschleifen-Zeit gestoppt");
     } else L.gl = true;
    }
    if (T24.state !== "rec" || T24.lap) {
     L.lay = L.gl || tr && L.hit >= 1 ? "24h" : "";
     matchRef(L, cur, now);
    }
    if (L.dist > (tr ? tr.len : 25e3) * 1.6) T24.lap = null;
   }
   if (T24.gp) {
    const L = T24.gp;
    L.dist += step;
    if (step > .5) L.q.push([ cur.x, cur.y, cur.t ].concat(pedals(c, v)));
    if (v > L.vmax) L.vmax = v;
    while (L.hit < GPC.length && segDist(GPC[L.hit][0], GPC[L.hit][1], prev.x, prev.y, cur.x, cur.y) < CP_R) L.hit++;
    const lp = L.p[L.p.length - 1];
    if (Math.hypot(cur.x - lp[0], cur.y - lp[1]) >= PSTEP) L.p.push([ Math.round(cur.x), Math.round(cur.y), Math.round(now - L.t0) ]);
    if (!T24.lap) matchRef(L, cur, now);
    if (tg !== null) finishLap(L, tg, cur, now);
    if (tg !== null || L.dist > GPMAX) T24.gp = null;
   }
   if (tg !== null) {
    T24.gp = newLap(tg, cur, "GP");
    startFine(T24.gp, GPL);
   }
   {
    const L = T24.lap;
    if (L) {
     if (L.lay) T24.lay = L.lay; else if (L.dist > 1900 || T24.lay === "GP") T24.lay = "";
    } else if (T24.gp) T24.lay = "GP";
   }
   if (tf !== null && T24.lap) {
    finishLap(T24.lap, tf, cur, now);
    T24.lap = null;
   }
   if (ts !== null && S && F) {
    const L = T24.lap;
    if (L && (tr && L.hit >= 1 && L.dist < tr.len * .6 || T24.state === "rec") && L.dist > 300) log("Start erneut überfahren (Rückweg von GP) - Runde läuft weiter"); else {
     T24.lap = newLap(ts, cur);
     T24.gp = null;
     T24.mixed = false;
     startFine(T24.lap, S);
    }
   }
  } catch (e) {
   log("Positions-Fehler: " + e);
  }
 }
 let lastSeenLast = null, prevCur = 0, prevAt = 0, lastDiag = 0, pending = null;
 function actInfo() {
  try {
   const a = window.ModelUIFreeRoamState && window.ModelUIFreeRoamState.activity_data;
   return a ? JSON.stringify(a).slice(0, 200) : "-";
  } catch (e) {
   return "?";
  }
 }
 function carsList() {
  const cur = curCar() || OTHER, last = {};
  laps.forEach(l => {
   last[baseOf(l)] = Math.max(last[baseOf(l)] || 0, l.at || 0);
  });
  const ks = Object.keys(last).filter(k => k !== cur && k !== OTHER).sort((a, b) => last[b] - last[a]);
  const out = [ cur ].concat(ks);
  if (cur !== OTHER && last[OTHER] !== undefined) out.push(OTHER);
  return out;
 }
 function refSec(rf) {
  if (!rf || !rf.p) return null;
  if (rf._sc !== undefined) return rf._sc;
  const bi = refBI(rf), P = rf.p;
  let sc = null;
  if (bi.length === 4) {
   const tb = bi.map(i => P[i][2]);
   sc = [ tb[0], tb[1] - tb[0], tb[2] - tb[1], tb[3] - tb[2], rf.t - tb[3] ];
   if (!sc.every(v => v > 0)) sc = null;
  }
  rf._sc = sc;
  return sc;
 }
 function secCol(val, k, bs, prev) {
  if (val === null || val === undefined) return "na";
  if (bs && bs[k] !== null && val <= bs[k] + .5) return "pb";
  if (prev && prev[k] !== null && prev[k] !== undefined) return val < prev[k] ? "gr" : "ye";
  return bs && bs[k] !== null ? "ye" : "gr";
 }
 const GM = {
  lat: 0,
  acc: 0,
  brk: 0
 };
 function gvec(g) {
  if (g === null || g === undefined) return null;
  let x = null, y = null;
  if (Array.isArray(g) || typeof g === "object" && typeof g.length === "number") {
   x = num(g[0]);
   y = num(g[2] !== undefined ? g[2] : g[1]);
  } else if (typeof g === "object") {
   x = num(g.x !== undefined ? g.x : g.lateral);
   y = num(g.z !== undefined ? g.z : g.y !== undefined ? g.y : g.longitudinal);
  }
  if (x === null || y === null) return null;
  const sc = Math.abs(x) > 6 || Math.abs(y) > 6 ? 1 / 9.81 : 1;
  return {
   lat: x * sc,
   lon: y * sc
  };
 }
 const DIRS = () => _L("N,NE,E,SE,S,SW,W,NW", "N,NO,O,SO,S,SW,W,NW").split(",");
 function compass(v) {
  const n = num(v);
  if (n === null) return typeof v === "string" && v ? v : null;
  let d = n;
  if (Math.abs(d) <= 6.3 && !Number.isInteger(d)) d = d * 180 / Math.PI;
  d = (d % 360 + 360) % 360;
  return DIRS()[Math.round(d / 45) % 8] + " " + Math.round(d) + "°";
 }
 function hms(sec) {
  sec = Math.round(sec);
  const h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60);
  return h ? h + ":" + String(m).padStart(2, "0") + " h" : m + " min";
 }
 function when(at) {
  const d = new Date(at), z = n => (n < 10 ? "0" : "") + n;
  return z(d.getDate()) + "." + z(d.getMonth() + 1) + ". " + z(d.getHours()) + ":" + z(d.getMinutes());
 }
 function tick() {
  if (!s || s.closed) return;
  try {
   const src = window.ModelCurrentCar, mine = own(src), c = mine ? src : {}, lf = c.low_frequency || {}, now = Date.now();
   const cur = mine ? num(c.current_lap_time_ms) : null, last = num(lf.last_laptime_ms), v = speedKmh(c);
   if (mine) {
    clock24(cur, now);
    if (now - lastDiag > 6e4) {
     lastDiag = now;
     log("Diag: aktuell=" + cur + " tempo=" + Math.round(v) + " Start " + (T24.lines.s ? "ok" : "-") + " Ziel " + (T24.lines.f ? "ok" : "-"));
    }
    if (lastSeenLast === null) lastSeenLast = last; else if (last !== null && last > 0 && last !== lastSeenLast) {
     addLap(last, "Spiel");
     lastSeenLast = last;
     pending = null;
    }
    if (cur !== null) {
     if (prevCur > 6e4 && cur < prevCur - 3e4 && cur < 5e3 && !pending) {
      const fz = now - prevAt, t = prevCur + (fz > 600 ? 0 : Math.min(150, fz));
      pending = {
       t: t,
       at: now,
       cur0: cur,
       fin: fz > 4e3 && fz < 7500,
       off: fz >= 7500
      };
      log("Uhr zurueckgesetzt bei " + fmt(t) + ", Tempo " + Math.round(v) + " km/h");
      prevCur = cur;
      prevAt = now;
     } else if (cur > prevCur || cur < prevCur - 3e4) {
      prevCur = cur;
      prevAt = now;
     }
    }
    if (pending && now - pending.at > 1e3 && (T24.doneRun || !T24.lap || T24.lap.dist < 15e3 || now - pending.at > 5e3)) {
     if (T24.mixed) log("verworfen (GP-Runden dazwischen)"); else if ((v > 30 || pending.fin) && !pending.off && pending.t > 12e4) {
      const L = T24.lap;
      if (!T24.doneRun && pending.fin && L && L.dist > 15e3 && L.hit < 1 && T24.lastP) {
       L.p = L.p.filter(q => q[2] <= pending.t);
       finishLap(L, L.t0 + pending.t, T24.lastP, now);
       T24.lap = null;
      }
      const dr = T24.doneRun;
      if (dr && Math.abs(now - dr.at) < 6e3) {
       commitRun(dr, pending.t, "Ziel");
       T24.doneRun = null;
      } else addLap(pending.t, "Ziel");
      finish24(pending.at, pending.cur0);
     } else log("verworfen (Tempo " + Math.round(v) + " km/h, Zeit " + fmt(pending.t) + ")");
     pending = null;
    }
    if (T24.doneRun && !pending && now - T24.doneRun.at > 3e3) {
     commitRun(T24.doneRun, T24.doneRun.t, "Position");
     T24.doneRun = null;
    }
   }
   const L = T24.lap || T24.gp, tr = T24.track, auto = T24.lay, on24 = !!(tr && L && auto && (L.lay === auto || L === T24.lap));
   if (s.auto !== auto) {
    s.auto = auto;
    s.vlay = null;
   }
   const vcar = s.vcar || curCar() || OTHER, vlay = s.vlay !== null && s.vlay !== undefined ? s.vlay : auto, g = vcar + suf(vlay);
   s.g = g;
   s.y = vlay;
   oldBest(g, vlay);
   txt(s.cn, vcar);
   cls(s.tTF, "jl-tab" + (!vlay ? " on" : ""));
   cls(s.tabGP, "jl-tab" + (vlay === "GP" ? " on" : ""));
   cls(s.tab24, "jl-tab" + (vlay === "24h" ? " on" : ""));
   const live = L && L.rk === g && vcar === (curCar() || OTHER);
   const curT = on24 ? now - L.t0 : auto ? null : cur !== null && cur > 0 ? cur : L ? now - L.t0 : null;
   txt(s.cur, fmt(curT));
   txt(s.curLab, on24 ? auto === "GP" ? _L("CURRENT GP", "AKTUELL GP") : _L("CURRENT 24H", "AKTUELL 24H") : _L("CURRENT", "AKTUELL"));
   if (live && L.on && L.delta !== null) {
    s.dl = s.dl === null ? L.delta : s.dl + (L.delta - s.dl) * .35;
    const d = s.dl;
    txt(s.dv, fmtS(d));
    cls(s.dv, "jl-dv " + (d <= 0 ? "neg" : "pos"));
    const w = Math.min(Math.abs(d) / 3e3, 1) * 50;
    s.bf.style.left = (d < 0 ? 50 - w : 50) + "%";
    s.bf.style.width = w + "%";
    cls(s.bf, "jl-bf " + (d <= 0 ? "neg" : "pos"));
   } else {
    s.dl = null;
    txt(s.dv, "--");
    cls(s.dv, "jl-dv");
    s.bf.style.width = "0%";
   }
   const arr = lapsOf(g), B = bestLap(arr), Lst = arr.length ? arr[arr.length - 1] : null, rs = refSec(getRef(g)), bs = getBS(g).map((x, k) => rs && (x === null || rs[k] < x) ? rs[k] : x);
   const withSec = arr.filter(l => l.sec);
   const lastS = withSec.length ? withSec[withSec.length - 1] : null, prevS = withSec.length > 1 ? withSec[withSec.length - 2] : null;
   for (let k = 0; k < 5; k++) {
    let c2 = "na";
    if (live && L.sk >= 0 && L.on !== undefined && (L.sk > 0 || L.on)) {
     if (k < L.sk) c2 = secCol(L.sec[k], k, bs, lastS && lastS.sec); else if (k === L.sk) c2 = "now";
    } else if (lastS) c2 = secCol(lastS.sec[k], k, bs, prevS && prevS.sec);
    cls(s.secs[k], "jl-sec " + c2);
   }
   txt(s.last, fmt(Lst ? Lst.t : null));
   txt(s.best, fmt(B ? B.t : null));
   const items = [];
   if (bs.every(x => x !== null)) {
    const tb = bs.reduce((a, b) => a + b, 0);
    items.push([ _L("THEOR. BEST", "THEOR. BESTE"), fmt(tb) ]);
   }
   const t0d = new Date;
   t0d.setHours(0, 0, 0, 0);
   const td = arr.filter(l => (l.at || 0) >= t0d.getTime()), bt = bestLap(td);
   if (bt) items.push([ _L("BEST TODAY", "BESTE HEUTE"), fmt(bt.t) ]);
   if (day.n || day.m > 1e3) items.push([ _L("TODAY", "HEUTE"), day.n + _L(" laps, ", " Rd, ") + Math.round(day.m / 1e3) + " km" ]);
   const fuL = mine ? num(c.fuel_liter_current_quantity) : null;
   if (fuL !== null && fuL > 0) {
    const fr = arr.filter(l => l.fu).slice(-3), per = fr.length ? fr.reduce((a, l) => a + l.fu, 0) / fr.length : num(c.fuel_liter_per_lap) > 0 ? c.fuel_liter_per_lap : null;
    items.push([ _L("FUEL", "SPRIT"), fuL.toFixed(1) + " L" + (per ? ", " + (fuL / per).toFixed(1) + _L(" laps", " Rd") : "") ]);
   }
   const tz = arr.filter(l => l.vz);
   if (tz.length) {
    const lz = tz[tz.length - 1].vz, bz = Math.max(...tz.map(l => l.vz));
    items.push([ _L("FINISH SPEED", "ZIEL-SPEED"), lz + " km/h" + (bz > lz ? " (Best " + bz + ")" : "") ]);
   }
   if (mine) {
    const gv = gvec(c.g_forces);
    if (gv && v > 20) {
     const la = Math.abs(gv.lat);
     if (la > GM.lat && la < 6) GM.lat = la;
     if (gv.lon > GM.acc && gv.lon < 6) GM.acc = gv.lon;
     if (-gv.lon > GM.brk && -gv.lon < 6) GM.brk = -gv.lon;
    }
    if (GM.lat > .3) items.push([ "MAX G", GM.lat.toFixed(1) + _L(" lat, ", " quer, ") + GM.brk.toFixed(1) + _L(" brake", " Bremse") ]);
    const cp = compass(c.car_compass);
    if (cp) items.push([ _L("COMPASS", "KOMPASS"), cp ]);
    const ft = num(c.total_driving_time_s), tk = num(c.total_km);
    if (ft !== null && ft > 60) items.push([ _L("DRIVE TIME", "FAHRZEIT"), hms(ft) + (tk !== null && tk > 0 ? ", " + Math.round(tk) + " km" : "") ]);
   }
   const sp = [ ...arr ].reverse().find(l => l.vmax);
   if (sp) items.push([ _L("LAST LAP", "LETZTE RUNDE"), "Top " + sp.vmax + _L(", avg ", ", Schnitt ") + sp.vavg ]);
   if (items.length) {
    const it = items[Math.floor(now / 1e4) % items.length];
    txt(s.rl, it[0]);
    txt(s.rv, it[1]);
    cls(s.rot, "jl-rot");
   } else cls(s.rot, "jl-rot off");
   const fl = s.flash && s.flash.until > now;
   const lk = g + arr.length;
   if (s.lk !== lk) {
    s.lk = lk;
    s.sel = null;
    s.pg = 0;
    s.zp = 0;
    s.zd = null;
   }
   if (s.lv && now - s.lv > 6e3) {
    s.lv = 0;
    s.sel = null;
    s.pg = 0;
    if (!s.pin) s.zd = null;
   }
   const byT = me.recall("sort", 0) === 1, PN = 5, pages = Math.max(1, Math.ceil(arr.length / PN));
   s.pages = pages;
   if (s.pg >= pages) s.pg = pages - 1;
   txt(s.pgT, s.pg + 1 + " / " + pages);
   txt(s.so, byT ? _L("Fastest", "Schnellste") : _L("Newest", "Neueste"));
   const sig = s.pg + "|" + byT + "|" + s.sel + "|" + g + "|" + arr.length + "|" + (B ? B.t : 0) + "|" + (fl ? 1 : 0) + "|" + bs.join(",") + "|" + s.zp + "|" + s.zd + "|" + me.recall("ztab", 0) + "/" + me.recall("zord", 0) + "/" + me.recall("ztop", 0) + (typeof _lg !== "undefined" ? _lg : "");
   if (sig !== s.sig) {
    s.sig = sig;
    let h = "";
    const all = arr.map((l, i) => ({
     l: l,
     n: i + 1
    }));
    if (byT) all.sort((a, b) => a.l.t - b.l.t || b.n - a.n); else all.reverse();
    const show = all.slice(s.pg * PN, s.pg * PN + PN);
    if (!show.length) h = '<div class="jl-e">' + _L("No lap yet", "Noch keine Runde") + (vlay === "24h" ? _L(" on the 24h layout", " auf der 24h-Strecke") : vlay === "GP" ? _L(" on the GP track", " auf der GP-Strecke") : "") + ".</div>"; else show.forEach(q => {
     const l = q.l, n = q.n, isB = B && l.t === B.t;
     h += '<div class="jl-r' + (isB ? " best" : "") + (s.sel === l.at ? " sel" : "") + '" data-nodrag data-at="' + l.at + '"><span>#' + n + "</span><span>" + fmt(l.t) + "</span><span>" + (isB ? "BEST" : fmtD(l.t - B.t)) + "</span></div>";
    });
    if (pages > 1) for (let i = show.length; i < PN; i++) h += '<div class="jl-r"><span>&nbsp;</span></div>';
    s.list.innerHTML = h;
    const SL = s.sel ? arr.find(l => l.at === s.sel) : null;
    const ztab = me.recall("ztab", 0) === 1, XL = SL || ztab && arr.slice().reverse().find(l => zOk(l.z, vlay)) || lastS;
    let x = "";
    let cmpL = XL && XL.sec ? bestLap(withSec.filter(l => l !== XL)) : null;
    const rf0 = getRef(g);
    if (XL && XL.sec && rf0 && rf0.p && rf0.t !== XL.t && (!cmpL || rf0.t < cmpL.t)) {
     const sc = refSec(rf0);
     if (sc) {
      const rl = arr.find(l => Math.abs(l.t - rf0.t) < 2);
      cmpL = {
       t: rf0.t,
       sec: sc,
       _l: rl
      };
     }
    }
    const nb = fl && s.flash.best && !SL;
    x += '<div class="jl-zt"><div class="jl-zb' + (ztab ? "" : " on") + '" data-nodrag data-z="t0">' + _L("Sectors", "Sektoren") + '</div><div class="jl-zb' + (ztab ? " on" : "") + '" data-nodrag data-z="t1">' + _L("Corners", "Kurven") + "</div></div>";
    x += '<div class="jl-xh' + (nb ? " nb" : "") + '"><span>' + (nb ? _L("NEW BEST LAP", "NEUE BESTZEIT") : SL ? _L("LAP", "RUNDE") + " #" + (arr.indexOf(SL) + 1) : _L("LAST LAP", "LETZTE RUNDE")) + "</span><b>" + (XL ? fmt(XL.t) : "") + "</b></div>";
    if (SL) x += '<div class="jl-xs">' + when(SL.at) + (B && SL.t !== B.t ? ", " + fmtD(SL.t - B.t) + _L(" to your best", " zur Bestzeit") : "") + "</div>";
    if (ztab) x += zoneList(g, vlay, arr, XL); else {
     if (SL && !SL.sec) x += '<div class="jl-xs">' + _L("No sector times for this lap.", "Zu dieser Runde gibt es keine Sektoren.") + "</div>" + (SL.vmax ? '<div class="jl-xf"><span>' + _L("Top / average", "Top / Schnitt") + "</span><b>" + SL.vmax + " / " + (SL.vavg || "-") + " km/h</b></div>" : ""); else if (XL) {
      const ds = [ 0, 1, 2, 3, 4 ].map(k => cmpL ? XL.sec[k] - cmpL.sec[k] : null), mx = Math.max(500, ...ds.map(d => d === null ? 0 : Math.abs(d)));
      const nr = l => {
       const q = l && l._l ? l._l : l, i = arr.indexOf(q);
       return i >= 0 ? "#" + (i + 1) : "Ref";
      }, rf = getRef(g), km = rf && rf.p ? (refBI(rf), rf._km) : null;
      x += cmpL ? '<div class="jl-xv"><span>' + nr(XL) + " " + fmt(XL.t) + "</span><i>" + _L("vs", "gegen") + '</i><span class="pbt">' + nr(cmpL) + " " + fmt(cmpL.t) + "</span></div>" : '<div class="jl-xs">' + _L("First lap with sectors - the comparison starts with your next one", "Erste Runde mit Sektoren - ab der nächsten siehst du hier den Vergleich") + "</div>";
      for (let k = 0; k < 5; k++) {
       const d = ds[k], cc = secCol(XL.sec[k], k, bs, cmpL && cmpL.sec), w = d === null ? 0 : Math.round(Math.abs(d) / mx * 100);
       const dc = d === null ? "" : d <= 0 ? "neg" : d <= 2e3 ? "pos" : "big", kmT = km ? (k ? km[k - 1].toFixed(1) : "0") + "-" + km[k].toFixed(1) + " km" : "";
       x += '<div class="jl-xr"><span class="jl-xk ' + cc + '">S' + (k + 1) + '</span><span class="jl-xm">' + kmT + '</span><span class="jl-xt">' + fmtSec(XL.sec[k]) + '</span><span class="jl-xb' + (cmpL ? "" : " none") + '"><span class="' + dc + '" style="width:' + Math.max(w, d === null ? 0 : 4) + '%"></span></span><span class="jl-xd ' + dc + '">' + (d === null ? "" : fmtS(d)) + "</span></div>";
      }
      if (bs.every(q => q !== null)) {
       const tb = bs.reduce((a, b) => a + b, 0);
       x += '<div class="jl-xf"><span>' + _L("Theor. best", "Theor. Beste") + "</span><b>" + fmt(tb) + (B && tb < B.t - 50 ? "  (" + fmtS(tb - B.t) + ")" : "") + "</b></div>";
      }
      if (XL.vmax) x += '<div class="jl-xf"><span>' + _L("Top / average", "Top / Schnitt") + "</span><b>" + XL.vmax + " / " + (XL.vavg || "-") + " km/h</b></div>";
      if (XL.vz) {
       const cz = cmpL ? (cmpL._l || cmpL).vz : 0;
       x += '<div class="jl-xf"><span>' + _L("Finish speed", "Ziel-Speed") + (cz ? _L(" (this / reference)", " (dieses / Vergleich)") : "") + "</span><b>" + XL.vz + (cz ? " / " + cz : "") + " km/h</b></div>";
      }
      if (XL.fu) x += '<div class="jl-xf"><span>' + _L("Fuel per lap", "Sprit pro Runde") + "</span><b>" + XL.fu.toFixed(1) + " L</b></div>";
     } else x += '<div class="jl-xs">' + _L("Sectors start with your next complete lap (start to finish).", "Sektoren gibt es ab der nächsten kompletten Runde (Start bis Ziel).") + "</div>";
     if (XL) x += zoneTop(g, vlay, arr, XL);
    }
    if (s.zd !== null && s.zd !== undefined && XL && zOk(XL.z, vlay)) x = zoneDetail(g, vlay, arr, XL, s.zd);
    s.xp.innerHTML = x;
   }
   const bf = me.recall("blind", 0) === 1;
   if (v > 20) {
    s.mvg = true;
    s.stp = 0;
   } else if (v < 5) {
    if (!s.stp) s.stp = now;
    if (now - s.stp > 700) s.mvg = false;
   } else s.stp = 0;
   if (s.pin) {
    if (v < 5) s.pinS = true; else if (s.pinS && v > 30) {
     s.pin = false;
     s.pinS = false;
    }
   }
   const hide = bf && mine && s.mvg && !fl && !s.gear && !s.pin;
   cls(s.bfb, "jl-b jl-bl" + (bf ? " on" : ""));
   txt(s.bfb, _L("Hide in motion: ", "Blindflug ") + (bf ? _L("on", "an") : _L("off", "aus")));
   cls(s.box, "jl" + (s.hov ? " hov" : "") + (hide ? " hide" : "") + (fl || s.pin ? " open" : "") + (s.gear ? " gear" : "") + ((num(me.recall("x", 1)) || 1) > 55 ? " left" : ""));
   if (s.gear) {
    const ln = T24.lines, st = T24.state !== "idle" || now - (T24.flash || 0) < 6e3 ? T24.msg : !ln.s || !ln.f ? _L("Drive one normal lap first", "Erst eine normale Runde fahren") : !tr ? "" : on24 && auto === "24h" ? _L("24h lap: checkpoint ", "24h-Runde: Kontrollpunkt ") + L.hit + "/" + tr.cps.length : _L("TF, 24h and GP are detected automatically", "TF, 24h und GP werden automatisch erkannt");
    txt(s.s24, st);
   }
  } catch (err) {
   log("Error: " + err);
  }
 }
 function zoneCmp(g, y, arr, X) {
  if (!X || !zOk(X.z, y)) return null;
  const o = bestLap(arr.filter(l => l !== X && zOk(l.z, y)));
  if (!o) return {
   X: X,
   o: null
  };
  const n = zNames(y);
  return {
   X: X,
   o: o,
   rows: n.map((q, i) => ({
    n: q,
    i: i,
    t: X.z[i],
    d: X.z[i] === null || o.z[i] === null ? null : X.z[i] - o.z[i]
   }))
  };
 }
 const zRow = (r, mx, rec) => {
  const d = r.d, w = d === null ? 0 : Math.max(3, Math.round(Math.abs(d) / mx * 100)), dc = d === null ? "" : d <= 0 ? "neg" : d <= 500 ? "pos" : "big";
  return '<div class="jl-xr jl-zc" data-nodrag data-z="c' + r.i + '"><span class="jl-zn' + (rec ? " rec" : "") + '">' + zNm(r.n) + '</span><span class="jl-xb' + (d === null ? " none" : "") + '"><span class="' + dc + '" style="width:' + w + '%"></span></span><span class="jl-xt jl-zz">' + (r.t === null ? "--" : fmtSec(r.t)) + '</span><span class="jl-xd ' + dc + '">' + (d === null ? "" : (Math.abs(d) < 5 ? "" : d < 0 ? "-" : "+") + (Math.abs(d) / 1e3).toFixed(2)) + "</span></div>";
 };
 const zIsRec = (g, y, r) => {
  const b = getZB(g, y);
  return !!(b && r.t !== null && b[r.i] !== null && r.t <= b[r.i]);
 };
 function zoneTop(g, y, arr, X) {
  const c = zoneCmp(g, y, arr, X);
  if (!c || !c.o) return "";
  const w = me.recall("ztop", 0) === 1, v = c.rows.filter(r => r.d !== null && (w ? r.d <= -30 : r.d >= 30)).sort((a, b) => w ? a.d - b.d : b.d - a.d).slice(0, 3);
  return '<div class="jl-zh"><div class="jl-zb' + (w ? "" : " on") + '" data-nodrag data-z="v">' + _L("Most time lost", "Am meisten verloren") + '</div><div class="jl-zb' + (w ? " on" : "") + '" data-nodrag data-z="w">' + _L("Most time gained", "Am meisten gewonnen") + "</div></div>" + (v.length ? v.map(r => zRow(r, Math.max(300, Math.abs(v[0].d)), false)).join("") : '<div class="jl-xs">' + _L("In no corner", "In keiner Kurve") + "</div>");
 }
 function zoneList(g, y, arr, X) {
  if (!X) return '<div class="jl-xs">' + _L("Corner times start with your next complete lap.", "Kurvenzeiten gibt es ab der nächsten kompletten Runde.") + "</div>";
  if (!zOk(X.z, y)) return '<div class="jl-xs">' + _L("No corner times for this lap. The best lap and the last 5 are kept.", "Keine Kurvenzeiten zu dieser Runde. Gespeichert werden die beste und die letzten 5.") + "</div>";
  const c = zoneCmp(g, y, arr, X), PZ = 10, ord = me.recall("zord", 0), nr = l => "#" + (arr.indexOf(l) + 1);
  let R = c.o ? c.rows.slice() : zNames(y).map((q, i) => ({
   n: q,
   i: i,
   t: X.z[i],
   d: null
  }));
  if (c.o && ord !== 1) {
   const w = ord === 2 ? -1 : 1, k = q => q.d === null ? -1e9 : q.d * w;
   R.sort((a, b) => k(b) - k(a));
  }
  const pg = Math.ceil(R.length / PZ);
  if (s.zp >= pg) s.zp = pg - 1;
  s.zpg = pg;
  const mx = Math.max(300, ...R.map(r => r.d === null ? 0 : Math.abs(r.d)));
  let h = c.o ? '<div class="jl-xv"><span>' + nr(X) + " " + fmt(X.t) + "</span><i>" + _L("vs", "gegen") + '</i><span class="pbt">' + nr(c.o) + " " + fmt(c.o.t) + "</span></div>" : '<div class="jl-xs">' + _L("First lap with corner times - the comparison starts with your next one", "Erste Runde mit Kurvenzeiten - ab der nächsten siehst du hier den Vergleich") + "</div>";
  const show = R.slice(s.zp * PZ, s.zp * PZ + PZ);
  show.forEach(r => {
   h += zRow(r, mx, zIsRec(g, y, r));
  });
  for (let i = show.length; i < PZ && pg > 1; i++) h += '<div class="jl-xr"><span class="jl-zn">&nbsp;</span></div>';
  h += '<div class="jl-zf">' + (c.o ? '<div class="jl-zb" data-nodrag data-z="ord">' + (ord === 1 ? _L("By track order", "Nach Strecke") : ord === 2 ? _L("By time gained", "Nach Gewinn") : _L("By time lost", "Nach Verlust")) + "</div>" : "") + '<span class="jl-ps"></span>' + (pg > 1 ? '<div class="jl-zb" data-nodrag data-z="p-1">&lt;</div><span class="jl-zp">' + (s.zp + 1) + " / " + pg + '</span><div class="jl-zb" data-nodrag data-z="p1">&gt;</div>' : "") + "</div>";
  const b = getZB(g, y);
  if (b && b.every(v => v !== null)) {
   const tb = b.reduce((p, q) => p + q, 0), B = bestLap(arr);
   h += '<div class="jl-xf"><span><span class="jl-zn rec jl-zl">' + _L("Purple", "Lila") + "</span>" + _L(" = your record for this corner", " = dein Rekord in dieser Kurve") + '</span></div><div class="jl-xf"><span>' + _L("All records combined", "Alle Rekorde zusammen") + "</span><b>" + fmt(tb) + (B && tb < B.t - 50 ? "  (" + fmtS(tb - B.t) + ")" : "") + "</b></div>";
  }
  return h;
 }
 const ZC = 72;
 function zCols(r, la, k) {
  const o = [], n = r.z.length, N = la + n;
  for (let i = 0; i < ZC; i++) {
   const x = i / (ZC - 1);
   const m = la / (la + r.n0);
   let p;
   if (x < m) p = r.lead - la + x / m * la; else p = r.lead + (x - m) / (1 - m) * (n - 1);
   const a = Math.max(0, Math.min(r.all.length - 1, Math.floor(p))), b = Math.min(r.all.length - 1, a + 1), f = Math.max(0, Math.min(1, p - a));
   o.push(r.all[a][k] + (r.all[b][k] - r.all[a][k]) * f);
  }
  return o;
 }
 function zLine(v, lo, hi, c) {
  let h = "";
  const w = 100 / ZC, y = q => Math.max(0, Math.min(100, (q - lo) / (hi - lo) * 100));
  for (let i = 0; i < ZC; i++) {
   const a = y(v[i]), b = y(v[Math.min(ZC - 1, i + 1)]), u = Math.min(a, b), H = Math.abs(a - b);
   h += '<span class="' + c + '" style="left:' + (i * w).toFixed(2) + "%;width:" + (w + .15).toFixed(2) + "%;bottom:" + u.toFixed(1) + "%;height:" + H.toFixed(1) + '%"></span>';
  }
  return h;
 }
 function zArea(v, c) {
  let h = "";
  const w = 100 / ZC;
  for (let i = 0; i < ZC; i++) if (v[i] >= 1) h += '<span class="' + c + '" style="left:' + (i * w).toFixed(2) + "%;width:" + (w + .15).toFixed(2) + "%;bottom:0;height:" + v[i].toFixed(0) + '%"></span>';
  return h;
 }
 function zoneDetail(g, y, arr, X, i) {
  const nm = zNames(y), T = getTR(g), nr = l => "#" + (arr.indexOf(l) + 1), o = traceCmp(g, y, arr, X), A = T[X.at] ? zoneTrace(T[X.at], i) : null, B = A && o ? zoneTrace(T[o.at], i) : null, cm = B ? o : null;
  let h = '<div class="jl-zt"><div class="jl-zb" data-nodrag data-z="zb">' + _L("Back", "Zurück") + '</div><span class="jl-ps"></span><div class="jl-zb" data-nodrag data-z="zn-1">&lt;</div><div class="jl-zb jl-zl2" data-nodrag data-z="zn1">&gt;</div></div>';
  const d = cm && X.z[i] !== null && cm.z[i] !== null ? X.z[i] - cm.z[i] : null;
  h += '<div class="jl-xh"><span' + (zIsRec(g, y, {
   i: i,
   t: X.z[i]
  }) ? ' class="jl-rc"' : "") + ">" + zNm(nm[i]) + '</span><b class="' + (d === null ? "" : d <= 0 ? "jl-g1" : "jl-g2") + '">' + (d === null ? "" : fmtS(d)) + "</b></div>";
  if (!A) return h + '<div class="jl-xs">' + _L("No recording for this lap. The 2 fastest and the last 2 laps are kept.", "Zu dieser Runde gibt es keine Aufzeichnung. Gespeichert werden die 2 schnellsten und die 2 letzten Runden.") + "</div>";
  h += '<div class="jl-xv"><span>' + nr(X) + " " + fmtSec(X.z[i]) + "</span>" + (cm ? "<i>" + _L("vs", "gegen") + '</i><span class="pbt">' + nr(cm) + " " + fmtSec(cm.z[i]) + "</span>" : "") + "</div>";
  if (!cm) h += '<div class="jl-xs">' + _L("The comparison starts with your next complete lap", "Ab der nächsten kompletten Runde siehst du hier den Vergleich") + "</div>";
  const la = Math.min(A.lead, B ? B.lead : 99), n0 = B ? B.z.length : A.z.length;
  A.n0 = n0;
  if (B) B.n0 = n0;
  const mk = (la / (la + n0) * 100).toFixed(2);
  const c = (r, k) => zCols(r, la, k), va = c(A, 0), vb = B ? c(B, 0) : null, al = va.concat(vb || []);
  let lo = Math.max(0, Math.floor((Math.min.apply(null, al) - 6) / 10) * 10), hi = Math.ceil((Math.max.apply(null, al) + 6) / 10) * 10;
  if (hi - lo < 40) hi = lo + 40;
  const box = (t, q, cl, r) => '<div class="jl-ct"><span>' + t + "</span><span>" + (r || "") + '</span></div><div class="jl-ch ' + cl + '">' + (la ? '<span class="jl-cm" style="left:' + mk + '%"></span>' : "") + q + "</div>";
  h += box(_L("SPEED", "TEMPO"), (vb ? zLine(vb, lo, hi, "jl-lr") : "") + zLine(va, lo, hi, "jl-lm"), "jl-c1", lo + " - " + hi + " km/h");
  h += box(_L("THROTTLE", "GAS"), zArea(c(A, 1), "jl-ag") + (B ? zLine(c(B, 1), -2, 104, "jl-lr") : ""), "jl-c2");
  h += box(_L("BRAKE", "BREMSE"), zArea(c(A, 2), "jl-ab") + (B ? zLine(c(B, 2), -2, 104, "jl-lr") : ""), "jl-c2");
  const S = r => ({
   b: brakeAt(r),
   m: Math.min.apply(null, r.z.map(q => q[0])),
   e: r.z[r.z.length - 1][0]
  }), a = S(A), b = B ? S(B) : null, row = (t, v) => '<div class="jl-xf"><span>' + t + "</span><b>" + v + "</b></div>";
  h += '<div class="jl-cl2"><span class="jl-k1">' + _L("White", "Weiß") + '</span><span class="jl-k3">' + _L("this lap", "diese Runde") + "</span>" + (cm ? '<span class="jl-k2">' + _L("Purple", "Lila") + '</span><span class="jl-k3">' + _L("reference", "Vergleich") + "</span>" : "") + "</div>";
  if (b && a.b !== null && b.b !== null) {
   const q = Math.round((a.b - b.b) / 5) * 5;
   h += row(_L("Brake point", "Bremspunkt"), q === 0 ? _L("same", "gleich") : Math.abs(q) + " m " + (q > 0 ? _L("later", "später") : _L("earlier", "früher")));
  }
  h += row(_L("Slowest point", "Langsamste Stelle"), a.m + (b ? " / " + b.m : "") + " km/h") + row(_L("Speed at the end", "Tempo am Ende"), a.e + (b ? " / " + b.e : "") + " km/h");
  return h;
 }
 function attach(root) {
  if (s && !s.closed && s.root === root) return s;
  s = {
   root: root,
   closed: false,
   sig: "",
   vcar: null,
   vlay: null,
   dl: null,
   gear: false,
   flash: null
  };
  root.innerHTML = '<div class="jl">' + '<div class="jl-h"><button type="button" class="jl-a jl-cp" data-nodrag>&lt;</button><span class="jl-cn">-</span><button type="button" class="jl-a jl-cx" data-nodrag>&gt;</button>' + '<button type="button" class="jl-tab jl-ttf" data-nodrag>TF</button><button type="button" class="jl-tab jl-t24" data-nodrag>24h</button><button type="button" class="jl-tab jl-tgp" data-nodrag>GP</button><button type="button" class="jl-a jl-g" data-nodrag>...</button></div>' + '<div class="jl-set"><div class="jl-sb"><button type="button" class="jl-b jl-mi" data-nodrag>-</button><button type="button" class="jl-b jl-pl" data-nodrag>+</button><button type="button" class="jl-b jl-clr" data-nodrag>' + _L("Clear", "Leeren") + '</button><button type="button" class="jl-b jl-bl" data-nodrag>' + _L("Hide in motion: off", "Blindflug aus") + '</button></div><div class="jl-24s">-</div></div>' + '<div class="jl-pin"><div class="jl-k jl-cur"><i class="jl-cl">' + _L("CURRENT", "AKTUELL") + '</i><b class="jl-vc">--</b></div>' + '<div class="jl-k jl-d"><i>DELTA</i><b class="jl-dv">--</b></div>' + '<div class="jl-bar"><span class="jl-bm"></span><span class="jl-bf"></span></div>' + '<div class="jl-secs"><span class="jl-sec">S1</span><span class="jl-sec">S2</span><span class="jl-sec">S3</span><span class="jl-sec">S4</span><span class="jl-sec">S5</span></div>' + '<div class="jl-k jl-top"><i>' + _L("LAST", "LETZTE") + '</i><b class="jl-vl">--</b></div><div class="jl-k jl-best"><i>' + _L("BEST", "BESTE") + '</i><b class="jl-vb">--</b></div></div>' + '<div class="jl-rot"><i class="jl-rl"></i><b class="jl-rv"></b><div class="jl-pg"><button type="button" class="jl-b jl-so" data-nodrag>' + _L("Newest", "Neueste") + '</button><div class="jl-ps"></div><button type="button" class="jl-b jl-p0" data-nodrag>&lt;</button><div class="jl-pt">1 / 1</div><button type="button" class="jl-b jl-p1" data-nodrag>&gt;</button></div></div>' + '<div class="jl-lw"></div><div class="jl-x"></div></div>';
  const q = x => root.querySelector(x);
  Object.assign(s, {
   box: q(".jl"),
   cur: q(".jl-vc"),
   curLab: q(".jl-cl"),
   dv: q(".jl-dv"),
   bf: q(".jl-bf"),
   last: q(".jl-vl"),
   best: q(".jl-vb"),
   rot: q(".jl-rot"),
   rl: q(".jl-rl"),
   rv: q(".jl-rv"),
   list: q(".jl-lw"),
   xp: q(".jl-x"),
   cn: q(".jl-cn"),
   tTF: q(".jl-ttf"),
   tab24: q(".jl-t24"),
   tabGP: q(".jl-tgp"),
   s24: q(".jl-24s"),
   bfb: q(".jl-bl")
  });
  s.bfb.onclick = () => {
   const n = me.recall("blind", 0) === 1 ? 0 : 1;
   me.remember("blind", n);
   if (n) s.gear = false;
   log("Blindflug " + (n ? "an" : "aus"));
  };
  s.zp = 0;
  s.zpg = 1;
  s.zd = null;
  s.pg = 0;
  s.sel = null;
  s.lv = 0;
  s.pgT = q(".jl-pt");
  s.so = q(".jl-so");
  const page = d => {
   s.pg = (s.pg + d + (s.pages || 1)) % (s.pages || 1);
   s.sig = "";
  };
  q(".jl-p0").onclick = () => page(-1);
  q(".jl-p1").onclick = () => page(1);
  s.so.onclick = () => {
   me.remember("sort", me.recall("sort", 0) === 1 ? 0 : 1);
   s.pg = 0;
   s.sig = "";
  };
  s.list.addEventListener("click", e => {
   let t = e.target;
   while (t && t !== s.list && !(t.getAttribute && t.getAttribute("data-at"))) t = t.parentElement;
   if (!t || t === s.list) return;
   const at = +t.getAttribute("data-at");
   s.sel = s.sel === at ? null : at;
   s.sig = "";
  });
  s.list.addEventListener("wheel", e => {
   const d = e.deltaY > 0 ? 1 : -1, n = s.pg + d;
   if (n >= 0 && n < (s.pages || 1)) {
    s.pg = n;
    s.sig = "";
   }
  });
  let hv = 0;
  root.addEventListener("mouseenter", () => {
   s.lv = 0;
   if (hv) {
    clearTimeout(hv);
    hv = 0;
   }
   s.box.classList.add("hov");
   s.hov = true;
  });
  root.addEventListener("mouseleave", () => {
   s.lv = Date.now();
   if (hv) clearTimeout(hv);
   hv = setTimeout(() => {
    hv = 0;
    s.hov = false;
    s.box.classList.remove("hov");
   }, 350);
  });
  let dn = null;
  const top = q(".jl-pin");
  top.addEventListener("mousedown", e => {
   dn = {
    x: e.clientX,
    y: e.clientY
   };
  });
  top.addEventListener("mouseup", e => {
   if (!dn) return;
   const m = Math.abs(e.clientX - dn.x) + Math.abs(e.clientY - dn.y);
   dn = null;
   if (m > 5) return;
   s.pin = !s.pin;
   s.pinS = false;
   if (!s.pin) {
    s.hov = false;
    s.box.classList.remove("hov");
   }
  });
  s.xp.addEventListener("click", e => {
   let t = e.target;
   while (t && t !== s.xp && !(t.getAttribute && t.getAttribute("data-z"))) t = t.parentElement;
   if (!t || t === s.xp) return;
   const z = t.getAttribute("data-z");
   if (/^c\d+$/.test(z)) s.zd = +z.slice(1); else if (z === "zb") s.zd = null; else if (z === "zn-1" || z === "zn1") {
    const n = ZL[s.y].g.length + 1;
    s.zd = (s.zd + (z === "zn1" ? 1 : -1) + n) % n;
   } else if (z === "v" || z === "w") me.remember("ztop", z === "w" ? 1 : 0); else if (z === "t0" || z === "t1") {
    me.remember("ztab", z === "t1" ? 1 : 0);
    s.zp = 0;
   } else if (z === "ord") {
    me.remember("zord", [ 2, 0, 1 ][me.recall("zord", 0)] || 0);
    s.zp = 0;
   } else s.zp = (s.zp + (z === "p1" ? 1 : -1) + s.zpg) % s.zpg;
   s.sig = "";
  });
  s.xp.addEventListener("wheel", e => {
   if (me.recall("ztab", 0) !== 1 || s.zd !== null && s.zd !== undefined) return;
   const n = s.zp + (e.deltaY > 0 ? 1 : -1);
   if (n >= 0 && n < s.zpg) {
    s.zp = n;
    s.sig = "";
   }
  });
  s.secs = Array.prototype.slice.call(root.querySelectorAll(".jl-sec"));
  const stepCar = d => {
   const C = carsList();
   let i = C.indexOf(s.vcar || C[0]);
   i = (i + d + C.length) % C.length;
   s.vcar = i === 0 ? null : C[i];
   s.sig = "";
  };
  q(".jl-cp").onclick = () => stepCar(-1);
  q(".jl-cx").onclick = () => stepCar(1);
  q(".jl-ttf").onclick = () => {
   s.vlay = "";
   s.sig = "";
  };
  q(".jl-t24").onclick = () => {
   s.vlay = "24h";
   s.sig = "";
  };
  q(".jl-tgp").onclick = () => {
   s.vlay = "GP";
   s.sig = "";
  };
  q(".jl-g").onclick = () => {
   s.gear = !s.gear;
  };
  s.mv = mover(me, root, 1, 45);
  q(".jl-mi").onclick = () => s.mv.zoom(-1);
  q(".jl-pl").onclick = () => s.mv.zoom(1);
  let armed = 0;
  const clr = q(".jl-clr");
  clr.onclick = () => {
   const n = Date.now();
   const g = s.g;
   if (!g) return;
   if (n - armed < 3e3) {
    laps = laps.filter(l => carOf(l) !== g);
    save();
    dropTR(g);
    s.sig = "";
    clr.textContent = _L("Clear", "Leeren");
    armed = 0;
    log("Geleert: " + g);
   } else {
    armed = n;
    clr.textContent = _L("Sure?", "Sicher?");
    setTimeout(() => {
     if (clr.textContent === _L("Sure?", "Sicher?")) clr.textContent = _L("Clear", "Leeren");
    }, 3e3);
   }
  };
  s.timer = setInterval(tick, 100);
  s.t24 = setInterval(tick24, 40);
  return s;
 }
 function detach(x) {
  if (!x) return;
  x.closed = true;
  clearInterval(x.timer);
  clearInterval(x.t24);
  try {
   x.mv && x.mv.stop();
  } catch (e) {}
  if (x.root) x.root.innerHTML = "";
  if (s === x) s = null;
 }
 window.RMHUD = window.RMHUD || {};
 window.RMHUD["ringmate-laps"] = {
  get: () => ({
   x: me.recall("x", 1),
   y: me.recall("y", 45),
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
 window.RMTRACK = function() {
  const out = [], seen = {};
  let tf = null, gp = null;
  [ curCar() || OTHER ].concat(laps.map(baseOf)).forEach(c => {
   if (seen[c]) return;
   seen[c] = 1;
   if (!tf) {
    const a = getRef(c);
    if (a && a.p && a.p.length > 50) tf = a.p;
   }
   if (!gp) {
    const b = getRef(c + SUF24);
    if (b && b.p && b.p.length > 50) gp = b.p;
   }
  });
  return [ tf || DEF_TF, gp || DEF_24 ];
 };
 const HELP = {
  bar: ".jl-h",
  last: ".jl-g",
  t: [ "RingMate - Rundenzeiten", "RingMate - Lap times" ],
  r: [ [ "Strecken", "Layouts", "TF, 24h und GP werden automatisch erkannt. Ein Teleport beendet die laufende Runde.", "TF, 24h and GP are detected automatically. A teleport ends the running lap." ], [ "Delta", "Delta", "Zeit gegen deine beste Runde mit diesem Auto auf dieser Strecke.", "Time against your best lap with this car on this layout." ], [ "Klick auf das Delta", "Click the delta", "Lässt die Auswertung offen. Noch ein Klick schließt sie.", "Keeps the analysis open. Click again to close it." ], [ "Runde anklicken", "Click a lap", "Zeigt Sektoren und Kurven dieser Runde. Lila heißt Rekord.", "Shows its sectors and corners. Purple means record." ], [ "Gespeichert", "Saved", "Die letzten 200 Runden je Auto und Strecke, dazu immer die 25 schnellsten.", "The last 200 laps per car and layout, plus always the 25 fastest." ], [ "Kurve anklicken", "Click a corner", "Zeigt Tempo, Gas und Bremse gegen deine schnellste andere Runde. Gespeichert werden die 2 schnellsten und die 2 letzten Runden.", "Shows speed, throttle and brake against your fastest other lap. The 2 fastest and the last 2 laps are kept." ], [ "Kurvenzeiten", "Corner times", "Die beste und die letzten 5 Runden, für die 10 zuletzt gefahrenen Autos. Kurvenrekorde bleiben.", "The best lap and the last 5, for your 10 most recent cars. Corner records stay." ], [ "Leeren", "Clear", "Steckt hinter den drei Punkten. Löscht die Rundenliste, die du gerade siehst.", "Behind the three dots. Deletes the lap list you are looking at." ] ]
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
 me.mount(r => {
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
 log("v1.4.0 loaded");
})();
