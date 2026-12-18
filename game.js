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
  const player = {x:RW/2, y:RH/2, speed:3.2, dir:'down', walk:0};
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

  // ---------- zariadenia: pôdorys zhora (3/4) podľa reálnych predlôh ----------
  const TOP = '#eef3f4', FRONT = '#c3cfd4', EDGE = '#93aab1', DARK = '#3d4f58', GLASS = '#a9cfd8cc', SCREEN = '#123247';
  const box = (x, y, w, h, d, top = TOP, front = FRONT) => { rr(x, y + d, w, h - d, 5, front, EDGE); rr(x, y, w, h - d, 5, top, EDGE); };
  const screen = (x, y, w, h) => { rr(x, y, w, h, 2, SCREEN, '#5d7581'); line([[x + 3, y + h - 4], [x + w * .4, y + h * .5], [x + w * .7, y + h * .6], [x + w - 3, y + 4]], '#5fd3c0', 1); };
  const port = (x, y) => { rr(x, y, 24, 16, 2, '#d6dde0', EDGE); rr(x + 3, y + 2, 18, 11, 3, '#8d9aa3'); };
  const steel = (x, y, r) => { const gr = ctx.createRadialGradient(x - r * .35, y - r * .35, r * .1, x, y, r); gr.addColorStop(0, '#f4f7f8'); gr.addColorStop(1, '#8fa3ad'); circ(x, y, r, gr); ctx.strokeStyle = '#6f858f'; ctx.lineWidth = 1.2; ctx.stroke(); };
  const glow = (a = 1) => `rgba(170,110,255,${(0.35 + 0.25 * Math.sin(t / 8)) * a})`;
  const SIZE = {reactor:[140, 130], puller:[120, 165], saw:[150, 110], polish:[150, 130], scan:[130, 110], bench:[155, 95], furnace:[150, 100], lamp:[120, 100],
    track:[155, 110], stepper:[150, 160], scope:[110, 90], cluster:[150, 130], pvd:[150, 130], asher:[110, 100], implant:[300, 140], ellips:[110, 95], probe4:[100, 90],
    sem:[130, 130], prober:[130, 110], dicing:[130, 110], bonder:[130, 105], wire:[130, 105], press:[140, 130], xray:[120, 110], tester:[140, 110]};
  function cluster(w, h, act, chamber) {
    box(0, 0, w, h, 12); const cx = w / 2, cy = 50;
    [[-48, -8], [-26, -30], [26, -30], [48, -8]].forEach(([dx, dy]) => { line([[cx, cy], [cx + dx, cy + dy]], '#9aa8ae', 8); steel(cx + dx, cy + dy, 17); circ(cx + dx, cy + dy, 9, chamber); if (act) circ(cx + dx, cy + dy, 9, glow()); });
    ctx.beginPath(); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; ctx.lineTo(cx + Math.cos(a) * 22, cy + Math.sin(a) * 22); } ctx.closePath(); ctx.fillStyle = '#b9c6cc'; ctx.fill(); ctx.strokeStyle = '#6f858f'; ctx.stroke();
    rr(cx - 26, 74, 22, 16, 2, '#b9c6cc', EDGE); rr(cx + 4, 74, 22, 16, 2, '#b9c6cc', EDGE); port(14, h - 34); port(w - 38, h - 34);
  }
  const MR = {
    reactor(w, h, act) { box(0, 0, w, h, 10); line([[0, 58], [24, 58]], '#9aa8ae', 5); line([[w - 24, 58], [w, 58]], '#9aa8ae', 5); circ(70, 58, 50, '#b9c6cc'); for (let k = 0; k < 16; k++) circ(70 + Math.cos(k * .39) * 47, 58 + Math.sin(k * .39) * 47, 1.6, '#6f858f'); steel(70, 58, 42); circ(56, 44, 5, act ? '#ffb26b' : '#d9a06b'); screen(w - 38, h - 36, 30, 20); },
    puller(w, h, act) { box(8, 8, w - 16, 112, 8, '#dfe6e9'); box(0, 112, w, 53, 10); screen(10, 120, 36, 22); rr(54, 34, 12, 34, 3, '#9aa8ae'); steel(60, 82, 40); circ(60, 82, 30, null, '#6f858f'); circ(42, 70, 5, act ? '#ffb26b' : '#d9a06b'); steel(60, 28, 17); rr(54, 2, 12, 10, 2, DARK); },
    saw(w, h, act) { box(0, 0, w, h, 12); rr(12, 10, w - 24, 62, 4, GLASS, '#6f858f'); rr(20, 18, w - 40, 12, 6, '#7f8f99'); rr(20, 52, w - 40, 12, 6, '#7f8f99'); for (let x = 26; x < w - 26; x += 5) line([[x, 30], [x, 52]], '#e2e6ea', .8); if (act) rr(60, 34, 30, 14, 5, '#8aa9bd'); screen(w - 42, h - 36, 32, 20); },
    polish(w, h, act) { box(0, 0, w, h, 12); [[42, 46], [108, 46]].forEach(([x, y], k) => { circ(x, y, 32, '#4d7f95'); circ(x, y, 32, null, '#365d6e'); const a = t / 20 + k; circ(x + Math.cos(a) * 12, y + Math.sin(a) * 12, 13, '#dfe6e9', '#7f8f99'); }); line([[75, 8], [52, 34]], '#9aa8ae', 3); circ(52, 34, 3, '#f3d08a'); port(16, h - 36); port(w - 40, h - 36); },
    scan(w, h) { box(0, 0, w, h, 12); circ(65, 40, 30, '#2d3b42'); circ(65, 40, 24, '#5a8ea0'); line([[65, 40], [65 + Math.cos(t / 20) * 24, 40 + Math.sin(t / 20) * 24]], '#e5484d', 1.5); port(18, h - 36); port(w - 42, h - 36); },
    bench(w, h, act) { box(0, 0, w, h, 10); rr(6, 6, w - 12, 8, 2, '#55666f'); ['#9fd6ef', '#c7e9ff', '#a8e0c8', '#c7e9ff', '#dff3ff'].forEach((c, i) => { rr(9 + i * 28.5, 18, 24, 44, 3, c, '#6c9aa8'); if (act && i < 4) circ(16 + i * 28.5 + (t * .7 + i * 5) % 12, 50 - (t + i * 9) % 26, 1.5, '#fff'); }); line([[8, 70], [w - 8, 70]], '#9aa8ae', 2); rr(10 + (t * .3) % (w - 40), 64, 18, 12, 2, '#d6dde0', EDGE); },
    furnace(w, h, act) { box(0, 0, w, h, 10); rr(4, 8, 18, 70, 3, '#d6dde0', EDGE); for (let i = 0; i < 3; i++) { const y = 10 + i * 23, g = ctx.createLinearGradient(30, 0, w - 8, 0); g.addColorStop(0, '#d7c2ae'); g.addColorStop(.5, act ? '#f0915a' : '#e4a77c'); g.addColorStop(1, '#d7c2ae'); rr(30, y, w - 40, 17, 6, g, '#a58262'); for (let k = 1; k < 4; k++) line([[30 + k * (w - 40) / 4, y], [30 + k * (w - 40) / 4, y + 17]], '#00000022', 1); circ(26, y + 8.5, 7, '#e9f3f5', '#8fb7c0'); } },
    lamp(w, h, act) { box(0, 0, w, h, 10); rr(12, 10, 64, 58, 6, '#55666f'); for (let k = 0; k < 7; k++) line([[18 + k * 9, 16], [18 + k * 9, 62]], act ? `rgba(255,${190 + 50 * Math.sin(t / 6)},90,.95)` : '#c9a26a', 3); rr(82, 18, 28, 42, 3, '#b9c6cc', EDGE); screen(82, 66, 28, 16); },
    track(w, h, act) { box(0, 0, w, h, 12); rr(6, 12, 20, 66, 3, '#d6dde0', EDGE); rr(30, 40, w - 36, 8, 3, '#c9d3d8'); rr(34 + (Math.sin(t / 30) * .5 + .5) * (w - 60), 36, 16, 16, 3, DARK);
      [50, 86, 122].forEach((x, k) => { if (k < 2) { circ(x, 22, 13, '#d7dee1', '#7f8f99'); ctx.save(); ctx.translate(x, 22); ctx.rotate(act ? t / 3 : 0); circ(0, 0, 9, '#5a8ea0'); rr(-1, -9, 2, 18, 1, '#e06ca0'); ctx.restore(); } else rr(x - 11, 10, 22, 22, 3, '#c97b5b'); rr(x - 11, 56, 22, 18, 3, '#c97b5b'); }); },
    stepper(w, h, act) { box(0, 0, w, h, 14); rr(10, 10, 30, 44, 3, '#d6dde0', EDGE); rr(w - 40, 10, 30, 44, 3, '#d6dde0', EDGE); steel(75, 66, 36); [26, 17, 9].forEach((r, k) => circ(75, 66, r, ['#4b5d66', '#3a4a52', act ? '#9b7bff' : '#2d3b42'][k])); rr(12, h - 46, w - 24, 26, 3, '#d6dde0', EDGE); port(22, h - 43); port(w - 46, h - 43); },
    scope(w, h) { box(0, 26, w, h - 26, 8, '#d9dde0', '#aab5ba'); rr(14, 34, 42, 34, 4, '#eef3f4', EDGE); circ(35, 54, 11, '#5a8ea0'); circ(31, 38, 4, DARK); circ(40, 38, 4, DARK); screen(66, 34, 34, 24); },
    cluster(w, h, act) { cluster(w, h, act, '#6a7c86'); },
    pvd(w, h, act) { cluster(w, h, act, '#c9d0d8'); },
    asher(w, h, act) { box(0, 0, w, h, 10); steel(40, 40, 26); circ(40, 40, 15, '#6a7c86'); if (act) circ(40, 40, 15, glow()); rr(74, 18, 28, 40, 3, '#b9c6cc', EDGE); screen(74, 64, 28, 16); },
    implant(w, h, act) { box(0, 20, w, h - 20, 12); rr(10, 42, 44, 44, 4, '#5f7682'); rr(16, 50, 14, 10, 2, '#f3c35c'); ctx.beginPath(); ctx.arc(54, 104, 40, -Math.PI / 2, 0); ctx.strokeStyle = '#8f6ad8'; ctx.lineWidth = 18; ctx.stroke();
      rr(94, 92, 70, 10, 4, '#9aa8ae'); rr(164, 78, 54, 38, 4, '#c0c8cc', EDGE); for (let k = 0; k < 6; k++) line([[170 + k * 8, 80], [170 + k * 8, 114]], '#7f8f99', 2); steel(252, 82, 34); ctx.save(); ctx.translate(252, 82); ctx.rotate(act ? t / 10 : 0); for (let k = 0; k < 8; k++) circ(Math.cos(k * .785) * 22, Math.sin(k * .785) * 22, 6, '#5a8ea0'); ctx.restore();
      if (act) { ctx.setLineDash([5, 5]); ctx.lineDashOffset = -t; line([[54, 64], [94, 97], [218, 97], [230, 90]], '#ff7a59', 2); ctx.setLineDash([]); } port(w - 34, 22); },
    ellips(w, h) { box(0, 0, w, h, 10); circ(55, 50, 20, '#5a8ea0'); line([[14, 18], [46, 44]], DARK, 6); line([[96, 18], [64, 44]], DARK, 6); rr(6, 10, 16, 14, 2, DARK); rr(88, 10, 16, 14, 2, DARK); line([[22, 22], [55, 48], [88, 22]], '#e5484d', 1); },
    probe4(w, h) { box(0, 0, w, h, 10); circ(50, 46, 24, '#5a8ea0'); rr(38, 16, 24, 22, 3, '#5f7682'); for (let k = 0; k < 4; k++) circ(43 + k * 5, 34, 1.5, '#f3d08a'); },
    sem(w, h, act) { box(0, 0, w, h, 12); rr(18, 12, 94, 72, 5, '#b9c6cc', EDGE); [30, 22, 14, 6].forEach((r, k) => circ(65, 46, r, ['#6f858f', '#4b5d66', '#3a4a52', act ? '#9ef' : '#2d3b42'][k])); port(18, h - 36); port(w - 42, h - 36); },
    prober(w, h) { box(0, 0, w, h, 12); rr(18, 10, 94, 62, 5, '#7f8f99'); circ(65, 41, 24, '#2f6b45'); circ(65, 41, 24, null, '#c8a85c'); circ(65, 41, 9, '#5a8ea0'); rr(6, 78, 32, 18, 2, '#d6dde0', EDGE); screen(w - 50, 78, 42, 18); },
    dicing(w, h, act) { box(0, 0, w, h, 12); rr(10, 10, w - 20, 64, 4, GLASS, '#6f858f'); circ(54, 42, 27, '#9aa7b0'); circ(54, 42, 23, '#4f86c6'); circ(54, 42, 17, '#7f97a6'); for (let k = -12; k <= 12; k += 6) { line([[54 + k, 28], [54 + k, 56]], '#4c6673', .8); line([[40, 42 + k], [68, 42 + k]], '#4c6673', .8); }
      rr(88, 28, 28, 14, 3, '#7d8a93'); ctx.save(); ctx.translate(88, 35); ctx.rotate(act ? t / 2 : 0); circ(0, 0, 9, '#d9dde2', '#7d8a93'); line([[-9, 0], [9, 0]], '#7d8a93', 1); ctx.restore(); screen(w - 44, h - 34, 34, 20); },
    bonder(w, h, act) { box(0, 0, w, h, 12); rr(6, 12, 18, 54, 2, '#8d9aa3'); rr(w - 24, 12, 18, 54, 2, '#8d9aa3'); rr(24, 34, w - 48, 10, 2, '#c8894f'); const x = 52 + (act ? Math.sin(t / 15) * 18 : 0); rr(x, 14, 26, 22, 3, DARK); circ(x + 13, 25, 4, '#9ef'); screen(44, 60, 42, 26); },
    wire(w, h, act) { MR.bonder(w, h, act); for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(40 + k * 14, 36); ctx.quadraticCurveTo(46 + k * 14, 28, 52 + k * 14, 40); ctx.strokeStyle = '#e6c35c'; ctx.lineWidth = 1; ctx.stroke(); } },
    press(w, h, act) { box(0, 0, w, h, 14, '#c9d0d4', '#9aa8ae'); rr(16, 12, w - 32, 82, 4, '#7f8f99'); [[22, 18], [w - 22, 18], [22, 88], [w - 22, 88]].forEach(([x, y]) => steel(x, y, 9)); rr(42, 34, w - 84, 38, 3, '#3d4f58'); if (act) rr(46, 38, (w - 92) * ((t % 120) / 120), 30, 2, '#1d2429'); rr(10, h - 28, w - 20, 10, 3, '#d6dde0', EDGE); },
    xray(w, h, act) { box(0, 0, w, h, 12, '#6a767c', '#4a555b'); rr(14, 12, 54, 36, 4, act ? '#3e5a66' : '#2d3b42'); circ(92, 30, 13, '#f5d547'); for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(92, 30); ctx.arc(92, 30, 11, k * 2.094 - .5, k * 2.094 + .5); ctx.fillStyle = '#1d2429'; ctx.fill(); } circ(92, 30, 3, '#1d2429'); screen(14, 56, 54, 26); },
    tester(w, h) { box(0, 0, w, h, 10); rr(22, 4, 96, 54, 12, '#2d3b42', '#1d2429'); rr(34, 10, 72, 10, 3, '#4b5d66'); rr(10, h - 34, 54, 20, 2, '#1d2429'); for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) rr(14 + i * 8, h - 31 + j * 8, 6, 6, 1, '#3d4a52'); screen(w - 54, h - 38, 44, 26); }
  };
  machines.forEach(m => { [m.w, m.h] = SIZE[m.icon] || [MW, MH]; });

  function drawMachine(m) {
    const tg = target() === m, done = steps.filter(s => s.m === m.id).every(s => stepIdx[s.id] < progress), act = tg || near === m;
    ctx.save(); ctx.translate(m.x, m.y);
    rr(5, 9, m.w, m.h, 8, '#00000024');
    (MR[m.icon] || ((w, h) => box(0, 0, w, h, 10)))(m.w, m.h, act);
    // signálny stĺpik (zelená = hotové, oranžová = ďalší krok)
    rr(m.w - 12, -6, 6, 12, 2, '#55666f'); circ(m.w - 9, -6, 4.5, done ? '#69b982' : tg ? (t % 40 < 20 ? '#f3b33d' : '#ffd98a') : '#a7b9b8', '#33444c');
    ctx.fillStyle = '#35596a'; ctx.font = 'bold 8px monospace'; ctx.textAlign = 'center'; ctx.fillText(m.label + '  ·  ' + m.code, m.w / 2, m.h + 12); ctx.textAlign = 'left';
    if (tg) { ctx.setLineDash([6, 4]); ctx.lineDashOffset = -t / 2; rr(-7, -10, m.w + 14, m.h + 27, 12, null, '#e0a83a'); ctx.lineWidth = 2.5; ctx.stroke(); }
    if (near === m) { ctx.setLineDash([4, 3]); rr(-4, -7, m.w + 8, m.h + 21, 11, null, '#219f9a'); ctx.lineWidth = 2; ctx.stroke(); }
    ctx.restore();
  }

  // ---------- postava v kombinéze, animácia chôdze, prenášaný materiál ----------
  const ITEMS = {poly:'POLY-Si TYČE', ingot:'INGOT', box:'WAFERY V BOXE', frame:'WAFER NA DICING RÁME', mag:'ZÁSOBNÍK LEADFRAMOV', tray:'ZÁSOBNÍK ČIPOV'};
  function carried() {
    const at = id => progress > stepIdx[id];
    return at('mold') ? 'tray' : at('dieattach') ? 'mag' : at('dicing') ? 'frame' : at('slice') ? 'box' : at('cz') ? 'ingot' : at('siemens') ? 'poly' : null;
  }
  function drawItem(kind, cx, cy) {
    switch (kind) {
      case 'poly': for (let i = 0; i < 3; i++) rr(cx - 9 + i * 6, cy - 8, 5, 16, 2, '#a7b4bc', '#6f8394'); break;
      case 'ingot': rr(cx - 14, cy - 5, 28, 11, 5, '#a9bdcc', '#6f8394'); ctx.beginPath(); ctx.moveTo(cx - 14, cy - 3); ctx.lineTo(cx - 19, cy + .5); ctx.lineTo(cx - 14, cy + 4); ctx.fillStyle = '#8fa3b3'; ctx.fill(); line([[cx - 10, cy - 2], [cx + 10, cy - 2]], '#ffffff99', 1.5); break;
      case 'box': rr(cx - 12, cy - 9, 24, 18, 3, '#f2f8f9d9', '#ffffff'); for (let i = 0; i < 7; i++) line([[cx - 8 + i * 2.7, cy - 5], [cx - 8 + i * 2.7, cy + 6]], '#2f3539', 1.4); rr(cx - 12, cy - 9, 24, 4, 2, '#ffffffcc'); rr(cx - 12, cy - 9, 24, 18, 3, null, '#b9cfd5'); break;
      case 'frame': rr(cx - 12, cy - 11, 24, 22, 3, '#9aa7b0'); circ(cx, cy, 10, '#4f86c6'); circ(cx, cy, 7, '#7f97a6'); line([[cx - 7, cy], [cx + 7, cy]], '#4c6673', .8); line([[cx, cy - 7], [cx, cy + 7]], '#4c6673', .8); break;
      case 'mag': rr(cx - 11, cy - 9, 22, 18, 2, '#8d9aa3', '#5f7682'); for (let i = 0; i < 4; i++) line([[cx - 8, cy - 5 + i * 3.5], [cx + 8, cy - 5 + i * 3.5]], '#c8894f', 1.5); break;
      case 'tray': rr(cx - 13, cy - 8, 26, 16, 2, '#1d2429', '#3d4a52'); for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) rr(cx - 11 + i * 4.6, cy - 6 + j * 4.6, 3.5, 3.5, .5, progress >= N ? '#4f7a3a' : '#3d4a52'); break;
    }
  }
  function drawPlayer() {
    const {x, y, dir} = player, ph = Math.sin(player.walk), sw = ph * 3, bob = Math.abs(ph) * 1.4, item = carried();
    const side = dir === 'left' || dir === 'right', fx = dir === 'left' ? -1 : 1, by = y - bob;
    ctx.save(); ctx.globalAlpha = .22; ctx.fillStyle = '#2f4b4f'; ctx.beginPath(); ctx.ellipse(x, y + 19, 11, 4, 0, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
    if (side) { rr(x - 5 + sw, y + 9, 7, 11, 3, '#5f8796'); rr(x - 2 - sw, y + 9, 7, 11, 3, '#4d7383'); }
    else { rr(x - 7, y + 9 + sw * .6, 6, 11, 3, '#5f8796'); rr(x + 1, y + 9 - sw * .6, 6, 11, 3, '#5f8796'); }
    if (item && dir === 'up') drawItem(item, x, by - 2);
    rr(x - 9, by - 4, 18, 17, 6, '#f6fbfb', '#9bbcbc'); line([[x, by - 2], [x, by + 11]], '#d4e3e3', 1); // kombinéza so zipsom
    const arm = (ax, ay) => rr(ax - 2.5, ay, 5, 10, 2.5, '#eef6f6', '#9bbcbc');
    if (item) { if (side) arm(x + fx * 7, by - 1); else { arm(x - 10, by - 1); arm(x + 10, by - 1); } }
    else if (side) arm(x - 2 + sw * .8, by - 2); else { arm(x - 11, by - 2 - sw * .6); arm(x + 11, by - 2 + sw * .6); }
    circ(x, by - 12, 9.5, '#f2f9f9', '#9bbcbc'); // kapucňa
    if (dir === 'down') rr(x - 6.5, by - 14, 13, 6, 3, '#2a7f91');
    else if (side) rr(x + (fx > 0 ? 0 : -7.5), by - 14, 7.5, 6, 3, '#2a7f91');
    else line([[x - 5, by - 16], [x + 5, by - 16]], '#d4e3e3', 1);
    if (item && dir !== 'up') drawItem(item, side ? x + fx * 11 : x, side ? by + 3 : by + 5);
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
    const moved = Math.abs(player.x - nx) < .01 && dx || Math.abs(player.y - ny) < .01 && dy;
    if (dx || dy) player.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
    player.walk = moved ? player.walk + 0.28 : 0;
    cam.x = W >= WW ? (WW - W)/2 : Math.max(0, Math.min(WW - W, player.x - W/2));
    cam.y = H >= WH ? (WH - H)/2 : Math.max(0, Math.min(WH - H, player.y - H/2));
    near = null; let min = Infinity;
    machines.forEach(m => { const cx = Math.max(m.x, Math.min(player.x, m.x+m.w)), cy = Math.max(m.y, Math.min(player.y, m.y+m.h)), d = Math.hypot(player.x-cx, player.y-cy); if (d < 40 && d < min) { near = m; min = d; } });
    $('prompt').classList.toggle('visible', !!near);
    const it = carried(); $('nearby').textContent = near ? near.label + ' · STLAČ E' : it ? 'NESIEŠ: ' + ITEMS[it] : 'PRESKÚMAJ FABRIKU';
    const r = roomAt(player.x, player.y); $('roomName').textContent = r.code + ' · ' + r.name; $('roomIso').textContent = '/ ' + r.iso;
  }
  function draw() {
    ctx.clearRect(0, 0, W, H); ctx.fillStyle = '#0d2233'; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.translate(-cam.x, -cam.y); drawRooms();
    const behind = m => m.y + m.h <= player.y + 16;
    machines.filter(behind).forEach(drawMachine); drawPlayer(); machines.filter(m => !behind(m)).forEach(drawMachine); ctx.restore();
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
