/* Canvas 2D 微生命引擎：与底图 1:1 世界坐标锁定 */
(function () {
  'use strict';
  const INK = '#2b2f33';
  const $ = id => document.getElementById(id);

  const base = $('base'), under = $('under'), over = $('over'), occlLayer = $('occlLayer');
  const ctxU = under.getContext('2d');
  const ctxO = over.getContext('2d');

  const state = {
    scene: 'pano',
    cfg: null,
    cam: { x: 1024, y: 576, scale: .6 },
    vw: 1, vh: 1, dpr: 1,
    fit: .6, min: .2, max: 3,
    mode: 'day',
    motion: true,
    hidden: false,
    camAnim: null,
    ready: false,
    sceneCams: {}
  };
  const cameraSubs = [];
  const sceneSubs = [];
  let last = 0, acc = 0, raf = 0;

  /* ---------------- 摄像机 ---------------- */
  function applyCam() {
    const { x, y, scale } = state.cam;
    const tx = state.vw / 2 - x * scale;
    const ty = state.vh / 2 - y * scale;
    base.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${scale})`;
    for (const el of occlLayer.children) {
      const ox = +el.dataset.x, oy = +el.dataset.y;
      el.style.transform = `translate3d(${tx + ox * scale}px, ${ty + oy * scale}px, 0) scale(${scale})`;
    }
    cameraSubs.forEach(fn => fn({ tx, ty, scale, cam: state.cam, scene: state.scene }));
    requestDraw();
  }

  function clampCam(c) {
    const cfg = state.cfg;
    if (!cfg) return c;
    const w = cfg.w * c.scale, h = cfg.h * c.scale;
    if (w <= state.vw) c.x = cfg.w / 2;
    else {
      const half = state.vw / 2 / c.scale;
      c.x = Math.min(cfg.w - half, Math.max(half, c.x));
    }
    if (h <= state.vh) c.y = cfg.h / 2;
    else {
      const half = state.vh / 2 / c.scale;
      c.y = Math.min(cfg.h - half, Math.max(half, c.y));
    }
    return c;
  }

  function setCam(x, y, scale, animate) {
    scale = Math.min(state.max, Math.max(state.min, scale));
    const target = clampCam({ x, y, scale });
    if (!animate) { state.cam = target; applyCam(); return; }
    const from = { ...state.cam };
    const t0 = performance.now(), dur = 520;
    state.camAnim = { from, to: target, t0, dur };
  }
  function tickCam(now) {
    if (!state.camAnim) return;
    const a = state.camAnim;
    let p = (now - a.t0) / a.dur;
    if (p >= 1) p = 1;
    const e = p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
    state.cam = clampCam({
      x: a.from.x + (a.to.x - a.from.x) * e,
      y: a.from.y + (a.to.y - a.from.y) * e,
      scale: a.from.scale + (a.to.scale - a.from.scale) * e
    });
    if (p >= 1) state.camAnim = null;
    applyCam();
  }
  // 宽场景 + 宽屏：按 cover 铺满，左右不留白；近景方形图仍按 contain 完整露出
  function fitFactor(w, h, vw, vh) {
    const cover = (w / h >= 1.4) && (vw / vh >= 1.35);
    return cover ? Math.max(vw / w, vh / h) * 1.001 : Math.min(vw / w, vh / h) * .996;
  }
  function fitAll(animate) {
    const { w, h } = state.cfg;
    const fit = fitFactor(w, h, state.vw, state.vh);
    state.fit = fit;
    state.min = fit;
    state.max = Math.max(2.2, fit * 6);
    setCam(w / 2, h / 2, fit, animate);
  }
  function focus(x, y, scale) {
    const s = scale || Math.max(state.fit * 1.9, state.fit + .35);
    setCam(x, y, s, true);
  }
  function zoomAt(px, py, factor) {
    const before = { ...state.cam };
    const target = Math.min(state.max, Math.max(state.min, before.scale * factor));
    // 以指针为锚点缩放
    const wx = (px - state.vw / 2) / before.scale + before.x;
    const wy = (py - state.vh / 2) / before.scale + before.y;
    setCam(wx - (px - state.vw / 2) / target, wy - (py - state.vh / 2) / target, target, false);
  }

  /* ---------------- 像素精灵 ---------------- */
  function cv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function block(g, x, y, w, h, fill, outline = true) {
    if (outline) { g.fillStyle = INK; g.fillRect(x - 1, y - 1, w + 2, h + 2); }
    g.fillStyle = fill; g.fillRect(x, y, w, h);
  }
  const SKIN = ['#ecccaa', '#e6c19c', '#f0d3b4', '#d9ae86'];
  const SHIRT = ['#c4584c', '#4a7fa6', '#dfae4c', '#7a9a55', '#c47f98', '#e9e3d2', '#5d8f8c', '#9a6f52'];
  const PANTS = ['#3c4a54', '#5b5f63', '#42525c'];

  function rng(seed) { let s = seed >>> 0; return () => (s = (s * 1664525 + 1013904223) >>> 0, s / 4294967296); }

  function buildPed(frame, ci, pose) {
    const c = cv(11, 17), g = c.getContext('2d');
    const skin = SKIN[ci % SKIN.length], shirt = SHIRT[ci % SHIRT.length], pants = PANTS[ci % PANTS.length];
    // 腿
    const legs = frame === 0 ? [[3, 12, 2, 4], [6, 12, 2, 4]]
      : frame === 1 ? [[2, 12, 2, 4], [7, 12, 2, 4]]
        : frame === 2 ? [[3, 12, 2, 4], [6, 12, 2, 4]]
          : [[4, 12, 2, 3], [5, 13, 2, 3]];
    legs.forEach(l => block(g, l[0], l[1], l[2], l[3], pants));
    // 身体
    block(g, 3, 6, 5, 6, shirt);
    // 头
    block(g, 3, 2, 5, 4, skin);
    g.fillStyle = '#2f2a26'; g.fillRect(3, 1, 5, 2); g.fillRect(3, 2, 1, 2); g.fillRect(7, 2, 1, 2);
    // 手臂
    if (pose === 'idle') { block(g, 2, 7, 1, 4, shirt); block(g, 8, 7, 1, 4, shirt); }
    else if (frame % 2 === 0) { block(g, 2, 8, 1, 3, shirt); block(g, 8, 6, 1, 3, shirt); }
    else { block(g, 2, 6, 1, 3, shirt); block(g, 8, 8, 1, 3, shirt); }
    // 脚
    g.fillStyle = '#26262a'; g.fillRect(2 + (frame === 1 ? 0 : 0), 16, 3, 1); g.fillRect(6, 16, 3, 1);
    return c;
  }

  function buildCrouch(ci) {
    const c = cv(12, 12), g = c.getContext('2d');
    block(g, 3, 6, 6, 4, SHIRT[ci % SHIRT.length]); block(g, 4, 3, 4, 3, SKIN[ci % SKIN.length]);
    g.fillStyle = '#2f2a26'; g.fillRect(4, 2, 4, 2);
    g.fillStyle = '#3c4a54'; g.fillRect(2, 9, 8, 2);
    return c;
  }

  function buildBoat(type) {
    if (type === 'painted') {
      const c = cv(38, 20), g = c.getContext('2d');
      g.fillStyle = '#8a5b3a'; g.beginPath(); g.moveTo(1, 13); g.lineTo(37, 13); g.lineTo(32, 18); g.lineTo(5, 18); g.closePath(); g.fill();
      g.strokeStyle = '#4a2f1e'; g.lineWidth = 1; g.stroke();
      g.fillStyle = '#f3ead2'; g.fillRect(6, 6, 26, 7);
      g.fillStyle = '#2f5e63'; g.fillRect(6, 5, 26, 2);
      g.fillStyle = '#9b3f38'; g.fillRect(9, 8, 20, 1);
      g.fillStyle = '#e8c069'; g.fillRect(4, 8, 1, 4); g.fillRect(33, 8, 1, 4);
      g.fillStyle = '#ffd27a'; g.fillRect(3, 12, 2, 2); g.fillRect(34, 12, 2, 2);
      g.strokeStyle = '#4a2f1e'; g.beginPath(); g.moveTo(19, 5); g.lineTo(19, 1); g.stroke();
      return c;
    }
    if (type === 'ship') {
      const c = cv(42, 16), g = c.getContext('2d');
      g.fillStyle = '#f2f4ef'; g.beginPath(); g.moveTo(2, 8); g.lineTo(40, 8); g.lineTo(36, 14); g.lineTo(6, 14); g.closePath(); g.fill();
      g.strokeStyle = '#3a4b50'; g.lineWidth = 1; g.stroke();
      g.fillStyle = '#2f6f88'; g.fillRect(2, 7, 38, 2);
      g.fillStyle = '#ffffff'; g.fillRect(10, 2, 20, 5);
      g.fillStyle = '#9dc3cf'; g.fillRect(13, 3, 3, 3); g.fillRect(18, 3, 3, 3); g.fillRect(23, 3, 3, 3);
      g.fillStyle = '#2a3a40'; g.fillRect(30, 3, 6, 1);
      return c;
    }
    if (type === 'row') {
      const c = cv(30, 14), g = c.getContext('2d');
      g.fillStyle = '#7a4f34'; g.beginPath(); g.moveTo(2, 8); g.lineTo(28, 8); g.lineTo(24, 12); g.lineTo(6, 12); g.closePath(); g.fill();
      g.strokeStyle = '#3d2817'; g.lineWidth = 1; g.stroke();
      g.fillStyle = '#e8dfc6'; g.fillRect(9, 5, 12, 3);
      g.fillStyle = '#3f3230'; g.fillRect(15, 3, 3, 3);
      g.strokeStyle = '#5b3c25'; g.beginPath(); g.moveTo(4, 6); g.lineTo(0, 1); g.stroke();
      return c;
    }
    if (type === 'kayak') {
      const c = cv(24, 8), g = c.getContext('2d');
      g.fillStyle = '#d96b43'; g.beginPath(); g.ellipse(12, 4, 11, 2.6, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#3d2817'; g.lineWidth = 1; g.stroke();
      g.fillStyle = '#2f3440'; g.fillRect(10, 1, 3, 3);
      g.strokeStyle = '#e8dfc6'; g.beginPath(); g.moveTo(7, 1); g.lineTo(17, 5); g.stroke();
      return c;
    }
    // 水上巴士
    const c = cv(34, 12), g = c.getContext('2d');
    g.fillStyle = '#eef1e9'; g.beginPath(); g.moveTo(2, 6); g.lineTo(32, 6); g.lineTo(29, 10); g.lineTo(5, 10); g.closePath(); g.fill();
    g.strokeStyle = '#33474c'; g.stroke();
    g.fillStyle = '#396f7e'; g.fillRect(8, 1, 18, 4);
    g.fillStyle = '#f7e3a1'; g.fillRect(8, 4, 18, 1);
    return c;
  }

  function buildCar(ci) {
    const c = cv(22, 12), g = c.getContext('2d');
    const col = ['#dfe4e0', '#3d5a6c', '#c4564a', '#d8b24b', '#7d8a90', '#4e7f6e'][ci % 6];
    block(g, 2, 5, 18, 5, col);
    block(g, 6, 2, 10, 4, col);
    g.fillStyle = '#bcd7dd'; g.fillRect(7, 3, 3, 2); g.fillRect(11, 3, 3, 2);
    g.fillStyle = '#22262a'; g.fillRect(4, 9, 3, 2); g.fillRect(15, 9, 3, 2);
    g.fillStyle = '#ffe9a8'; g.fillRect(19, 6, 2, 1);
    return c;
  }
  function buildBus() {
    const c = cv(30, 14), g = c.getContext('2d');
    block(g, 2, 3, 26, 8, '#eef0e4');
    g.fillStyle = '#3b6572'; g.fillRect(3, 4, 24, 4);
    g.fillStyle = '#f6d774'; g.fillRect(3, 7, 24, 1);
    g.fillStyle = '#22262a'; g.fillRect(4, 11, 3, 2); g.fillRect(23, 11, 3, 2);
    return c;
  }
  function buildBike(ci) {
    const c = cv(16, 18), g = c.getContext('2d');
    g.strokeStyle = '#3c4a54'; g.lineWidth = 1;
    g.beginPath(); g.arc(4, 14, 3, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.arc(12, 14, 3, 0, Math.PI * 2); g.stroke();
    block(g, 5, 5, 5, 5, SHIRT[ci % SHIRT.length]);
    block(g, 6, 2, 4, 3, SKIN[ci % SKIN.length]);
    g.fillStyle = '#2f2a26'; g.fillRect(6, 1, 4, 1);
    g.strokeStyle = '#5b5f63'; g.beginPath(); g.moveTo(4, 12); g.lineTo(12, 12); g.stroke();
    return c;
  }
  function buildBird(f) {
    const c = cv(9, 6), g = c.getContext('2d');
    g.fillStyle = '#fbfbf2';
    if (f === 0) { g.fillRect(1, 2, 3, 1); g.fillRect(5, 2, 3, 1); }
    if (f === 1) { g.fillRect(2, 1, 2, 1); g.fillRect(5, 3, 2, 1); }
    if (f === 2) { g.fillRect(1, 3, 3, 1); g.fillRect(5, 1, 3, 1); }
    g.fillStyle = '#39423f'; g.fillRect(4, 3, 1, 1);
    return c;
  }

  const SPR = {
    peds: [], crouch: [], boats: {}, cars: [], buses: [], bikes: [], birds: []
  };
  for (let i = 0; i < 8; i++) {
    SPR.peds.push([0, 1, 2, 3].map(f => buildPed(f, i)));
    SPR.crouch.push(buildCrouch(i));
    SPR.cars.push(buildCar(i)); SPR.bikes.push(buildBike(i));
  }
  ['row', 'painted', 'ship', 'kayak', 'bus'].forEach(t => SPR.boats[t] = buildBoat(t));
  SPR.bus = buildBus();
  [0, 1, 2].forEach(f => SPR.birds.push(buildBird(f)));

  /* ---------------- 实体 ---------------- */
  function pathInfo(pts) {
    const segs = [], total = [];
    let len = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
      segs.push({ a, b, d, s: len }); len += d;
    }
    return { segs, len };
  }
  function sample(info, dist) {
    const d = ((dist % info.len) + info.len) % info.len;
    for (const s of info.segs) {
      if (d <= s.s + s.d) {
        const t = (d - s.s) / (s.d || 1);
        return {
          x: s.a[0] + (s.b[0] - s.a[0]) * t,
          y: s.a[1] + (s.b[1] - s.a[1]) * t,
          ang: Math.atan2(s.b[1] - s.a[1], s.b[0] - s.a[0])
        };
      }
    }
    const l = info.segs[info.segs.length - 1];
    return { x: l.b[0], y: l.b[1], ang: 0 };
  }

  let entities = { boats: [], peds: [], cars: [], bikes: [], poiLights: [], lamps: [], sparkles: [], petals: [], birds: [], clouds: [] };
  let sceneStart = performance.now();

  function buildScene(cfg) {
    const dense = (window.innerWidth < 760 || (navigator.hardwareConcurrency || 8) <= 4) ? .65 : 1;
    const e = { boats: [], peds: [], cars: [], bikes: [], lamps: [], sparkles: [], petals: [], birds: [], clouds: [] };
    (cfg.boats || []).forEach((b, bi) => {
      const info = pathInfo(b.p);
      const n = Math.max(1, Math.round((b.n || 1) * (dense < 1 ? Math.max(1, (b.n || 1) * .7) : 1)));
      for (let i = 0; i < n; i++) e.boats.push({ info, t: 0, p: i / n + Math.random() * .06, v: (b.s || .4) * 34, type: b.t, seed: rng(bi * 97 + i * 13 + 7), bob: Math.random() * 6, dir: 1 });
    });
    (cfg.walkers || []).forEach((w, wi) => {
      const info = pathInfo(w.p);
      const n = Math.round((w.n || 1) * dense);
      for (let i = 0; i < n; i++) {
        const rr = rng(wi * 131 + i * 29 + 3);
        e.peds.push({ info, p: i / n + rr() * .1, v: 13 + rr() * 8, ci: Math.floor(rr() * 8), frame: Math.floor(rr() * 4), ft: 0, bridge: !!w.bridge, pause: 0, rand: rr, seedv: rr() });
      }
    });
    (cfg.cars || []).forEach((c, ci) => {
      const info = pathInfo(c.p);
      const n = Math.round((c.n || 1) * (dense < 1 ? .7 : 1));
      for (let i = 0; i < n; i++) e.cars.push({ info, p: i / n, v: 26 * (c.s || .8), ci: (ci * 3 + i) % 6, dir: 1 });
    });
    (cfg.riders || []).forEach((r, ri) => {
      const info = pathInfo(r.p);
      for (let i = 0; i < (r.n || 1); i++) e.bikes.push({ info, p: i / (r.n || 1), v: 17, ci: (ri + i) % 8 });
    });

    // 路灯：沿步道与车道生成
    const lampPaths = [...(cfg.walkers || []), ...(cfg.cars || [])];
    lampPaths.forEach(p => {
      const info = pathInfo(p.p);
      for (let d = 40; d < info.len; d += 74) {
        const s = sample(info, d);
        e.lamps.push({ x: s.x + Math.sin(s.ang) * 9, y: s.y - Math.cos(s.ang) * 9, r: 1 + Math.random() * .5 });
      }
    });
    (cfg.lights || []).forEach(lp => {
      const info = pathInfo(lp);
      for (let d = 0; d < info.len; d += 46) { const s = sample(info, d); e.lamps.push({ x: s.x, y: s.y, r: 1.2 }); }
    });

    if (cfg.sparkle) e.sparkles = cfg.sparkle.map(poly => {
      const xs = poly.map(p => p[0]), ys = poly.map(p => p[1]);
      return { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys), items: [] };
    });

    const fx = cfg.fx || [];
    if (fx.includes('petals')) for (let i = 0; i < 46; i++) e.petals.push({ x: Math.random() * cfg.w, y: Math.random() * cfg.h, vy: 6 + Math.random() * 8, vx: 4 + Math.random() * 6, ph: Math.random() * 6, r: 1 + Math.random() * 1.4 });
    if (fx.includes('egrets')) for (let i = 0; i < (dense < 1 ? 2 : 4); i++) e.birds.push({ cx: cfg.w * (.3 + Math.random() * .35), cy: cfg.h * (.35 + Math.random() * .3), rx: 40 + Math.random() * 50, ry: 22 + Math.random() * 26, a: Math.random() * 6, s: .5 + Math.random() * .4, f: 0 });
    for (let i = 0; i < 2; i++) e.clouds.push({ x: Math.random() * cfg.w, y: Math.random() * cfg.h * .5, r: 220 + Math.random() * 160, v: 8 + Math.random() * 6 });

    entities = e;
  }

  /* ---------------- 绘制 ---------------- */
  function drawSprite(ctx, img, x, y, ang, sc, alpha) {
    ctx.save();
    ctx.translate(x, y);
    if (ang) ctx.rotate(ang);
    ctx.globalAlpha = alpha == null ? 1 : alpha;
    const w = img.width * sc, h = img.height * sc;
    ctx.drawImage(img, -w / 2, -h / 2, w, h);
    ctx.restore();
  }

  function spScale() { return state.scene === 'pano' ? 1.35 : 1.75; }

  function drawUnder(ctx, t, dt) {
    const cfg = state.cfg;
    const night = state.mode === 'night' ? 1 : state.mode === 'dusk' ? .45 : 0;
    // 云影
    ctx.save();
    e_clouds(ctx, t, cfg);
    ctx.restore();

    // 水面闪光
    if (cfg.sparkle) {
      entities.sparkles.forEach((box, bi) => {
        box.items = box.items || [];
        if (state.motion && Math.random() < .25 && box.items.length < 16) {
          box.items.push({ x: box.x0 + Math.random() * (box.x1 - box.x0), y: box.y0 + Math.random() * (box.y1 - box.y0), t: 0, life: .9 + Math.random() * .7, s: .7 + Math.random() * .9 });
        }
        box.items.forEach(s => {
          s.t += dt;
          if (s.t > s.life) return;
          const k = Math.sin((s.t / s.life) * Math.PI);
          ctx.strokeStyle = `rgba(255,255,238,${.5 * k})`;
          ctx.lineWidth = 1;
          const r = 2.6 * s.s * k;
          ctx.beginPath();
          ctx.moveTo(s.x - r, s.y); ctx.lineTo(s.x + r, s.y);
          ctx.moveTo(s.x, s.y - r * .7); ctx.lineTo(s.x, s.y + r * .7);
          ctx.stroke();
        });
        box.items = box.items.filter(s => s.t <= s.life);
      });
    }

    // 船与尾迹
    entities.boats.forEach(b => {
      if (state.motion) b.p = (b.p + (b.v * dt) / b.info.len) % 1;
      const s = sample(b.info, b.p * b.info.len);
      const bob = Math.sin(t * 1.6 + b.bob) * .8;
      const img = SPR.boats[b.type] || SPR.boats.row;
      const sc = spScale() * (b.type === 'ship' ? 1.1 : 1);
      // 尾迹
      if (b.type !== 'kayak') {
        ctx.save();
        ctx.translate(s.x, s.y + bob);
        ctx.rotate(s.ang);
        const len = 16 * sc;
        ctx.strokeStyle = `rgba(255,255,250,${.34 + night * .1})`;
        ctx.lineWidth = 1.2;
        for (let k = 0; k < 3; k++) {
          const d = len + k * 5;
          ctx.beginPath();
          ctx.moveTo(-d, -k * .8 - 1.5);
          ctx.lineTo(-d - 8, -k * 2.6 - 3.5);
          ctx.moveTo(-d, k * .8 + 1.5);
          ctx.lineTo(-d - 8, k * 2.6 + 3.5);
          ctx.stroke();
        }
        ctx.restore();
      }
      // 船灯
      drawSprite(ctx, img, s.x, s.y + bob, s.ang, sc);
      if (night > .2 && b.type === 'painted') {
        ctx.fillStyle = `rgba(255,214,140,${night * .9})`;
        ctx.beginPath(); ctx.arc(s.x + Math.cos(s.ang) * 12 * sc, s.y + Math.sin(s.ang) * 12 * sc, 2.4, 0, 6.3); ctx.fill();
      }
    });

    // 行人
    entities.peds.forEach(pd => {
      if (pd.bridge) return; // 桥上行人放在遮挡层之上
      if (state.motion) {
        if (pd.pause > 0) { pd.pause -= dt; }
        else { pd.p += (pd.v * dt) / pd.info.len; pd.ft += dt; if (pd.ft > .16) { pd.ft = 0; pd.frame = (pd.frame + 1) % 4; } if (pd.rand() < .002) pd.pause = 1 + pd.rand() * 2; }
      }
      const s = sample(pd.info, pd.p * pd.info.len);
      const sc = spScale();
      if (pd.pause > 0) drawSprite(ctx, SPR.crouch[pd.ci], s.x, s.y, 0, sc);
      else drawSprite(ctx, SPR.peds[pd.ci][pd.frame], s.x, s.y, 0, sc);
    });

    // 车辆
    entities.cars.forEach(c => {
      if (state.motion) c.p = (c.p + (c.v * dt) / c.info.len) % 1;
      const s = sample(c.info, c.p * c.info.len);
      const flip = Math.cos(s.ang) < 0 ? -1 : 1;
      ctx.save(); ctx.translate(s.x, s.y); ctx.scale(flip, 1); ctx.rotate(flip > 0 ? s.ang * .2 : -s.ang * .2);
      ctx.drawImage(SPR.cars[c.ci], -11 * spScale(), -6 * spScale(), 22 * spScale(), 12 * spScale());
      ctx.restore();
      if (night > .3) {
        ctx.fillStyle = `rgba(255,236,168,${night * .8})`;
        ctx.fillRect(s.x + Math.cos(s.ang) * 9 * spScale(), s.y + Math.sin(s.ang) * 9 * spScale(), 2, 1.4);
      }
    });

    // 骑行者
    entities.bikes.forEach(b => {
      if (state.motion) b.p = (b.p + (b.v * dt) / b.info.len) % 1;
      const s = sample(b.info, b.p * b.info.len);
      drawSprite(ctx, SPR.bikes[b.ci], s.x, s.y, 0, spScale() * .9);
    });

    // 水面雾 / 热气
    if (cfg.mist) cfg.mist.forEach(([x, y]) => steam(ctx, x, y, t, .9));
    if (cfg.steam) cfg.steam.forEach(([x, y]) => steam(ctx, x, y, t, .55));
  }

  function e_clouds(ctx, t, cfg) {
    if (!state.motion) return;
    entities.clouds.forEach(c => {
      const x = (c.x + t * c.v) % (cfg.w + c.r * 2) - c.r;
      const g = ctx.createRadialGradient(x, c.y, 0, x, c.y, c.r);
      g.addColorStop(0, 'rgba(30,50,50,.07)');
      g.addColorStop(1, 'rgba(30,50,50,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.ellipse(x, c.y, c.r * 1.25, c.r * .55, 0, 0, 6.3); ctx.fill();
    });
  }

  function steam(ctx, x, y, t, a) {
    for (let i = 0; i < 5; i++) {
      const p = ((t * .25 + i / 5) % 1);
      const yy = y - p * 46, xx = x + Math.sin(p * 6 + i) * 7;
      const alpha = (1 - p) * .22 * a;
      const g = ctx.createRadialGradient(xx, yy, 0, xx, yy, 9 + p * 14);
      g.addColorStop(0, `rgba(250,250,244,${alpha})`);
      g.addColorStop(1, 'rgba(250,250,244,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(xx, yy, 9 + p * 14, 0, 6.3); ctx.fill();
    }
  }

  function drawOver(ctx, t, dt) {
    const night = state.mode === 'night' ? 1 : state.mode === 'dusk' ? .45 : 0;
    // 桥上行人
    entities.peds.forEach(pd => {
      if (!pd.bridge) return;
      if (state.motion) { pd.p += (pd.v * dt) / pd.info.len; pd.ft += dt; if (pd.ft > .16) { pd.ft = 0; pd.frame = (pd.frame + 1) % 4; } }
      const s = sample(pd.info, pd.p * pd.info.len);
      drawSprite(ctx, SPR.peds[pd.ci][pd.frame], s.x, s.y, 0, spScale());
    });

    // 鸟
    entities.birds.forEach(b => {
      if (state.motion) { b.a += b.s * dt; if (Math.random() < .06) b.f = (b.f + 1) % 3; }
      const x = b.cx + Math.cos(b.a) * b.rx, y = b.cy + Math.sin(b.a) * b.ry * .6;
      drawSprite(ctx, SPR.birds[b.f], x, y - 12, 0, spScale() * 1.1, .95);
    });

    // 花瓣
    if (state.motion) entities.petals.forEach(p => {
      p.y += p.vy * dt; p.x += Math.sin(t * 1.4 + p.ph) * 5 * dt + p.vx * dt;
      if (p.y > state.cfg.h + 6) { p.y = -6; p.x = Math.random() * state.cfg.w; }
      if (p.x > state.cfg.w + 6) p.x = -4;
      ctx.fillStyle = 'rgba(247,203,212,.85)';
      ctx.fillRect(p.x, p.y, p.r, p.r * .7);
    });

    // 夜景灯光（不套暗化滤镜）
    if (night > 0) {
      entities.lamps.forEach((l, i) => {
        if (i % 2 && night < .8) return;
        const r = 9 + (l.r || 1) * 4;
        const g = ctx.createRadialGradient(l.x, l.y, 0, l.x, l.y, r);
        g.addColorStop(0, `rgba(255,206,132,${.55 * night})`);
        g.addColorStop(.45, `rgba(255,183,92,${.22 * night})`);
        g.addColorStop(1, 'rgba(255,180,90,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(l.x, l.y, r, 0, 6.3); ctx.fill();
        ctx.fillStyle = `rgba(255,240,196,${.9 * night})`;
        ctx.fillRect(l.x - 1, l.y - 1, 2, 2);
      });
      // 楼宇窗光
      const cfg = state.cfg;
      const p = cfg.lit;
      if (p) {
        ctx.fillStyle = `rgba(255,214,150,${.5 * night})`;
        for (let i = 0; i < p.n; i++) {
          const rx = p.x + Math.random() * 0 + ((i * 37) % p.w), ry = p.y + ((i * 23) % p.h);
          ctx.fillRect(rx, ry, 1.6, 1.2);
        }
      }
    }

    // 玻璃幕墙扫光
    const gl = state.cfg.glass;
    if (gl) {
      const p = ((t * .08) % 1.6) - .3;
      ctx.save();
      ctx.beginPath(); ctx.rect(gl[0], gl[1], gl[2], gl[3]); ctx.clip();
      ctx.globalAlpha = .16;
      ctx.fillStyle = '#eaf6ff';
      ctx.transform(1, .28, -.35, 1, 0, 0);
      ctx.fillRect(gl[0] + p * gl[2] * 1.4, gl[1], gl[2] * .18, gl[3]);
      ctx.restore();
    }
  }

  /* ---------------- 循环 ---------------- */
  let dirty = true;
  function requestDraw() { dirty = true; }
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(.05, (now - (last || now)) / 1000); last = now;
    if (!state.ready) return;
    tickCam(now);
    if (!dirty && !(state.motion && !state.hidden)) return;
    dirty = false;
    const t = (now - sceneStart) / 1000;
    const sc = state.cam.scale;
    const tx = state.vw / 2 - state.cam.x * sc, ty = state.vh / 2 - state.cam.y * sc;
    [[ctxU, 'under'], [ctxO, 'over']].forEach(([ctx, kind]) => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, state.vw * state.dpr, state.vh * state.dpr);
      ctx.setTransform(state.dpr * sc, 0, 0, state.dpr * sc, state.dpr * tx, state.dpr * ty);
      ctx.imageSmoothingEnabled = false;
      if (kind === 'under') drawUnder(ctx, t, dt); else drawOver(ctx, t, dt);
    });
  }

  /* ---------------- 场景 ---------------- */
  function applyModeFilter() {
    const f = state.mode === 'night'
      ? 'brightness(0.56) saturate(0.72) hue-rotate(10deg) contrast(1.06)'
      : state.mode === 'dusk'
        ? 'brightness(0.76) sepia(0.5) saturate(1.18) hue-rotate(-16deg) contrast(1.02)'
        : 'none';
    base.style.filter = f;
    for (const el of occlLayer.children) el.style.filter = f;
  }

  let loadToken = 0;
  function loadScene(name, opts = {}) {
    const cfg = APP.SCENES[name];
    if (!cfg) return;
    const token = ++loadToken;
    if (state.scene !== name) state.sceneCams[state.scene] = { ...state.cam };
    state.scene = name;
    state.cfg = cfg;
    state.ready = false;
    occlLayer.innerHTML = '';
    (cfg.occl || []).forEach(o => {
      const img = new Image();
      img.dataset.x = o.x; img.dataset.y = o.y;
      img.style.width = o.w + 'px'; img.style.height = o.h + 'px';
      img.style.left = '0'; img.style.top = '0';
      img.src = o.img;
      img.alt = '';
      occlLayer.appendChild(img);
    });
    base.style.width = cfg.w + 'px';
    base.style.height = cfg.h + 'px';
    const done = () => {
      if (token !== loadToken) return;
      state.ready = true;
      buildScene(cfg);
      sceneStart = performance.now();
      state.fit = fitFactor(cfg.w, cfg.h, state.vw, state.vh);
      state.min = state.fit;
      state.max = Math.max(2.2, state.fit * 6);
      if (opts.keepCam) {
        const c = state.sceneCams[name];
        if (c) { setCam(c.x, c.y, Math.max(state.fit, Math.min(state.max, c.scale)), false); }
        else fitAll(false);
      } else fitAll(false);
      applyModeFilter();
      sceneSubs.forEach(fn => fn(name, cfg));
      requestDraw();
    };
    if (base.getAttribute('src') === cfg.img && base.complete) { /* 同图 */ }
    base.onload = done;
    base.onerror = null;
    base.src = cfg.img;
    const bd = $('backdrop');
    if (bd && bd.getAttribute('src') !== cfg.img) bd.src = cfg.img;
    if (base.complete && base.naturalWidth) done();
  }

  /* ---------------- 交互 ---------------- */
  const pointers = new Map();
  let dragging = false, moving = false, lastPt = null, pinch = null;

  function local(e) {
    const r = $('stage').getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }
  function down(e) {
    if (e.target.closest('button')) return;
    $('stage').setPointerCapture?.(e.pointerId);
    pointers.set(e.pointerId, local(e));
    if (pointers.size === 1) { dragging = true; moving = false; lastPt = local(e); $('stage').classList.add('dragging'); state.camAnim = null; }
    if (pointers.size === 2) {
      const pts = [...pointers.values()];
      pinch = { d: Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y), s: state.cam.scale };
    }
  }
  function move(e) {
    if (!pointers.has(e.pointerId)) return;
    const pt = local(e); pointers.set(e.pointerId, pt);
    if (pinch && pointers.size === 2) {
      const pts = [...pointers.values()];
      const d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      const mid = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 };
      const target = Math.min(state.max, Math.max(state.min, pinch.s * (d / pinch.d)));
      const before = { ...state.cam };
      const wx = (mid.x - state.vw / 2) / before.scale + before.x;
      const wy = (mid.y - state.vh / 2) / before.scale + before.y;
      state.cam = clampCam({ x: wx - (mid.x - state.vw / 2) / target, y: wy - (mid.y - state.vh / 2) / target, scale: target });
      applyCam();
      return;
    }
    if (!dragging || pointers.size > 1) return;
    const dx = pt.x - lastPt.x, dy = pt.y - lastPt.y;
    if (Math.abs(dx) + Math.abs(dy) > 2) moving = true;
    state.cam.x -= dx / state.cam.scale;
    state.cam.y -= dy / state.cam.scale;
    clampCam(state.cam);
    lastPt = pt;
    applyCam();
  }
  function up(e) {
    pointers.delete(e.pointerId);
    if (pointers.size < 2) pinch = null;
    if (pointers.size === 0) { dragging = false; $('stage').classList.remove('dragging'); }
  }
  function wheel(e) {
    e.preventDefault();
    const pt = local(e);
    zoomAt(pt.x, pt.y, e.deltaY < 0 ? 1.14 : 1 / 1.14);
  }
  let lastTap = 0;
  function dbl(e) {
    if (e.target.closest('button')) return;
    const now = Date.now(); if (now - lastTap < 320) { const pt = local(e); zoomAt(pt.x, pt.y, 1.5); } lastTap = now;
  }

  function bind() {
    const st = $('stage');
    st.addEventListener('pointerdown', down);
    st.addEventListener('pointermove', move);
    st.addEventListener('pointerup', up);
    st.addEventListener('pointercancel', up);
    st.addEventListener('wheel', wheel, { passive: false });
    st.addEventListener('click', dbl);
    document.addEventListener('visibilitychange', () => { state.hidden = document.hidden; requestDraw(); });
    window.addEventListener('resize', () => { layout(); });
  }

  function layout() {
    const r = $('stage').getBoundingClientRect();
    state.vw = Math.max(1, Math.round(r.width));
    state.vh = Math.max(1, Math.round(r.height));
    state.dpr = Math.min(2, window.devicePixelRatio || 1);
    [under, over].forEach(c => {
      c.width = Math.round(state.vw * state.dpr);
      c.height = Math.round(state.vh * state.dpr);
    });
    ctxU.setTransform(1, 0, 0, 1, 0, 0);
    if (state.cfg) {
      const wasFit = !state.fit || state.fit === 0;
      state.fit = fitFactor(state.cfg.w, state.cfg.h, state.vw, state.vh);
      state.min = state.fit;
      state.max = Math.max(2.2, state.fit * 6);
      if (wasFit) fitAll(false); else { state.cam.scale = Math.max(state.min, state.cam.scale); applyCam(); }
    }
  }

  const Engine = {
    init() {
      layout();
      bind();
      loadScene('pano');
      raf = requestAnimationFrame(frame);
    },
    goScene(name, opts) { loadScene(name, opts || {}); },
    fitAll(a) { fitAll(a); },
    focus(x, y, s) { focus(x, y, s); },
    zoomBy(f) { zoomAt(state.vw / 2, state.vh / 2, f); },
    setMode(m) { state.mode = m; applyModeFilter(); requestDraw(); },
    setMotion(on) { state.motion = on; requestDraw(); },
    get motion() { return state.motion; },
    get state() { return state; },
    onCamera(fn) { cameraSubs.push(fn); },
    onScene(fn) { sceneSubs.push(fn); },
    redraw: requestDraw,
    resize() { layout(); },
    sceneCfg: name => APP.SCENES[name]
  };
  window.Engine = Engine;
})();
