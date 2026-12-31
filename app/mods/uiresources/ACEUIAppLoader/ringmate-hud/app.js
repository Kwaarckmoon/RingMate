// RingMate 1.5.0 - ringmate-hud - Your Nordschleife Co-Driver (Assetto Corsa EVO)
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
 var me = ACEUIAppLoader.app("ringmate-hud");
 function log(m) {
  if (window.RM_DEBUG || /^(Error|Light|High beam|Indicator|Lap |New reference|Finish line|Wrong-way|Slow car|v\d)/.test(m)) {
   try {
    console.log("[RingMate HUD] " + m);
   } catch (e) {}
  }
 }
 function get(k, d) {
  try {
   var v = me.recall(k, d);
   return typeof v === "number" && isFinite(v) ? v : d;
  } catch (e) {
   return d;
  }
 }
 function getS(k) {
  try {
   var v = me.recall(k, "");
   return typeof v === "string" ? v : "";
  } catch (e) {
   return "";
  }
 }
 function put(k, v) {
  try {
   me.remember(k, v);
  } catch (e) {}
 }
 function defFor(k) {
  return 100;
 }
 function isHud(el) {
  return el && el.tagName && el.tagName.toLowerCase().indexOf("ks-hud-") === 0;
 }
 function hudAncestor(el) {
  var p = el.parentElement;
  while (p) {
   if (isHud(p)) return p;
   p = p.parentElement;
  }
  return null;
 }
 function own(el) {
  var p = el;
  while (p && p !== document.body) {
   var id = (p.id || "").toLowerCase();
   if (id === "ringmate-hud" || id === "rm-chatbar" || id === "rm-help" || id.indexOf("acedabowanui") >= 0 || id.indexOf("aceuiapploader") >= 0 || id.indexOf("dabowan") >= 0) return true;
   p = p.parentElement;
  }
  return false;
 }
 function cls(el) {
  return el.getAttribute && el.getAttribute("class") || "";
 }
 function keyOf(el) {
  if (el.id && el.id !== "mainHUD") return el.id;
  var t = el.tagName.toLowerCase();
  if (t.indexOf("ks-") === 0) return t.replace(/^ks-hud-/, "").replace(/^ks-/, "");
  var c = cls(el).split(/\s+/).filter(function(x) {
   return x && !/^(hidable|visible|hidden|component-connected|initialized|hover)$/.test(x);
  });
  return c[0] || t;
 }
 function widgets() {
  if (!document.body) return [];
  var out = [], seen = {};
  function add(el) {
   if (!el || el === document.body || own(el)) return;
   if (el.id === "mainHUD") return;
   var k = keyOf(el);
   if (seen[k]) return;
   seen[k] = 1;
   out.push({
    k: k,
    el: el
   });
  }
  var inds = document.body.getElementsByClassName("hud-widget-focus-indicator");
  for (var i = 0; i < inds.length; i++) add(inds[i].parentElement);
  var all = document.body.getElementsByTagName("*");
  for (var j = 0; j < all.length; j++) {
   var el = all[j];
   if (!isHud(el)) continue;
   var a = hudAncestor(el);
   if (!a || hudAncestor(a)) continue;
   add(el);
  }
  for (var m = 0; m < all.length; m++) {
   var e2 = all[m];
   var sg = (e2.tagName + " " + (e2.id || "") + " " + cls(e2)).toLowerCase();
   if (/chat|mfd|multifunction|multi-function/.test(sg) && !/input|message|line|text|button|icon/.test(sg)) add(e2);
  }
  var res = [];
  for (var a1 = 0; a1 < out.length; a1++) {
   var inner = false;
   for (var b1 = 0; b1 < out.length; b1++) {
    if (a1 !== b1 && out[b1].el !== out[a1].el && out[b1].el.contains(out[a1].el)) {
     inner = true;
     break;
    }
   }
   if (!inner) res.push(out[a1]);
  }
  for (var c1 = 0; c1 < res.length; c1++) {
   if (/chat/i.test(res[c1].k)) {
    var ce = res[c1].el;
    if (!ce.__rmChat || !document.body.contains(ce.__rmChat)) ce.__rmChat = chatOuter(ce);
    res[c1].el = ce.__rmChat;
   }
  }
  return res;
 }
 function sig(e) {
  return e.tagName.toLowerCase() + (e.id ? "#" + e.id : "") + (cls(e) ? "." + cls(e).replace(/\s+/g, ".") : "");
 }
 var chatLogged = false;
 function chatOuter(el) {
  var W = window.innerWidth || 1, H = window.innerHeight || 1, best = el, p = el.parentElement, chain = [];
  function info(e) {
   var r = e.getBoundingClientRect(), bg = "";
   try {
    bg = getComputedStyle(e).backgroundColor;
   } catch (x) {}
   return sig(e) + " " + Math.round(r.width) + "x" + Math.round(r.height) + " bg=" + bg;
  }
  chain.push(info(el));
  for (var i = 0; i < 5 && p && p !== document.body && p.id !== "mainHUD"; i++) {
   chain.push(info(p));
   var r = p.getBoundingClientRect();
   if (/chat/i.test(sig(p)) && r.width < W * .7 && r.height < H * .85) best = p;
   p = p.parentElement;
  }
  if (!chatLogged) {
   chatLogged = true;
   log("Chat-Kette: " + chain.join(" < ") + " => skaliere " + sig(best));
  }
  return best;
 }
 function sizeEl(el, pct) {
  if (/evo-nav-installed/.test(cls(el))) {
   if (el.__rmOrig !== undefined && el.style.transform !== el.__rmOrig) el.style.transform = el.__rmOrig;
   return;
  }
  scaleEl(el, pct, "");
 }
 function scaleEl(el, pct, k) {
  if (k === "minimap" && get("mapsize", 1)) return sizeEl(el, pct);
  var s = pct / 100;
  if (el.__rmOrig === undefined) el.__rmOrig = el.style.transform || "";
  if (el.__rmOrigin === undefined) {
   var r = el.getBoundingClientRect(), W = window.innerWidth || 1, H = window.innerHeight || 1;
   el.__rmOrigin = (r.left + r.width / 2 < W / 2 ? "left" : "right") + " " + (r.top + r.height / 2 < H / 2 ? "top" : "bottom");
  }
  el.style.transformOrigin = el.__rmOrigin;
  var t = (el.__rmOrig ? el.__rmOrig + " " : "") + (s === 1 ? "" : "scale(" + s + ")");
  if (el.style.transform !== t) el.style.transform = t;
 }
 var list = [], lastSig = "";
 var lastFull = 0;
 function listOk() {
  if (!list.length) return false;
  for (var i = 0; i < list.length; i++) {
   if (!list[i].el.isConnected && !document.body.contains(list[i].el)) return false;
  }
  return true;
 }
 function applyAll() {
  var now = Date.now();
  if (!listOk() || now - lastFull > 1e4) {
   lastFull = now;
   list = widgets();
  }
  var sig = list.map(function(w) {
   return w.k;
  }).join(",");
  if (sig !== lastSig) {
   lastSig = sig;
   log("Widgets: " + list.map(function(w) {
    return w.k + "<" + w.el.tagName.toLowerCase() + (w.el.id ? "#" + w.el.id : "") + "." + cls(w.el).replace(/\s+/g, ".") + ">";
   }).join(" | "));
   if (ui) build();
  }
  profStart();
  for (var i = 0; i < list.length; i++) scaleEl(list[i].el, get("s_" + list[i].k, defFor(list[i].k)), list[i].k);
 }
 function profRead(n) {
  try {
   var t = getS("p" + n);
   return t ? JSON.parse(t) : null;
  } catch (e) {
   return null;
  }
 }
 function posOf(el) {
  return {
   l: el.style.left || "",
   t: el.style.top || "",
   r: el.style.right || "",
   b: el.style.bottom || "",
   tr: el.__rmOrig !== undefined ? el.__rmOrig : el.style.transform || ""
  };
 }
 function profSave(n) {
  var old = profRead(n) || {};
  var o = {
   v: 1,
   s: old.s || {},
   pos: old.pos || {},
   apps: {}
  };
  for (var i = 0; i < list.length; i++) {
   var k = list[i].k;
   o.s[k] = get("s_" + k, defFor(k));
   o.pos[k] = posOf(list[i].el);
  }
  var J = window.RMHUD || {};
  for (var id in J) {
   try {
    o.apps[id] = J[id].get();
   } catch (e) {}
  }
  o.look = {
   bgA: get("bgA", -1),
   brA: get("brA", -1)
  };
  put("p" + n, JSON.stringify(o));
  put("act", n);
  liveSet(o.pos);
  log("Profil " + n + " gespeichert: " + JSON.stringify(o));
 }
 var live = null;
 function liveGet() {
  if (!live) {
   try {
    live = JSON.parse(getS("live") || "null");
   } catch (e) {
    live = null;
   }
   if (!live || typeof live !== "object") {
    var o = profRead(get("act", 0));
    live = o && o.pos || {};
   }
  }
  return live;
 }
 function liveSet(p) {
  live = {};
  for (var k in p || {}) live[k] = p[k];
  put("live", JSON.stringify(live));
 }
 var dragAt = null;
 function liveCheck() {
  if (!dragAt || !(get("act", 0) > 0)) return;
  var L = liveGet(), ch = false;
  for (var i = 0; i < list.length; i++) {
   var k = list[i].k, p = posOf(list[i].el), a = dragAt[k], n = JSON.stringify(p);
   if (a !== undefined && a !== n && JSON.stringify(L[k]) !== n && (p.l || p.t || p.r || p.b)) {
    L[k] = p;
    ch = true;
   }
  }
  if (ch) liveSet(L);
 }
 document.addEventListener("mousedown", function() {
  try {
   dragAt = {};
   for (var i = 0; i < list.length; i++) dragAt[list[i].k] = JSON.stringify(posOf(list[i].el));
  } catch (e) {
   dragAt = null;
  }
 }, true);
 document.addEventListener("mouseup", function() {
  [ 150, 700 ].forEach(function(t) {
   setTimeout(function() {
    try {
     liveCheck();
    } catch (e) {}
   }, t);
  });
 }, true);
 var posDone = {};
 function profPos(o, force) {
  if (!o || !o.pos) return;
  for (var i = 0; i < list.length; i++) {
   var k = list[i].k;
   if (!o.pos[k] || posDone[k] && !force) continue;
   posDone[k] = 1;
   var el = list[i].el;
   var p = o.pos[k];
   if (p.l || p.t || p.r || p.b) {
    el.style.left = p.l;
    el.style.top = p.t;
    el.style.right = p.r;
    el.style.bottom = p.b;
   }
   if (typeof p.tr === "string") {
    el.__rmOrig = p.tr;
    el.__rmOrigin = undefined;
   }
  }
 }
 function profLoad(n) {
  var o = profRead(n);
  if (!o) return false;
  for (var k in o.s) put("s_" + k, o.s[k]);
  var J = window.RMHUD || {};
  for (var id in o.apps) {
   if (J[id]) {
    try {
     J[id].set(o.apps[id]);
    } catch (e) {}
   }
  }
  if (o.look) {
   put("bgA", o.look.bgA);
   put("brA", o.look.brA);
   lookApply();
  }
  put("act", n);
  liveSet(o.pos);
  profPos(o, true);
  for (var i = 0; i < list.length; i++) {
   var el = list[i].el;
   if (el.__rmOrigin === undefined) {
    var t = el.__rmOrig;
    el.__rmOrig = undefined;
    el.style.transform = t || "";
   }
  }
  applyAll();
  log("Profil " + n + " geladen");
  return true;
 }
 function profStart() {
  var a = get("act", 0);
  if (a > 0 && list.length) profPos({
   pos: liveGet()
  }, false);
 }
 var HOLD_MS = 2e3;
 (function() {
  var P = null, C = null, clones = {}, active = false, fails = 0, stat = {
   held: 0
  }, lastLog = Date.now();
  function styleOn(on) {
   var st = document.getElementById("rm-mm-hold");
   if (on) {
    if (!st) {
     st = document.createElement("style");
     st.id = "rm-mm-hold";
     st.textContent = "#minimap .drivermarker{opacity:0 !important;}#minimap .drivermarker.rm-keep{opacity:1 !important;}#rm-mm-clones,#rm-mm-clones *{pointer-events:none !important;}#minimap #rm-mm-clones .drivermarker{opacity:1 !important;display:block !important;visibility:visible !important;}#minimap #rm-mm-clones .drivermarker.rm-off{display:none !important;}";
     (document.head || document.body).appendChild(st);
    }
   } else if (st && st.parentNode) st.parentNode.removeChild(st);
   active = on;
  }
  function reset() {
   styleOn(false);
   if (C && C.parentNode) C.parentNode.removeChild(C);
   C = null;
   P = null;
   clones = {};
  }
  function frame() {
   try {
    var mm = document.getElementById("minimap");
    if (!mm || !get("nomflicker", 1)) {
     if (active || C) reset();
     return;
    }
    var ms = mm.getElementsByClassName("drivermarker"), now = Date.now(), seen = {};
    if (!P || !P.parentNode || !mm.contains(P)) {
     for (var i = 0; i < ms.length; i++) {
      if (!/(?:^|\s)player(?:\s|$)/.test(cls(ms[i]))) {
       P = ms[i].parentNode;
       break;
      }
     }
     if (P && C && C.parentNode !== P.parentNode) {
      if (C.parentNode) C.parentNode.removeChild(C);
      C = null;
     }
    }
    if (!P) return;
    if (!C) {
     C = document.createElement("div");
     C.id = "rm-mm-clones";
     P.parentNode.insertBefore(C, P.nextSibling);
    }
    if (C.className !== cls(P)) C.className = cls(P);
    var pc = P.getAttribute("style") || "";
    if ((C.getAttribute("style") || "") !== pc) C.setAttribute("style", pc);
    for (var j = 0; j < ms.length; j++) {
     var e = ms[j], c = cls(e);
     if (e.parentNode !== P) {
      if (/(?:^|\s)player(?:\s|$)/.test(c) && !e.classList.contains("rm-keep")) e.classList.add("rm-keep");
      continue;
     }
     var m = /driver-(\d+)/.exec(c);
     if (!m) continue;
     var k = (/(?:^|\s)player(?:\s|$)/.test(c) ? "p" : "") + m[1];
     if (/(?:^|\s)display-none(?:\s|$)/.test(c)) continue;
     var tr = e.style.transform;
     if (!tr) continue;
     var r = clones[k];
     if (!r) {
      var el = e.cloneNode(true);
      C.appendChild(el);
      r = clones[k] = {
       el: el,
       t: 0,
       html: ""
      };
     }
     var nc = c.replace(/\s*display-none/, "");
     if (r.el.className.replace(/\s*rm-off/, "") !== nc) r.el.className = nc;
     if (r.el.style.transform !== tr) r.el.style.transform = tr;
     var lt = e.style.left, tp = e.style.top;
     if (r.el.style.left !== lt) r.el.style.left = lt;
     if (r.el.style.top !== tp) r.el.style.top = tp;
     r.el.classList.remove("rm-off");
     r.t = now;
     seen[k] = 1;
    }
    var any = false;
    for (var q in clones) {
     var rr = clones[q];
     if (seen[q]) {
      any = true;
      continue;
     }
     if (now - rr.t < HOLD_MS) {
      any = true;
      stat.held++;
      rr.el.classList.remove("rm-off");
     } else if (now - rr.t < HOLD_MS * 5) {
      rr.el.classList.add("rm-off");
     } else {
      if (rr.el.parentNode) rr.el.parentNode.removeChild(rr.el);
      delete clones[q];
     }
    }
    if (any && !active) styleOn(true);
    if (now - lastLog > 3e4) {
     lastLog = now;
     log("Karte: " + Object.keys(clones).length + " Marker-Kopien aktiv, " + stat.held + " Luecken ueberbrueckt, Rechenzeit Ø " + (tN ? (tSum / tN).toFixed(2) : "0") + " ms, max " + tMax + " ms");
     stat.held = 0;
     tSum = 0;
     tMax = 0;
     tN = 0;
    }
   } catch (x) {
    fails++;
    log("Karte-Fix Fehler: " + x);
    if (fails > 5) {
     reset();
    }
   }
  }
  var odd = false, tSum = 0, tMax = 0, tN = 0;
  function loop() {
   odd = !odd;
   if (odd) {
    var t0 = Date.now();
    frame();
    var dt = Date.now() - t0;
    tSum += dt;
    tN++;
    if (dt > tMax) tMax = dt;
   }
   if (fails <= 5) (window.requestAnimationFrame || function(f) {
    setTimeout(f, 16);
   })(loop);
  }
  loop();
 })();
 setInterval(function() {
  try {
   applyAll();
   render();
  } catch (e) {
   log("Error: " + e);
  }
 }, 1e3);
 var ui = null;
 function label(k) {
  var l = k.toLowerCase();
  var R = [ [ /chat/, "Chat" ], [ /minimap/, _L("Map", "Karte") ], [ /trackmap/, _L("Track map", "Streckenkarte") ], [ /poi/, _L("Destination", "Ziel-Anzeige") ], [ /tyre|tire/, _L("Tyres", "Reifen") ], [ /speedo|speed|gauge/, _L("Speedometer", "Tacho (km/h)") ], [ /mfd|multi/, _L("Multi display", "Multi-Display") ], [ /damage/, _L("Damage", "Schaden") ], [ /radar/, "Radar" ], [ /delta/, "Delta" ], [ /lap/, _L("Lap time", "Rundenzeit") ], [ /server/, _L("Server info", "Server-Info") ], [ /banner|session/, _L("Session banner", "Session-Banner") ], [ /standing|leader|position/, _L("Standings", "Tabelle") ], [ /relative/, "Relative" ], [ /input|pedal/, _L("Pedals", "Pedale") ], [ /fuel/, _L("Fuel", "Kraftstoff") ], [ /electronic/, _L("Electronics", "Elektronik") ], [ /gear/, _L("Gear", "Gang") ], [ /notif|toast|message/, _L("Messages", "Meldungen") ], [ /name|plate/, _L("Name tags", "Namensschilder") ] ];
  for (var i = 0; i < R.length; i++) if (R[i][0].test(l)) return R[i][1];
  return k;
 }
 var page = 0, PER = 5;
 function build() {
  if (!ui || ui.closed) return;
  var box = ui.root.querySelector(".jpl");
  if (!box) return;
  var sorted = list.slice().sort(function(a, b) {
   var o = [ "Chat", _L("Map", "Karte"), _L("Multi display", "Multi-Display"), _L("Tyres", "Reifen"), _L("Speedometer", "Tacho (km/h)"), "Radar", _L("Damage", "Schaden"), _L("Destination", "Ziel-Anzeige") ];
   var ia = o.indexOf(label(a.k)), ib = o.indexOf(label(b.k));
   ia = ia < 0 ? 99 : ia;
   ib = ib < 0 ? 99 : ib;
   return ia - ib || label(a.k).localeCompare(label(b.k));
  });
  var pages = Math.max(1, Math.ceil(sorted.length / PER));
  if (page >= pages) page = pages - 1;
  var part = sorted.slice(page * PER, page * PER + PER);
  var h = "";
  for (var i = 0; i < part.length; i++) {
   var k = part[i].k;
   h += '<div class="jpr" data-k="' + k + '"><span>' + label(k) + '</span><button type="button" data-d="-10" data-nodrag>-</button><b></b><button type="button" data-d="10" data-nodrag>+</button></div>';
  }
  if (!sorted.length) h = '<div class="jps">' + _L("No HUD elements found - get into a car first.", "Keine HUD-Elemente gefunden - erst ins Auto setzen.") + "</div>";
  if (pages > 1) h += '<div class="jpp"><button type="button" class="jpprev" data-nodrag>&lt;</button><span>' + _L("Page", "Seite") + " " + (page + 1) + " / " + pages + '</span><button type="button" class="jpnext" data-nodrag>&gt;</button></div>';
  box.innerHTML = h;
  var bs = box.querySelectorAll(".jpr button");
  for (var j = 0; j < bs.length; j++) {
   bs[j].onclick = function() {
    var k = this.parentNode.getAttribute("data-k");
    var v = Math.max(30, Math.min(150, get("s_" + k, defFor(k)) + parseInt(this.getAttribute("data-d"), 10)));
    put("s_" + k, v);
    applyAll();
    render();
   };
  }
  var pv = box.querySelector(".jpprev"), nx = box.querySelector(".jpnext");
  if (pv) pv.onclick = function() {
   page = (page - 1 + pages) % pages;
   build();
  };
  if (nx) nx.onclick = function() {
   page = (page + 1) % pages;
   build();
  };
  render();
 }
 function gridApply() {
  var on = get("grid", 0) === 1, g = document.getElementById("rm-grid");
  window.RMHUD_SNAP = on && get("snap", 1) === 1;
  if (!on) {
   if (g && g.parentNode) g.parentNode.removeChild(g);
   return;
  }
  if (g) return;
  g = document.createElement("div");
  g.id = "rm-grid";
  g.style.cssText = "position:absolute;left:0;top:0;width:100vw;height:100vh;pointer-events:none;z-index:99999;";
  var h = "";
  for (var i = 1; i < 10; i++) {
   var p = i * 10, c = p === 50 ? "rgba(255,60,60,.85)" : "rgba(255,255,255,.16)", w = p === 50 ? 2 : 1;
   h += "<div" + (p === 50 ? ' id="rm-gv"' : "") + ' style="position:absolute;top:0;bottom:0;left:' + p + "%;width:" + w + "px;margin-left:-" + w / 2 + "px;background-color:" + c + ';"></div>';
   h += "<div" + (p === 50 ? ' id="rm-gh"' : "") + ' style="position:absolute;left:0;right:0;top:' + p + "%;height:" + w + "px;margin-top:-" + w / 2 + "px;background-color:" + c + ';"></div>';
   if (p !== 50) {
    h += '<div style="position:absolute;left:' + p + '%;top:50%;margin:4px 0 0 4px;font-size:11px;color:rgba(255,255,255,.55);">' + p + "</div>";
    h += '<div style="position:absolute;left:50%;top:' + p + '%;margin:2px 0 0 5px;font-size:11px;color:rgba(255,255,255,.55);">' + p + "</div>";
   }
  }
  h += '<div style="position:absolute;left:50%;top:50%;width:26px;height:26px;margin:-14px 0 0 -14px;border:2px solid rgba(255,60,60,.95);border-radius:50%;"></div>';
  g.innerHTML = h;
  document.body.appendChild(g);
 }
 var CK = {
  hover: 0,
  typed: 0,
  mx: -1,
  my: -1,
  css: false,
  prev: "",
  logN: 0,
  disp: "",
  keep: false
 };
 document.addEventListener("mousemove", function(e) {
  CK.mx = e.clientX;
  CK.my = e.clientY;
  CK.mt = Date.now();
 });
 document.addEventListener("keydown", function() {
  var c = document.getElementById("chat"), a = document.activeElement;
  if (c && a && c.contains(a)) CK.typed = Date.now();
 });
 var CB = {
  el: null,
  at: 0
 };
 function chatBar(c, r, hover) {
  var now = Date.now(), b = CB.el;
  if (!b) {
   b = document.createElement("div");
   b.id = "rm-chatbar";
   document.body.appendChild(b);
   CB.el = b;
   CB.lg = "";
  }
  var lg = getS("lang");
  if (CB.lg !== lg || !b.firstChild) {
   CB.lg = lg;
   b.innerHTML = '<div class="cb-tb"><button type="button" class="cb-b cb-mi">-</button><button type="button" class="cb-b cb-pl">+</button><button type="button" class="cb-b cb-au"></button></div>';
   var z = function(d) {
    put("s_chat", Math.max(30, Math.min(150, get("s_chat", defFor("chat")) + d)));
    applyAll();
    render();
   };
   b.querySelector(".cb-mi").onclick = function() {
    z(-10);
   };
   b.querySelector(".cb-pl").onclick = function() {
    z(10);
   };
   b.querySelector(".cb-au").onclick = function() {
    put("chatalways", get("chatalways", 0) ? 0 : 1);
   };
   if (typeof rmHelp === "function") rmHelp(b, {
    bar: ".cb-tb",
    t: [ "RingMate - Chat", "RingMate - Chat" ],
    r: [ [ "Größe", "Size", "Macht den Chat kleiner oder größer.", "Makes the chat smaller or bigger." ], [ "Immer an", "Always on", "Der Chat bleibt immer sichtbar. Automatisch heißt: Das Spiel blendet ihn ein und aus.", "The chat always stays visible. Automatic means the game shows and hides it." ], [ "Farben der Namen", "Name colours", "Auf dem Server von assetto.club hat jede Welt ihre eigene Farbe. Dein Name bekommt die Farbe der Welt, in der du gerade bist.", "On the assetto.club server each world has its own colour. Your name gets the colour of the world you are in." ], [ "Welt wechseln", "Change world", "Nur auf dem Server von assetto.club. Schreib in den Chat: /world zeigt dir, in welcher Welt du bist. /world 1 oder /world 2 wechselt die Welt.", "Only on the assetto.club server. Type in the chat: /world tells you which world you are in. /world 1 or /world 2 changes the world." ] ]
   });
  }
  var au = b.querySelector(".cb-au"), t = get("chatalways", 0) === 1 ? _L("Always on", "Immer an") : _L("Automatic", "Automatisch");
  if (au.textContent !== t) au.textContent = t;
  var q = b.getBoundingClientRect(), on = CB.on && q.width > 0 && CK.mx >= q.left - 6 && CK.mx <= q.right + 6 && CK.my >= q.top - 6 && CK.my <= q.bottom + 14;
  if (hover && window.getComputedStyle(c).opacity !== "0" || on) CB.at = now;
  var show = now - CB.at < 350 && r.width > 0;
  if (show) {
   var W = window.innerWidth, H = window.innerHeight, y = r.top > H * .03 ? r.top - H * .027 : r.top + 4;
   b.style.left = Math.round(r.left) + "px";
   b.style.width = Math.round(r.width) + "px";
   b.style.top = Math.round(y) + "px";
  }
  if (show !== !!CB.on) {
   CB.on = show;
   b.className = show ? "on" : "";
  }
  return show && on;
 }
 var MW = {
  n: get("welt", 0) || 0,
  t: 0,
  me: "",
  leer: 0
 };
 function nm(t) {
  return String(t || "").replace(/\[[^\]]*\]/g, " ").replace(/\s+/g, " ").replace(/^ | $/g, "").toLowerCase();
 }
 function setWorld(n, why) {
  if (n === MW.n) return;
  MW.n = n;
  put("welt", n);
  log("Own world: " + (n || "unknown") + " (" + why + ")");
 }
 function myWorld(M) {
  if (Date.now() - MW.t < 1500) return;
  MW.t = Date.now();
  if (!M.length) {
   if (++MW.leer === 10) setWorld(0, "new chat");
   return;
  }
  MW.leer = 0;
  var f = window.ModelUIFreeRoamCars, D = f && f.details, here = {}, any = false, i, j;
  if (D && typeof D.length === "number") for (i = 0; i < D.length; i++) {
   var d = D[i];
   if (!d) continue;
   var k = nm(d.player_name);
   if (!k) continue;
   if (d.is_player === true || d.is_player === 1) MW.me = k; else {
    here[k] = 1;
    any = true;
   }
  }
  var last = {}, srv = null, conf = 0;
  for (i = 0; i < M.length; i++) {
   var e = M[i], a = e.children[0], b = e.querySelector(".message-body");
   if (!a) continue;
   if (/^\s*>>/.test(a.textContent)) {
    if (e.__sw === undefined || e.__st !== e.textContent) {
     e.__st = e.textContent;
     var bt = b ? b.textContent : e.textContent, m = /\b(?:you(?:'re| are)(?: now| currently)? (?:in|on)|welcome to) world\s*(\d+)/i.exec(b ? b.textContent : e.textContent);
     e.__sw = m ? +m[1] : /world/i.test(bt) && /occupied|retry|is full|cannot|can't|failed|unable|denied/i.test(bt) ? -1 : 0;
    }
    if (e.__sw > 0) {
     conf = e.__sw;
     srv = {
      n: conf,
      i: i
     };
    } else if (e.__sw < 0 && srv && srv.cmd) srv = {
     n: conf || MW.bef || 0,
     i: i
    };
    continue;
   }
   var ich = nm(a.textContent), cm = (ich === "me" || MW.me && ich === MW.me) && /^\s*\/world\s+(\d+)\s*$/i.exec(b ? b.textContent : "");
   if (cm) {
    e.__st = e.textContent;
    srv = {
     n: +cm[1],
     i: i,
     cmd: 1
    };
    continue;
   }
   var w = /^\s*\[World (\d+)\]/i.exec(a.textContent), q = nm(a.textContent);
   if (w && q) last[q] = {
    n: +w[1],
    i: i
   };
  }
  if (srv && (MW.srv !== M[srv.i] || MW.srvt !== M[srv.i].__st)) {
   MW.srv = M[srv.i];
   MW.srvt = MW.srv.__st;
   if (srv.cmd) {
    if (MW.n !== srv.n) MW.bef = MW.n;
   }
   setWorld(srv.n, srv.cmd ? "typed" : "/world");
   MW.fix = Date.now() - (srv.cmd ? 9e4 : 0);
   return;
  }
  if (!any) return;
  var v = {}, best = 0, sum = 0;
  for (j in last) if (here[j]) {
   v[last[j].n] = (v[last[j].n] || 0) + 1;
   sum++;
  }
  for (j in v) if (v[j] > (v[best] || 0)) best = +j;
  if (!best) return;
  if (sum > v[best] && v[best] < 2 * (sum - v[best])) {
   if (!MW.z) {
    MW.z = 1;
    log("Own world: names do not match clearly");
   }
   return;
  }
  if (MW.fix && Date.now() - MW.fix < 12e4) return;
  setWorld(best, "names");
 }
 var CW = 0;
 function chatWorld(c) {
  if (++CW % 3) return;
  var th = window.RMT ? RMT.id() : 0, w2 = th === 2 || th === 3 ? "rm-w4" : "rm-w2", M = c.getElementsByClassName("message");
  myWorld(M);
  for (var i = 0; i < M.length; i++) {
   var e = M[i].children[0];
   if (!e || e.tagName !== "SPAN") continue;
   var t = e.textContent;
   if (e.__w !== t + MW.n + MW.me) {
    e.__w = t + MW.n + MW.me;
    var m = /^\s*\[World (\d+)\]/i.exec(t), q = nm(t), ich = !m && (q === "me" || MW.me && q === MW.me), n = m ? +m[1] : ich ? MW.n : 0;
    e.__k = n < 1 ? 0 : n === 1 ? 1 : n % 2 ? 3 : 2;
   }
   var cl = e.__k === 3 ? "rm-w3" : e.__k === 2 ? w2 : e.__k === 1 ? "rm-w1" : "";
   [ "rm-w1", "rm-w2", "rm-w3", "rm-w4" ].forEach(function(k) {
    var has = e.classList.contains(k), on = cl === k;
    if (has !== on) {
     if (on) e.classList.add(k); else e.classList.remove(k);
    }
   });
  }
 }
 var CD = {
  n: 0,
  w: 0,
  on: false
 };
 function chatDown(c, hover) {
  var l = document.getElementById("listMessages");
  if (!l || !c.contains(l)) return;
  if (!CD.on || CD.on !== l) {
   CD.on = l;
   l.addEventListener("wheel", function() {
    CD.w = Date.now();
   });
   l.addEventListener("mousedown", function() {
    CD.w = Date.now();
   });
  }
  if (++CD.n % 5 || l.clientHeight <= 0) return;
  var now = Date.now();
  if (now - CD.w < 15e3 || hover && now - (CK.mt || 0) < 15e3) return;
  if (l.scrollHeight - l.clientHeight - l.scrollTop > 3) l.scrollTop = l.scrollHeight;
 }
 function chatKeep() {
  var c = document.getElementById("chat");
  if (!c) return;
  if (!CK.css) {
   CK.css = true;
   var st = document.createElement("style");
   st.textContent = "#chat.rm-chat-keep{opacity:1 !important;visibility:visible !important;}#chat.rm-chat-keep .chat{opacity:1 !important;visibility:visible !important;}";
   (document.head || document.body).appendChild(st);
  }
  var cs0 = c.className.replace(/\s*rm-chat-keep/g, "");
  if (cs0 !== CK.prev && CK.logN < 25) {
   CK.logN++;
   var cs = window.getComputedStyle(c);
   log('Chat-Klassen: "' + cs0 + '" opacity=' + cs.opacity + " display=" + cs.display + (CK.keep ? " (gehalten)" : ""));
  }
  CK.prev = cs0;
  var on = get("chatkeep", 1) === 1, r = c.getBoundingClientRect(), a = document.activeElement;
  var hover = r.width > 0 && CK.mx >= r.left && CK.mx <= r.right && CK.my >= r.top && CK.my <= r.bottom;
  try {
   chatDown(c, hover);
   chatWorld(c);
  } catch (e) {
   if (!CD.err) {
    CD.err = 1;
    log("Error: Chat " + e);
   }
  }
  var focus = !!(a && a !== document.body && c.contains(a) && /INPUT|TEXTAREA/i.test(a.tagName || ""));
  var bar = chatBar(c, r, hover);
  var keep = get("chatalways", 0) === 1 || bar || on && (hover || focus || Date.now() - CK.typed < 4e3);
  if (keep !== CK.keep) {
   CK.keep = keep;
   if (keep) {
    c.className = c.className + " rm-chat-keep";
   } else {
    c.className = c.className.replace(/\s*rm-chat-keep/g, "");
    c.style.display = "";
   }
  } else if (keep && c.className.indexOf("rm-chat-keep") < 0) c.className = c.className + " rm-chat-keep";
  if (keep) {
   var d = window.getComputedStyle(c).display;
   if (d === "none") c.style.display = CK.disp || "block";
  } else {
   var d2 = window.getComputedStyle(c).display;
   if (d2 && d2 !== "none") CK.disp = d2;
  }
 }
 setInterval(function() {
  try {
   chatKeep();
  } catch (e) {}
 }, 100);
 var LOOKDEF = {
  bgA: 86,
  brA: 100
 };
 function lookGet(k) {
  var v = get(k, -1);
  return v < 0 ? LOOKDEF[k] : v;
 }
 function lookApply() {
  var st = document.getElementById("rm-look");
  var bg = get("bgA", -1), br = get("brA", -1);
  if (bg < 0 && br < 0) {
   if (st && st.parentNode) st.parentNode.removeChild(st);
   return;
  }
  if (!st) {
   st = document.createElement("style");
   st.id = "rm-look";
   (document.head || document.body).appendChild(st);
  }
  var A = lookGet("bgA") / 100, B = lookGet("brA") / 100, H = Math.min(1, A + .06);
  st.textContent = "#ringmate-laps .jl,#ringmate-laps .jl-x,#ringmate-tyres .jt,#ringmate-dash .jd,#ringmate-corners .jc,#ringmate-gap .jg,#ringmate-spotter:hover .js-box{background-color:rgba(13,17,22," + A.toFixed(2) + ") !important;border-color:rgba(70,82,94," + B.toFixed(2) + ") !important;}" + "#ringmate-laps .jl-h,#ringmate-laps .jl-rot,#ringmate-laps .jl-set{background-color:rgba(22,27,33," + H.toFixed(2) + ") !important;}" + "#ringmate-spotter .js-fr{border-color:rgba(255,255,255," + (.28 * B).toFixed(2) + ") !important;}";
 }
 var GL = {
  key: ""
 };
 function gameLook() {
  var st = document.getElementById("rm-gamelook"), on = get("gamelook", 1) === 1;
  if (!on) {
   if (st && st.parentNode) st.parentNode.removeChild(st);
   GL.key = "";
   soloBar(true);
   return;
  }
  var A = lookGet("bgA") / 100, B = (lookGet("brA") / 100).toFixed(2), K = A + "|" + B;
  if (st && K === GL.key) return;
  GL.key = K;
  if (!st) {
   st = document.createElement("style");
   st.id = "rm-gamelook";
   (document.head || document.body).appendChild(st);
  }
  var bg = "rgba(13,17,22," + A.toFixed(2) + ")", bd = "rgba(70,82,94," + B + ")", hd = "rgba(22,27,33," + Math.min(1, A + .06).toFixed(2) + ")", Y = "#ffd23f";
  st.textContent = [ "#chat{background-color:transparent !important;border-color:transparent !important;}", "#chat .chat{box-sizing:border-box;background-color:" + bg + " !important;border:.06rem solid " + bd + " !important;border-radius:.6rem !important;}", "#chat .hud-widget-focus-indicator{border-radius:.6rem !important;}", "#chat .chat-header{display:none !important;}", "#chat #listMessages{box-sizing:border-box !important;border-top:.25rem solid transparent !important;}", "#chat .message{border-bottom-width:.05rem !important;border-bottom-color:#2a3139 !important;}", "#chat .message.UINormal>span{color:#8dbdff !important;}", "#chat .message.message>span.rm-w1{color:#8dbdff !important;}", "#chat .message.message>span.rm-w2{color:#ff9ec7 !important;}", "#chat .message.message>span.rm-w4{color:#8dbdfe !important;}", "#chat .message.message>span.rm-w3{color:#9be39b !important;}", "#chat .message.UINormal .message-body{color:#dfe4ea !important;}", "#chat #input{box-sizing:border-box;height:1.7rem;padding:0 .35rem .3rem !important;}", "#chat #inputMessage{box-sizing:border-box;height:1.4rem !important;padding:0 .45rem !important;background-color:#1b2128 !important;border:.06rem solid #3a4652 !important;border-radius:.35rem !important;color:#eef1f4 !important;}", "#chat #inputMessage:focus{border-color:#1f6feb !important;}", "#mfd .mfd-content>*{box-sizing:border-box;background-color:" + bg + " !important;border:.05rem solid " + bd + " !important;border-bottom-width:0 !important;border-radius:.6rem .6rem 0 0 !important;overflow:hidden;}", "#mfd .mfd-content>ks-mfd-media-player{background-color:transparent !important;border-width:0 !important;}", "#mfd ks-media-player{overflow:hidden;border-radius:.6rem .6rem 0 0 !important;}", "#mfd .media-player-background{box-sizing:border-box;background-color:" + bg + " !important;border:.05rem solid " + bd + " !important;border-bottom-width:0 !important;border-radius:.6rem .6rem 0 0 !important;}", "#mfd .media-player-cover{border-radius:.6rem 0 0 0 !important;}", "#mfd .media-player-artist{color:#8d97a2 !important;}", "#mfd .media-player-time{color:#c7ced6 !important;}", "#mfd .media-player-time-bar{background-color:#2a3139 !important;border-radius:.15rem !important;}", "#mfd .media-player-time-bar-fill{background-color:#8dbdff !important;border-radius:.15rem !important;}", "#mfd .mfd-footer{box-sizing:border-box;background-color:" + hd + " !important;border:.05rem solid " + bd + " !important;border-top-color:#2a3139 !important;border-radius:0 0 .6rem .6rem !important;overflow:hidden;}", "#mfd .mfd-footer.rm-solo{border-top-color:" + bd + " !important;border-radius:.6rem !important;}", "#mfd .mfd-footer .mfd-label{color:#c7ced6 !important;}", "#mfd .mfd-footer .btn{color:#8d97a2 !important;}", "#mfd .mfd-footer .btn.active{color:#8dbdff !important;}", "#mfd .instrumentation>ks-mfd-slider:first-child{background-color:rgba(150,110,240,.2) !important;}", "#mfd ks-mfd-btn{border-bottom-color:transparent !important;}", "#mfd .mfdbtn-body{background-color:#253544 !important;border-color:#3a4652 !important;border-radius:.35rem !important;color:#eef1f4 !important;}", "#currentpoi .poi-item-header{box-sizing:border-box;background-color:" + bg + " !important;border:.05rem solid " + bd + " !important;border-radius:.6rem !important;overflow:hidden;}", "#currentpoi .poi-item-icon{border-radius:.55rem 0 0 .55rem !important;}", "#currentpoi .poi-item-type{color:#8d97a2 !important;}", "#currentpoi .current-poi-interaction{box-sizing:border-box;background-color:" + bg + " !important;border:.05rem solid " + bd + " !important;border-radius:.6rem !important;}", "#currentpoi .current-poi-interaction-button{border-radius:.35rem !important;}", "#mfd #btnGroupModes{background-color:" + hd + " !important;}", "#mfd #btnGroupModes ks-btnbasic{background-color:transparent !important;border-color:transparent !important;color:#8d97a2 !important;}", "#mfd #btnGroupModes ks-btnbasic *{color:#8d97a2 !important;}", "#mfd #btnGroupModes ks-btnbasic.selected{background-color:#1f6feb44 !important;}", "#mfd #btnGroupModes ks-btnbasic.selected *{color:#8dbdff !important;}", "#mfd ks-mfd-slider{border-bottom-color:#2a3139 !important;}", "#mfd .mfd-slider-value{color:" + Y + " !important;}", "#mfd .mfd-slider-suffix{color:#8d97a2 !important;}" ].join("");
 }
 function soloBar(off) {
  var m = document.getElementById("mfd");
  if (!m) return;
  var c = m.getElementsByClassName("mfd-content")[0], f = m.getElementsByClassName("mfd-footer")[0];
  if (!f) return;
  var open = false;
  if (c) for (var i = 0; i < c.children.length; i++) {
   var r = c.children[i].getBoundingClientRect();
   if (r.width > 1 && r.height > 1) {
    open = true;
    break;
   }
  }
  var has = f.classList.contains("rm-solo"), want = !off && !open;
  if (want === has) return;
  if (want) f.classList.add("rm-solo"); else f.classList.remove("rm-solo");
 }
 setInterval(function() {
  try {
   gameLook();
   if (GL.key) soloBar(false);
  } catch (e) {
   if (!GL.err) {
    GL.err = 1;
    log("Error: Look " + e);
   }
  }
 }, 300);
 function tog(el, on) {
  if (!el) return;
  var t = on ? _L("ON", "AN") : _L("OFF", "AUS"), c = el.className.replace(/(^|\s)on(?=\s|$)/g, "") + (on ? " on" : "");
  if (el.textContent !== t) el.textContent = t;
  if (el.className !== c) el.className = c;
 }
 var BL = {
  side: 0,
  armed: false,
  cAt: 0,
  tries: 0,
  sentAt: 0,
  car: null
 };
 var BL_ARM = 20, BL_MID = 6, BL_HOLD = 150;
 function blinkTick() {
  var c = window.ModelCurrentCar, now = Date.now();
  if (get("autoblink", 1) !== 1 || !c || !(c.is_player_car === true || c.is_player_car === 1)) {
   BL.side = 0;
   return;
  }
  var I = c.low_frequency && c.low_frequency.instrumentation;
  if (!I) return;
  var side = I.warning_lights ? 0 : (I.direction_light_right ? 1 : 0) - (I.direction_light_left ? 1 : 0);
  if (side !== BL.side || c.player_car_id !== BL.car) {
   BL.side = side;
   BL.car = c.player_car_id;
   BL.armed = false;
   BL.cAt = 0;
   BL.tries = 0;
  }
  if (!side) return;
  var pct = c.steering_percent;
  if (typeof pct !== "number" || !isFinite(pct)) return;
  var deg = typeof c.steer_degrees === "number" && isFinite(c.steer_degrees) ? Math.abs(c.steer_degrees) : 0;
  if (!deg) {
   var lk = c.car_steer_lock;
   deg = Math.abs(pct) * (lk >= 90 && lk <= 3600 ? lk : 540) / 2;
  }
  var ang = (pct < 0 ? -deg : deg) * side;
  if (!BL.armed) {
   if (ang >= BL_ARM) {
    BL.armed = true;
    BL.cAt = 0;
    log("Indicator " + (side > 0 ? "right" : "left") + ": turned in " + Math.round(ang) + " deg");
   }
   return;
  }
  if (ang > BL_MID) {
   BL.cAt = 0;
   return;
  }
  if (!BL.cAt) BL.cAt = now;
  if (now - BL.cAt < BL_HOLD && ang > -BL_MID) return;
  if (BL.tries >= 3 || now - BL.sentAt < 500) return;
  BL.tries++;
  BL.sentAt = now;
  if (typeof HB === "object" && HB.want >= 0) return;
  var v = {};
  for (var k in I) v[k] = I[k];
  v.__Type = "CarInstrumentationValues";
  v.direction_light_left = false;
  v.direction_light_right = false;
  engine.trigger("OnUICommand", "MfdRequestUpdateInstrumentation", {
   __Type: "MfdRequestUpdateInstrumentation",
   instrumentation_values: v
  });
  log("Indicator off sent (try " + BL.tries + ")");
 }
 setInterval(function() {
  try {
   blinkTick();
  } catch (e) {
   if (!BL.err) {
    BL.err = 1;
    log("Error indicator: " + e);
   }
  }
 }, 50);
 var HB = {
  m: "off",
  car: null,
  want: -1,
  wAt: 0,
  tr: 0,
  clr: 0,
  hold: false,
  h: {},
  on: 0
 };
 var HB_CLEAR = 1800, HB_MIN = 2e3;
 function hbSend(I, st, now) {
  var v = {};
  for (var k in I) v[k] = I[k];
  v.__Type = "CarInstrumentationValues";
  v.main_light_stage = st;
  HB.pre = I.main_light_stage;
  HB.want = st;
  HB.wAt = now;
  engine.trigger("OnUICommand", "MfdRequestUpdateInstrumentation", {
   __Type: "MfdRequestUpdateInstrumentation",
   instrumentation_values: v
  });
 }
 function hbVel(id, x, y, now) {
  var h = HB.h[id];
  if (!h) return HB.h[id] = {
   x: x,
   y: y,
   t: now,
   vx: 0,
   vy: 0
  };
  var d = Math.hypot(x - h.x, y - h.y), dt = (now - h.t) / 1e3;
  if (d > .05 && dt >= .15) {
   if (d / dt < 130 && dt < 3) {
    h.vx = (x - h.x) / dt;
    h.vy = (y - h.y) / dt;
   }
   h.x = x;
   h.y = y;
   h.t = now;
  } else if (dt > 3) {
   h.vx = h.vy = 0;
  }
  return h;
 }
 function hbPaths(now) {
  if (HB.pt && now - HB.pat < 15e3) return HB.pt;
  HB.pat = now;
  try {
   HB.pt = window.RMTRACK ? window.RMTRACK() : [];
  } catch (e) {
   HB.pt = [];
  }
  return HB.pt;
 }
 function hbNear(p, x, y) {
  var b = 1e9, k = -1;
  for (var i = 0; i < p.length; i++) {
   var d = (p[i][0] - x) * (p[i][0] - x) + (p[i][1] - y) * (p[i][1] - y);
   if (d < b) {
    b = d;
    k = i;
   }
  }
  return b < 1600 ? k : -1;
 }
 function hbHidden(ax, ay, bx, by, now) {
  var T = hbPaths(now);
  for (var t = 0; t < T.length; t++) {
   var p = T[t], i = hbNear(p, ax, ay);
   if (i < 0) continue;
   var j = hbNear(p, bx, by);
   if (j < 0) continue;
   if (Math.abs(i - j) > 14) return true;
   var L = Math.hypot(bx - ax, by - ay) || 1;
   for (var k = Math.min(i, j); k <= Math.max(i, j); k++) if (Math.abs((p[k][0] - ax) * (by - ay) - (p[k][1] - ay) * (bx - ax)) / L > 18) return true;
   return false;
  }
  return false;
 }
 function hbLat(x, y, now) {
  var T = hbPaths(now), b = 1e9;
  for (var t = 0; t < T.length; t++) {
   var p = T[t];
   for (var i = 1; i < p.length; i++) {
    var ax = p[i - 1][0], ay = p[i - 1][1], dx = p[i][0] - ax, dy = p[i][1] - ay, L = dx * dx + dy * dy;
    if (!L || L > 4e4) continue;
    var u = ((x - ax) * dx + (y - ay) * dy) / L;
    u = u < 0 ? 0 : u > 1 ? 1 : u;
    var ex = ax + u * dx - x, ey = ay + u * dy - y, d = ex * ex + ey * ey;
    if (d < b) b = d;
   }
  }
  return Math.sqrt(b);
 }
 function hbCar(now, dim) {
  var fc = window.ModelUIFreeRoamCars, P = fc && fc.positions, D = fc && fc.details || [];
  if (!P || !P.length) return false;
  var me = null, o = [], i;
  var same = dim ? 155 : 105, onc = dim ? 350 : 280, cone = dim ? .87 : .94;
  for (i = 0; i < P.length; i++) {
   var q = P[i];
   if (!q || typeof q.coord_x !== "number" || q.coord_x === 0 && q.coord_y === 0) continue;
   var d = D[i];
   if (!me && (q.is_player === true || q.is_player === 1 || d && (d.is_player === true || d.is_player === 1))) me = q; else o.push([ q.coord_x, q.coord_y, d ? d.car_number + "|" + d.player_name : "s" + i ]);
  }
  if (!me) return false;
  var mh = hbVel("me", me.coord_x, me.coord_y, now), ms = Math.hypot(mh.vx, mh.vy);
  if (ms > 3) {
   HB.dx = mh.vx / ms;
   HB.dy = mh.vy / ms;
  }
  var hit = false, mlat;
  for (i = 0; i < o.length; i++) {
   var c = o[i], h = hbVel(c[2], c[0], c[1], now);
   if (HB.dx === undefined) continue;
   var ag = Math.min(1, (now - h.t) / 1e3), x = c[0] + h.vx * ag, y = c[1] + h.vy * ag, rx = x - me.coord_x, ry = y - me.coord_y, r = Math.hypot(rx, ry);
   if (r > onc) continue;
   var al = rx * HB.dx + ry * HB.dy;
   if (al < (dim ? -10 : 15)) continue;
   var sp = Math.hypot(h.vx, h.vy);
   if (sp < 2) continue;
   if (r > (dim ? 25 : 14) && al / r < cone) {
    if (dim && r < same && sp > 2) HB.soft = now;
    continue;
   }
   var gegen = (h.vx * HB.dx + h.vy * HB.dy) / sp < -.3;
   if (!gegen && r >= same) continue;
   if (r > 20) {
    if (mlat === undefined) mlat = hbLat(me.coord_x, me.coord_y, now);
    if (mlat < 18 && hbLat(x, y, now) > (dim ? 18 : 14)) continue;
   }
   if (r > 45 && hbHidden(me.coord_x, me.coord_y, x, y, now)) {
    if (dim && r < same && !gegen) HB.soft = now;
    continue;
   }
   hit = true;
  }
  for (var k in HB.h) if (now - HB.h[k].t > 8e3) delete HB.h[k];
  return hit;
 }
 function hbTick() {
  var c = window.ModelCurrentCar, now = Date.now();
  if (get("autobeam", 1) !== 1 || !c || !(c.is_player_car === true || c.is_player_car === 1)) {
   HB.m = "off";
   return;
  }
  var I = c.low_frequency && c.low_frequency.instrumentation;
  if (!I || typeof I.main_light_stage !== "number") return;
  var S = I.main_light_stage;
  if (c.player_car_id !== HB.car) {
   HB.car = c.player_car_id;
   HB.m = "off";
   HB.want = -1;
   HB.h = {};
   HB.dx = undefined;
  }
  if (S !== HB.last) {
   log("Light " + HB.last + " > " + S + (S === HB.want ? " (auto)" : " (driver)") + ", mode " + HB.m);
   HB.last = S;
  }
  if (HB.want >= 0) {
   if (S === HB.want) {
    HB.want = -1;
    HB.tr = 0;
   } else if (S !== HB.pre) {
    HB.want = -1;
    HB.tr = 0;
    if (HB.m !== "off") {
     HB.m = "off";
     log("High beam assist off (driver pressed)");
    }
    if (S === 0) hbSend(I, 1, now);
    return;
   } else if (now - HB.wAt < 800) return; else if (HB.tr++ < 1) {
    hbSend(I, HB.want, now);
    return;
   } else {
    log("High beam: command not accepted, assist off");
    HB.want = -1;
    HB.tr = 0;
    HB.m = "off";
    return;
   }
  }
  if (HB.m === "off") {
   if (S === 2) {
    HB.m = "high";
    HB.hold = false;
    HB.clr = now;
    log("High beam assist on");
   } else return;
  }
  var car = hbCar(now, HB.m === "dim");
  if (car) HB.clr = now;
  var free = now - HB.clr >= (now - (HB.soft || 0) < 400 ? 7e3 : HB_CLEAR);
  if (HB.m === "high") {
   if (S !== 2) {
    HB.m = "off";
    log("High beam assist off");
    return;
   }
   if (free) HB.hold = false;
   if (car && !HB.hold && now - (HB.sw || 0) >= HB_MIN) {
    HB.m = "dim";
    HB.sw = now;
    hbSend(I, 1, now);
    log("High beam: dipped");
   }
  } else {
   if (S === 2) {
    HB.m = "high";
    HB.hold = true;
    return;
   }
   if (S === 0) {
    HB.m = "off";
    hbSend(I, 1, now);
    log("High beam assist off");
    return;
   }
   if (free && now - (HB.sw || 0) >= HB_MIN) {
    HB.m = "high";
    HB.sw = now;
    hbSend(I, 2, now);
    log("High beam: back on");
   }
  }
 }
 setInterval(function() {
  try {
   hbTick();
  } catch (e) {
   if (!HB.err) {
    HB.err = 1;
    log("Error high beam: " + e);
   }
  }
 }, 100);
 function s_lang() {
  var t = getS("lang") === "de" ? "DE" : "EN";
  if (ui.lg.textContent !== t) ui.lg.textContent = t;
 }
 function render() {
  if (!ui || ui.closed) return;
  var rows = ui.root.querySelectorAll(".jpr");
  for (var i = 0; i < rows.length; i++) {
   var k = rows[i].getAttribute("data-k");
   rows[i].querySelector("b").textContent = get("s_" + k, defFor(k)) + "%";
  }
  s_lang();
  tog(ui.bs, get("blindspot", 1));
  tog(ui.ww, get("wrongway", 1));
  tog(ui.sc, get("slowcar", 1));
  tog(ui.mf, get("nomflicker", 1));
  tog(ui.gr, get("grid", 0));
  tog(ui.sn, get("snap", 1));
  tog(ui.ck, get("chatkeep", 1));
  tog(ui.gl, get("gamelook", 1));
  tog(ui.ab, get("autoblink", 1));
  tog(ui.hb, get("autobeam", 1));
  var lv = ui.root.querySelectorAll(".jplv");
  for (var vi = 0; vi < lv.length; vi++) {
   var lt = lookGet(lv[vi].getAttribute("data-k")) + "%";
   if (lv[vi].textContent !== lt) lv[vi].textContent = lt;
  }
  var sl = get("slot", 1), act = get("act", 0), ns = ui.root.querySelectorAll(".jpn");
  for (var j = 0; j < ns.length; j++) {
   var n = parseInt(ns[j].getAttribute("data-n"), 10);
   var c = "jpn" + (n === sl ? " sel" : "") + (getS("p" + n) ? " has" : "");
   if (ns[j].className !== c) ns[j].className = c;
  }
  var st = ui.msg || (getS("p" + sl) ? _L("Profile ", "Profil ") + sl + _L(" saved", " belegt") : _L("Profile ", "Profil ") + sl + _L(" empty", " leer")) + (act ? _L(" - active: ", " - aktiv: ") + act : "");
  if (ui.fs.textContent !== st) ui.fs.textContent = st;
 }
 function attach(root) {
  if (ui && !ui.closed && ui.root === root) return ui;
  var s = {
   root: root,
   closed: false
  };
  ui = s;
  root.innerHTML = '<div class="jpb"><div class="jph"><span>RingMate</span><button type="button" class="jpx" data-nodrag>x</button></div>' + '<div class="jpsec">' + _L("SIZE", "GRÖSSE") + '</div><div class="jpl"></div>' + '<div class="jpsec">' + _L("PROFILES", "PROFILE") + '</div><div class="jpfr"><button type="button" class="jpn" data-n="1" data-nodrag>1</button><button type="button" class="jpn" data-n="2" data-nodrag>2</button><button type="button" class="jpn" data-n="3" data-nodrag>3</button><span class="jpsp"></span><button type="button" class="jpsv" data-nodrag>' + _L("Save", "Speichern") + '</button><button type="button" class="jpld" data-nodrag>' + _L("Load", "Laden") + '</button></div><div class="jpfs"></div>' + '<div class="jpsec">' + _L("LOOK (ALL RINGMATE APPS)", "AUSSEHEN (ALLE RINGMATE-APPS)") + "</div>" + '<div class="jpr"><span>' + _L("Background", "Hintergrund") + '</span><button type="button" class="jplb" data-d="-10" data-k="bgA" data-nodrag>-</button><b class="jplv" data-k="bgA"></b><button type="button" class="jplb" data-d="10" data-k="bgA" data-nodrag>+</button></div>' + '<div class="jpr"><span>' + _L("Border", "Rahmen") + '</span><button type="button" class="jplb" data-d="-10" data-k="brA" data-nodrag>-</button><b class="jplv" data-k="brA"></b><button type="button" class="jplb" data-d="10" data-k="brA" data-nodrag>+</button></div>' + '<div class="jpe"><span>' + _L("Also chat, multi display", "Auch für Chat, Multi-Display") + '</span><button type="button" class="jpt jpgl" data-nodrag></button></div>' + '<div class="jpsec">' + _L("OPTIONS", "OPTIONEN") + "</div>" + '<div class="jpe"><span>Language / Sprache</span><button type="button" class="jpt on jplg" data-nodrag></button></div>' + '<div class="jpe"><span>' + _L("Map without flicker", "Karte ohne Blinken") + '</span><button type="button" class="jpt jpmf" data-nodrag></button></div>' + '<div class="jpe"><span>' + _L("Blind spot display", "Totwinkel-Anzeige") + '</span><button type="button" class="jpt jpbs" data-nodrag></button></div>' + '<div class="jpe"><span>' + _L("Wrong-way warning", "Geisterfahrer-Warnung") + '</span><button type="button" class="jpt jpww" data-nodrag></button></div>' + '<div class="jpe"><span>' + _L("Slow car warning", "Warnung langsames Auto") + '</span><button type="button" class="jpt jpsc" data-nodrag></button></div>' + '<div class="jpe"><span>' + _L("Indicator self-cancels", "Blinker geht selbst aus") + '</span><button type="button" class="jpt jpab" data-nodrag></button></div>' + '<div class="jpe"><span>' + _L("High beam auto-dips", "Fernlicht blendet selbst ab") + '</span><button type="button" class="jpt jphb" data-nodrag></button></div>' + '<div class="jpe"><span>' + _L("Keep chat open (typing/mouse)", "Chat offen beim Tippen/Maus") + '</span><button type="button" class="jpt jpck" data-nodrag></button></div>' + '<div class="jpe"><span>' + _L("Grid (show centre)", "Raster (Mitte anzeigen)") + '</span><button type="button" class="jpt jpgr" data-nodrag></button></div>' + '<div class="jpe"><span>' + _L("Snap to centre", "An Mitte einrasten") + '</span><button type="button" class="jpt jpsn" data-nodrag></button></div>' + '<div class="jps">' + _L("Language changes after a few seconds.", "Sprache wechselt nach ein paar Sekunden.") + "</div></div>";
  var lb = root.querySelectorAll(".jplb");
  for (var li = 0; li < lb.length; li++) {
   lb[li].onclick = function() {
    var k = this.getAttribute("data-k"), d = parseInt(this.getAttribute("data-d"), 10);
    put(k, Math.max(0, Math.min(100, lookGet(k) + d)));
    lookApply();
    render();
   };
  }
  s.lg = root.querySelector(".jplg");
  s.bs = root.querySelector(".jpbs");
  s.bs.onclick = function() {
   put("blindspot", get("blindspot", 1) ? 0 : 1);
   render();
  };
  s.sc = root.querySelector(".jpsc");
  s.sc.onclick = function() {
   put("slowcar", get("slowcar", 1) ? 0 : 1);
   render();
  };
  s.ww = root.querySelector(".jpww");
  s.ww.onclick = function() {
   put("wrongway", get("wrongway", 1) ? 0 : 1);
   render();
  };
  s.mf = root.querySelector(".jpmf");
  s.hb = root.querySelector(".jphb");
  s.hb.onclick = function() {
   put("autobeam", get("autobeam", 1) ? 0 : 1);
   render();
  };
  s.ab = root.querySelector(".jpab");
  s.ab.onclick = function() {
   put("autoblink", get("autoblink", 1) ? 0 : 1);
   render();
  };
  s.ck = root.querySelector(".jpck");
  s.ck.onclick = function() {
   put("chatkeep", get("chatkeep", 1) ? 0 : 1);
   render();
  };
  s.gl = root.querySelector(".jpgl");
  s.gl.onclick = function() {
   put("gamelook", get("gamelook", 1) ? 0 : 1);
   gameLook();
   render();
  };
  s.sn = root.querySelector(".jpsn");
  s.sn.onclick = function() {
   put("snap", get("snap", 1) ? 0 : 1);
   gridApply();
   render();
  };
  s.gr = root.querySelector(".jpgr");
  s.gr.onclick = function() {
   put("grid", get("grid", 0) ? 0 : 1);
   gridApply();
   render();
  };
  s.mf.onclick = function() {
   put("nomflicker", get("nomflicker", 1) ? 0 : 1);
   render();
  };
  s.fs = root.querySelector(".jpfs");
  s.msg = "";
  var ns = root.querySelectorAll(".jpn");
  for (var q = 0; q < ns.length; q++) {
   ns[q].onclick = function() {
    put("slot", parseInt(this.getAttribute("data-n"), 10));
    s.msg = "";
    render();
   };
  }
  root.querySelector(".jpsv").onclick = function() {
   var n = get("slot", 1);
   profSave(n);
   s.msg = _L("Profile ", "Profil ") + n + _L(" saved", " gespeichert");
   render();
  };
  root.querySelector(".jpld").onclick = function() {
   var n = get("slot", 1);
   s.msg = profLoad(n) ? _L("Profile ", "Profil ") + n + _L(" loaded", " geladen") : _L("Profile ", "Profil ") + n + _L(" is still empty", " ist noch leer");
   render();
  };
  root.querySelector(".jpx").onclick = function() {
   me.show(false);
  };
  s.lg.onclick = function() {
   put("lang", getS("lang") === "de" ? "en" : "de");
   render();
  };
  try {
   s.panel = me.panel(root, function() {}, {
    rightClick: false
   });
  } catch (e) {}
  build();
  return s;
 }
 function detach(s) {
  if (!s) return;
  s.closed = true;
  try {
   if (s.panel && s.panel.stop) s.panel.stop();
  } catch (e) {}
  if (s.root) s.root.innerHTML = "";
  if (ui === s) ui = null;
 }
 const HELP = {
  bar: ".jph",
  last: ".jpx",
  t: [ "RingMate - Einstellungen", "RingMate - Settings" ],
  r: [ [ "Größe", "Size", "Karte, Chat, Tacho und andere Anzeigen vom Spiel größer oder kleiner machen.", "Make the map, chat, speedo and other game HUD elements bigger or smaller." ], [ "Speichern", "Saving", "Runden, Größen, Positionen und Optionen speichert RingMate von allein. Du musst nichts drücken.", "RingMate saves laps, sizes, positions and options automatically. You do not have to press anything." ], [ "Profile", "Profiles", "Zum Wechseln zwischen 3 Aufteilungen. Nummer wählen, dann Speichern. Laden holt genau diesen Stand zurück, auch wenn du inzwischen etwas verschoben hast.", "For switching between 3 layouts. Pick a number, then Save. Load brings back exactly that state, even if you moved things since." ], [ "Aussehen", "Look", "Hintergrund und Rahmen gelten für alle RingMate-Fenster. Auf Wunsch auch für Chat, Multi-Display und das Orts-Fenster vom Spiel.", "Background and border apply to all RingMate windows. If you like, also to the game chat, multi display and location window." ], [ "Optionen", "Options", "Alles wird sofort gespeichert. Die Sprache wechselt nach ein paar Sekunden.", "Everything is saved right away. The language changes after a few seconds." ] ]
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
  rmFont(r, "ringmate-hud");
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
 try {
  gridApply();
 } catch (e) {}
 try {
  lookApply();
  gameLook();
 } catch (e) {}
 log("v1.5.0 loaded");
})();
