/* 交互层：标注、搜索、详情与讲解器 */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const D = {}; APP.DISTRICTS.forEach(d => D[d.id] = d);
  const DIST_BY_ID = D;
  const FEATURED = ['断桥', '雷峰塔', '灵隐寺', '河坊街', '拱宸桥', '西溪国家湿地公园', '良渚古城遗址公园', '六和塔', '钱江新城', '杭州奥体中心', '湘湖', '千岛湖中心湖区', '严子陵钓台', '塘栖古镇'];

  const UI = { scene: 'pano', district: '', theme: '', query: '', selected: -1, intro: false };

  /* ---------- 坐标 ---------- */
  const pos = [];
  const groups = {};
  APP.SPOTS.forEach((s, i) => {
    const c = APP.CLUSTERS[s.c];
    (groups[s.c] = groups[s.c] || []).push(i);
    s._district = c[2];
    s._cluster = c;
  });
  Object.keys(groups).forEach(k => {
    const arr = groups[k], c = APP.CLUSTERS[k];
    arr.forEach((idx, j) => {
      const ang = j * 2.3999 + (k.length % 7) * .4;
      const r = 7 + (j % 4) * 8 + (j > 3 ? 10 : 0);
      pos[idx] = { x: Math.max(8, Math.min(APP.SCENES.pano.w - 8, c[0] + Math.cos(ang) * r)), y: Math.max(8, Math.min(APP.SCENES.pano.h - 8, c[1] + Math.sin(ang) * r * .82)) };
    });
  });
  const distCentroid = {};
  APP.DISTRICTS.forEach(d => {
    const pts = APP.SPOTS.map((s, i) => ({ s, p: pos[i] })).filter(o => o.s._district === d.id).map(o => o.p);
    distCentroid[d.id] = { x: pts.reduce((a, p) => a + p.x, 0) / pts.length, y: pts.reduce((a, p) => a + p.y, 0) / pts.length };
  });

  /* ---------- 标注 ---------- */
  const labelBox = $('labels');
  const labelEls = [];
  const distEls = {};
  let sceneLabelEls = [];

  function makeLabel(cls) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'lbl ' + cls;
    b.innerHTML = '<i class="anchor"></i><i class="diag"></i><i class="hbar"></i><span class="txt"><span class="name"></span><span class="lsub"></span></span><span class="hint"></span>';
    return b;
  }

  function buildLabels() {
    APP.SPOTS.forEach((s, i) => {
      const el = makeLabel('spot');
      el.dataset.spot = i;
      el.querySelector('.name').textContent = s.n;
      el.querySelector('.lsub').textContent = D[s._district].short;
      el.querySelector('.hint').textContent = s.dos[0];
      el.addEventListener('click', e => { e.stopPropagation(); selectSpot(i, true); });
      labelBox.appendChild(el);
      labelEls.push(el);
    });
    APP.DISTRICTS.forEach(d => {
      const el = makeLabel('district');
      el.dataset.dist = d.id;
      el.querySelector('.name').textContent = d.name;
      el.querySelector('.name').classList.add('big');
      el.querySelector('.lsub').textContent = APP.SPOTS.filter((s, i) => s._district === d.id).length + ' 处';
      el.querySelector('.hint').textContent = '点这里看这一片';
      el.addEventListener('click', e => { e.stopPropagation(); focusDistrict(d.id); });
      labelBox.appendChild(el);
      distEls[d.id] = el;
    });
    measureLabels();
    document.fonts && document.fonts.ready && document.fonts.ready.then(measureLabels);
  }

  function measureLabels() {
    labelEls.concat(Object.values(distEls)).forEach(el => {
      const txt = el.querySelector('.txt');
      const name = el.querySelector('.name');
      const hint = el.querySelector('.hint');
      const sub = el.querySelector('.lsub');
      const nameW = Math.ceil(name.getBoundingClientRect().width) + Math.ceil(sub.getBoundingClientRect().width) + 8;
      const diag = el.classList.contains('district') ? 26 : 22;
      const off = diag * .7071;
      const barW = Math.max(26, nameW + 10);
      const diagEl = el.querySelector('.diag');
      diagEl.style.width = diag + 'px';
      diagEl.style.transform = 'rotate(-45deg)';
      const bar = el.querySelector('.hbar');
      bar.style.left = off + 'px'; bar.style.top = -off + 'px'; bar.style.width = barW + 'px'; bar.style.height = '1.5px';
      txt.style.left = (off + 4) + 'px'; txt.style.top = (-off - 18) + 'px';
      hint.style.left = (off + 4) + 'px'; hint.style.top = (-off + 5) + 'px';
      el._geo = { off, barW, nameW };
    });
  }

  function isFeatured(s) { return FEATURED.includes(s.n); }

  function tier() {
    const scale = Engine.state.cam.scale, fit = Engine.state.fit;
    if (scale >= fit * 2.3) return 2;
    if (scale >= fit * 1.5) return 1;
    return 0;
  }

  function spotVisible(i) {
    const s = APP.SPOTS[i];
    if (UI.scene !== 'pano') return false;
    if (UI.query) return matchSpot(s, UI.query);
    if (UI.district) return s._district === UI.district;
    if (UI.theme) return D[s._district].theme === UI.theme;
    const t = tier();
    if (t === 0) return false;               // 缩小时只留片区名，不堆点
    if (t === 1) return !!s.tile || isFeatured(s);
    return true;
  }

  function labelCam() {
    const st = Engine.state;
    const sc = st.cam.scale;
    return { scale: sc, tx: st.vw / 2 - st.cam.x * sc, ty: st.vh / 2 - st.cam.y * sc };
  }

  function updateLabels(cam) {
    if (!cam) cam = { scale: Engine.state.cam.scale, cam: Engine.state.cam };
    const sc = cam.scale != null ? cam.scale : Engine.state.cam.scale;
    const tx = cam.tx != null ? cam.tx : Engine.state.vw / 2 - Engine.state.cam.x * sc;
    const ty = cam.ty != null ? cam.ty : Engine.state.vh / 2 - Engine.state.cam.y * sc;
    const vw = Engine.state.vw, vh = Engine.state.vh;
    const t = tier();
    const forced = UI.query || UI.district || UI.theme;
    const boxes = [];
    const hits = (b) => boxes.some(o => !(b.x1 < o.x0 || b.x0 > o.x1 || b.y1 < o.y0 || b.y0 > o.y1));

    // 片区标签优先
    const narrow = Engine.state.vw < 560;
    const showDistricts = UI.scene === 'pano' && !forced && t === 0 && !narrow;
    Object.keys(distEls).forEach(id => {
      const el = distEls[id];
      if (!showDistricts) { el.style.display = 'none'; return; }
      const c = distCentroid[id];
      const sx = tx + c.x * sc, sy = ty + c.y * sc;
      if (sx < -120 || sx > vw + 80 || sy < -40 || sy > vh + 50) { el.style.display = 'none'; return; }
      const g = el._geo || { off: 18, barW: 100 };
      const box = { x0: sx - 8, x1: sx + g.off + g.barW + 10, y0: sy - g.off - 34, y1: sy + 18 };
      if (hits(box)) { el.style.display = 'none'; return; }
      boxes.push(box);
      el.style.display = 'block';
      el.style.transform = `translate(${Math.round(sx)}px,${Math.round(sy)}px)`;
      el.classList.toggle('sel', false);
    });

    // 地点标签：点越多分级越细
    const order = [];
    labelEls.forEach((el, i) => { if (spotVisible(i)) order.push(i); });
    const cap = Engine.state.vw < 560 ? 9 : 999;
    const pri = i => (UI.selected === i ? 0 : (APP.SPOTS[i].tile ? 1 : 2));
    order.sort((a, b) => pri(a) - pri(b));

    labelEls.forEach(el => { el.style.display = 'none'; });
    let shown = 0;
    order.forEach(i => {
      if (shown >= cap && UI.selected !== i) return;
      const p = pos[i], el = labelEls[i];
      const sx = tx + p.x * sc, sy = ty + p.y * sc;
      if (sx < -100 || sx > vw + 70 || sy < -50 || sy > vh + 40) return;
      const g = el._geo || { off: 15, barW: 60 };
      const box = { x0: sx - 6, x1: sx + g.off + g.barW, y0: sy - g.off - 28, y1: sy + 12 };
      if (hits(box) && UI.selected !== i) return;   // 重叠就先不画，避免糊成一片
      boxes.push(box);
      el.classList.toggle('sel', UI.selected === i);
      const dense = t === 2 || forced || UI.selected === i;
      el.classList.toggle('mini', !dense);
      el.style.display = 'block';
      el.style.transform = `translate(${Math.round(sx)}px,${Math.round(sy)}px)`;
      shown++;
    });

    // 近景局部标点
    sceneLabelEls.forEach(el => {
      const wx = +el.dataset.wx, wy = +el.dataset.wy;
      const sx = tx + wx * sc, sy = ty + wy * sc;
      if (sx < -80 || sx > vw + 80 || sy < -40 || sy > vh + 40) { el.style.display = 'none'; return; }
      el.style.display = 'block';
      el.style.transform = `translate(${Math.round(sx)}px,${Math.round(sy)}px)`;
    });
  }

  /* ---------- 场景切换 ---------- */
  function setScene(name) {
    UI.scene = name;
    const cfg = APP.SCENES[name];
    $('sceneTag').hidden = name === 'pano';
    $('sceneName').textContent = cfg ? cfg.title : '';
    sceneLabelEls.forEach(el => el.remove());
    sceneLabelEls = [];
    if (name !== 'pano' && cfg && cfg.pois) {
      cfg.pois.forEach(([sid, x, y]) => {
        const idx = APP.SPOTS.findIndex(s => s.n === sid || s.n === sid + '') >= 0
          ? APP.SPOTS.findIndex(s => s.n === sid) : -1;
        const el = makeLabel('mini spot');
        const spot = idx >= 0 ? APP.SPOTS[idx] : null;
        el.querySelector('.name').textContent = spot ? spot.n : (APP.SPOTS.find(s => s.c === sid) || {}).n || sid;
        el.querySelector('.lsub').textContent = '';
        el.querySelector('.hint').textContent = '';
        el.dataset.wx = x; el.dataset.wy = y;
        el.style.transform = 'translate(-999px,-999px)';
        if (idx >= 0) el.addEventListener('click', e => { e.stopPropagation(); selectSpot(idx, true); });
        labelBox.appendChild(el);
        sceneLabelEls.push(el);
        const diag = 18, off = diag * .7071;
        el.querySelector('.diag').style.width = diag + 'px';
        el.querySelector('.diag').style.transform = 'rotate(-45deg)';
        const bar = el.querySelector('.hbar');
        bar.style.left = off + 'px'; bar.style.top = -off + 'px'; bar.style.width = '70px';
        el.querySelector('.txt').style.left = (off + 4) + 'px';
        el.querySelector('.txt').style.top = (-off - 16) + 'px';
      });
    }
    $('stage').classList.toggle('near', name !== 'pano');
    Engine.resize?.();
    updateLabels(labelCam());
    Engine.redraw();
  }

  /* ---------- 搜索 ---------- */
  function norm(s) { return (s || '').toLowerCase().replace(/\s+/g, ''); }
  function matchSpot(s, q) {
    q = norm(q);
    if (!q) return true;
    const d = D[s._district];
    return [s.n, d.name, d.short, s.tags.join(''), s.rec, s.near.join('')].some(x => norm(x).includes(q));
  }

  const qInput = $('q'), qResults = $('qResults'), qClear = $('qClear');
  function renderResults() {
    const q = qInput.value.trim();
    UI.query = q;
    if (!q) { qResults.hidden = true; qClear.hidden = true; refresh(); return; }
    qClear.hidden = false;
    const hits = APP.SPOTS.map((s, i) => ({ s, i })).filter(o => matchSpot(o.s, q)).slice(0, 12);
    qResults.innerHTML = hits.length
      ? hits.map(o => `<button data-i="${o.i}"><span>${o.s.n}</span><small>${D[o.s._district].name}</small></button>`).join('')
      : '<div class="empty">没找到，换个关键词试试，比如“西湖”“博物馆”“古镇”。</div>';
    qResults.hidden = false;
    qResults.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
      qResults.hidden = true;
      selectSpot(+b.dataset.i, true);
    }));
    refresh();
  }
  qInput.addEventListener('input', renderResults);
  qInput.addEventListener('focus', () => { if (UI.query) qResults.hidden = false; });
  qClear.addEventListener('click', () => { qInput.value = ''; UI.query = ''; qResults.hidden = true; qClear.hidden = true; refresh(); });
  document.addEventListener('pointerdown', e => {
    if (!e.target.closest('.searchbox')) qResults.hidden = true;
  });

  /* ---------- 筛选 ---------- */
  function buildChips() {
    const dr = $('distRow');
    dr.innerHTML = '';
    const all = document.createElement('button');
    all.className = 'chip accent on'; all.type = 'button'; all.textContent = '全部';
    all.addEventListener('click', showAll);
    dr.appendChild(all);
    APP.DISTRICTS.forEach(d => {
      const b = document.createElement('button');
      b.className = 'chip'; b.type = 'button';
      b.innerHTML = `${d.short}<span class="n">${APP.SPOTS.filter(s => s._district === d.id).length}</span>`;
      b.dataset.id = d.id;
      b.addEventListener('click', () => focusDistrict(d.id));
      dr.appendChild(b);
    });
    const tr = $('themeRow');
    tr.innerHTML = '';
    const themes = [...new Set(APP.DISTRICTS.map(d => d.theme))];
    themes.forEach(t => {
      const b = document.createElement('button');
      b.className = 'chip'; b.type = 'button'; b.textContent = t;
      b.dataset.theme = t;
      b.addEventListener('click', () => {
        UI.district = ''; UI.theme = UI.theme === t ? '' : t;
        UI.query = ''; qInput.value = ''; qResults.hidden = true;
        syncChips(); refresh();
        if (UI.theme) {
          const ids = APP.DISTRICTS.filter(d => d.theme === UI.theme).map(d => d.id);
          const pts = APP.SPOTS.map((s, i) => ({ s, p: pos[i] })).filter(o => ids.includes(o.s._district));
          fitPts(pts.map(o => o.p));
        }
      });
      tr.appendChild(b);
    });
  }

  function syncChips() {
    document.querySelectorAll('#distRow .chip').forEach(b => {
      b.classList.toggle('on', b.classList.contains('accent') ? (!UI.district && !UI.theme) : b.dataset.id === UI.district);
      if (b.classList.contains('accent')) b.classList.toggle('on', !UI.district && !UI.theme);
    });
    document.querySelectorAll('#themeRow .chip').forEach(b => b.classList.toggle('on', b.dataset.theme === UI.theme));
  }

  function focusDistrict(id) {
    UI.district = UI.district === id ? '' : id;
    UI.theme = ''; UI.query = ''; qInput.value = ''; qResults.hidden = true;
    if (!UI.district) { showAll(); return; }
    if (UI.scene !== 'pano') { setScene('pano'); Engine.goScene('pano', { keepCam: false }); }
    syncChips();
    const pts = APP.SPOTS.map((s, i) => ({ s, p: pos[i] })).filter(o => o.s._district === UI.district).map(o => o.p);
    fitPts(pts);
    refresh();
  }

  function fitPts(pts) {
    if (!pts.length) return;
    const x0 = Math.min(...pts.map(p => p.x)), x1 = Math.max(...pts.map(p => p.x));
    const y0 = Math.min(...pts.map(p => p.y)), y1 = Math.max(...pts.map(p => p.y));
    const pad = 70;
    const sc = Math.min(Engine.state.vw / (x1 - x0 + pad * 2), Engine.state.vh / (y1 - y0 + pad * 2));
    Engine.focus((x0 + x1) / 2, (y0 + y1) / 2, Math.min(sc, Engine.state.max));
  }

  function showAll() {
    UI.district = ''; UI.theme = ''; UI.query = ''; UI.selected = -1;
    qInput.value = ''; qResults.hidden = true; qClear.hidden = true;
    if (UI.intro) { UI.intro = false; }
    closePanel();
    setScene('pano');
    Engine.goScene('pano', { keepCam: false });
    syncChips();
    refresh();
    toast('已回到完整全景');
  }

  function refresh() {
    Engine.redraw();
    updateLabels({ tx: Engine.state.vw / 2 - Engine.state.cam.x * Engine.state.cam.scale, ty: Engine.state.vh / 2 - Engine.state.cam.y * Engine.state.cam.scale, scale: Engine.state.cam.scale });
  }

  /* ---------- 讲解器 ---------- */
  const audioEl = new Audio();
  audioEl.preload = 'none';
  window.__audio = audioEl;
  audioEl.volume = .9;
  const AU = { on: false, segs: [], dur: 0, key: '', tts: null, raf: 0 };

  function fmt(t) { t = Math.max(0, t || 0); const m = Math.floor(t / 60), s = Math.floor(t % 60); return m + ':' + String(s).padStart(2, '0'); }

  function stopAudio(reset) {
    audioEl.pause();
    if (reset) { audioEl.removeAttribute('src'); try { audioEl.load(); } catch (e) { } }
    if (AU.tts) { try { speechSynthesis.cancel(); } catch (e) { } AU.tts = null; }
    cancelAnimationFrame(AU.raf); AU.on = false;
    const play = document.querySelector('.play');
    if (play) { play.textContent = '▶ 听讲解'; play.classList.remove('off'); }
  }

  function renderAudio(entry, label) {
    AU.segs = entry ? entry.segs : [];
    AU.dur = entry ? entry.dur : 0;
    AU.key = entry ? entry.file : '';
    const has = !!entry;
    const wrap = document.querySelector('.audio');
    if (!wrap) return;
    wrap.innerHTML = `
      <div class="audio-top">
        <button class="play" type="button" ${has ? '' : 'disabled'}>▶ 听讲解</button>
        <span class="time">0:00 / ${has ? fmt(entry.dur) : '--:--'}</span>
      </div>
      <div class="prog"><div class="rail"></div><div class="fill"></div></div>
      <div class="vol">音量 <input type="range" min="0" max="1" step="0.05" value="${audioEl.volume}"></div>
      <div class="subs">${AU.segs.map((s, i) => `<button class="sub" type="button" data-i="${i}">${s.text}</button>`).join('')}</div>
      ${has ? '<div class="audiomsg">点句子可以跳着听。首次播放才加载这条音频。</div>' : '<div class="audiomsg">这一条暂时没有配音，保留完整文字导览。</div>'}
    `;
    const play = wrap.querySelector('.play');
    if (!has) {
      const synth = window.speechSynthesis && speechSupported();
      if (synth) { play.disabled = false; play.dataset.tts = '1'; play.textContent = '▶ 语音朗读'; }
      else { play.classList.add('off'); play.textContent = '暂无配音'; }
    }
    play.addEventListener('click', () => togglePlay(entry));
    const prog = wrap.querySelector('.prog');
    prog.addEventListener('click', e => {
      const r = prog.getBoundingClientRect();
      const ratio = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
      if (audioEl.duration) audioEl.currentTime = ratio * audioEl.duration;
    });
    wrap.querySelector('.vol input').addEventListener('input', e => { audioEl.volume = +e.target.value; });
    wrap.querySelectorAll('.sub').forEach(b => b.addEventListener('click', () => {
      const seg = AU.segs[+b.dataset.i];
      if (!seg) return;
      if (!AU.on && !play.dataset.tts) { togglePlay(entry); }
      if (audioEl.duration) { audioEl.currentTime = Math.max(0, seg.t + .05); audioEl.play().catch(() => { }); }
    }));
  }

  function speechSupported() {
    if (!('speechSynthesis' in window)) return false;
    const vs = speechSynthesis.getVoices();
    return vs.length === 0 ? true : vs.some(v => /zh[-_]?(CN|Hans)?/i.test(v.lang));
  }

  function togglePlay(entry) {
    const play = document.querySelector('.play');
    if (!play) return;
    if (play.dataset.tts) { speakSegments(); return; }
    if (!entry) { toast('这一条还没有配音'); return; }
    if (AU.on) { audioEl.pause(); AU.on = false; play.textContent = '▶ 继续'; return; }
    if (!audioEl.src || !audioEl.src.includes(entry.file)) {
      audioEl.src = entry.file;
      audioEl.load();
    }
    const onErr = () => {
      audioEl.removeEventListener('error', onErr);
      if (speechSupported()) { play.dataset.tts = '1'; play.textContent = '▶ 语音朗读'; toast('音频未能加载，改用浏览器朗读'); speakSegments(); }
      else { play.classList.add('off'); play.textContent = '暂无配音'; toast('这条音频加载失败'); }
    };
    audioEl.addEventListener('error', onErr, { once: true });
    audioEl.play().then(() => {
      AU.on = true;
      play.textContent = '❚❚ 暂停';
      updateUiLoop();
    }).catch(err => {
      if (err && err.name === 'AbortError') return;
      onErr();
    });
  }

  function speakSegments() {
    if (!AU.segs.length) return;
    const play = document.querySelector('.play');
    if (speechSynthesis.speaking) { speechSynthesis.cancel(); play.textContent = '▶ 语音朗读'; return; }
    let i = 0;
    const next = () => {
      if (i >= AU.segs.length) { play.textContent = '▶ 重播'; return; }
      highlight(i);
      const u = new SpeechSynthesisUtterance(AU.segs[i].text);
      u.lang = 'zh-CN'; u.rate = .98; u.pitch = 1.02;
      const zh = speechSynthesis.getVoices().find(v => /zh[-_]CN/i.test(v.lang));
      if (zh) u.voice = zh;
      u.onend = () => { i++; next(); };
      u.onerror = () => { i++; next(); };
      speechSynthesis.speak(u);
    };
    play.textContent = '❚❚ 停止';
    next();
  }

  function highlight(i) {
    document.querySelectorAll('.sub').forEach((b, j) => b.classList.toggle('on', j === i));
    const cur = document.querySelector('.sub.on');
    const box = document.querySelector('.subs');
    if (cur && box) {
      const top = cur.offsetTop - box.offsetTop;
      if (top < box.scrollTop || top > box.scrollTop + box.clientHeight - 24) box.scrollTop = top - 8;
    }
  }

  function updateUiLoop() {
    cancelAnimationFrame(AU.raf);
    const step = () => {
      if (!AU.on) return;
      const t = audioEl.currentTime, d = audioEl.duration || AU.dur || 0;
      const play = document.querySelector('.play');
      const time = document.querySelector('.time');
      const fill = document.querySelector('.fill');
      if (time) time.textContent = fmt(t) + ' / ' + fmt(d);
      if (fill) fill.style.width = (d ? (t / d) * 100 : 0) + '%';
      let idx = -1;
      for (let i = 0; i < AU.segs.length; i++) { if (t >= AU.segs[i].t - .02) idx = i; }
      if (idx >= 0) highlight(idx);
      if (audioEl.ended && play) { play.textContent = '↻ 重播'; AU.on = false; }
      AU.raf = requestAnimationFrame(step);
    };
    AU.raf = requestAnimationFrame(step);
  }

  audioEl.addEventListener('ended', () => { AU.on = false; const p = document.querySelector('.play'); if (p) p.textContent = '↻ 重播'; });
  audioEl.addEventListener('pause', () => { AU.on = false; const p = document.querySelector('.play'); if (p && audioEl.currentTime > 0 && !audioEl.ended) p.textContent = '▶ 继续'; });
  audioEl.addEventListener('play', () => { AU.on = true; updateUiLoop(); });

  /* ---------- 详情面板 ---------- */
  const panel = $('panel'), scrim = $('scrim');

  function openPanel(html, wide) {
    panel.innerHTML = html;
    panel.hidden = false;
    panel.scrollTop = 0;
    scrim.hidden = !(window.innerWidth <= 820);
    panel.querySelector('.close').addEventListener('click', closePanel);
    if (window.innerWidth <= 820) scrim.onclick = closePanel;
    const body = panel.querySelector('.panel-body');
    if (body) body.scrollTop = 0;
  }

  function closePanel() {
    stopAudio(true);
    panel.hidden = true;
    scrim.hidden = true;
    UI.selected = -1;
    UI.intro = false;
    highlight(-1);
    refresh();
  }

  function selectSpot(i, doFocus) {
    const s = APP.SPOTS[i], d = D[s._district];
    UI.selected = i; UI.intro = false;
    stopAudio(true);
    const entry = window.AUDIO && AUDIO.items[String(i)];
    const deep = s.tile && APP.SCENES[s.tile] ? s.tile : null;
    const kindNote = s.kind === '遗址' ? '考古遗址公园，现场以保护展示为主' :
      s.kind === '复建' ? '现代复建／重建，不是原构古建' :
        s.kind === '主题' ? '现代主题景区／乐园' : s.kind === '博物馆' ? '室内场馆，留意闭馆日' : '';
    openPanel(`
      <div class="panel-head">
        <button class="close" type="button" aria-label="关闭">✕</button>
        <div class="kicker"><span class="kind">${s.kind}</span><span>${d.name}</span><span>${i + 1} / 161</span></div>
        <h2>${s.n}</h2>
        <div class="tags">${s.tags.map(t => `<span class="tag">${t}</span>`).join('')}</div>
      </div>
      <div class="panel-body">
        <p class="rec"${entry ? ' hidden' : ''}>${s.rec}</p>
        <div class="audio"></div>
        <div class="sec-title">可以这样玩</div>
        <ul class="todo">${s.dos.map(x => `<li>${x}</li>`).join('')}</ul>
        <div class="sec-title">顺路再去</div>
        <div class="nears">${s.near.map(n => `<button class="near" type="button" data-name="${n}">${n} →</button>`).join('')}</div>
        ${deep ? `<button class="deep" type="button">深入街区动态近景 <small>按需加载图块</small></button>` : `<button class="deep off" type="button" disabled>深入近景暂未覆盖 <small>保留定位与讲解</small></button>`}
        <div class="note">${kindNote ? kindNote + '。' : ''}门票、预约、开放时间、游船班次与灯光秀时间以景区官方发布为准，出发前在官方公众号或官网核实。地图为游览示意，不作为导航使用。</div>
      </div>
    `);
    renderAudio(entry, s.n);
    panel.querySelectorAll('.near').forEach(b => b.addEventListener('click', () => {
      const t = APP.SPOTS.findIndex(x => x.n === b.dataset.name);
      if (t >= 0) selectSpot(t, true);
    }));
    const deepBtn = panel.querySelector('.deep');
    if (deep && deepBtn) deepBtn.addEventListener('click', () => {
      const cam = { ...Engine.state.cam };
      Engine.state.sceneCams.pano = cam;
      setScene(deep);
      Engine.goScene(deep, { keepCam: false });
      if (window.innerWidth <= 820) closePanel();
      else { stopAudio(true); panel.hidden = true; scrim.hidden = true; }
      toast('已进入近景 · 点“返回全景”回到原位');
    });
    if (doFocus && UI.scene === 'pano') {
      Engine.focus(pos[i].x, pos[i].y, Math.min(Engine.state.max, Math.max(Engine.state.fit * 1.45, .5)));
    }
    refresh();
  }

  function renderIntro() {
    UI.intro = true; UI.selected = -1;
    stopAudio(true);
    const entry = window.AUDIO && AUDIO.opening;
    openPanel(`
      <div class="panel-head">
        <button class="close" type="button" aria-label="关闭">✕</button>
        <div class="kicker"><span class="kind">开场</span><span>普通话导览</span><span>1 分多钟</span></div>
        <h2>先听我说两句</h2>
        <div class="tags"><span class="tag">朋友口吻</span><span class="tag">可点句子跳听</span></div>
      </div>
      <div class="panel-body">
        <p class="rec">这张地图把杭州 14 个板块的 161 处地方放在一张连续画面上。左边是山和水，中间是西湖与老城，右上是大运河与塘栖，右下是钱塘江与湘湖，左下沿富春江一路到千岛湖。拖一拖、放大看看，点开任何一个地方，我讲给你听。</p>
        <div class="audio"></div>
        <div class="sec-title">怎么玩这张图</div>
        <ul class="todo">
          <li>拖动地图漫游，滚轮或双指缩放；「全部」随时回到完整全景。</li>
          <li>点标记看推荐与玩法，能听普通话讲解，句子可点着跳。</li>
          <li>部分街区有「深入动态近景」，船会从桥洞下穿过，人真的在走。</li>
        </ul>
        <div class="note">配音为离线合成的普通话；门票与开放时间请以官方发布为准。</div>
      </div>
    `);
    renderAudio(entry, '开场');
    if (entry) setTimeout(() => { const p = panel.querySelector('.play'); if (p) p.click(); }, 120);
    refresh();
  }

  /* ---------- 顶栏 ---------- */
  function toast(msg, ms) {
    const t = $('toast');
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toast._t);
    toast._t = setTimeout(() => { t.hidden = true; }, ms || 2600);
  }

  async function share() {
    const url = location.href.split('#')[0];
    const data = {
      title: '带朋友逛杭州 · 会动的微缩城市',
      text: '一张会动的杭州像素地图，14 个板块、161 处地方，点开能听普通话讲解。',
      url
    };
    const mobile = /Mobi|Android|iPhone|iPad|HarmonyOS/i.test(navigator.userAgent);
    if (navigator.share && mobile) {
      try { await navigator.share(data); toast('已唤起系统分享'); return; }
      catch (e) { if (e && e.name === 'AbortError') return; }
    }
    try {
      await navigator.clipboard.writeText(url);
      toast('链接已复制，去微信粘贴给朋友吧');
    } catch (e) {
      toast('浏览器不允许自动复制，请长按选中这段地址：' + url, 9000);
    }
  }

  function tapToSpot() {
    const stage = $('stage');
    let start = null;
    stage.addEventListener('pointerdown', e => {
      if (e.target.closest('button')) { start = null; return; }
      start = { x: e.clientX, y: e.clientY };
    });
    stage.addEventListener('pointerup', e => {
      if (!start) return;
      const moved = Math.hypot(e.clientX - start.x, e.clientY - start.y);
      start = null;
      if (moved > 9) return;
      const sc = Engine.state.cam.scale, r = stage.getBoundingClientRect();
      const tx = Engine.state.vw / 2 - Engine.state.cam.x * sc;
      const ty = Engine.state.vh / 2 - Engine.state.cam.y * sc;
      const wx = (e.clientX - r.left - tx) / sc, wy = (e.clientY - r.top - ty) / sc;
      const pool = [];
      if (UI.scene === 'pano') APP.SPOTS.forEach((s, i) => pool.push([i, pos[i]]));
      else (APP.SCENES[UI.scene].pois || []).forEach(([sid, x, y]) => {
        const i = APP.SPOTS.findIndex(s => s.n === sid);
        if (i >= 0) pool.push([i, { x, y }]);
      });
      let best = -1, bd = 26 / sc;
      pool.forEach(([i, p]) => {
        const d = Math.hypot(p.x - wx, p.y - wy);
        if (d < bd) { bd = d; best = i; }
      });
      if (best >= 0) setTimeout(() => selectSpot(best, true), 70);
    });
  }

  function buildMobileList() {
    const box = $('mobileList');
    if (!box) return;
    const picks = ['断桥', '灵隐寺', '拱宸桥', '河坊街', '良渚古城遗址公园', '千岛湖中心湖区', '湘湖', '龙井村', '雷峰塔', '钱江新城'];
    const rows = picks.map(n => {
      const i = APP.SPOTS.findIndex(s => s.n === n);
      if (i < 0) return '';
      const sp = APP.SPOTS[i], d = D[sp._district];
      return `<button type="button" data-i="${i}"><b>${sp.n}</b><i>${d.short}</i><p>${sp.rec}</p></button>`;
    }).join('');
    box.innerHTML = `<h3>先逛这几处</h3><div class="sub2">点开就是讲解和近景，也可以直接在地图上找</div><div class="mrow">${rows}</div>`;
    box.querySelectorAll('button').forEach(b => b.addEventListener('click', () => selectSpot(+b.dataset.i, true)));
  }

  /* ---------- 启动 ---------- */
  function boot() {
    buildChips();
    syncChips();
    buildLabels();
    buildMobileList();
    tapToSpot();
    setScene('pano');
    Engine.onCamera(updateLabels);
    Engine.onScene((name) => { setScene(name); });
    Engine.init();
    setTimeout(updateLabels, 300);
    setTimeout(updateLabels, 900);
    document.querySelectorAll('#segLight button').forEach(b => b.addEventListener('click', () => {
      document.querySelectorAll('#segLight button').forEach(x => x.classList.remove('on'));
      b.classList.add('on');
      Engine.setMode(b.dataset.mode);
    }));
    $('btnShare').addEventListener('click', share);
    $('btnIntro').addEventListener('click', renderIntro);
    $('btnBack').addEventListener('click', () => {
      setScene('pano');
      Engine.goScene('pano', { keepCam: window.innerWidth > 820 });
      UI.selected = -1;
      closePanel();
      toast(window.innerWidth <= 820 ? '已回到全景' : '已回到刚才的全景位置');
    });
    const motionBtn = $('btnMotion');
    const setMotion = on => {
      Engine.setMotion(on);
      motionBtn.setAttribute('aria-pressed', String(!on));
      motionBtn.textContent = on ? '暂停动态' : '继续动态';
    };
    motionBtn.addEventListener('click', () => setMotion(!Engine.motion));
    const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)');
    if (reduce && reduce.matches) setMotion(false);
    $('zoomIn').addEventListener('click', () => Engine.zoomBy(1.3));
    $('zoomOut').addEventListener('click', () => Engine.zoomBy(1 / 1.3));
    $('zoomFit').addEventListener('click', showAll);
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closePanel(); });
    const hint = $('mapHint');
    setTimeout(() => { if (hint) hint.style.opacity = '0'; }, 9000);
  }

  if (document.readyState === 'complete') boot();
  else window.addEventListener('DOMContentLoaded', boot);
})();
