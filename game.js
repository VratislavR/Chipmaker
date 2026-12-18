// © 2026 Ing. Vratislav Režo, PhD. Všetky práva vyhradené. CHIPMAKER – From Wafer to Chip.
(() => {
  const {rooms, machines, steps} = window.CHIP;
  const canvas = document.getElementById('game'), ctx = canvas.getContext('2d');
  const $ = id => document.getElementById(id);
  const N = steps.length, RW = 880, RH = 620, WALL = 14, DOOR = 130, MW = 132, MH = 96;
  const WW = RW * 3, WH = RH * 2, SAVE = 'chipmaker.v2';
  const SLOTS = [[.05,.08],[.24,.08],[.62,.08],[.80,.08],[.05,.72],[.24,.72],[.62,.72],[.80,.72]];
  const roomById = Object.fromEntries(rooms.map(r => [r.id, r]));
  const stepIdx = Object.fromEntries(steps.map((s, i) => [s.id, i]));

  machines.forEach(m => { const r = roomById[m.room], [sx, sy] = SLOTS[m.slot]; m.x = r.col*RW + sx*RW; m.y = r.row*RH + sy*RH; m.w = MW; m.h = MH; });
  const machineById = Object.fromEntries(machines.map(m => [m.id, m]));

  // walls with a door in the middle of every wall shared by two rooms
  const walls = [];
  rooms.forEach(r => {
    const x = r.col*RW, y = r.row*RH, has = (c, rw) => rooms.some(o => o.col === c && o.row === rw);
    const h = (yy, door) => door ? walls.push({x, y:yy, w:RW/2-DOOR/2, h:WALL}, {x:x+RW/2+DOOR/2, y:yy, w:RW/2-DOOR/2, h:WALL}) : walls.push({x, y:yy, w:RW, h:WALL});
    const v = (xx, door) => door ? walls.push({x:xx, y, w:WALL, h:RH/2-DOOR/2}, {x:xx, y:y+RH/2+DOOR/2, w:WALL, h:RH/2-DOOR/2}) : walls.push({x:xx, y, w:WALL, h:RH});
    h(y, has(r.col, r.row-1)); h(y+RH-WALL, has(r.col, r.row+1)); v(x, has(r.col-1, r.row)); v(x+RW-WALL, has(r.col+1, r.row));
  });

  let W = 800, H = 560, keys = {}, near = null, toastTimer, t = 0, labStop = null;
  const labWon = new Set();
  const player = {x:RW/2, y:RH/2, speed:3.2};
  let saved = {}; try { saved = JSON.parse(localStorage.getItem(SAVE)) || {}; } catch {}
  let progress = Math.min(saved.progress || 0, N), xp = saved.xp || 0;
  const save = () => { try { localStorage.setItem(SAVE, JSON.stringify({progress, xp})); } catch {} };
  const cam = {x:0, y:0};
  const current = () => steps[Math.min(progress, N-1)];
  const target = () => progress < N ? machineById[current().m] : null;
  const roomAt = (x, y) => rooms.find(r => x >= r.col*RW && x < (r.col+1)*RW && y >= r.row*RH && y < (r.row+1)*RH) || rooms[0];

  function resize() {
    const rect = canvas.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
    W = rect.width; H = rect.height; canvas.width = Math.round(W*dpr); canvas.height = Math.round(H*dpr); ctx.setTransform(dpr,0,0,dpr,0,0);
    drawXS();
  }
  const rr = (x, y, w, h, r, fill, stroke, c = ctx) => { c.beginPath(); c.roundRect(x, y, w, h, r); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = 1.2; c.stroke(); } };
  const circ = (x, y, r, fill) => { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI*2); ctx.fillStyle = fill; ctx.fill(); };
  const line = (pts, stroke, lw = 2) => { ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); };

  function drawRooms() {
    rooms.forEach(r => {
      const x = r.col*RW, y = r.row*RH;
      ctx.fillStyle = r.floor; ctx.fillRect(x, y, RW, RH);
      ctx.strokeStyle = '#00000012'; ctx.lineWidth = 1; ctx.beginPath();
      for (let gx = x; gx < x+RW; gx += 44) { ctx.moveTo(gx, y); ctx.lineTo(gx, y+RH); }
      for (let gy = y; gy < y+RH; gy += 44) { ctx.moveTo(x, gy); ctx.lineTo(x+RW, gy); }
      ctx.stroke();
      ctx.fillStyle = '#00000014'; ctx.font = '800 44px Manrope, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(r.name, x+RW/2, y+RH/2+8);
      ctx.font = '11px monospace'; ctx.fillStyle = '#00000040'; ctx.fillText(r.code + ' · ' + r.iso, x+RW/2, y+RH/2+32); ctx.textAlign = 'left';
    });
    walls.forEach(w => rr(w.x, w.y, w.w, w.h, 3, '#8fb0b3'));
  }

  function drawIcon(type, cx, cy) {
    const glow = 0.5 + 0.5*Math.sin(t/12);
    switch (type) {
      case 'reactor': rr(cx-18, cy-22, 36, 40, 10, '#9fb8bf', '#6d8c95'); for (let i = -1; i <= 1; i++) rr(cx+i*9-2, cy-16, 4, 28, 2, '#5f7a84'); break;
      case 'puller': rr(cx-4, cy-26, 8, 26, 3, '#8a9aa6'); rr(cx-18, cy+2, 36, 14, 5, '#e08b4b'); circ(cx, cy-2, 5, '#c2ccd4'); break;
      case 'saw': rr(cx-24, cy-8, 48, 16, 6, '#9aa9b5'); for (let i = -20; i <= 20; i += 8) line([[cx+i, cy-16], [cx+i, cy+16]], '#4e6d7b', 1); break;
      case 'polish': circ(cx, cy, 22, '#7aa6b4'); circ(cx+8, cy-4, 9, '#dde9ed'); break;
      case 'scan': ctx.fillStyle = '#5a8ea0'; ctx.beginPath(); ctx.ellipse(cx, cy+4, 24, 9, 0, 0, Math.PI*2); ctx.fill(); line([[cx-12, cy-22], [cx+10*Math.sin(t/20), cy+4]], '#e5484d', 2); break;
      case 'bench': for (let i = -1; i <= 1; i++) rr(cx+i*17-7, cy-12, 14, 26, 3, ['#9fd6ef','#c7e9ff','#a8e0c8'][i+1], '#6c9aa8'); break;
      case 'furnace': rr(cx-26, cy-10, 52, 20, 10, '#e9a15c', '#b9743a'); for (let i = -18; i <= 18; i += 6) line([[cx+i, cy-7], [cx+i, cy+7]], '#fff3', 2); break;
      case 'lamp': rr(cx-22, cy-14, 44, 28, 5, '#53626b'); for (let i = -15; i <= 15; i += 6) line([[cx+i, cy-10], [cx+i, cy+10]], `rgba(255,${180+60*glow},80,0.9)`, 3); break;
      case 'track': ctx.save(); ctx.translate(cx, cy); ctx.rotate(t/6); ctx.fillStyle = '#6ca1ad'; ctx.beginPath(); ctx.ellipse(0, 0, 22, 22, 0, 0, Math.PI*2); ctx.fill(); ctx.fillStyle = '#d86aa0'; ctx.fillRect(-2, -20, 4, 40); ctx.restore(); break;
      case 'stepper': rr(cx-16, cy-24, 32, 22, 4, '#5f7682'); ctx.fillStyle = '#7f5cff55'; ctx.beginPath(); ctx.moveTo(cx-10, cy-2); ctx.lineTo(cx+10, cy-2); ctx.lineTo(cx+4, cy+16); ctx.lineTo(cx-4, cy+16); ctx.fill(); rr(cx-20, cy+14, 40, 5, 2, '#4a6773'); break;
      case 'scope': rr(cx-3, cy-24, 8, 26, 3, '#4d6670'); rr(cx-16, cy+6, 32, 8, 3, '#6b8791'); circ(cx+1, cy+2, 5, '#9cc'); break;
      case 'plasma': circ(cx, cy, 22, '#6a7c86'); circ(cx, cy, 15, `rgba(170,110,255,${0.4+0.4*glow})`); break;
      case 'implant': rr(cx-28, cy+2, 18, 14, 3, '#5f7682'); ctx.beginPath(); ctx.arc(cx, cy+2, 18, Math.PI, 0); ctx.strokeStyle = '#8f6ad8'; ctx.lineWidth = 6; ctx.stroke(); rr(cx+12, cy+2, 16, 14, 3, '#5f7682'); line([[cx+20, cy+16], [cx+20, cy+22]], '#ff7a59', 3); break;
      case 'sputter': rr(cx-20, cy-20, 40, 8, 2, '#c8cdd4'); for (let i = -12; i <= 12; i += 8) line([[cx+i, cy-10], [cx+i*0.7, cy+12]], `rgba(140,120,255,${glow})`, 2); rr(cx-20, cy+12, 40, 5, 2, '#6c8b97'); break;
      case 'ellips': ctx.fillStyle = '#5a8ea0'; ctx.beginPath(); ctx.ellipse(cx, cy+12, 22, 6, 0, 0, Math.PI*2); ctx.fill(); line([[cx-22, cy-18], [cx, cy+10], [cx+22, cy-18]], '#e5484d', 2); break;
      case 'probe4': ctx.fillStyle = '#5a8ea0'; ctx.beginPath(); ctx.ellipse(cx, cy+10, 22, 7, 0, 0, Math.PI*2); ctx.fill(); for (let i = -9; i <= 9; i += 6) line([[cx+i, cy-16], [cx+i, cy+8]], '#3f5560', 2); break;
      case 'sem': rr(cx-8, cy-26, 16, 34, 6, '#5d6f78'); rr(cx-20, cy+8, 40, 10, 3, '#7d939c'); circ(cx, cy+4, 3, '#9ef'); break;
      case 'prober': ctx.fillStyle = '#5a8ea0'; ctx.beginPath(); ctx.ellipse(cx, cy+4, 24, 12, 0, 0, Math.PI*2); ctx.fill(); rr(cx-14, cy-18, 28, 8, 2, '#3f5560'); for (let i = -8; i <= 8; i += 4) line([[cx+i, cy-10], [cx+i/2, cy]], '#d9c37a', 1); break;
      case 'dicing': ctx.fillStyle = '#4f86c6'; ctx.beginPath(); ctx.ellipse(cx, cy+4, 24, 12, 0, 0, Math.PI*2); ctx.fill(); ctx.save(); ctx.translate(cx+16, cy-12); ctx.rotate(t/4); rr(-8, -8, 16, 16, 8, '#c8cdd4', '#7d8a93'); ctx.restore(); break;
      case 'bonder': rr(cx-24, cy+6, 48, 8, 2, '#c8894f'); rr(cx-8, cy-2, 16, 9, 2, '#53616b'); rr(cx-5, cy-24+6*glow, 10, 14, 3, '#7a8f99'); break;
      case 'wire': rr(cx-24, cy+6, 48, 8, 2, '#c8894f'); rr(cx-8, cy-2, 16, 9, 2, '#53616b'); ctx.strokeStyle = '#e6c35c'; ctx.lineWidth = 1.5; [-1, 1].forEach(s => { ctx.beginPath(); ctx.moveTo(cx+s*5, cy); ctx.quadraticCurveTo(cx+s*14, cy-16, cx+s*20, cy+6); ctx.stroke(); }); break;
      case 'press': rr(cx-22, cy-22, 44, 14, 3, '#6c7a82'); rr(cx-22, cy+8, 44, 14, 3, '#6c7a82'); rr(cx-12, cy-6, 24, 12, 2, '#222b30'); break;
      case 'xray': rr(cx-22, cy-18, 44, 36, 5, '#384850'); circ(cx, cy, 10, '#f5d547'); circ(cx, cy, 3, '#384850'); break;
      case 'tester': rr(cx-22, cy-18, 44, 30, 4, '#0d2233'); line([[cx-16, cy+6], [cx-6, cy+4], [cx, cy-6], [cx+16, cy-10]], '#b6e36a', 2); break;
    }
  }

  function drawMachine(m) {
    const tg = target() === m, ms = steps.filter(s => s.m === m.id), done = ms.every(s => stepIdx[s.id] < progress);
    ctx.save(); ctx.translate(m.x, m.y);
    rr(4, 8, m.w, m.h, 9, '#00000022');
    rr(0, 0, m.w, m.h, 9, done ? '#d9eee2' : '#f6fbf8', done ? '#70b99b' : '#9db9b9');
    rr(8, 8, m.w-16, 15, 4, '#d4e4e2');
    ctx.fillStyle = '#4f727a'; ctx.font = 'bold 8px monospace'; ctx.fillText(m.code, 13, 19);
    rr(12, 28, m.w-24, m.h-46, 5, '#c5dedd', '#89aaa9');
    drawIcon(m.icon, m.w/2, 28 + (m.h-46)/2);
    ctx.fillStyle = done ? '#69b982' : tg ? '#e4b85c' : '#a7b9b8'; ctx.beginPath(); ctx.arc(m.w-15, 15, 3.5, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = '#35596a'; ctx.font = 'bold 8px monospace'; ctx.textAlign = 'center'; ctx.fillText(m.label, m.w/2, m.h-7); ctx.textAlign = 'left';
    if (tg) { ctx.setLineDash([6, 4]); ctx.lineDashOffset = -t/2; rr(-6, -6, m.w+12, m.h+12, 12, null, '#e0a83a'); ctx.lineWidth = 2.5; ctx.stroke(); }
    if (near === m) { ctx.setLineDash([4, 3]); rr(-4, -4, m.w+8, m.h+8, 11, null, '#219f9a'); ctx.lineWidth = 2; ctx.stroke(); }
    ctx.restore();
  }

  function drawPlayer() {
    const {x, y} = player;
    ctx.save(); ctx.globalAlpha = .2; ctx.fillStyle = '#4b7375'; ctx.beginPath(); ctx.ellipse(x, y+12, 12, 5, 0, 0, Math.PI*2); ctx.fill(); ctx.globalAlpha = 1;
    ctx.fillStyle = '#f4fbfb'; ctx.beginPath(); ctx.roundRect(x-9, y-3, 18, 20, 6); ctx.fill(); ctx.strokeStyle = '#8cb8b7'; ctx.lineWidth = 1.2; ctx.stroke(); // bunny suit
    ctx.fillStyle = '#eaf7f4'; ctx.beginPath(); ctx.arc(x, y-9, 10, 0, Math.PI*2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#2a7f91'; ctx.beginPath(); ctx.roundRect(x-7, y-12, 14, 6, 3); ctx.fill(); // visor
    ctx.fillStyle = '#4d6f7c'; ctx.fillRect(x-6, y+15, 4, 5); ctx.fillRect(x+2, y+15, 4, 5);
    ctx.restore();
  }

  function drawGuide() {
    const m = target(); if (!m) return;
    const sx = m.x + m.w/2 - cam.x, sy = m.y + m.h/2 - cam.y;
    if (sx > 0 && sx < W && sy > 0 && sy < H) return;
    const px = player.x - cam.x, py = player.y - cam.y, a = Math.atan2(sy - py, sx - px), pad = 34;
    const k = Math.min(Math.abs((W/2 - pad) / Math.cos(a) || 1e9), Math.abs((H/2 - pad) / Math.sin(a) || 1e9));
    const ax = W/2 + Math.cos(a)*k, ay = H/2 + Math.sin(a)*k;
    ctx.save(); ctx.translate(ax, ay); ctx.rotate(a); ctx.fillStyle = '#e0a83a'; ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(-8, -10); ctx.lineTo(-3, 0); ctx.lineTo(-8, 10); ctx.fill(); ctx.restore();
    ctx.fillStyle = '#071e2bd9'; ctx.font = '9px monospace'; const label = m.label, tw = ctx.measureText(label).width;
    const lx = Math.max(6, Math.min(W - tw - 14, ax - tw/2)), ly = Math.max(16, Math.min(H - 10, ay + (Math.sin(a) > 0 ? -18 : 26)));
    rr(lx-4, ly-11, tw+8, 15, 4, '#071e2bd9'); ctx.fillStyle = '#f3d08a'; ctx.fillText(label, lx, ly);
  }

  function drawMinimap() {
    const mw = 132, s = mw / WW, mh = WH * s, x0 = W - mw - 12, y0 = 44;
    rr(x0-4, y0-4, mw+8, mh+8, 6, '#071e2bcc');
    rooms.forEach(r => { ctx.fillStyle = r.floor; ctx.fillRect(x0 + r.col*RW*s + 1, y0 + r.row*RH*s + 1, RW*s - 2, RH*s - 2); ctx.fillStyle = '#35596a'; ctx.font = 'bold 8px monospace'; ctx.fillText(r.id, x0 + r.col*RW*s + 4, y0 + r.row*RH*s + 10); });
    const m = target(); if (m) { ctx.fillStyle = '#e0a83a'; ctx.fillRect(x0 + (m.x+m.w/2)*s - 3, y0 + (m.y+m.h/2)*s - 3, 6, 6); }
    ctx.fillStyle = '#e5484d'; ctx.beginPath(); ctx.arc(x0 + player.x*s, y0 + player.y*s, 3, 0, Math.PI*2); ctx.fill();
  }

  const hits = (x, y) => [...walls, ...machines].some(r => x+11 > r.x && x-11 < r.x+r.w && y+16 > r.y && y-10 < r.y+r.h);
  function update() {
    let dx = 0, dy = 0;
    if (keys.w || keys.W || keys.ArrowUp) dy--; if (keys.s || keys.S || keys.ArrowDown) dy++;
    if (keys.a || keys.A || keys.ArrowLeft) dx--; if (keys.d || keys.D || keys.ArrowRight) dx++;
    if (dx && dy) { dx *= .707; dy *= .707; }
    const nx = player.x + dx*player.speed, ny = player.y + dy*player.speed;
    if (!hits(nx, player.y)) player.x = nx;
    if (!hits(player.x, ny)) player.y = ny;
    cam.x = W >= WW ? (WW - W)/2 : Math.max(0, Math.min(WW - W, player.x - W/2));
    cam.y = H >= WH ? (WH - H)/2 : Math.max(0, Math.min(WH - H, player.y - H/2));
    near = null; let min = Infinity;
    machines.forEach(m => { const cx = Math.max(m.x, Math.min(player.x, m.x+m.w)), cy = Math.max(m.y, Math.min(player.y, m.y+m.h)), d = Math.hypot(player.x-cx, player.y-cy); if (d < 40 && d < min) { near = m; min = d; } });
    $('prompt').classList.toggle('visible', !!near);
    $('nearby').textContent = near ? near.label + ' · STLAČ E' : 'PRESKÚMAJ FABRIKU';
    const r = roomAt(player.x, player.y); $('roomName').textContent = r.code + ' · ' + r.name; $('roomIso').textContent = '/ ' + r.iso;
  }
  function draw() {
    ctx.clearRect(0, 0, W, H); ctx.fillStyle = '#0d2233'; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.translate(-cam.x, -cam.y); drawRooms(); machines.forEach(drawMachine); drawPlayer(); ctx.restore();
    drawGuide(); drawMinimap();
  }
  function loop() { t++; update(); draw(); requestAnimationFrame(loop); }

  // ---------- wafer cross-section (right panel) ----------
  const C = {pSi:'#6f8fa6', n:'#d9644f', ox:'#a9dcea', poly:'#c98b3b', res:'#e06ca0', ild:'#7fb6c6', al:'#c9d0d8', nit:'#8fd19e'};
  function drawXS() {
    const c = $('xs'); if (!c) return;
    const dpr = Math.min(devicePixelRatio || 1, 2), w = c.clientWidth, h = c.clientHeight, x = c.getContext('2d');
    c.width = Math.round(w*dpr); c.height = Math.round(h*dpr); x.setTransform(dpr,0,0,dpr,0,0);
    const at = id => progress > stepIdx[id], X = f => f*w;
    const box = (a, b, y, hh, fill) => { x.fillStyle = fill; x.fillRect(X(a), y, X(b) - X(a), hh); };
    const label = (txt, xx, yy, col = '#fff') => { x.fillStyle = col; x.font = '9px monospace'; x.textAlign = 'center'; x.fillText(txt, xx, yy); x.textAlign = 'left'; };
    x.fillStyle = '#0b1f2e'; x.fillRect(0, 0, w, h);
    const legend = [];
    if (!at('polish')) { // upstream: material form
      if (at('slice')) { x.fillStyle = '#8aa9bd'; x.beginPath(); x.ellipse(w/2, h/2+10, w*.36, 14, 0, 0, Math.PI*2); x.fill(); label('wafer Ø 300 mm (nerovný po rezaní)', w/2, h-10, '#9fb6c3'); }
      else if (at('cz')) { rr(w*.15, h/2-18, w*.7, 36, 18, '#8aa9bd', null, x); label('monokryštalický ingot p-Si (100)', w/2, h-10, '#9fb6c3'); }
      else if (at('siemens')) { for (let i = 0; i < 5; i++) rr(w*.25 + i*w*.11, h*.25, 10, h*.5, 4, '#9aa7b0', null, x); label('polykryštalický Si 9N', w/2, h-10, '#9fb6c3'); }
      else { x.fillStyle = '#d8c48f'; x.beginPath(); x.moveTo(w*.2, h*.8); x.lineTo(w/2, h*.3); x.lineTo(w*.8, h*.8); x.fill(); label('kremenný piesok SiO₂', w/2, h-10, '#9fb6c3'); }
    } else if (at('dicing')) { // back-end: die & package
      if (at('mold')) { rr(w*.25, h*.3, w*.5, h*.4, 6, '#1d2429', null, x); for (let i = 0; i < 3; i++) { box(.17, .25, h*.36 + i*h*.12, 5, '#c0c6cc'); box(.75, .83, h*.36 + i*h*.12, 5, '#c0c6cc'); } label('CM-01', w/2, h/2+3, '#8b98a0'); legend.push([C.al, 'vývody'], ['#1d2429', 'EMC puzdro']); if (at('finaltest')) label('✓ PASS', w/2, h*.2, '#b6e36a'); }
      else if (at('dieattach')) { box(.15, .85, h*.62, 8, '#c8894f'); box(.4, .6, h*.5, h*.12, '#53616b'); legend.push(['#c8894f', 'leadframe (Cu)'], ['#53616b', 'čip']); if (at('wirebond')) { x.strokeStyle = '#e6c35c'; x.lineWidth = 1.5; [[.43, .2], [.57, .8]].forEach(([a, b]) => { x.beginPath(); x.moveTo(X(a), h*.5); x.quadraticCurveTo((X(a)+X(b))/2, h*.2, X(b), h*.62); x.stroke(); }); legend.push(['#e6c35c', 'Au drôt']); } }
      else { box(.05, .95, h*.66, 6, '#4f86c6'); for (let i = 0; i < 5; i++) box(.08 + i*.18, .08 + i*.18 + .15, h*.5, h*.16, C.pSi); legend.push([C.pSi, 'čipy (die)'], ['#4f86c6', 'dicing fólia']); }
    } else { // front-end cross-section of the NMOS
      const y0 = h*.72, FOX = 14, GOX = 3, POLY = 12, ILD = 42, MET = 9, PASS = 7, RES = 8, top = y0 - ILD;
      box(0, 1, y0, h - y0, C.pSi); legend.push([C.pSi, 'p-Si substrát']);
      if (at('implant')) { const d = at('anneal') ? 13 : 9, e = at('anneal') ? .012 : 0; box(.27-e, .42+e, y0, d, C.n); box(.58-e, .73+e, y0, d, C.n); legend.push([C.n, 'n⁺ source / drain']); }
      if (at('ild')) { box(0, 1, top, ILD, C.ild); legend.push([C.ild, 'ILD (PECVD SiO₂)']); }
      if (at('fieldox')) { at('oxetch') ? (box(0, .25, y0-FOX, FOX, C.ox), box(.75, 1, y0-FOX, FOX, C.ox)) : box(0, 1, y0-FOX, FOX, C.ox); legend.push([C.ox, 'SiO₂ (termický)']); }
      if (at('gateox')) box(.25, .75, y0-GOX, GOX, C.ox);
      if (at('poly')) { if (at('polyetch')) box(.42, .58, y0-GOX-POLY, POLY, C.poly); else { box(.25, .75, y0-GOX-POLY, POLY, C.poly); box(0, .25, y0-FOX-POLY, POLY, C.poly); box(.75, 1, y0-FOX-POLY, POLY, C.poly); } legend.push([C.poly, 'poly-Si hradlo']); }
      const holes = [[.32, .37], [.63, .68]];
      if (at('contactetch')) holes.forEach(([a, b]) => box(a, b, top, ILD, at('sputter') ? C.al : '#0b1f2e'));
      if (at('passiv')) { box(0, 1, top-MET-PASS, MET+PASS, C.nit); legend.push([C.nit, 'Si₃N₄ pasivácia']); }
      if (at('sputter')) { at('metaletch') ? holes.forEach(([a, b]) => box(a-.04, b+.04, top-MET, MET, C.al)) : box(0, 1, top-MET, MET, C.al); legend.push([C.al, 'Al metalizácia']); }
      if (at('passiv')) box(.31, .38, top-MET-PASS, PASS, '#0b1f2e');
      // photoresist masks of the five lithography levels
      let res = null;
      if (at('coat') && !at('expose')) res = [[[0, 1]], y0-FOX];
      else if (at('expose') && !at('strip')) res = [[[0, .25], [.75, 1]], y0-FOX];
      else if (at('litho2') && !at('polyetch')) res = [[[.42, .58]], y0-GOX-POLY];
      else if (at('litho3') && !at('contactetch')) res = [[[0, .32], [.37, .63], [.68, 1]], top];
      else if (at('litho4') && !at('metaletch')) res = [[[.28, .41], [.59, .72]], top-MET];
      if (res) { res[0].forEach(([a, b]) => box(a, b, res[1]-RES, RES, C.res)); legend.push([C.res, 'fotorezist']); }
      if (at('polyetch')) label('G', w/2, y0-GOX-3); if (at('implant')) { label('S', X(.345), y0+9); label('D', X(.655), y0+9); }
    }
    $('xsLegend').innerHTML = legend.map(([col, n]) => `<span><i style="background:${col}"></i>${n}</span>`).join('');
    $('xsCaption').textContent = progress ? 'Po kroku ' + progress + ': ' + steps[progress-1].t : 'Východiskový materiál';
  }

  // ---------- UI ----------
  function buildWorkflow() {
    let ph = '';
    $('workflow').innerHTML = steps.map((s, i) => {
      const head = s.ph !== ph ? `<li class="phase-label">${ph = s.ph}</li>` : '';
      return head + `<li class="workflow-step" data-step="${i}"><span class="step-number">${String(i+1).padStart(2, '0')}</span><span><b>${s.t}</b><small>${machineById[s.m].label} · ${roomById[machineById[s.m].room].code}${s.insp ? ' · INŠPEKCIA' : ''}</small></span><i>○</i></li>`;
    }).join('');
    document.querySelectorAll('.workflow-step').forEach(el => el.onclick = () => { const i = +el.dataset.step; if (i < progress) openStep(i, true); else showToast(i === progress ? 'Choď k zariadeniu ' + machineById[steps[i].m].label + '.' : 'Tento krok ešte nie je odomknutý.'); });
  }
  function updateUI() {
    $('xp').textContent = String(xp).padStart(4, '0'); $('level').textContent = String(1 + Math.floor(progress/6)).padStart(2, '0');
    $('progressText').textContent = progress + ' / ' + N; $('progressBar').style.width = (progress/N*100) + '%';
    document.querySelectorAll('.workflow-step').forEach(el => { const i = +el.dataset.step; el.classList.toggle('done', i < progress); el.classList.toggle('current', i === progress); el.querySelector('i').textContent = i < progress ? '✓' : i === progress ? '●' : '○'; });
    const cur = document.querySelector('.workflow-step.current'), wf = $('workflow'); if (cur) wf.scrollTop = cur.offsetTop - wf.offsetTop - 60;
    const s = current(), m = machineById[s.m], r = roomById[m.room];
    $('phaseName').textContent = progress < N ? s.ph : 'HOTOVO'; $('toolName').textContent = progress < N ? m.code : '—'; $('bayName').textContent = progress < N ? r.code : '—';
    $('processStatus').textContent = progress === N ? 'Completed' : progress ? 'In progress' : 'Waiting';
    $('roomStatus').textContent = progress === N ? 'MISSION COMPLETED' : 'KROK ' + (progress+1) + ' / ' + N;
    $('nextHint').innerHTML = progress < N ? `<b>Ďalší krok ${progress+1}:</b> ${s.t}<br>Choď k <b>${m.label}</b> v ${r.code} (${r.name}).` : '<b>Tranzistor je hotový!</b> Celá výrobná linka je prejdená.';
    drawXS();
  }
  const esc = s => s.replace(/[<>&]/g, ch => ({'<':'&lt;', '>':'&gt;', '&':'&amp;'})[ch]);
  function stepBody(s) {
    return `<p>${esc(s.p)}</p><h3>Kľúčové parametre</h3><ul>${s.par.map(p => `<li>${esc(p)}</li>`).join('')}</ul><h3>Typické chyby a kontrola</h3><p>${esc(s.def)}</p><div class="callout"><b>Prečo je to dôležité?</b><br>${esc(s.why)}</div>`;
  }
  function openModal(kicker, title, html, actions, wide) {
    if (labStop) { labStop(); labStop = null; }
    document.querySelector('.modal-card').classList.toggle('wide', !!wide);
    $('modalKicker').textContent = kicker; $('modalTitle').textContent = title; $('modalContent').innerHTML = html; $('modalActions').innerHTML = '';
    actions.forEach(([label, fn, cls = 'primary-btn']) => { const b = document.createElement('button'); b.className = cls; b.textContent = label; b.onclick = fn; $('modalActions').appendChild(b); });
    $('modal').classList.add('open'); $('modal').setAttribute('aria-hidden', 'false'); $('modalActions').querySelector('button')?.focus();
  }
  function openStep(i, review) {
    const s = steps[i], m = machineById[s.m];
    openModal(`${s.ph} · KROK ${i+1}/${N} · ${m.code}${s.insp ? ' · INŠPEKCIA' : ''}`, s.t, `<p class="en">${s.en}</p>` + stepBody(s),
      review ? [['UKÁŽKA PROCESU ▶', () => showLab(i, true)], ['ZAVRIEŤ', closeModal, 'secondary-btn']] : [['PRAKTICKÁ ÚLOHA ▶', () => showLab(i)], ['Neskôr', closeModal, 'secondary-btn']]);
  }
  function showLab(i, review) {
    const s = steps[i];
    openModal(`PRAKTICKÁ ÚLOHA · ${machineById[s.m].code}`, s.t, '<div id="labHost"></div>',
      [['← Vysvetlenie', () => openStep(i, review), 'secondary-btn'], ...(review ? [] : [['Preskočiť úlohu →', () => showQuiz(i), 'secondary-btn']])], true);
    labStop = window.runLab(s.id, $('labHost'), () => {
      if (review) return;
      labWon.add(i);
      const b = document.createElement('button'); b.className = 'primary-btn'; b.textContent = 'POKRAČOVAŤ NA OTÁZKU (+50 XP) →'; b.onclick = () => showQuiz(i);
      $('modalActions').prepend(b); b.focus();
    });
  }
  function showQuiz(i) {
    const s = steps[i], order = s.a.map((_, n) => n).sort(() => Math.random() - .5);
    openModal('KNOWLEDGE CHECK · ' + machineById[s.m].code, 'Over si vedomosti', `<p>${esc(s.q)}</p><div class="quiz-options">${order.map((n, k) => `<button class="quiz-option" data-answer="${n}">${String.fromCharCode(65+k)}. ${esc(s.a[n])}</button>`).join('')}</div><p id="quizFeedback" aria-live="polite"></p>`,
      [['← Späť k vysvetleniu', () => openStep(i), 'secondary-btn']]);
    const opts = [...document.querySelectorAll('.quiz-option')];
    opts.forEach(btn => btn.onclick = () => {
      const ok = +btn.dataset.answer === s.c; opts.forEach(b => b.disabled = true); btn.classList.add(ok ? 'correct' : 'wrong');
      if (!ok) opts.find(b => +b.dataset.answer === s.c).classList.add('correct');
      $('quizFeedback').textContent = ok ? 'Správne! ' + s.why : 'Nie celkom. Správna odpoveď je zvýraznená – prečítaj si vysvetlenie a skús znova.';
      $('modalActions').innerHTML = ''; const b = document.createElement('button');
      b.className = ok ? 'primary-btn' : 'secondary-btn'; b.textContent = ok ? 'DOKONČIŤ PROCES ✓' : 'SKÚSIŤ ZNOVA'; b.onclick = ok ? () => completeStep(i) : () => openStep(i);
      $('modalActions').appendChild(b); b.focus();
    });
  }
  function completeStep(i) {
    const gain = (steps[i].insp ? 120 : 100) + (labWon.has(i) ? 50 : 0);
    if (i === progress) { progress++; xp += gain; save(); updateUI(); }
    closeModal();
    if (progress === N) openModal('MISSION COMPLETE', 'Tvoj prvý tranzistor je hotový!', `<p>Prešiel si celou linkou – od kremenného piesku cez ${N} technologických a inšpekčných krokov až po zapuzdrený a otestovaný NMOS tranzistor.</p><div class="callout"><b>Pozor na mierku:</b><br>Reálny čip má stovky až tisíce krokov, desiatky masiek a 5–15+ kovových vrstiev. Toto je zjednodušený vzdelávací model.</div>`, [['SPÄŤ DO FABRIKY', closeModal]]);
    else showToast('PROCES DOKONČENÝ · +' + gain + ' XP');
  }
  function closeModal() { if (labStop) { labStop(); labStop = null; } $('modal').classList.remove('open'); $('modal').setAttribute('aria-hidden', 'true'); }
  function showToast(msg) { const el = $('toast'); el.textContent = msg; el.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 2600); }
  function interact() {
    if ($('modal').classList.contains('open')) return;
    if (!near) { showToast('Príď bližšie k technologickému zariadeniu.'); return; }
    if (progress < N && current().m === near.id) { openStep(progress); return; }
    const last = steps.map((s, i) => [s, i]).filter(([s, i]) => s.m === near.id && i < progress).pop();
    if (last) { openStep(last[1], true); return; }
    showToast(progress < N ? `Teraz tu nie je úloha. Ďalší krok: ${machineById[current().m].label} (${roomById[machineById[current().m].room].code}).` : 'Všetko hotové!');
  }

  window.addEventListener('keydown', e => {
    if ($('modal').classList.contains('open')) { if (e.key === 'Escape') closeModal(); return; }
    if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key)) e.preventDefault();
    keys[e.key] = true; if (e.key.toLowerCase() === 'e' && !e.repeat) interact();
  });
  window.addEventListener('keyup', e => keys[e.key] = false);
  window.addEventListener('blur', () => keys = {});
  $('closeModal').onclick = closeModal; $('modal').addEventListener('click', e => { if (e.target === $('modal')) closeModal(); });
  $('resetBtn').onclick = () => { if (!confirm('Reštartovať misiu a zmazať progres?')) return; progress = 0; xp = 0; player.x = RW/2; player.y = RH/2; save(); updateUI(); showToast('Misia bola reštartovaná.'); };
  $('encyclopediaBtn').onclick = () => openModal('TECHNOLOGY GUIDE', 'Technologická trasa', `<p>Prehľad všetkých ${N} krokov. Odomknuté kroky si môžeš znova otvoriť v ľavom paneli.</p><ol class="guide-list">${steps.map((s, i) => `<li class="${i < progress ? 'done' : ''}"><b>${s.t}</b> <small>${s.ph} · ${machineById[s.m].label}${s.insp ? ' · inšpekcia' : ''}</small></li>`).join('')}</ol>`, [['ZAVRIEŤ', closeModal]]);
  $('helpBtn').onclick = () => openModal('GAME CONTROLS', 'Ako hrať', '<p><b>W A S D</b> alebo šípky – pohyb.<br><b>E</b> – interakcia so zariadením.<br><b>ESC</b> – zatvorenie okna.<br>Na mobile použi smerový ovládač a tlačidlo INTERACT.</p><div class="callout">Sleduj oranžovú šípku a minimapu – ukazujú zariadenie pre ďalší krok. Prečítaj si vysvetlenie, vyskúšaj si proces v praktickej úlohe (+50 XP), odpovedz na otázku a sleduj, ako sa mení rez waferom vpravo. Progres sa ukladá v prehliadači.</div>', [['ROZUMIEM', closeModal]]);
  $('mobileInteract').onclick = interact;
  document.querySelectorAll('[data-dir]').forEach(btn => { const k = {up:'w', down:'s', left:'a', right:'d'}[btn.dataset.dir]; btn.addEventListener('pointerdown', e => { e.preventDefault(); keys[k] = true; }); ['pointerup','pointerleave','pointercancel'].forEach(ev => btn.addEventListener(ev, () => keys[k] = false)); });
  window.addEventListener('resize', resize);
  buildWorkflow(); resize(); updateUI(); loop();
})();
