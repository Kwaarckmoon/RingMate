// RingMate 1.5.0 - ringmate-corners - Your Nordschleife Co-Driver (Assetto Corsa EVO)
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
 const me = ACEUIAppLoader.app("ringmate-corners");
 const log = m => {
  if (window.RM_DEBUG || /^(Error|Light|High beam|Indicator|Lap |New reference|Finish line|Wrong-way|Slow car|v\d)/.test(m)) {
   try {
    console.log("[RingMate Corners] " + m);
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
  for (const n of [ "ModelUIFreeRoamCars" ]) if (off.indexOf(n) >= 0) {
   try {
    M.enable(n);
   } catch (e) {}
  }
 }
 function myPos() {
  const f = window.ModelUIFreeRoamCars, P = f && f.positions, D = f && f.details;
  if (!P || typeof P.length !== "number") return null;
  for (let i = 0; i < P.length; i++) {
   const p = P[i], d = D && D[i];
   if (!p || !(yes(p.is_player) || d && yes(d.is_player))) continue;
   const x = num(p.coord_x), y = num(p.coord_y);
   return x === null || y === null || x === 0 && y === 0 ? null : {
    x: x,
    y: y
   };
  }
  return null;
 }
 const NS = [ [ 350, "Tiergarten" ], [ 620, "Hohenrain" ], [ 905, "T13" ], [ 1060, "Sabine-Schmitz-Kurve" ], [ 1400, "Hatzenbachbogen" ], [ 1690, "Hatzenbach" ], [ 2385, "Hocheichen" ], [ 2650, "Quiddelbacher Höhe" ], [ 3100, "Flugplatz" ], [ 3600, "Kottenborn" ], [ 4250, "Schwedenkreuz" ], [ 4710, "Aremberg" ], [ 5020, "Fuchsröhre" ], [ 5800, "Adenauer Forst" ], [ 6360, "Metzgesfeld" ], [ 7310, "Kallenhard" ], [ 7530, "Spiegelkurve" ], [ 7750, "Miss-Hit-Miss" ], [ 8190, "Wehrseifen" ], [ 8520, "Breidscheid" ], [ 8985, "Ex-Mühle" ], [ 9250, "Lauda-Linksknick" ], [ 9700, "Bergwerk" ], [ 10050, "Kesselchen" ], [ 11550, "Mutkurve" ], [ 11950, "Klostertal" ], [ 12330, "Steilstrecke" ], [ 12720, "Karussell" ], [ 13100, "Hohe Acht" ], [ 14050, "Hedwigshöhe" ], [ 14240, "Wippermann" ], [ 14500, "Eschbach" ], [ 14980, "Brünnchen" ], [ 15400, "Eiskurve" ], [ 15700, "Pflanzgarten I" ], [ 16280, "Pflanzgarten II" ], [ 16600, "Stefan-Bellof-S" ], [ 17150, "Schwalbenschwanz" ], [ 17620, "Kleines Karussell" ], [ 17970, "Galgenkopf" ], [ 18550, "Döttinger Höhe" ], [ 20200, "Antoniusbuche" ] ];
 const GP = [ [ 980, "GP Start/Ziel|GP start/finish" ], [ 1820, "Mercedes-Arena" ], [ 2700, "Ford-Kurve" ], [ 3250, "Dunlop-Kehre" ], [ 3900, "Schumacher-S" ], [ 4300, "Michelin-Kurve" ], [ 4730, "Warsteiner-Kurve" ], [ 4980, "Advan-Bogen" ], [ 5500, "NGK-Schikane|NGK chicane" ], [ 5900, "Nordschleife-Zufahrt|Nordschleife link" ] ];
 const L0 = [ [ 3567, 5165, 0 ], [ 3492, 5226, 97 ], [ 3418, 5307, 207 ], [ 3294, 5464, 407 ], [ 3209, 5599, 567 ], [ 3134, 5680, 677 ], [ 3090, 5747, 757 ], [ 3068, 5766, 786 ], [ 3049, 5772, 806 ], [ 2990, 5779, 866 ], [ 2938, 5809, 926 ], [ 2919, 5810, 946 ], [ 2899, 5806, 966 ], [ 2874, 5789, 996 ], [ 2823, 5741, 1066 ], [ 2755, 5654, 1177 ], [ 2737, 5644, 1197 ], [ 2717, 5642, 1217 ], [ 2699, 5649, 1238 ], [ 2685, 5665, 1258 ], [ 2639, 5754, 1359 ], [ 2607, 5792, 1408 ], [ 2549, 5831, 1478 ], [ 2493, 5852, 1538 ], [ 2454, 5856, 1578 ], [ 2415, 5849, 1618 ], [ 2307, 5797, 1738 ], [ 2240, 5778, 1808 ], [ 2150, 5771, 1898 ], [ 2062, 5786, 1988 ], [ 2033, 5778, 2018 ], [ 2002, 5753, 2058 ], [ 1959, 5685, 2138 ], [ 1908, 5639, 2207 ], [ 1869, 5581, 2277 ], [ 1855, 5567, 2297 ], [ 1817, 5555, 2336 ], [ 1728, 5543, 2426 ], [ 1710, 5536, 2446 ], [ 1694, 5524, 2466 ], [ 1677, 5500, 2496 ], [ 1660, 5443, 2556 ], [ 1636, 5411, 2596 ], [ 1423, 5263, 2856 ], [ 1353, 5206, 2946 ], [ 1292, 5140, 3036 ], [ 1184, 5009, 3206 ], [ 1155, 4968, 3256 ], [ 1138, 4932, 3296 ], [ 1130, 4903, 3326 ], [ 1126, 4863, 3366 ], [ 1127, 4833, 3396 ], [ 1138, 4785, 3445 ], [ 1171, 4701, 3535 ], [ 1188, 4644, 3595 ], [ 1201, 4565, 3675 ], [ 1206, 4485, 3755 ], [ 1197, 4345, 3895 ], [ 1185, 4276, 3966 ], [ 1169, 4218, 4026 ], [ 1145, 4152, 4096 ], [ 1021, 3857, 4416 ], [ 982, 3788, 4496 ], [ 945, 3741, 4556 ], [ 907, 3708, 4606 ], [ 863, 3683, 4656 ], [ 764, 3637, 4766 ], [ 739, 3620, 4796 ], [ 721, 3597, 4825 ], [ 715, 3570, 4854 ], [ 730, 3535, 4892 ], [ 751, 3516, 4920 ], [ 917, 3448, 5100 ], [ 961, 3425, 5150 ], [ 1003, 3397, 5200 ], [ 1127, 3296, 5360 ], [ 1227, 3198, 5500 ], [ 1316, 3118, 5620 ], [ 1351, 3081, 5670 ], [ 1380, 3041, 5720 ], [ 1399, 3006, 5760 ], [ 1442, 2905, 5870 ], [ 1451, 2856, 5920 ], [ 1450, 2786, 5990 ], [ 1457, 2747, 6030 ], [ 1480, 2714, 6070 ], [ 1518, 2682, 6120 ], [ 1533, 2656, 6150 ], [ 1533, 2626, 6180 ], [ 1513, 2581, 6229 ], [ 1515, 2562, 6249 ], [ 1523, 2543, 6269 ], [ 1550, 2514, 6309 ], [ 1645, 2441, 6429 ], [ 1690, 2401, 6489 ], [ 1880, 2209, 6759 ], [ 1918, 2162, 6819 ], [ 1945, 2121, 6869 ], [ 1964, 2074, 6919 ], [ 1969, 2025, 6969 ], [ 1957, 1956, 7039 ], [ 1934, 1890, 7109 ], [ 1922, 1874, 7129 ], [ 1906, 1863, 7149 ], [ 1887, 1857, 7169 ], [ 1817, 1850, 7239 ], [ 1790, 1839, 7269 ], [ 1755, 1818, 7309 ], [ 1715, 1788, 7359 ], [ 1695, 1766, 7389 ], [ 1687, 1748, 7408 ], [ 1687, 1729, 7428 ], [ 1693, 1710, 7448 ], [ 1714, 1690, 7477 ], [ 1820, 1633, 7597 ], [ 1873, 1588, 7667 ], [ 1894, 1555, 7707 ], [ 1918, 1479, 7787 ], [ 1935, 1443, 7826 ], [ 1963, 1402, 7876 ], [ 1992, 1374, 7917 ], [ 2027, 1356, 7957 ], [ 2057, 1350, 7987 ], [ 2087, 1351, 8017 ], [ 2125, 1362, 8057 ], [ 2169, 1386, 8107 ], [ 2259, 1449, 8217 ], [ 2289, 1476, 8257 ], [ 2324, 1526, 8318 ], [ 2351, 1537, 8348 ], [ 2368, 1531, 8367 ], [ 2395, 1501, 8407 ], [ 2411, 1489, 8426 ], [ 2439, 1478, 8456 ], [ 2468, 1474, 8486 ], [ 2578, 1467, 8597 ], [ 2638, 1467, 8656 ], [ 2688, 1474, 8706 ], [ 2756, 1490, 8777 ], [ 2796, 1493, 8817 ], [ 2832, 1476, 8857 ], [ 2856, 1444, 8897 ], [ 2868, 1406, 8937 ], [ 2871, 1336, 9007 ], [ 2875, 1317, 9027 ], [ 2892, 1292, 9057 ], [ 2907, 1279, 9077 ], [ 2980, 1246, 9157 ], [ 3085, 1212, 9267 ], [ 3309, 1162, 9497 ], [ 3357, 1148, 9547 ], [ 3418, 1115, 9617 ], [ 3539, 1026, 9767 ], [ 3557, 1018, 9787 ], [ 3587, 1014, 9817 ], [ 3606, 1017, 9837 ], [ 3630, 1034, 9866 ], [ 3645, 1060, 9896 ], [ 3652, 1089, 9926 ], [ 3654, 1129, 9966 ], [ 3645, 1238, 10076 ], [ 3645, 1298, 10136 ], [ 3651, 1378, 10216 ], [ 3663, 1437, 10276 ], [ 3680, 1484, 10326 ], [ 3698, 1519, 10366 ], [ 3721, 1551, 10405 ], [ 3748, 1581, 10445 ], [ 3819, 1635, 10535 ], [ 3918, 1683, 10645 ], [ 4002, 1715, 10735 ], [ 4051, 1726, 10785 ], [ 4101, 1729, 10835 ], [ 4221, 1726, 10955 ], [ 4290, 1730, 11025 ], [ 4449, 1750, 11185 ], [ 4557, 1774, 11295 ], [ 4614, 1792, 11355 ], [ 4659, 1813, 11405 ], [ 4825, 1924, 11605 ], [ 4888, 1955, 11675 ], [ 4936, 1968, 11725 ], [ 4976, 1970, 11765 ], [ 5006, 1966, 11795 ], [ 5034, 1957, 11825 ], [ 5071, 1940, 11865 ], [ 5147, 1893, 11955 ], [ 5280, 1787, 12125 ], [ 5331, 1756, 12185 ], [ 5379, 1743, 12235 ], [ 5488, 1727, 12345 ], [ 5566, 1710, 12425 ], [ 5607, 1710, 12465 ], [ 5624, 1719, 12485 ], [ 5637, 1746, 12515 ], [ 5638, 1766, 12535 ], [ 5626, 1793, 12565 ], [ 5592, 1829, 12615 ], [ 5465, 1927, 12775 ], [ 5391, 1979, 12865 ], [ 5380, 1995, 12885 ], [ 5379, 2004, 12894 ], [ 5387, 2023, 12914 ], [ 5403, 2033, 12933 ], [ 5412, 2032, 12943 ], [ 5428, 2022, 12962 ], [ 5476, 1957, 13043 ], [ 5507, 1932, 13083 ], [ 5533, 1917, 13113 ], [ 5580, 1898, 13163 ], [ 5656, 1875, 13243 ], [ 5793, 1845, 13383 ], [ 5829, 1829, 13423 ], [ 5870, 1800, 13473 ], [ 5920, 1751, 13543 ], [ 5954, 1702, 13603 ], [ 5966, 1664, 13643 ], [ 5964, 1604, 13703 ], [ 5966, 1574, 13733 ], [ 5976, 1546, 13763 ], [ 5997, 1512, 13803 ], [ 6022, 1480, 13843 ], [ 6046, 1463, 13873 ], [ 6075, 1455, 13903 ], [ 6104, 1459, 13933 ], [ 6178, 1489, 14013 ], [ 6275, 1515, 14113 ], [ 6322, 1532, 14163 ], [ 6362, 1561, 14213 ], [ 6422, 1628, 14303 ], [ 6457, 1647, 14343 ], [ 6525, 1663, 14413 ], [ 6552, 1676, 14443 ], [ 6576, 1695, 14473 ], [ 6616, 1739, 14533 ], [ 6649, 1789, 14593 ], [ 6656, 1808, 14613 ], [ 6659, 1837, 14643 ], [ 6652, 1877, 14683 ], [ 6609, 1978, 14793 ], [ 6605, 2008, 14823 ], [ 6609, 2037, 14853 ], [ 6623, 2063, 14883 ], [ 6652, 2090, 14923 ], [ 6679, 2103, 14953 ], [ 6746, 2123, 15023 ], [ 6777, 2149, 15063 ], [ 6785, 2167, 15083 ], [ 6791, 2196, 15114 ], [ 6797, 2286, 15204 ], [ 6795, 2306, 15224 ], [ 6785, 2334, 15254 ], [ 6772, 2349, 15274 ], [ 6746, 2364, 15304 ], [ 6706, 2368, 15344 ], [ 6567, 2354, 15484 ], [ 6528, 2362, 15524 ], [ 6505, 2381, 15554 ], [ 6494, 2397, 15574 ], [ 6465, 2461, 15644 ], [ 6402, 2551, 15753 ], [ 6376, 2615, 15823 ], [ 6369, 2674, 15883 ], [ 6377, 2874, 16083 ], [ 6372, 2904, 16113 ], [ 6361, 2932, 16143 ], [ 6337, 2963, 16183 ], [ 6313, 2981, 16213 ], [ 6286, 2994, 16243 ], [ 6201, 3021, 16333 ], [ 6175, 3036, 16362 ], [ 6145, 3062, 16402 ], [ 6091, 3122, 16482 ], [ 6068, 3154, 16522 ], [ 6014, 3261, 16642 ], [ 5993, 3295, 16682 ], [ 5968, 3326, 16722 ], [ 5938, 3353, 16762 ], [ 5820, 3428, 16902 ], [ 5784, 3446, 16942 ], [ 5659, 3482, 17072 ], [ 5499, 3537, 17242 ], [ 5439, 3544, 17302 ], [ 5391, 3536, 17352 ], [ 5355, 3517, 17392 ], [ 5293, 3467, 17472 ], [ 5265, 3456, 17502 ], [ 5246, 3454, 17522 ], [ 5217, 3461, 17552 ], [ 5190, 3474, 17582 ], [ 5116, 3525, 17672 ], [ 5085, 3551, 17712 ], [ 5072, 3578, 17742 ], [ 5072, 3608, 17772 ], [ 5088, 3633, 17802 ], [ 5116, 3662, 17842 ], [ 5148, 3685, 17882 ], [ 5184, 3703, 17922 ], [ 5336, 3754, 18082 ], [ 5369, 3776, 18122 ], [ 5393, 3807, 18162 ], [ 5407, 3834, 18192 ], [ 5422, 3882, 18242 ], [ 5429, 3921, 18282 ], [ 5429, 3951, 18312 ], [ 5423, 3980, 18342 ], [ 5412, 4008, 18372 ], [ 5395, 4032, 18402 ], [ 5374, 4054, 18432 ], [ 5325, 4088, 18492 ], [ 5142, 4191, 18702 ], [ 4763, 4415, 19142 ], [ 4159, 4787, 19851 ], [ 4070, 4832, 19951 ], [ 4010, 4869, 20021 ], [ 3951, 4906, 20091 ], [ 3898, 4951, 20161 ], [ 3849, 4986, 20221 ], [ 3567, 5165, 20555 ] ];
 const L1 = [ [ 2930, 5814, 933 ], [ 2898, 5837, 973 ], [ 2846, 5885, 1043 ], [ 2373, 6372, 1723 ], [ 2321, 6419, 1792 ], [ 2256, 6467, 1873 ], [ 2237, 6474, 1893 ], [ 2227, 6473, 1903 ], [ 2209, 6464, 1924 ], [ 2203, 6456, 1934 ], [ 2203, 6435, 1955 ], [ 2241, 6375, 2026 ], [ 2249, 6346, 2056 ], [ 2249, 6326, 2076 ], [ 2244, 6307, 2096 ], [ 2218, 6277, 2137 ], [ 2188, 6268, 2168 ], [ 2128, 6274, 2228 ], [ 2071, 6295, 2289 ], [ 2048, 6315, 2320 ], [ 2038, 6345, 2352 ], [ 2046, 6363, 2372 ], [ 2063, 6375, 2393 ], [ 2112, 6387, 2443 ], [ 2128, 6397, 2462 ], [ 2143, 6422, 2492 ], [ 2148, 6443, 2513 ], [ 2145, 6474, 2545 ], [ 2111, 6631, 2705 ], [ 2063, 6783, 2865 ], [ 2057, 6820, 2903 ], [ 2059, 6837, 2920 ], [ 2068, 6862, 2947 ], [ 2078, 6875, 2963 ], [ 2144, 6916, 3041 ], [ 2159, 6931, 3062 ], [ 2168, 6951, 3084 ], [ 2169, 6972, 3105 ], [ 2162, 6992, 3127 ], [ 2139, 7015, 3159 ], [ 2032, 7070, 3279 ], [ 1954, 7129, 3378 ], [ 1893, 7194, 3466 ], [ 1837, 7275, 3565 ], [ 1802, 7325, 3627 ], [ 1785, 7338, 3648 ], [ 1766, 7345, 3668 ], [ 1746, 7341, 3689 ], [ 1730, 7328, 3709 ], [ 1722, 7309, 3730 ], [ 1725, 7289, 3750 ], [ 1745, 7253, 3792 ], [ 1842, 7165, 3922 ], [ 1897, 7109, 4002 ], [ 1916, 7086, 4031 ], [ 1934, 7052, 4070 ], [ 1940, 7014, 4108 ], [ 1933, 6936, 4187 ], [ 1938, 6876, 4248 ], [ 1963, 6789, 4338 ], [ 2030, 6601, 4538 ], [ 2043, 6543, 4598 ], [ 2037, 6504, 4637 ], [ 2012, 6474, 4676 ], [ 1996, 6464, 4696 ], [ 1922, 6436, 4775 ], [ 1900, 6418, 4803 ], [ 1884, 6385, 4840 ], [ 1885, 6367, 4859 ], [ 1893, 6340, 4887 ], [ 1921, 6300, 4936 ], [ 2076, 6118, 5175 ], [ 2120, 6078, 5234 ], [ 2161, 6051, 5283 ], [ 2234, 6023, 5362 ], [ 2429, 5981, 5561 ], [ 2546, 5950, 5682 ], [ 2592, 5925, 5735 ], [ 2640, 5875, 5805 ], [ 2663, 5860, 5832 ], [ 2688, 5850, 5859 ], [ 2777, 5832, 5950 ], [ 2815, 5810, 5994 ], [ 2831, 5781, 6028 ], [ 2829, 5750, 6059 ], [ 2753, 5654, 6182 ] ];
 const HD = 50, H0 = [ 5869, 5865, 5859, 5848, 5835, 5819, 5812, 5829, 5864, 5901, 5940, 5975, 6006, 6035, 6063, 6092, 6126, 6160, 6185, 6202, 6221, 6244, 6267, 6276, 6262, 6231, 6189, 6142, 6095, 6046, 5995, 5944, 5901, 5876, 5862, 5848, 5831, 5816, 5806, 5796, 5787, 5784, 5782, 5783, 5782, 5775, 5775, 5784, 5792, 5794, 5781, 5741, 5696, 5659, 5627, 5609, 5605, 5606, 5595, 5580, 5585, 5615, 5668, 5727, 5763, 5781, 5796, 5808, 5815, 5819, 5826, 5834, 5835, 5834, 5837, 5840, 5832, 5811, 5778, 5733, 5680, 5630, 5599, 5587, 5588, 5591, 5583, 5565, 5546, 5534, 5521, 5492, 5456, 5427, 5406, 5386, 5362, 5329, 5284, 5233, 5186, 5148, 5109, 5059, 5006, 4958, 4910, 4855, 4798, 4742, 4687, 4631, 4578, 4534, 4505, 4511, 4549, 4597, 4634, 4658, 4678, 4702, 4734, 4767, 4785, 4785, 4775, 4757, 4736, 4716, 4703, 4699, 4697, 4691, 4682, 4670, 4654, 4633, 4612, 4600, 4594, 4587, 4587, 4597, 4602, 4592, 4567, 4524, 4468, 4416, 4371, 4327, 4285, 4242, 4196, 4153, 4112, 4071, 4030, 3990, 3958, 3939, 3916, 3887, 3858, 3826, 3790, 3749, 3714, 3685, 3653, 3617, 3580, 3541, 3499, 3458, 3424, 3398, 3375, 3361, 3390, 3457, 3520, 3562, 3585, 3587, 3576, 3572, 3583, 3599, 3609, 3614, 3615, 3613, 3608, 3601, 3595, 3600, 3623, 3655, 3687, 3719, 3749, 3775, 3805, 3841, 3871, 3888, 3903, 3925, 3953, 3984, 4012, 4025, 4032, 4042, 4060, 4083, 4110, 4142, 4177, 4216, 4257, 4297, 4340, 4392, 4444, 4489, 4532, 4577, 4620, 4661, 4702, 4746, 4795, 4846, 4899, 4947, 4988, 5026, 5065, 5107, 5140, 5162, 5182, 5214, 5253, 5293, 5327, 5352, 5373, 5388, 5407, 5440, 5476, 5508, 5541, 5566, 5578, 5581, 5573, 5557, 5547, 5553, 5567, 5580, 5602, 5645, 5699, 5747, 5789, 5841, 5904, 5971, 6041, 6106, 6149, 6163, 6159, 6154, 6141, 6113, 6084, 6058, 6032, 6007, 5981, 5948, 5910, 5867, 5826, 5808, 5827, 5847, 5833, 5788, 5730, 5674, 5620, 5562, 5508, 5457, 5415, 5395, 5398, 5425, 5463, 5487, 5493, 5496, 5519, 5554, 5590, 5609, 5599, 5564, 5514, 5458, 5415, 5394, 5383, 5369, 5372, 5394, 5422, 5451, 5468, 5465, 5459, 5457, 5444, 5405, 5353, 5335, 5348, 5362, 5369, 5363, 5350, 5338, 5328, 5319, 5318, 5326, 5339, 5351, 5358, 5368, 5391, 5425, 5464, 5494, 5503, 5496, 5491, 5504, 5519, 5521, 5509, 5495, 5500, 5532, 5573, 5606, 5628, 5632, 5612, 5575, 5546, 5541, 5547, 5551, 5550, 5547, 5543, 5538, 5530, 5519, 5508, 5499, 5495, 5495, 5497, 5499, 5502, 5504, 5507, 5509, 5512, 5514, 5517, 5520, 5526, 5536, 5549, 5566, 5588, 5614, 5645, 5677, 5701, 5719, 5737, 5757, 5777, 5797, 5816, 5834, 5849, 5859, 5867, 5869 ], H1 = [ 6198, 6205, 6207, 6204, 6202, 6199, 6196, 6193, 6190, 6187, 6183, 6179, 6174, 6167, 6160, 6151, 6142, 6130, 6112, 6089, 6068, 6071, 6092, 6107, 6109, 6097, 6073, 6050, 6038, 6039, 6046, 6055, 6061, 6063, 6060, 6054, 6048, 6041, 6029, 6012, 5993, 5974, 5952, 5927, 5901, 5872, 5843, 5814, 5785, 5757, 5729, 5702, 5679, 5663, 5652, 5646, 5649, 5658, 5670, 5689, 5715, 5746, 5784, 5826, 5868, 5904, 5936, 5964, 5987, 6006, 6022, 6035, 6045, 6054, 6060, 6063, 6059, 6046, 6025, 6001, 5974, 5944, 5919, 5899, 5887, 5880, 5878, 5881, 5889, 5900, 5915, 5936, 5960, 5989, 6021, 6055, 6085, 6112, 6141, 6164, 6180, 6197, 6226, 6258, 6276, 6278 ], H1A = L1[0][2];
 const LEN = L0[L0.length - 1][2], GP_A = GP[0][0], GP_B = L1[L1.length - 1][2], LANE = 45, GPR = 230;
 function near(L, p) {
  let bd = 1e18, bs = 0;
  for (let i = 1; i < L.length; i++) {
   const a = L[i - 1], b = L[i], dx = b[0] - a[0], dy = b[1] - a[1], q = dx * dx + dy * dy;
   let f = q ? ((p.x - a[0]) * dx + (p.y - a[1]) * dy) / q : 0;
   f = f < 0 ? 0 : f > 1 ? 1 : f;
   const ex = a[0] + dx * f - p.x, ey = a[1] + dy * f - p.y, d = ex * ex + ey * ey;
   if (d < bd) {
    bd = d;
    bs = a[2] + (b[2] - a[2]) * f;
   }
  }
  return {
   d: Math.sqrt(bd),
   s: bs
  };
 }
 function hgt(H, m, loop) {
  const n = H.length;
  if (!n) return null;
  let k = m / HD;
  if (loop) {
   const c = LEN / HD;
   k = (k % c + c) % c;
  } else k = Math.max(0, Math.min(n - 1, k));
  const i = Math.min(n - 1, Math.floor(k)), j = i + 1 < n ? i + 1 : loop ? 0 : i, w = j === 0 && loop ? Math.max(1e-6, LEN / HD - i) : 1;
  return (H[i] + (H[j] - H[i]) * Math.min(1, (k - i) / w)) / 10;
 }
 function rise(q) {
  const f = m => q.gp ? hgt(H1, m - H1A, false) : hgt(H0, m, true), h = f(q.s), v = f(q.s + 60);
  return h === null || v === null ? null : {
   h: h,
   g: (v - h) / 60 * 100
  };
 }
 const zone = (Z, m) => {
  let i = Z.length - 1;
  while (i >= 0 && Z[i][0] > m) i--;
  return i;
 };
 function locate(p) {
  const a = near(L0, p), b = near(L1, p), gp = b.d < a.d - 4 && (b.d < LANE || a.d > LANE && b.d < GPR && p.y > 5900);
  if (gp) {
   const i = zone(GP, b.s);
   if (i < 0) return {
    n: "T13",
    x: GP[0][1],
    m: GP_A - b.s,
    s: b.s,
    gp: 1
   };
   const e = i + 1 < GP.length;
   return {
    n: GP[i][1],
    x: e ? GP[i + 1][1] : "Sabine-Schmitz-Kurve",
    m: (e ? GP[i + 1][0] : GP_B) - b.s,
    s: b.s,
    gp: 1
   };
  }
  if (a.d > LANE) return null;
  let i = zone(NS, a.s);
  if (i < 0) i = NS.length - 1;
  const j = (i + 1) % NS.length;
  let m = NS[j][0] - a.s;
  if (m < 0) m += LEN;
  return {
   n: NS[i][1],
   x: NS[j][1],
   m: m,
   s: a.s,
   gp: 0
  };
 }
 let last = null, lost = 0, sm = null;
 function tick() {
  if (!s || s.closed) return;
  try {
   enableModels();
   const p = myPos(), now = Date.now(), r = p && locate(p);
   if (r && r.n === "T13" && last === GP[GP.length - 1][1]) r.n = last;
   if (!r) {
    if (!lost) lost = now;
    if (now - lost > 1500) {
     vis(false);
     txt(s.v, "--");
     txt(s.n, "");
     txt(s.m, "");
     s.hr.style.display = "none";
     last = null;
    }
    return;
   }
   lost = 0;
   vis(true);
   txt(s.v, name(r.n));
   if (r.n !== last) {
    last = r.n;
   }
   const on = me.recall("next", 1) !== 0;
   s.nx.style.display = on ? "flex" : "none";
   if (on) {
    txt(s.n, name(r.x));
    txt(s.m, dist(r.m));
   }
   const e = me.recall("height", 1) !== 0 ? rise(r) : null;
   s.hr.style.display = e ? "flex" : "none";
   if (e) {
    sm = sm === null || Math.abs(e.g - sm) > 12 ? e.g : sm + (e.g - sm) * .25;
    const g = Math.round(sm), c = "jc-t" + (g > 0 ? " jc-up" : g < 0 ? " jc-dn" : "");
    if (s.t.className !== c) s.t.className = c;
    txt(s.g, Math.abs(g) + " %");
    txt(s.h, Math.round(e.h) + " m");
   }
  } catch (e) {
   log("Error: " + e);
  }
 }
 function name(n) {
  const i = n.indexOf("|");
  return i < 0 ? n : _L(n.slice(i + 1), n.slice(0, i));
 }
 function dist(m) {
  return m >= 1e3 ? (m / 1e3).toFixed(1) + " km" : Math.max(10, Math.round(m / 10) * 10) + " m";
 }
 let s = null;
 function vis(v) {
  const c = v ? "jc" : "jc jc-no";
  if (s.box.className !== c) s.box.className = c;
 }
 function attach(root) {
  if (s && !s.closed && s.root === root) return s;
  s = {
   root: root,
   closed: false
  };
  lost = 0;
  last = null;
  root.innerHTML = '<div class="jc jc-no"><div class="jc-tb"><div class="jc-b jc-nb" data-nodrag>' + _L("Next", "Vorschau") + '</div><div class="jc-b jc-hb" data-nodrag>' + _L("Height", "Höhe") + '</div><div class="jc-b jc-mi" data-nodrag>-</div><div class="jc-b jc-pl" data-nodrag>+</div></div><div class="jc-v">--</div><div class="jc-nx"><div class="jc-a">&gt;</div><div class="jc-n"></div><div class="jc-m"></div></div><div class="jc-hr" style="display:none"><div class="jc-t"></div><div class="jc-g"></div><div class="jc-h"></div></div></div>';
  const q = x => root.querySelector(x);
  s.box = q(".jc");
  s.v = q(".jc-v");
  s.nx = q(".jc-nx");
  s.n = q(".jc-n");
  s.m = q(".jc-m");
  s.hr = q(".jc-hr");
  s.t = q(".jc-t");
  s.g = q(".jc-g");
  s.h = q(".jc-h");
  s.mv = mover(me, root, 41, 12);
  q(".jc-mi").onclick = () => s.mv.zoom(-1);
  q(".jc-pl").onclick = () => s.mv.zoom(1);
  q(".jc-hb").onclick = () => {
   me.remember("height", me.recall("height", 1) !== 0 ? 0 : 1);
   tick();
  };
  q(".jc-nb").onclick = () => {
   me.remember("next", me.recall("next", 1) !== 0 ? 0 : 1);
   tick();
  };
  s.timer = setInterval(tick, 150);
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
 window.RMHUD["ringmate-corners"] = {
  get: () => ({
   x: me.recall("x", 41),
   y: me.recall("y", 12),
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
  bar: ".jc-tb",
  last: "",
  t: [ "RingMate - Kurvennamen", "RingMate - Corner names" ],
  r: [ [ "Oben", "Top", "Wo du gerade bist.", "Where you are right now." ], [ "Vorschau", "Next", "Die nächste Kurve und wie weit es noch ist.", "The next corner and how far away it is." ], [ "Höhe", "Height", "Steigung auf den nächsten 60 Metern und deine Höhe. Orange geht es bergauf, Blau bergab.", "Gradient over the next 60 metres and your altitude. Orange is uphill, blue is downhill." ], [ "Gespeichert", "Saved", "Nur Platz, Größe und diese beiden Schalter.", "Only position, size and these two switches." ] ]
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
  rmFont(r, "ringmate-corners");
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
