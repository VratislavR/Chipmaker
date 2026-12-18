// © 2026 Ing. Vratislav Režo, PhD. Všetky práva vyhradené. CHIPMAKER – From Wafer to Chip.
// CHIPMAKER – interaktívne praktické úlohy ku každému technologickému kroku.
// Každá úloha: hint, voliteľne slider / hold / buttons, init, tick (60 Hz), draw, down/move/up (myš, dotyk), key (šípky).
// Zjednodušené vzdelávacie modely – čísla sú orientačné, nie výrobný recept.
(function (root) {
  const W = 520, H = 260;
  const C = {pSi:'#6f8fa6', n:'#d9644f', ox:'#a9dcea', poly:'#c98b3b', res:'#e06ca0', ild:'#7fb6c6', al:'#c9d0d8', nit:'#8fd19e',
    bg:'#0b1f2e', ink:'#d7e7ee', mut:'#7f9aab', ok:'#b6e36a', bad:'#ff7a6b', warn:'#f3c35c'};
  let g; // aktuálny 2D kontext
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rnd = (a, b) => a + Math.random() * (b - a);
  const num = (v, d = 0) => v.toLocaleString('sk-SK', {minimumFractionDigits:d, maximumFractionDigits:d});
  function rr(x, y, w, h, r, f, s, lw = 1.5) { g.beginPath(); g.roundRect(x, y, w, h, r); if (f) { g.fillStyle = f; g.fill(); } if (s) { g.strokeStyle = s; g.lineWidth = lw; g.stroke(); } }
  function circ(x, y, r, f, s) { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, Math.PI * 2); if (f) { g.fillStyle = f; g.fill(); } if (s) { g.strokeStyle = s; g.lineWidth = 1.5; g.stroke(); } }
  function ell(x, y, rx, ry, f) { g.beginPath(); g.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), 0, 0, Math.PI * 2); g.fillStyle = f; g.fill(); }
  function line(pts, s, lw = 2) { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.strokeStyle = s; g.lineWidth = lw; g.stroke(); }
  function txt(t, x, y, c = C.ink, sz = 10, al = 'left') { g.fillStyle = c; g.font = sz + 'px "DM Mono", monospace'; g.textAlign = al; g.fillText(t, x, y); g.textAlign = 'left'; }
  function panel() { rr(344, 8, 168, H - 16, 8, '#0f2a3b'); }
  function meter(y, label, val, min, max, lo, hi, unit, d = 0) {
    const x = 352, w = 150, f = v => x + clamp((v - min) / (max - min), 0, 1) * w, ok = val >= lo && val <= hi;
    txt(label, x, y - 6, C.mut, 9); rr(x, y, w, 7, 3, '#1b3a4d'); g.fillStyle = '#2f6b45'; g.fillRect(f(lo), y, Math.max(3, f(hi) - f(lo)), 7);
    circ(f(val), y + 3.5, 5, ok ? C.ok : C.warn); txt(num(val, d) + ' ' + unit, x + w, y - 6, ok ? C.ok : C.ink, 10, 'right');
  }
  const win = (s, m) => { s.win = true; s.msg = m; };
  const fail = (s, m) => { s.fail = m; };
  const LABS = {};

  // ---------- UPSTREAM ----------
  LABS.siemens = {
    hint:'Nastav teplotu kremíkových tyčí a drž PRIVÁDZAŤ PLYN. SiHCl₃ sa s H₂ na horúcich tyčiach rozkladá a kremík na nich narastá. Narasti tyče na priemer 150 mm.',
    slider:{label:'Teplota tyčí', min:700, max:1400, step:10, value:800, unit:'°C'}, hold:'PRIVÁDZAŤ PLYN',
    init(s) { s.d = 10; },
    tick(s) {
      if (!s.hold) return;
      if (s.v > 1300) return fail(s, 'Nad ~1 300 °C sa tyče blížia k bodu topenia kremíka (1 414 °C) – proces je nestabilný. Zníž teplotu.');
      s.d += s.v < 1000 ? 0.01 : 0.35 * (s.v - 950) / 150;
      s.msg = s.v < 1000 ? 'Pri nízkej teplote sa SiHCl₃ takmer nerozkladá – rast je veľmi pomalý.' : 'Kremík narastá na tyčiach, HCl odchádza s plynmi.';
      if (s.d >= 150) win(s, 'Tyče majú ~150 mm. Polykryštalický kremík 9N je pripravený.');
    },
    draw(s) {
      rr(40, 14, 280, 232, 80, '#16384a', '#3d6577');
      const hot = s.hold ? clamp((s.v - 900) / 300, 0, 1) : 0;
      for (let i = 0; i < 4; i++) { const w = 4 + s.d / 12; rr(95 + i * 55 - w / 2, 60, w, 170, w / 2, `rgb(${150 + 100 * hot},${155 + 40 * hot},${165 - 60 * hot})`); }
      if (s.hold) for (let k = 0; k < 14; k++) circ(60 + ((k * 53 + s.t * 1.7) % 240), 240 - ((k * 37 + s.t * 2) % 180), 2, '#9fd6ef');
      panel(); meter(40, 'Teplota tyčí', s.v, 700, 1400, 1050, 1200, '°C'); meter(90, 'Priemer tyčí', s.d, 0, 160, 150, 160, 'mm');
      txt('SiHCl₃ + H₂ → Si + 3 HCl', 352, 140, C.ink, 9); txt('čistota 9N = 99,9999999 %', 352, 158, C.mut, 9);
    }
  };

  const czDia = v => 300 * Math.sqrt(60 / v);
  LABS.cz = {
    hint:'Zárodok je ponorený do taveniny. Nastav rýchlosť ťahania a drž ŤAHAŤ. Priemer ingotu musí zostať 300 ± 20 mm: rýchle ťahanie ingot zužuje, pomalé ho rozširuje.',
    slider:{label:'Rýchlosť ťahania', min:5, max:150, step:1, value:20, unit:'mm/h'}, hold:'ŤAHAŤ',
    init(s) { s.L = 0; s.hist = []; s.bad = 0; },
    tick(s) {
      if (!s.hold) return;
      const d = czDia(s.v); s.L += 0.003; if (s.t % 3 === 0) s.hist.push(d);
      if (d < 280 || d > 320) { s.bad++; s.msg = d < 280 ? 'Ingot sa zužuje – spomaľ ťahanie!' : 'Ingot sa rozširuje – zrýchli ťahanie!'; }
      else { s.bad = Math.max(0, s.bad - 2); s.msg = 'Kryštál rastie stabilne, zárodok a téglik rotujú v protismere.'; }
      if (s.bad > 90) return fail(s, d < 280 ? 'Ingot sa príliš zúžil a odtrhol od taveniny.' : 'Priemer nekontrolovane narástol – vznikli dislokácie a kryštál stratil monokryštalickú štruktúru.');
      if (s.L >= 1) win(s, 'Monokryštalický ingot p-Si (100) je vytiahnutý.');
    },
    draw(s) {
      rr(60, 200, 220, 50, 12, '#e08b4b'); rr(70, 204, 200, 20, 6, '#ffb26b');
      const top = 200 - s.L * 170, n = s.hist.length;
      line([[170, 8], [170, top - 10]], '#8a9aa6', 2); rr(166, top - 12, 8, 12, 2, '#c2ccd4');
      s.hist.forEach((d, i) => { const w = d * 0.25; g.fillStyle = (i + Math.floor(s.t / 4)) % 6 < 3 ? '#a9bdcc' : '#9bb0bf'; g.fillRect(170 - w / 2, top + i / n * (200 - top), w, (200 - top) / n + 1); });
      panel(); meter(40, 'Rýchlosť ťahania', s.v, 5, 150, 53, 68, 'mm/h'); meter(90, 'Priemer ingotu', czDia(s.v), 150, 550, 280, 320, 'mm'); meter(140, 'Dĺžka ingotu', s.L * 100, 0, 100, 100, 100, '%');
      txt('tavenina Si 1 414 °C', 352, 190, C.mut, 9); txt('dopant: bór (p-typ)', 352, 206, C.mut, 9);
    }
  };

  LABS.slice = {
    hint:'Ingot klesá do siete drôtov s diamantovým abrazívom. Nastav posuv a drž REZAŤ. Príliš rýchly posuv preťaží drôt.',
    slider:{label:'Posuv ingotu', min:0.1, max:2, step:0.05, value:1.5, unit:'mm/min', d:2}, hold:'REZAŤ',
    init(s) { s.cut = 0; s.load = 0; },
    tick(s) {
      if (!s.hold) { s.load = Math.max(0, s.load - 0.01); return; }
      s.cut += s.v * 0.0015; s.load = clamp(s.load + (s.v - 0.9) * 0.01, 0, 2);
      s.msg = s.v > 0.9 ? 'Drôt je preťažený – zníž posuv!' : s.v < 0.3 ? 'Bezpečné, ale veľmi pomalé rezanie.' : 'Rez prebieha, suspenzia chladí a odvádza kremík.';
      if (s.load > 1) return fail(s, 'Drôt sa pretrhol a na waferoch vznikli mikrotrhliny. Zníž posuv.');
      if (s.cut >= 1) win(s, 'Ingot je rozrezaný na wafery. Strata materiálu rezom býva až ~30 %.');
    },
    draw(s) {
      rr(50, 60 + Math.min(1, s.cut) * 90, 260, 90, 10, '#8aa9bd');
      for (let x = 62; x < 300; x += 12) { g.fillStyle = C.bg; g.fillRect(x - 1.5, 150, 3, Math.min(1, s.cut) * 90); circ(x, 150, 2.2, '#d9e2e8'); }
      if (s.hold) for (let k = 0; k < 16; k++) circ(60 + (k * 29 + s.t) % 250, 155 + ((k * 13 + s.t * 2) % 90), 1.5, '#c9b37a');
      panel(); meter(40, 'Posuv', s.v, 0.1, 2, 0.3, 0.9, 'mm/min', 2); meter(90, 'Zaťaženie drôtu', s.load * 100, 0, 100, 0, 60, '%'); meter(140, 'Hĺbka rezu', s.cut * 100, 0, 100, 100, 100, '%');
    }
  };

  LABS.polish = {
    hint:'Wafer je pritlačený na rotujúcu leštiacu podložku so suspenziou. Nastav prítlak a drž LEŠTIŤ, kým drsnosť neklesne pod 0,5 nm.',
    slider:{label:'Prítlak', min:1, max:10, step:0.5, value:2, unit:'psi', d:1}, hold:'LEŠTIŤ',
    init(s) { s.rough = 40; s.scr = 0; s.a = 0; s.prof = Array.from({length:70}, () => rnd(-1, 1)); },
    tick(s) {
      if (!s.hold) return;
      s.a += 0.08; s.rough = Math.max(0.3, s.rough * (1 - 0.0035 * s.v));
      if (s.v > 6) { s.scr += (s.v - 6) * 0.004; s.msg = 'Príliš veľký prítlak – hrozia škrabance!'; }
      else s.msg = s.v < 2.5 ? 'Malý prítlak – leštenie je pomalé.' : 'CMP: chémia zmäkčí povrch, abrazívo ho zbrúsi.';
      if (s.scr > 1) return fail(s, 'Pri veľkom prítlaku vznikli na povrchu škrabance. Wafer ide na prepracovanie.');
      if (s.rough < 0.5) win(s, 'Povrch je zrkadlovo hladký – drsnosť pod 0,5 nm.');
    },
    draw(s) {
      circ(150, 105, 95, '#5f8796');
      for (let k = 0; k < 20; k++) { const a = k * 0.9 + s.a * 0.5, r = 20 + (k * 37) % 70; circ(150 + Math.cos(a) * r, 105 + Math.sin(a) * r, 2, '#d8e6ec88'); }
      const cx = 150 + Math.cos(s.a * 0.3) * 40, cy = 105 + Math.sin(s.a * 0.3) * 20;
      circ(cx, cy, 38, '#b8c6cf', '#e9f1f4'); line([[cx, cy], [cx + Math.cos(s.a) * 30, cy + Math.sin(s.a) * 30]], '#7f939e', 3);
      const k = s.rough / 40; txt('profil povrchu', 20, 216, C.mut, 9);
      line(s.prof.map((p, i) => [20 + i * 4.2, 238 + p * 15 * k + (i % 13 === 0 ? 6 * s.scr : 0)]), '#cfe1e8', 1.5);
      panel(); meter(40, 'Prítlak', s.v, 1, 10, 2.5, 6, 'psi', 1); meter(90, 'Drsnosť Ra', s.rough, 0, 40, 0, 0.5, 'nm', 1); meter(140, 'Škrabance', s.scr * 100, 0, 100, 0, 0, '%');
    }
  };

  // Hľadanie defektov: kliknutím na cieľ (voliteľne viditeľný len v jednom pohľade).
  function find(o) {
    return {
      hint:o.hint, buttons:o.views,
      init(s) { s.found = []; s.view = 0; s.targets = o.targets(); },
      button(s, i) { s.view = i; },
      down(s, x, y) {
        const k = s.targets.findIndex((t, j) => !s.found.includes(j) && Math.hypot(x - t.x, y - t.y) < t.r + 7 && (t.view === undefined || t.view === s.view));
        if (k < 0) { s.msg = o.views && s.targets.some((t, j) => !s.found.includes(j) && t.view !== s.view && Math.hypot(x - t.x, y - t.y) < t.r + 7) ? 'V tomto pohľade tu nič nevidno – skús inú metódu.' : 'Tu nie je defekt.'; return; }
        s.found.push(k); s.msg = 'Nájdené: ' + s.targets[k].label;
        if (s.found.length === s.targets.length) win(s, o.done);
      },
      draw(s) {
        o.draw(s);
        s.found.forEach(k => { const t = s.targets[k]; circ(t.x, t.y, t.r + 6, null, C.ok); txt(t.label, t.x + t.r + 9, t.y + 3, C.ok, 9); });
        panel(); txt('Nájdené: ' + s.found.length + ' / ' + s.targets.length, 352, 36, C.ink, 12);
        if (o.views) txt('Pohľad: ' + o.views[s.view], 352, 56, C.mut, 9);
        o.side && o.side(s);
      }
    };
  }
  LABS.inqc = find({
    hint:'Laserový skener prechádza waferom a zachytáva svetlo rozptýlené na časticiach. Klikni na všetkých 5 častíc.',
    targets:() => Array.from({length:5}, () => { const a = rnd(0, 6.28), r = rnd(15, 95); return {x:170 + Math.cos(a) * r, y:130 + Math.sin(a) * r, r:4, label:'častica'}; }),
    draw(s) {
      circ(170, 130, 105, '#2e5a6e'); g.fillStyle = C.bg; g.fillRect(166, 229, 8, 8);
      const a = s.t * 0.03; line([[170, 130], [170 + Math.cos(a) * 105, 130 + Math.sin(a) * 105]], '#e5484d', 1.5);
      s.targets.forEach(t => { circ(t.x, t.y, 6, '#ffffff22'); circ(t.x, t.y, 2.2, '#fff'); });
    },
    side() { txt('ρ = 12,4 Ω·cm  ✓', 352, 96, C.ok, 10); txt('typ p (bór), (100)  ✓', 352, 114, C.ok, 10); txt('TTV = 1,8 µm  ✓', 352, 132, C.ok, 10); txt('limit: ≤ 5 častíc > 0,1 µm', 352, 170, C.mut, 9); },
    done:'Všetkých 5 častíc je zmapovaných – počet je v limite, wafer smie vstúpiť do fabriky.'
  });

  // ---------- FEOL ----------
  const RCA = ['SC-1', 'HF dip', 'SC-2', 'DI oplach', 'Sušenie'], RCA_ORDER = [0, 3, 1, 3, 2, 3, 4];
  LABS.rca = {
    hint:'Ponáraj kazetu s wafermi do kúpeľov v správnom poradí RCA čistenia. Medzi chemickými kúpeľmi nezabudni na oplach DI vodou.',
    buttons:RCA,
    init(s) { s.seq = []; s.anim = 0; s.cur = -1; },
    button(s, i) {
      if (s.anim) return;
      if (i !== RCA_ORDER[s.seq.length]) return fail(s, i === 4 ? 'Sušiť sa smie až na konci, po poslednom oplachu.'
        : i < 3 && s.seq.length && s.cur !== 3 ? 'Medzi chemickými kúpeľmi musí byť oplach DI vodou – inak sa chemikálie zanesú do ďalšieho kúpeľa.'
        : 'Nesprávne poradie. Štandard: SC-1 → DI → HF → DI → SC-2 → DI → sušenie.');
      s.seq.push(i); s.cur = i; s.anim = 70;
      s.msg = ['SC-1 (NH₄OH + H₂O₂): odstraňuje organiku a častice.', 'HF: odleptáva natívny oxid.', 'SC-2 (HCl + H₂O₂): odstraňuje kovové ióny.', 'Oplach ultračistou vodou 18 MΩ·cm.', 'Sušenie odstredením v dusíku.'][i];
    },
    tick(s) { if (s.anim && !--s.anim && s.seq.length === RCA_ORDER.length) win(s, 'Wafer je čistý: bez organiky, častíc, natívneho oxidu a kovov.'); },
    draw(s) {
      const cols = ['#9fd6ef99', '#c7e9ff99', '#a8e0c899', '#dff3ff99', '#2a4555'];
      for (let k = 0; k < 5; k++) {
        const x = 18 + k * 64; rr(x, 140, 56, 96, 6, cols[k], '#6c9aa8'); txt(RCA[k], x + 28, 252, C.mut, 9, 'center');
        if (s.cur === k && s.anim && k < 4) for (let b = 0; b < 6; b++) circ(x + 8 + ((b * 17 + s.t) % 40), 228 - ((b * 29 + s.t * 1.5) % 80), 2, '#ffffffaa');
      }
      const cx = s.cur < 0 ? 170 : 46 + s.cur * 64, cy = s.anim ? 150 : 60;
      rr(cx - 20, cy, 40, 50, 4, '#c8d3da', '#7d8a93');
      for (let i = 0; i < 5; i++) line([[cx - 14 + i * 7, cy + 6], [cx - 14 + i * 7, cy + 44]], '#5a8ea0', 2);
      panel(); txt('Krok ' + s.seq.length + ' / 7', 352, 36, C.ink, 12);
      [['organika, častice', 0], ['natívny oxid', 1], ['kovové ióny', 2], ['suchý povrch', 4]].forEach(([n, b], j) => {
        const ok = s.seq.includes(b) && !(s.anim && s.cur === b); txt((ok ? '✓ ' : '✗ ') + n, 352, 66 + j * 22, ok ? C.ok : C.bad, 10);
      });
    }
  };

  const DG = {wet:{B:0.287, BA:0.742}, dry:{B:0.0117, BA:0.0708}}; // Deal–Grove pri 1 000 °C: B [µm²/h], B/A [µm/h]
  function ox(o) {
    return {
      hint:o.hint, hold:'OXIDOVAŤ', buttons:o.hcl ? ['SUCHÝ O₂', 'VLHKÝ H₂O', 'HCl ZAP/VYP'] : ['SUCHÝ O₂', 'VLHKÝ H₂O'],
      init(s) { s.mode = null; s.h = 0; s.x = 0; s.hcl = false; },
      button(s, i) {
        if (i === 2) { s.hcl = !s.hcl; s.msg = 'HCl ' + (s.hcl ? 'zapnutý – chlór viaže ióny Na⁺ a K⁺.' : 'vypnutý.'); return; }
        if (s.h > 0) { s.msg = 'Atmosféru treba zvoliť pred štartom procesu.'; return; }
        s.mode = i ? 'wet' : 'dry'; s.msg = i ? 'Vlhká oxidácia (H₂O): rýchly rast, menej hustý oxid.' : 'Suchá oxidácia (O₂): pomalý rast, najkvalitnejší oxid.';
      },
      tick(s) {
        if (s.hold && !s.mode) { s.msg = 'Najprv zvoľ atmosféru.'; return; }
        if (s.hold) {
          const {B, BA} = DG[s.mode], A = B / BA;
          s.h += o.rate / 60; s.x = (-A + Math.sqrt(A * A + 4 * B * s.h)) / 2 * 1000;
          if (s.x > o.hi) return fail(s, `Oxid má ${num(s.x)} nm – príliš hrubý. Oxidáciu nemožno vrátiť; oxid treba odleptať a začať znova.`);
          s.msg = s.mode === 'dry' && o.lo > 100 ? 'Suchá oxidácia rastie veľmi pomaly – hrubý oxid by trval desiatky hodín.' : 'Oxid rastie, kremík sa spotrebúva (~0,44 hrúbky oxidu).';
        }
        if (s.rel && s.x >= o.lo) {
          if (o.hcl && !s.hcl) return fail(s, 'Hrúbka sedí, ale bez HCl zostali v oxide pohyblivé ióny Na⁺ – prahové napätie by bolo nestabilné.');
          if (o.dryOnly && s.mode !== 'dry') return fail(s, 'Vlhký oxid je menej hustý a má viac defektov – hradlový oxid sa rastie suchou oxidáciou.');
          win(s, o.done(s));
        } else if (s.rel && s.x > 0) s.msg = `Zatiaľ ${num(s.x)} nm – pokračuj.`;
      },
      draw(s) {
        rr(20, 30, 310, 70, 35, '#3a4b55'); const hot = s.hold ? 1 : 0.4;
        for (let i = 0; i < 12; i++) rr(40 + i * 24, 24, 8, 82, 3, `rgba(255,${120 + 60 * hot},60,${0.35 + 0.5 * hot})`);
        rr(40, 52, 270, 26, 13, '#d9e8ee33'); for (let i = 0; i < 14; i++) rr(70 + i * 14, 56, 3, 18, 1, '#8aa9bd');
        if (s.hold && s.mode) for (let k = 0; k < 10; k++) circ(30 + ((k * 31 + s.t * 2) % 290), 58 + (k * 7) % 14, 2, s.mode === 'wet' ? '#ffffff' : '#9fd6ef');
        if (s.hcl) txt('+ HCl', 290, 120, C.ok, 9);
        const t = s.x * o.px / o.target, below = t * 0.44, base = 190;
        g.fillStyle = C.pSi; g.fillRect(20, base + below, 310, 70); g.fillStyle = C.ox; g.fillRect(20, base + below - t, 310, t);
        line([[20, base], [330, base]], '#ffffff66', 1); txt('pôvodný povrch Si', 24, base - 4 + below - t, C.mut, 8);
        panel(); meter(40, 'Hrúbka oxidu', s.x, 0, o.hi * 1.2, o.lo, o.hi, 'nm');
        txt('Čas: ' + num(s.h, 2) + ' h', 352, 80, C.ink, 10); txt('Atmosféra: ' + (s.mode ? {dry:'suchý O₂', wet:'vlhký H₂O'}[s.mode] : '—'), 352, 98, C.mut, 9);
        txt('1 000 °C · Deal–Grove', 352, 116, C.mut, 9); txt('x² + A·x = B·t', 352, 134, C.mut, 9);
      }
    };
  }
  LABS.fieldox = ox({hint:'Zvoľ atmosféru, drž OXIDOVAŤ a pusti pri hrúbke 450–550 nm. Pec má 1 000 °C.', target:500, lo:450, hi:550, rate:0.2, px:40,
    done:s => `Poľný oxid ${num(s.x)} nm za ${num(s.h, 1)} h. Spotreboval sa kremík ~${num(s.x * 0.44)} nm.`});
  LABS.gateox = ox({hint:'Hradlový oxid: cieľ 18–22 nm. Zvoľ vhodnú atmosféru, zapni HCl, drž OXIDOVAŤ a pusti pri správnej hrúbke.', target:20, lo:18, hi:22, rate:0.05, px:30, hcl:true, dryOnly:true,
    done:s => `Hradlový oxid ${num(s.x, 1)} nm, suchý O₂ + HCl – hustý a bez pohyblivých iónov.`});

  const refl = (l, d) => 0.2 + 0.13 * Math.cos(4 * Math.PI * 1.46 * d / l);
  const fitErr = s => s.meas.reduce((a, [l, r]) => a + Math.abs(refl(l, s.v) - r), 0) / s.meas.length;
  LABS.ellips = {
    hint:'Body sú namerané spektrum odrazivosti waferu s oxidom. Posúvaj hrúbku v optickom modeli, kým krivka modelu nesedí s meraním, potom POTVRDIŤ FIT.',
    slider:{label:'Model: hrúbka SiO₂', min:300, max:700, step:1, value:360, unit:'nm'}, buttons:['POTVRDIŤ FIT'],
    init(s) { s.d = Math.round(rnd(470, 530)); s.meas = []; for (let l = 400; l <= 800; l += 20) s.meas.push([l, refl(l, s.d) + rnd(-0.006, 0.006)]); },
    button(s) { if (Math.abs(s.v - s.d) <= 6) win(s, `Hrúbka oxidu ${s.v} nm, n = 1,46 – hodnota je zapísaná do SPC.`); else s.msg = `Model ešte nesedí s meraním (chyba fitu ${num(fitErr(s), 3)}). Hľadaj minimum chyby.`; },
    draw(s) {
      const X = l => 30 + (l - 400) / 400 * 290, Y = r => 230 - r / 0.4 * 200;
      line([[30, 30], [30, 230], [320, 230]], '#456', 1); txt('λ (nm)', 160, 248, C.mut, 9); txt('400', 22, 244, C.mut, 8); txt('800', 308, 244, C.mut, 8); txt('R', 14, 34, C.mut, 9);
      const pts = []; for (let l = 400; l <= 800; l += 4) pts.push([X(l), Y(refl(l, s.v))]); line(pts, C.warn, 2);
      s.meas.forEach(([l, r]) => circ(X(l), Y(r), 3, '#9fd6ef'));
      panel(); meter(40, 'Chyba fitu', fitErr(s), 0, 0.15, 0, 0.015, '', 3); txt('● meranie', 352, 80, '#9fd6ef', 10); txt('— model', 352, 98, C.warn, 10); txt('R = f(λ, d, n = 1,46)', 352, 130, C.mut, 9);
    }
  };

  const coatH = v => 63.2 / Math.sqrt(v);
  LABS.coat = {
    hint:'1) DÁVKOVAŤ – kvapka rezistu na stred waferu. 2) Nastav otáčky a drž ROZTOČIŤ aspoň 4 s. Hrúbka h ∝ 1/√ω, cieľ je 1,0 ± 0,1 µm.',
    buttons:['DÁVKOVAŤ REZIST'], slider:{label:'Otáčky', min:500, max:6000, step:100, value:1000, unit:'ot/min'}, hold:'ROZTOČIŤ',
    init(s) { s.disp = 0; s.spin = 0; s.a = 0; s.h = 0; },
    button(s) { if (s.spin > 0) { s.msg = 'Rezist sa dávkuje pred roztočením.'; return; } s.disp = 1; s.msg = 'Rezist je nadávkovaný. Teraz roztoč wafer.'; },
    tick(s) {
      if (s.disp && s.disp < 40) s.disp++;
      if (!s.hold) { if (s.rel && s.spin > 0) s.msg = 'Odstreďovanie bolo prerušené pred 4 s – drž ďalej.'; return; }
      if (!s.disp) { s.msg = 'Najprv nadávkuj rezist!'; return; }
      s.a += s.v / 3000; s.spin += 1 / 60; const hf = coatH(s.v); s.h = hf + (5 - hf) * Math.exp(-s.spin * 1.5);
      s.msg = s.spin < 1 ? 'Rezist sa rozprestiera po waferi…' : 'Prebytočný rezist odlieta z okraja, vrstva sa stenčuje.';
      if (s.spin >= 4) Math.abs(s.h - 1) <= 0.1 ? win(s, `Vrstva má ${num(s.h, 2)} µm. Nasleduje soft bake ~95 °C, ktorý odparí rozpúšťadlo.`)
        : fail(s, `Hrúbka ${num(s.h, 2)} µm je mimo okna 0,9–1,1 µm. Rezist sa odstráni a nanáša znova (rework).`);
    },
    draw(s) {
      const cx = 170, cy = 150;
      ell(cx, cy + 22, 40, 10, '#3f5560'); rr(cx - 6, cy + 5, 12, 20, 2, '#3f5560'); ell(cx, cy, 120, 34, '#5a8ea0');
      if (s.disp) { const r = s.spin ? Math.min(118, 20 + s.spin * 80) : Math.min(20, s.disp); g.globalAlpha = 0.85; ell(cx, cy, r, r * 34 / 120, C.res); g.globalAlpha = 1; }
      for (let k = 0; k < 6; k++) { const a = s.a + k * 1.05; line([[cx + Math.cos(a) * 60, cy + Math.sin(a) * 17], [cx + Math.cos(a) * 112, cy + Math.sin(a) * 32]], '#ffffff33', 2); }
      rr(cx - 5, 20, 10, 40, 3, '#9aa7b0'); if (s.disp && s.disp < 40) circ(cx, 60 + s.disp * 2.2, 5, C.res);
      if (s.hold && s.spin > 0.6) for (let k = 0; k < 8; k++) { const a = k * 0.8 + s.a, d = (s.t * 3 + k * 20) % 40; circ(cx + Math.cos(a) * (122 + d), cy + Math.sin(a) * (35 + d / 3), 2, C.res); }
      panel(); meter(40, 'Otáčky', s.v, 500, 6000, 3300, 4900, 'ot/min'); meter(90, 'Hrúbka rezistu', s.h, 0, 3, 0.9, 1.1, 'µm', 2); meter(140, 'Čas odstreďovania', s.spin, 0, 6, 4, 6, 's', 1);
      txt('h ≈ k / √ω', 352, 180, C.mut, 9);
    }
  };

  // Litografia: zarovnanie značiek, dávka, expozícia a vyvolanie pozitívneho rezistu.
  function litho(o) {
    const F = {x:30, y:30, w:280, h:200};
    return {
      hint:`${o.name}: 1) Ťahaj masku myšou (alebo šípkami), kým sa žltý štvorec masky nekryje s krížom na waferi. 2) Nastav dávku. 3) EXPONOVAŤ.`,
      slider:{label:'Dávka UV (i-line 365 nm)', min:40, max:250, step:5, value:60, unit:'mJ/cm²'}, buttons:['EXPONOVAŤ'],
      init(s) { s.ox = rnd(10, 24) * (Math.random() < .5 ? -1 : 1); s.oy = rnd(10, 24) * (Math.random() < .5 ? -1 : 1); s.phase = 0; s.drag = null; },
      down(s, x, y) { if (!s.phase) s.drag = [x, y]; },
      move(s, x, y) { if (s.drag) { s.ox += (x - s.drag[0]) * 0.25; s.oy += (y - s.drag[1]) * 0.25; s.drag = [x, y]; } },
      up(s) { s.drag = null; const e = Math.hypot(s.ox, s.oy); s.msg = e <= 1.5 ? 'Značky sú zarovnané – overlay < 75 nm.' : `Chyba súkrytu ${num(e * 50)} nm.`; },
      key(s, k) { if (s.phase) return; const d = {ArrowLeft:[-0.5, 0], ArrowRight:[0.5, 0], ArrowUp:[0, -0.5], ArrowDown:[0, 0.5]}[k]; if (d) { s.ox += d[0]; s.oy += d[1]; this.up(s); } },
      button(s) {
        if (s.phase) return; const e = Math.hypot(s.ox, s.oy);
        if (e > 1.5) return fail(s, `Chyba súkrytu ${num(e * 50)} nm – vzor by bol posunutý voči predchádzajúcej vrstve. Najprv zarovnaj značky.`);
        s.phase = 1; s.k = 0;
      },
      tick(s) {
        if (!s.phase) return; s.k++;
        if (s.k === 40) {
          if (s.v < 120) return fail(s, 'Nízka dávka – exponovaný rezist sa vo vývojke úplne nerozpustil, v oknách zostali zvyšky (scumming).');
          if (s.v > 170) return fail(s, 'Príliš veľká dávka – svetlo sa rozptýlilo pod okraje masky, rozmer (CD) je mimo tolerancie.');
          s.phase = 2;
        }
        s.msg = s.k < 40 ? 'Expozícia UV cez masku…' : 'Vyvolávanie v TMAH – exponovaný pozitívny rezist sa rozpúšťa.';
        if (s.k === 100) win(s, o.done);
      },
      draw(s) {
        rr(F.x, F.y, F.w, F.h, 4, s.phase === 2 ? o.under : '#7a8f9a');
        o.prev.forEach(r => rr(F.x + r[0], F.y + r[1], r[2], r[3], 2, null, '#ffffff77'));
        line([[F.x + 245, F.y + 19], [F.x + 257, F.y + 19]], '#ffffffcc', 2); line([[F.x + 251, F.y + 13], [F.x + 251, F.y + 25]], '#ffffffcc', 2);
        if (s.phase < 2) { g.globalAlpha = 0.45; rr(F.x, F.y, F.w, F.h, 4, C.res); g.globalAlpha = 1; }
        else {
          g.fillStyle = C.res; g.beginPath();
          if (o.clear) { g.rect(F.x, F.y, F.w, F.h); o.shapes.forEach(r => g.rect(F.x + r[0], F.y + r[1], r[2], r[3])); g.fill('evenodd'); }
          else { o.shapes.forEach(r => g.rect(F.x + r[0], F.y + r[1], r[2], r[3])); g.fill(); }
        }
        if (s.phase < 2) {
          g.save(); g.translate(s.ox, s.oy); g.fillStyle = '#1a222abb'; g.beginPath();
          if (o.clear) { g.rect(F.x, F.y, F.w, F.h); o.shapes.forEach(r => g.rect(F.x + r[0], F.y + r[1], r[2], r[3])); g.fill('evenodd'); }
          else { o.shapes.forEach(r => g.rect(F.x + r[0], F.y + r[1], r[2], r[3])); g.fill(); }
          rr(F.x + 244, F.y + 12, 14, 14, 1, null, '#ffd76a', 2); g.restore();
        }
        if (s.phase === 1) { g.fillStyle = `rgba(155,123,255,${0.25 + 0.2 * Math.sin(s.k / 3)})`; g.fillRect(F.x, 0, F.w, H); for (let k = 0; k < 8; k++) line([[F.x + 20 + k * 34, 0], [F.x + 20 + k * 34, F.y]], '#c9b6ff', 2); }
        panel(); txt('Zarovnávacia značka (×4)', 352, 26, C.mut, 9); rr(362, 34, 140, 100, 4, '#0b1f2e');
        line([[412, 84], [452, 84]], '#ffffffcc', 3); line([[432, 64], [432, 104]], '#ffffffcc', 3);
        g.save(); g.beginPath(); g.rect(362, 34, 140, 100); g.clip(); rr(432 - 14 + s.ox * 4, 84 - 14 + s.oy * 4, 28, 28, 2, null, '#ffd76a', 2); g.restore();
        const e = Math.hypot(s.ox, s.oy); txt('Overlay: ' + num(e * 50) + ' nm', 352, 152, e <= 1.5 ? C.ok : C.ink, 10);
        meter(185, 'Dávka', s.v, 40, 250, 120, 170, 'mJ/cm²'); txt('pozitívny rezist', 352, 214, C.mut, 9);
      }
    };
  }
  const ACT = [80, 50, 120, 100], GATE = [132, 30, 16, 140];
  LABS.expose = litho({name:'Maska 1 – AKTÍVNA OBLASŤ', clear:true, shapes:[ACT], prev:[], under:C.ox, done:'Okno v reziste nad aktívnou oblasťou je otvorené – rezist chráni zvyšok poľného oxidu.'});
  LABS.litho2 = litho({name:'Maska 2 – HRADLO', clear:false, shapes:[GATE], prev:[ACT], under:C.poly, done:'Rezist zostal len nad budúcim hradlom – jeho šírka určí dĺžku kanála.'});
  LABS.litho3 = litho({name:'Maska 3 – KONTAKTY', clear:true, shapes:[[100, 90, 16, 16], [164, 90, 16, 16], [132, 14, 16, 16]], prev:[ACT, GATE], under:C.ild, done:'Kontaktné okná nad source, drainom a hradlom sú otvorené v reziste.'});
  LABS.litho4 = litho({name:'Maska 4 – KOV', clear:false, shapes:[[92, 80, 32, 110], [156, 80, 32, 110], [124, 4, 32, 32]], prev:[ACT, GATE, [100, 90, 16, 16], [164, 90, 16, 16]], under:C.al, done:'Rezist kopíruje tvar vodičov a padov – nechránený hliník sa odleptá.'});

  LABS.adi = find({
    hint:'Mikroskop zobrazuje čiary rezistu. Nájdi 3 defekty. Tip: v tmavom poli svietia častice a hrany.', views:['SVETLÉ POLE', 'TMAVÉ POLE'],
    targets:() => [{x:rnd(70, 110), y:rnd(60, 200), r:5, label:'častica'}, {x:174, y:rnd(60, 110), r:8, label:'mostík'}, {x:279, y:rnd(130, 190), r:8, label:'prerušenie'}],
    draw(s) {
      const dark = s.view === 1, [p, b, m] = s.targets, edge = '#7fd3ff';
      g.save(); g.beginPath(); g.arc(170, 130, 118, 0, Math.PI * 2); g.clip(); g.fillStyle = dark ? '#05090c' : '#c9d6dc'; g.fillRect(40, 0, 270, 260);
      for (let i = 0; i < 6; i++) { const x = 58 + i * 42; if (dark) { line([[x, 0], [x, 260]], edge, 1.2); line([[x + 22, 0], [x + 22, 260]], edge, 1.2); } else rr(x, 0, 22, 260, 0, C.res); }
      if (dark) {
        circ(p.x, p.y, 4, '#fff'); line([[164, b.y - 4], [184, b.y - 4]], edge, 1.2); line([[164, b.y + 4], [184, b.y + 4]], edge, 1.2);
        g.fillStyle = '#05090c'; g.fillRect(266, m.y - 7, 26, 14); line([[268, m.y - 7], [290, m.y - 7]], edge, 1.2); line([[268, m.y + 7], [290, m.y + 7]], edge, 1.2);
      } else { circ(p.x, p.y, 3, '#26313a'); rr(164, b.y - 4, 20, 8, 0, C.res); g.fillStyle = '#c9d6dc'; g.fillRect(268, m.y - 7, 22, 14); }
      g.restore(); circ(170, 130, 118, null, '#2c4757');
    },
    side() { txt('Chybný vzor → rework:', 352, 96, C.mut, 9); txt('odstrániť rezist', 352, 112, C.mut, 9); txt('a zopakovať litografiu.', 352, 128, C.mut, 9); },
    done:'Všetky 3 defekty nájdené – wafer ide na rework: rezist sa odstráni a litografia sa zopakuje.'
  });

  // Leptanie s detekciou koncového bodu (mokré izotropné alebo suché anizotropné).
  function etch(o) {
    const L = 20, R = 330, top = 110, fh = o.fh;
    const over = s => fail(s, o.wet ? 'Preleptané – izotropné podleptanie pod maskou je príliš veľké, rozmer sa zväčšil.' : 'Preleptané – plazma začala leptať podkladovú vrstvu (selektivita nie je nekonečná).');
    return {
      hint:o.wet ? 'Spusti leptanie v BOE a sleduj kvapku vody na povrchu. Keď je oxid v okne preč, povrch sa stane hydrofóbnym – vtedy VYBER wafer z kúpeľa. Skoro = zvyšky, neskoro = podleptanie.'
        : `Spusti plazmu (${o.chem}) a sleduj signál optickej emisie (OES). Keď vrstva v okne zmizne, signál prudko klesne – stlač STOP (krátke preleptanie je v poriadku).`,
      buttons:['ŠTART', o.wet ? 'VYBRAŤ Z KÚPEĽA' : 'STOP'],
      init(s) { s.e = 0; s.run = false; s.sig = []; },
      button(s, i) {
        if (i === 0) { if (!s.run && !s.e) { s.run = true; s.msg = o.wet ? 'Wafer je v BOE…' : 'Plazma zapálená.'; } return; }
        if (!s.run) { s.msg = 'Najprv spusti leptanie.'; return; }
        s.run = false;
        if (s.e < 1) return fail(s, 'Zastavené príliš skoro – v okne zostali zvyšky vrstvy (' + o.film + ').');
        if (s.e > 1.3) return over(s);
        win(s, o.done);
      },
      tick(s) {
        if (!s.run) return; s.e += 1 / 360;
        const v = s.e < 0.97 ? 1 : s.e < 1.05 ? 1 - (s.e - 0.97) / 0.08 * 0.8 : 0.2; s.sig.push(v + rnd(-0.04, 0.04)); if (s.sig.length > 150) s.sig.shift();
        if (s.e >= 1 && s.e < 1.02) s.msg = o.wet ? 'Povrch sa stal hydrofóbnym – voda z neho steká!' : 'Signál OES prudko klesol – koncový bod!';
        if (s.e > 1.6) over(s);
      },
      draw(s) {
        if (o.wet) { g.fillStyle = '#2d5d7833'; g.fillRect(L - 10, 40, R - L + 20, 210); }
        g.fillStyle = C.pSi; g.fillRect(L, top + fh, R - L, 70); if (o.thin) { g.fillStyle = o.thin; g.fillRect(L, top + fh, R - L, 6); }
        g.fillStyle = o.color; g.fillRect(L, top, R - L, fh);
        const d = Math.min(s.e, 1) * fh, extra = Math.max(0, s.e - 1) * fh, gaps = []; let x = L;
        o.resist.forEach(([a, b]) => { if (a > x) gaps.push([x, a]); x = b; }); if (x < R) gaps.push([x, R]);
        g.save(); g.beginPath(); g.rect(L, top, R - L, fh + (o.wet ? 0 : Math.min(extra * 0.3, 12))); g.clip(); g.fillStyle = o.wet ? '#21475c' : C.bg;
        gaps.forEach(([a, b]) => {
          if (o.wet) { g.fillRect(a, top, b - a, d); [a, b].forEach(c => { g.beginPath(); g.arc(c, top, d + extra, 0, Math.PI); g.fill(); }); }
          else g.fillRect(a, top, b - a, d + (s.e > 1 ? Math.min(extra * 0.3, 12) : 0));
        });
        g.restore();
        o.resist.forEach(([a, b]) => rr(a, top - 10, b - a, 10, 1, C.res));
        if (s.run && !o.wet) { g.fillStyle = `rgba(170,110,255,${0.15 + 0.08 * Math.sin(s.t / 4)})`; g.fillRect(L, 30, R - L, top - 42); for (let k = 0; k < 10; k++) line([[L + 15 + k * 31, 30 + (s.t * 3 + k * 11) % 50], [L + 15 + k * 31, 40 + (s.t * 3 + k * 11) % 50]], '#c9b6ff', 2); }
        txt(o.film, R - 4, top + fh / 2 + 3, '#0b1f2e', 9, 'right');
        panel();
        if (o.wet) { txt('Kvapka vody na povrchu', 352, 36, C.mut, 9); if (s.e < 1) ell(425, 82, 40, 7, '#9fd6ef'); else circ(425, 74, 14, '#9fd6ef'); txt(s.e < 1 ? 'zmáča: hydrofilný SiO₂' : 'kvapká: hydrofóbny Si', 352, 112, C.ink, 9); }
        else { txt('OES signál (' + o.sig + ')', 352, 36, C.mut, 9); rr(352, 44, 150, 70, 4, '#0b1f2e'); if (s.sig.length > 1) line(s.sig.map((v, i) => [352 + i, 110 - v * 60]), C.ok, 1.5); }
        txt('Čas: ' + num(s.e * 6, 1) + ' s', 352, 140, C.ink, 10); txt(o.chem, 352, 160, C.mut, 9); txt(o.wet ? 'izotropné leptanie' : 'anizotropné (RIE)', 352, 176, C.mut, 9);
      }
    };
  }
  LABS.oxetch = etch({wet:true, film:'SiO₂', color:C.ox, fh:34, resist:[[20, 130], [220, 330]], chem:'BOE (NH₄F + HF)', done:'Okno je otvorené na kremík s malým podleptaním.'});
  LABS.polyetch = etch({film:'poly-Si', color:C.poly, fh:30, thin:C.ox, resist:[[160, 190]], chem:'Cl₂/HBr plazma', sig:'SiCl', done:'Hradlo má kolmé steny, leptanie sa zastavilo na hradlovom oxide. Rezist sa odstráni v asheri.'});
  LABS.contactetch = etch({film:'ILD SiO₂', color:C.ild, fh:44, thin:C.n, resist:[[20, 110], [130, 230], [250, 330]], chem:'CF₄/CHF₃ plazma', sig:'CO', done:'Kontaktné otvory siahajú až na n⁺ kremík.'});
  LABS.metaletch = etch({film:'Al', color:C.al, fh:24, thin:C.ild, resist:[[90, 150], [210, 270]], chem:'Cl₂/BCl₃ plazma', sig:'Al 396 nm', done:'Vodiče sú vyleptané; rezist a zvyšky chlóru sa ihneď odstránia proti korózii.'});

  LABS.strip = {
    hint:'Drž O₂ PLAZMA. Kyslíkové radikály oxidujú organický fotorezist na CO₂ a H₂O, ktoré sa odčerpajú.', hold:'O₂ PLAZMA',
    init(s) { s.r = 1; },
    tick(s) { if (!s.hold) return; s.r -= 0.004; s.msg = 'Rezist sa spopolňuje…'; if (s.r <= 0) { s.r = 0; win(s, 'Rezist je odstránený, okno v oxide zostalo otvorené.'); } },
    draw(s) {
      rr(30, 20, 290, 220, 14, '#24323b', '#4b6270');
      if (s.hold) { g.fillStyle = `rgba(150,120,255,${0.25 + 0.1 * Math.sin(s.t / 5)})`; g.fillRect(40, 40, 270, 130); }
      g.fillStyle = C.pSi; g.fillRect(50, 200, 250, 30); g.fillStyle = C.ox; g.fillRect(50, 186, 90, 14); g.fillRect(210, 186, 90, 14);
      const h = 12 * s.r; g.fillStyle = C.res; g.fillRect(50, 186 - h, 90, h); g.fillRect(210, 186 - h, 90, h);
      if (s.hold) for (let k = 0; k < 8; k++) txt(k % 2 ? 'CO₂' : 'H₂O', 60 + k * 30, 180 - ((s.t * 1.5 + k * 25) % 140), '#cfe1e8', 9);
      panel(); meter(40, 'Zostávajúci rezist', s.r * 100, 0, 100, 0, 0, '%'); txt('O₂ plazma · ~250 °C', 352, 80, C.mut, 9);
    }
  };

  // Depozícia tenkej vrstvy (LPCVD, PECVD, naprašovanie).
  function dep(o) {
    return {
      hint:o.hint, hold:o.hold, slider:o.slider, buttons:o.buttons,
      init(s) { s.th = 0; s.mag = false; },
      button(s) { s.mag = !s.mag; s.msg = 'Magnetrón ' + (s.mag ? 'zapnutý – magnetické pole drží elektróny pri terčíku, plazma je hustejšia.' : 'vypnutý.'); },
      tick(s) {
        if (!s.hold) return; const c = o.check(s);
        if (c && c.fail) return fail(s, c.fail);
        s.msg = (c && c.msg) || o.msg; s.th += o.rate(s) / 60;
        if (s.th >= o.target) { s.th = o.target; win(s, o.done); }
      },
      draw(s) {
        o.look(s); const fh = Math.min(1, s.th / o.target) * 22;
        g.fillStyle = C.pSi; g.fillRect(70, 214, 210, 22); g.fillStyle = o.color; g.fillRect(70, 214 - fh, 210, fh); txt('wafer', 74, 232, '#0b1f2e', 9);
        panel(); meter(40, o.slider.label, s.v, o.slider.min, o.slider.max, o.win[0], o.win[1], o.slider.unit, o.slider.d || 0);
        meter(90, 'Hrúbka vrstvy', s.th, 0, o.target, o.target, o.target, 'nm'); txt('Rýchlosť: ' + num(s.hold ? o.rate(s) : 0) + ' nm/s', 352, 126, C.ink, 10);
        o.side && o.side(s);
      }
    };
  }
  function furnaceLook(s) {
    rr(20, 40, 310, 70, 35, '#3a4b55'); const hot = clamp((s.v - 400) / 300, 0, 1);
    for (let i = 0; i < 12; i++) rr(40 + i * 24, 34, 8, 82, 3, `rgba(255,${120 + 60 * hot},60,${0.3 + 0.6 * hot * (s.hold ? 1 : 0.6)})`);
    rr(40, 62, 270, 26, 13, '#d9e8ee33'); for (let i = 0; i < 14; i++) rr(70 + i * 14, 66, 3, 18, 1, '#8aa9bd');
    if (s.hold) for (let k = 0; k < 10; k++) circ(30 + ((k * 31 + s.t * 2) % 290), 68 + (k * 7) % 14, 2, '#f3c35c');
    txt('SiH₄ → Si + 2 H₂ · 0,2 Torr', 24, 140, C.mut, 9);
  }
  function plasmaLook(s) {
    rr(40, 20, 270, 175, 10, '#24323b', '#4b6270'); rr(70, 34, 210, 10, 3, '#9aa7b0'); txt('sprchová elektróda (RF)', 74, 60, C.mut, 8);
    if (s.hold && s.v >= 50) { g.fillStyle = `rgba(170,110,255,${0.15 + s.v / 1200 + 0.05 * Math.sin(s.t / 4)})`; g.fillRect(70, 48, 210, 130); for (let k = 0; k < 12; k++) circ(80 + (k * 37) % 200, 50 + ((s.t * 2 + k * 23) % 128), 2, '#cfe1e8'); }
    rr(60, 180, 230, 10, 3, '#5f7682');
  }
  function sputterLook(s) {
    rr(40, 20, 270, 175, 10, '#24323b', '#4b6270'); rr(70, 30, 210, 16, 3, C.al); txt('terčík Al-1 % Si', 74, 60, C.mut, 8);
    if (s.mag) for (let k = 0; k < 3; k++) rr(100 + k * 60, 22, 30, 6, 2, '#e5484d');
    if (s.hold && s.v >= 1.5) {
      g.fillStyle = `rgba(140,120,255,${s.mag ? 0.3 : 0.12})`; g.fillRect(70, 46, 210, 130);
      for (let k = 0; k < 10; k++) { circ(80 + (k * 23) % 200, 172 - ((s.t * 3 + k * 17) % 124), 2.5, '#b28cff'); circ(90 + (k * 29) % 190, 50 + ((s.t * 2 + k * 13) % 124), 2, '#e2e6ea'); }
    }
    rr(60, 180, 230, 10, 3, '#5f7682');
  }
  LABS.poly = dep({hint:'LPCVD: SiH₄ → Si + 2 H₂. Nastav teplotu pece a drž DEPONOVAŤ, kým nenarastie 300 nm polykremíka.', hold:'DEPONOVAŤ',
    slider:{label:'Teplota pece', min:500, max:750, step:5, value:520, unit:'°C'}, win:[600, 650], target:300, color:C.poly,
    rate:s => 50 * Math.exp((s.v - 625) / 40),
    check:s => s.v > 680 ? {fail:'Nad ~680 °C sa silán rozkladá už v plynnej fáze – vznikajú častice a vrstva je nerovnomerná.'} : s.v < 580 ? {msg:'Pod ~580 °C rastie amorfný kremík a depozícia je veľmi pomalá.'} : null,
    msg:'Polykremík rastie rovnomerne na celej dávke waferov.', done:'300 nm polykremíka – budúce hradlo.', look:furnaceLook});
  LABS.ild = dep({hint:'PECVD pri ~350 °C: SiH₄ + N₂O v plazme. Nastav RF výkon a drž DEPONOVAŤ, kým nenarastie 500 nm SiO₂.', hold:'DEPONOVAŤ',
    slider:{label:'RF výkon', min:20, max:500, step:10, value:30, unit:'W'}, win:[100, 350], target:500, color:C.ild,
    rate:s => s.v < 50 ? 0 : s.v * 0.35,
    check:s => s.v > 400 ? {fail:'Príliš vysoký RF výkon – vrstva má veľké vnútorné pnutie, je porézna a praská.'} : s.v < 50 ? {msg:'Pri takom nízkom výkone sa plazma nezapáli.'} : null,
    msg:'Plazma dodáva energiu reakcii – stačí ~350 °C (bez plazmy by CVD SiO₂ potrebovalo vyše 700 °C).', done:'500 nm SiO₂ izoluje tranzistor od kovovej vrstvy.', look:plasmaLook,
    side:() => txt('wafer: ~350 °C', 352, 150, C.mut, 9)});
  LABS.passiv = dep({hint:'PECVD Si₃N₄ (SiH₄ + NH₃). Nastav RF výkon a drž DEPONOVAŤ, kým nenarastie 700 nm pasivácie.', hold:'DEPONOVAŤ',
    slider:{label:'RF výkon', min:20, max:500, step:10, value:30, unit:'W'}, win:[100, 350], target:700, color:C.nit,
    rate:s => s.v < 50 ? 0 : s.v * 0.4,
    check:s => s.v > 400 ? {fail:'Príliš vysoký RF výkon – nitrid má veľké pnutie a praská, pasivácia by prepúšťala vlhkosť.'} : s.v < 50 ? {msg:'Pri takom nízkom výkone sa plazma nezapáli.'} : null,
    msg:'Rastie hustý nitrid – bariéra proti vlhkosti a iónom Na⁺.', done:'Pasivácia Si₃N₄ je hotová. Maska 5 a leptanie potom otvoria okná nad padmi.', look:plasmaLook});
  LABS.sputter = dep({hint:'Zapni magnetrón, nastav tlak argónu a drž NAPRAŠOVAŤ. Ióny Ar⁺ vyrážajú atómy hliníka z terčíka. Cieľ: 800 nm Al-Si.', hold:'NAPRAŠOVAŤ', buttons:['MAGNETRÓN ZAP/VYP'],
    slider:{label:'Tlak Ar', min:0.5, max:50, step:0.5, value:30, unit:'mTorr', d:1}, win:[2, 10], target:800, color:C.al,
    rate:s => s.v < 1.5 ? 0 : (s.mag ? 5 : 1) * 30 * Math.min(1, 8 / s.v),
    check:s => s.v < 1.5 ? {msg:'Pri príliš nízkom tlaku sa výboj nezapáli.'} : s.v > 10 ? {msg:'Vysoký tlak – atómy Al sa rozptyľujú na argóne, depozícia je pomalá.'} : !s.mag ? {msg:'Bez magnetrónu je plazma riedka a depozícia pomalá.'} : null,
    msg:'Atómy Al dopadajú na wafer a vytvárajú priľnavú vrstvu.', done:'800 nm Al-Si je nanesených – vrstva vyplnila aj kontaktné otvory.', look:sputterLook,
    side:s => { txt('● Ar⁺   ● Al', 352, 150, C.mut, 9); txt('Magnetrón: ' + (s.mag ? 'ZAP' : 'VYP'), 352, 168, s.mag ? C.ok : C.ink, 10); }});

  LABS.cdsem = {
    hint:'Obraz SEM zobrazuje polykremíkové hradlo. Hrany svietia (sekundárne elektróny). Presuň oba žlté kurzory na maximá signálu na hranách a ULOŽ MERANIE.', buttons:['ULOŽIŤ MERANIE'],
    init(s) { s.eL = Math.round(rnd(110, 130)); s.eR = s.eL + 175 + Math.round(rnd(-6, 6)); s.c = [60, 300]; s.drag = -1; s.noise = Array.from({length:300}, () => [rnd(20, 330), rnd(20, 170), rnd(0.1, 0.5)]); },
    sig(s, x) { const e = d => Math.exp(-(d * d) / 20); return 0.25 + (x > s.eL && x < s.eR ? 0.15 : 0) + 0.6 * (e(x - s.eL) + e(x - s.eR)); },
    down(s, x) { s.drag = Math.abs(x - s.c[0]) < Math.abs(x - s.c[1]) ? 0 : 1; s.c[s.drag] = clamp(x, 20, 330); },
    move(s, x) { if (s.drag >= 0) s.c[s.drag] = clamp(x, 20, 330); },
    up(s) { s.drag = -1; },
    key(s, k) { const d = {ArrowLeft:-1, ArrowRight:1}[k], i = {ArrowUp:0, ArrowDown:1}[k]; if (i !== undefined) s.sel = i; if (d) s.c[s.sel || 0] = clamp(s.c[s.sel || 0] + d, 20, 330); },
    button(s) {
      const [a, b] = [...s.c].sort((p, q) => p - q);
      if (Math.abs(a - s.eL) <= 3 && Math.abs(b - s.eR) <= 3) win(s, `CD = ${num((b - a) * 2)} nm – v tolerancii 350 ± 20 nm.`);
      else s.msg = 'Kurzory nie sú na hranách – hrana je tam, kde má profil signálu maximum.';
    },
    draw(s) {
      for (let x = 20; x < 330; x += 2) { const v = this.sig(s, x) * 255 | 0; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x, 20, 2, 150); }
      s.noise.forEach(([x, y, a]) => { g.fillStyle = `rgba(255,255,255,${a * 0.4})`; g.fillRect(x, y, 1.5, 1.5); });
      line(Array.from({length:155}, (_, i) => [20 + i * 2, 250 - this.sig(s, 20 + i * 2) * 60]), C.ok, 1.5); txt('profil signálu SE', 22, 186, C.mut, 9);
      s.c.forEach(c => line([[c, 20], [c, 252]], C.warn, 1.5));
      panel(); meter(40, 'Zmeraná šírka (CD)', Math.abs(s.c[1] - s.c[0]) * 2, 0, 700, 330, 370, 'nm'); txt('1 px = 2 nm', 352, 80, C.mut, 9); txt('800 V – nízke napätie', 352, 98, C.mut, 9); txt('šípky: ↑↓ výber, ←→ posun', 352, 130, C.mut, 8);
    }
  };

  const IONS = [['B⁺', 11, '#8fd19e'], ['P⁺', 31, '#f3c35c'], ['As⁺', 75, C.n]];
  const ionR = (m, B) => 100 * Math.sqrt(m / 75) * 0.8 / B;
  const through = s => IONS.find(([, m]) => Math.abs(ionR(m, s.v) - 100) < 3);
  LABS.implant = {
    hint:'1) Nastav pole separačného magnetu tak, aby štrbinou prešli len ióny As⁺ (m = 75). 2) Drž IMPLANTOVAŤ a pusti pri dávke 2·10¹⁵ cm⁻² (±10 %).',
    slider:{label:'Pole magnetu', min:0.3, max:1.2, step:0.005, value:0.45, unit:'T', d:3}, hold:'IMPLANTOVAŤ',
    init(s) { s.dose = 0; },
    tick(s) {
      const th = through(s);
      if (s.hold) {
        if (!th) { s.msg = 'Štrbinou neprechádzajú žiadne ióny – nastav magnet.'; return; }
        if (th[0] !== 'As⁺') return fail(s, `Štrbinou prechádzajú ióny ${th[0]} – implantoval by si nesprávny dopant!`);
        s.dose += 0.012; s.msg = 'Implantácia As⁺, 50 keV, náklon 7°…';
        if (s.dose > 2.2) return fail(s, 'Dávka prekročila 2,2·10¹⁵ cm⁻² – oblasti n⁺ by mali iný odpor a hĺbku. Implantáciu nemožno vrátiť.');
      } else s.msg = th ? `Štrbinou prechádzajú ióny ${th[0]}.` : 'Nastav magnet – štrbinou zatiaľ nič neprechádza.';
      if (s.rel && s.dose >= 1.8) win(s, 'Dávka 2·10¹⁵ cm⁻² As⁺ – source a drain sú samozarovnané k hradlu.');
    },
    draw(s) {
      const ox = 60, oy = 200, th = through(s);
      rr(8, oy - 10, 52, 20, 4, '#5f7682'); txt('iónový zdroj', 8, oy + 24, C.mut, 8);
      g.save(); g.beginPath(); g.rect(0, 0, 340, H); g.clip(); g.fillStyle = '#8f6ad822'; g.fillRect(ox, oy - 130, 130, 135);
      IONS.forEach(([n, m, c]) => { const r = ionR(m, s.v); g.setLineDash([6, 6]); g.lineDashOffset = -s.t; g.beginPath(); g.arc(ox, oy - r, r, Math.PI / 2, 0, true); g.strokeStyle = c; g.lineWidth = 2.5; g.stroke(); g.setLineDash([]); txt(n, ox + r + 4, oy - r + 14, c, 9); });
      g.restore(); txt('magnet', ox + 4, oy - 118, C.mut, 8);
      rr(ox + 78, oy - 103, 18, 6, 1, '#9aa7b0'); rr(ox + 104, oy - 103, 18, 6, 1, '#9aa7b0'); txt('štrbina', ox + 126, oy - 96, C.mut, 8);
      rr(ox + 88, 46, 24, 40, 3, '#5f7682'); txt('urýchľovač 50 kV', ox + 116, 70, C.mut, 8); rr(ox + 50, 18, 100, 8, 1, C.pSi); txt('wafer (náklon 7°)', ox + 154, 26, C.mut, 8);
      if (th) { g.setLineDash([6, 6]); g.lineDashOffset = -s.t; line([[ox + 100, oy - 100], [ox + 100, 28]], th[2], 2.5); g.setLineDash([]); }
      panel(); meter(40, 'Pole magnetu B', s.v, 0.3, 1.2, 0.777, 0.825, 'T', 3); meter(90, 'Dávka', s.dose, 0, 2.5, 1.8, 2.2, '·10¹⁵ cm⁻²', 2);
      txt('polomer r ∝ √m / B', 352, 130, C.mut, 9); txt('Štrbinou: ' + (th ? th[0] : '—'), 352, 150, th && th[0] === 'As⁺' ? C.ok : C.ink, 10);
    }
  };

  // Tepelné spracovanie: drž ohrev, teplota sleduje nastavenú hodnotu, počíta sa čas v okne.
  function thermal(o) {
    return {
      hint:o.hint, slider:o.slider, hold:o.hold,
      init(s) { s.T = 25; s.inw = 0; s.hist = []; },
      tick(s) {
        s.T += s.hold ? (s.v - s.T) * o.k : (25 - s.T) * o.k * 0.6; if (s.t % 4 === 0) { s.hist.push(s.T); if (s.hist.length > 150) s.hist.shift(); }
        if (s.T > o.hot) return fail(s, o.hotMsg);
        if (s.hold) { if (s.T >= o.win[0] && s.T <= o.win[1]) { s.inw += o.scale / 60; s.msg = o.msg; } else s.msg = s.T < o.win[0] ? o.coldMsg : 'Teplota je nad oknom.'; }
        if (s.inw >= o.need) win(s, o.done);
      },
      draw(s) {
        o.look(s, clamp(s.inw / o.need, 0, 1));
        panel(); meter(40, 'Teplota', s.T, 0, o.slider.max, o.win[0], o.win[1], '°C'); meter(90, 'Čas v okne', s.inw, 0, o.need, o.need, o.need, o.unit, 1);
        rr(352, 116, 150, 70, 4, '#0b1f2e'); if (s.hist.length > 1) line(s.hist.map((T, i) => [352 + i, 184 - T / o.slider.max * 66]), C.warn, 1.5); txt('T(t)', 356, 128, C.mut, 8);
        txt(o.note, 352, 206, C.mut, 9);
      }
    };
  }
  LABS.anneal = thermal({hint:'RTA: nastav teplotu, drž ZAPNÚŤ LAMPY a udrž wafer v okne 950–1 050 °C počas 10 s. Mriežka sa obnoví a dopanty sa aktivujú.',
    slider:{label:'Nastavená teplota', min:600, max:1250, step:10, value:700, unit:'°C'}, hold:'ZAPNÚŤ LAMPY', k:0.04, win:[950, 1050], hot:1100, need:10, scale:1, unit:'s', note:'halogénové lampy · N₂',
    hotMsg:'Nad ~1 100 °C dopanty rýchlo difundujú – prechody sú príliš hlboké a kanál sa skracuje.', coldMsg:'Pod ~950 °C sa dopanty za sekundy dostatočne neaktivujú.',
    msg:'Mriežka sa obnovuje, atómy As prechádzajú na substitučné pozície.', done:'Dopanty sú aktivované s minimálnou difúziou – RTA trvalo len sekundy.',
    look(s, p) {
      const gl = clamp((s.T - 300) / 800, 0, 1);
      for (let i = 0; i < 9; i++) { const c = `rgba(255,${150 + 90 * gl},80,${0.2 + 0.8 * gl})`; rr(30 + i * 33, 12, 22, 12, 6, c); rr(30 + i * 33, 236, 22, 12, 6, c); }
      rr(30, 36, 290, 190, 6, '#16384a'); txt('● Si   ● As (dopant)', 36, 220, C.mut, 8);
      for (let i = 0; i < 9; i++) for (let j = 0; j < 5; j++) { const k = i * 5 + j, dop = k % 7 === 3, a = (1 - p) * 14 * (dop ? 1.6 : 0.6); circ(55 + i * 30 + Math.sin(k * 12.9) * a, 60 + j * 32 + Math.cos(k * 7.3) * a, dop ? 7 : 6, dop ? C.n : '#9fb3c2'); }
    }});
  LABS.sinter = thermal({hint:'Legovanie v N₂/H₂: nastav teplotu, drž OHRIEVAŤ a udrž 400–450 °C počas 25 minút (v hre zrýchlene).',
    slider:{label:'Nastavená teplota', min:200, max:600, step:5, value:250, unit:'°C'}, hold:'OHRIEVAŤ', k:0.01, win:[400, 450], hot:500, need:25, scale:3, unit:'min', note:'N₂ + 5–10 % H₂',
    hotMsg:'Nad ~500 °C hliník rozpúšťa kremík a prerastá do prechodu (spiking) – skrat!', coldMsg:'Pri nízkej teplote sa kontakt nezleguje – kontaktný odpor zostáva vysoký.',
    msg:'Al preniká tenkým natívnym oxidom, vodík pasivuje rozhranie Si/SiO₂.', done:'Kontakty Al–Si sú ohmické a vodík pasivoval povrchové stavy na rozhraní Si/SiO₂.',
    look(s, p) {
      rr(20, 24, 310, 56, 28, '#3a4b55'); const hot = clamp((s.T - 25) / 450, 0, 1);
      for (let i = 0; i < 12; i++) rr(40 + i * 24, 18, 8, 68, 3, `rgba(255,${120 + 60 * hot},60,${0.2 + 0.7 * hot})`);
      g.fillStyle = C.pSi; g.fillRect(40, 190, 270, 50); g.fillStyle = C.n; g.fillRect(120, 190, 110, 16);
      g.fillStyle = C.ild; g.fillRect(40, 150, 80, 40); g.fillRect(230, 150, 80, 40); g.fillStyle = C.al; g.fillRect(110, 130, 130, 60);
      for (let x = 124; x < 226; x += 8) { g.fillStyle = `rgba(169,220,234,${1 - p})`; g.fillRect(x, 188, 5, 3); }
      for (let k = 0; k < 8; k++) circ(k < 4 ? 50 + k * 20 : 240 + (k - 4) * 20, 190, 3, p > (k + 1) / 9 ? C.ok : C.bad);
      txt('● nenasýtené väzby → pasivované H', 40, 104, C.mut, 8); txt('natívny oxid v kontakte', 140, 124, C.mut, 8);
    }});

  LABS.rs = {
    hint:'Ťahaj hlavu štvorbodovej sondy na testovaciu štruktúru n⁺ a pusti ju – hroty dosadnú. Potom vyber správne vypočítaný vrstvový odpor.', buttons:['10,0 Ω/□', '50,0 Ω/□', '2,4 Ω/□'],
    init(s) { s.x = 80; s.y = 70; s.on = false; s.drag = null; },
    down(s, x, y) { if (Math.abs(x - s.x) < 45 && Math.abs(y - s.y) < 35) { s.drag = [x - s.x, y - s.y]; s.on = false; } },
    move(s, x, y) { if (s.drag) { s.x = clamp(x - s.drag[0], 50, 290); s.y = clamp(y - s.drag[1], 40, 200); } },
    up(s) { if (!s.drag) return; s.drag = null; s.on = Math.abs(s.x - 210) < 35 && Math.abs(s.y - 150) < 20; s.msg = s.on ? 'Hroty dosadli: vonkajšie vedú I = 1,000 mA, vnútorné merajú U = 11,04 mV.' : 'Hroty nie sú na testovacej štruktúre n⁺.'; },
    key(s, k) { const d = {ArrowLeft:[-5, 0], ArrowRight:[5, 0], ArrowUp:[0, -5], ArrowDown:[0, 5]}[k]; if (d) { s.drag = [0, 0]; this.move(s, s.x + d[0], s.y + d[1]); this.up(s); } },
    button(s, i) {
      if (!s.on) { s.msg = 'Najprv polož sondu na štruktúru n⁺.'; return; }
      i === 1 ? win(s, 'R□ = 4,53 · U / I = 4,53 · 11,04 mV / 1 mA ≈ 50 Ω/□ – v špecifikácii.') : fail(s, 'Nesprávne. R□ = (π / ln 2) · U / I ≈ 4,53 · 11,04 mV / 1 mA ≈ 50 Ω/□.');
    },
    draw(s) {
      rr(20, 20, 310, 220, 8, '#2e5a6e'); rr(150, 120, 120, 60, 4, C.n); txt('TEST n⁺', 210, 198, C.ink, 9, 'center');
      const y = s.y + (s.on ? 6 : 0); rr(s.x - 40, y - 36, 80, 24, 5, '#9aa7b0', '#5f7682');
      for (let k = 0; k < 4; k++) line([[s.x - 24 + k * 16, y - 12], [s.x - 24 + k * 16, y]], '#d9c37a', 2);
      if (s.on) { g.setLineDash([4, 4]); g.lineDashOffset = -s.t / 2; line([[s.x - 24, y + 4], [s.x + 24, y + 4]], C.warn, 1.5); g.setLineDash([]); }
      panel(); txt('I (vonkajšie hroty)', 352, 36, C.mut, 9); txt(s.on ? '1,000 mA' : '—', 352, 54, C.ink, 12);
      txt('U (vnútorné hroty)', 352, 82, C.mut, 9); txt(s.on ? '11,04 mV' : '—', 352, 100, C.ink, 12); txt('R□ = (π/ln 2)·U/I', 352, 140, C.mut, 9); txt('  ≈ 4,53·U/I', 352, 156, C.mut, 9);
    }
  };

  // ---------- TEST ----------
  LABS.probe = {
    hint:'Ťahaj hrotovú kartu, kým hroty nedosadnú na pady čipu (žlté štvorčeky), potom spusti TEST WAFERA.', buttons:['TEST WAFERA'],
    init(s) { s.x = 60; s.y = 70; s.drag = null; s.run = -1; s.map = []; for (let i = 0; i < 10; i++) for (let j = 0; j < 10; j++) { const x = i - 4.5, y = j - 4.5, r2 = x * x + y * y; if (r2 <= 22) s.map.push({i, j, ok:Math.random() > (r2 > 15 ? 0.45 : 0.06), st:0}); } },
    down(s, x, y) { if (s.run < 0 && x < 175) s.drag = [x - s.x, y - s.y]; },
    move(s, x, y) { if (s.drag) { s.x = clamp(x - s.drag[0], 40, 150); s.y = clamp(y - s.drag[1], 60, 190); } },
    up(s) { s.drag = null; s.msg = Math.hypot(s.x - 95, s.y - 125) <= 4 ? 'Hroty sú na padoch.' : 'Hroty ešte nie sú na padoch.'; },
    key(s, k) { const d = {ArrowLeft:[-1, 0], ArrowRight:[1, 0], ArrowUp:[0, -1], ArrowDown:[0, 1]}[k]; if (d && s.run < 0) { s.x += d[0]; s.y += d[1]; this.up(s); } },
    button(s) { if (s.run >= 0) return; if (Math.hypot(s.x - 95, s.y - 125) > 4) { s.msg = 'Hroty nie sú na padoch – zarovnaj kartu.'; return; } s.run = 0; },
    tick(s) {
      if (s.run < 0 || s.t % 5) return;
      if (s.run < s.map.length) { s.map[s.run].st = 1; s.run++; s.msg = 'Meria sa čip ' + s.run + ' / ' + s.map.length + '…'; }
      else win(s, `Výťažnosť ${num(s.map.filter(d => d.ok).length / s.map.length * 100)} %. Chybné čipy sú hlavne na okraji waferu – typický okrajový efekt.`);
    },
    draw(s) {
      rr(30, 60, 130, 130, 3, '#53616b'); [[50, 80], [140, 80], [50, 170], [140, 170]].forEach(([x, y]) => rr(x - 5, y - 5, 10, 10, 1, '#d9c37a'));
      circ(s.x, s.y, 58, null, '#9aa7b0'); [[-45, -45], [45, -45], [-45, 45], [45, 45]].forEach(([dx, dy]) => { line([[s.x + dx * 0.6, s.y + dy * 0.6], [s.x + dx, s.y + dy]], '#e2e6ea', 2); circ(s.x + dx, s.y + dy, 2, C.warn); });
      txt('hrotová karta', 34, 222, C.mut, 9);
      circ(258, 125, 80, '#2e5a6e'); s.map.forEach(d => rr(190 + d.i * 13.6, 57 + d.j * 13.6, 12, 12, 1, d.st ? (d.ok ? C.ok : C.bad) : '#5a8ea0'));
      const cur = s.map[s.run - 1]; panel(); txt('I_D – U_GS', 352, 30, C.mut, 9); rr(352, 38, 150, 90, 4, '#0b1f2e');
      if (cur) { const pts = []; for (let v = 0; v <= 3; v += 0.1) pts.push([356 + v * 46, 124 - (cur.ok ? Math.max(0, v - 0.7) ** 2 * 15 : 3 + v * 2)]); line(pts, cur.ok ? C.ok : C.bad, 1.5); }
      txt('dobrý ' + s.map.filter(d => d.st && d.ok).length + ' · chybný ' + s.map.filter(d => d.st && !d.ok).length, 352, 150, C.ink, 10);
    }
  };

  // ---------- BACK-END ----------
  LABS.dicing = {
    hint:'Wafer je na dicing fólii. Nastav posuv a drž REZAŤ – kotúč postupne prejde všetkých 10 deliacich drážok. Príliš rýchly posuv spôsobí odštiepky.',
    slider:{label:'Posuv', min:5, max:150, step:5, value:120, unit:'mm/s'}, hold:'REZAŤ',
    init(s) { s.line = 0; s.p = 0; s.chip = 0; },
    tick(s) {
      if (!s.hold) return; s.p += s.v / 2000;
      if (s.v > 80) { s.chip += (s.v - 80) / 2000; s.msg = 'Príliš rýchly posuv – na hranách vznikajú odštiepky!'; } else s.msg = 'Kotúč reže, voda chladí a odplavuje kremíkový prach.';
      if (s.chip > 1) return fail(s, 'Príliš veľa odštiepkov (chipping) a trhlín na hranách čipov. Zníž posuv.');
      if (s.p >= 1) { s.p = 0; s.line++; if (s.line >= 10) win(s, 'Všetky drážky sú prerezané – čipy zostávajú na fólii pre pick & place.'); }
    },
    seg(l, p) { const d = (l % 5 - 2) * 40, h = Math.sqrt(110 * 110 - d * d), a = -h + 2 * h * p; return l < 5 ? [[170 - h, 130 + d], [170 + a, 130 + d]] : [[170 + d, 130 - h], [170 + d, 130 + a]]; },
    draw(s) {
      circ(170, 130, 124, '#4f86c6'); circ(170, 130, 110, '#5a7f92');
      for (let l = 0; l < 10; l++) line(this.seg(l, 1), '#ffffff22', 1);
      for (let l = 0; l < Math.min(s.line, 10); l++) line(this.seg(l, 1), C.bg, 2.5);
      if (s.line < 10) {
        const sg = this.seg(s.line, s.p); line(sg, C.bg, 2.5); const [bx, by] = sg[1];
        g.save(); g.translate(bx, by); g.rotate(s.t / 3); rr(-10, -10, 20, 20, 10, '#c8cdd4', '#7d8a93'); line([[-10, 0], [10, 0]], '#7d8a93', 1); g.restore();
        if (s.hold) for (let k = 0; k < 6; k++) circ(bx + rnd(-14, 14), by + rnd(-14, 14), 1.5, '#9fd6ef');
      }
      panel(); meter(40, 'Posuv', s.v, 5, 150, 20, 80, 'mm/s'); meter(90, 'Odštiepky', s.chip * 100, 0, 100, 0, 30, '%'); txt('Drážka ' + Math.min(s.line + 1, 10) + ' / 10', 352, 130, C.ink, 10); txt('diamantový kotúč · voda', 352, 150, C.mut, 9);
    }
  };

  LABS.dieattach = {
    hint:'Ťahaj dobrý čip z fólie na podložku leadframu s nadávkovaným Ag-epoxidom. Čipy s červeným krížikom boli pri wafer sorte chybné.',
    init(s) { s.dies = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) s.dies.push({x:40 + i * 44, y:70 + j * 44, ok:!(i === 1 && j === 0 || i === 2 && j === 2)}); s.drag = null; },
    down(s, x, y) { const d = s.dies.find(d => x > d.x && x < d.x + 34 && y > d.y && y < d.y + 34); if (d) s.drag = {d, dx:x - d.x, dy:y - d.y, ox:d.x, oy:d.y}; },
    move(s, x, y) { if (s.drag) { s.drag.d.x = x - s.drag.dx; s.drag.d.y = y - s.drag.dy; } },
    up(s) {
      if (!s.drag) return; const {d, ox, oy} = s.drag; s.drag = null;
      const back = m => { d.x = ox; d.y = oy; s.msg = m; };
      if (Math.abs(d.x - 250) > 30 || Math.abs(d.y - 108) > 30) return back('Čip musí ísť na podložku leadframu (vpravo).');
      if (!d.ok) return fail(s, 'Tento čip bol pri wafer sorte označený ako chybný – montovať sa nesmie!');
      if (Math.abs(d.x - 250) > 5 || Math.abs(d.y - 108) > 5) return back('AOI: čip je posunutý mimo toleranciu. Polož ho presnejšie do stredu podložky.');
      d.x = 250; d.y = 108; win(s, 'AOI: poloha a rotácia sú v tolerancii. Epoxid sa vytvrdí v peci pri ~150–200 °C.');
    },
    draw(s) {
      rr(20, 50, 160, 160, 8, '#4f86c6'); txt('dicing fólia', 28, 228, C.mut, 9);
      rr(230, 88, 74, 74, 4, '#c8894f'); for (let k = 0; k < 4; k++) { rr(205, 92 + k * 18, 20, 8, 2, '#c8894f'); rr(309, 92 + k * 18, 20, 8, 2, '#c8894f'); }
      circ(267, 125, 8, '#d9dde2'); rr(248, 106, 38, 38, 2, null, '#ffffff66'); txt('leadframe + Ag-epoxid', 214, 180, C.mut, 9);
      const draw = d => { rr(d.x, d.y, 34, 34, 2, '#53616b', '#8aa0ad'); if (!d.ok) { line([[d.x + 8, d.y + 8], [d.x + 26, d.y + 26]], C.bad, 3); line([[d.x + 26, d.y + 8], [d.x + 8, d.y + 26]], C.bad, 3); } };
      s.dies.filter(d => !s.drag || d !== s.drag.d).forEach(draw); if (s.drag) draw(s.drag.d);
      panel(); txt('Ag-epoxid: 150–200 °C', 352, 36, C.mut, 9); txt('Au–Si eutektikum: 363 °C', 352, 54, C.mut, 9); txt('Ag spekanie: ~250 °C + tlak', 352, 72, C.mut, 9); txt('AOI: poloha ± 5 µm', 352, 104, C.ink, 10);
    }
  };

  const PADS = [[134, 105], [134, 130], [134, 155]], LEADS = [[40, 60], [40, 130], [40, 200]];
  LABS.wirebond = {
    hint:'Klikni na pad čipu a potom na vývod s rovnakým číslom. Bonder urobí guľôčkový bond na pade a klinový (stitch) bond na vývode. Nakoniec over spoje PULL TESTOM.', buttons:['PULL TEST'],
    init(s) { s.sel = -1; s.w = []; s.pull = 0; },
    down(s, x, y) {
      const p = PADS.findIndex(([px, py]) => Math.hypot(x - px, y - py) < 11), l = LEADS.findIndex(([lx, ly]) => Math.abs(x - lx) < 26 && Math.abs(y - ly) < 12);
      if (p >= 0 && !s.w.includes(p)) { s.sel = p; s.msg = 'Guľôčkový bond na pade ' + (p + 1) + '. Teraz klikni na vývod ' + (p + 1) + '.'; return; }
      if (l >= 0 && s.sel >= 0) {
        if (l !== s.sel) { s.msg = 'Tento vývod nepatrí k padu ' + (s.sel + 1) + ' – drôt by spojil nesprávny signál.'; return; }
        s.w.push(l); s.sel = -1; s.msg = s.w.length < 3 ? 'Stitch bond na vývode je hotový.' : 'Všetky drôty sú hotové – spusti PULL TEST.';
      }
    },
    button(s) { if (s.w.length < 3) { s.msg = 'Najprv prepoj všetky 3 pady.'; return; } if (!s.pull) s.pull = 1; },
    tick(s) { if (!s.pull) return; s.pull++; s.msg = 'Pull test: háčik ťahá drôt… ' + num(Math.min(8.5, s.pull / 10), 1) + ' gf'; if (s.pull > 90) win(s, 'Drôt sa pretrhol pri 8,5 gf uprostred slučky – spoje sú pevnejšie ako drôt, vyhovuje.'); },
    draw(s) {
      rr(124, 80, 100, 100, 3, '#53616b'); txt('čip', 174, 135, C.mut, 9, 'center');
      PADS.forEach(([x, y], i) => { rr(x - 6, y - 6, 12, 12, 1, s.sel === i ? C.warn : '#d9c37a'); txt(String(i + 1), x + 12, y + 3, C.mut, 8); });
      LEADS.forEach(([x, y], i) => { rr(x - 26, y - 8, 52, 16, 2, '#c8894f'); txt(String(i + 1), x, y + 4, '#0b1f2e', 10, 'center'); });
      s.w.forEach(i => { const [px, py] = PADS[i], [lx, ly] = LEADS[i], lift = i === 0 && s.pull ? Math.min(30, s.pull / 3) : 0;
        g.beginPath(); g.moveTo(px, py); g.quadraticCurveTo((px + lx) / 2, Math.min(py, ly) - 40 - lift, lx + 16, ly); g.strokeStyle = '#e6c35c'; g.lineWidth = 2; g.stroke(); circ(px, py, 4, '#e6c35c');
        if (lift) line([[(px + lx) / 2, Math.min(py, ly) - 22 - lift], [(px + lx) / 2, 10]], '#9aa7b0', 2); });
      panel(); txt('Au drôt 25 µm', 352, 36, C.mut, 9); txt('ultrazvuk + sila + 150 °C', 352, 54, C.mut, 9); txt('Drôty: ' + s.w.length + ' / 3', 352, 86, C.ink, 11); txt('Pull test: ' + (s.pull ? num(Math.min(8.5, s.pull / 10), 1) + ' gf' : '—'), 352, 106, C.ink, 11);
    }
  };

  LABS.mold = {
    hint:'Nastav prenosový tlak a drž VSTREKOVAŤ. Hmota musí zaplniť formu skôr, než zgélovatie (~10 s), ale príliš vysoký tlak ohne drôtiky (wire sweep).',
    slider:{label:'Prenosový tlak', min:1, max:15, step:0.5, value:2, unit:'MPa', d:1}, hold:'VSTREKOVAŤ',
    init(s) { s.f = 0; s.sw = 0; s.time = 0; },
    tick(s) {
      if (s.f > 0 || s.hold) s.time += 1 / 60;
      if (s.time > 10) return fail(s, 'Hmota zgélovatela skôr, než zaplnila formu – neúplné zaplnenie a dutiny. Zvýš tlak.');
      if (!s.hold) return;
      s.f += s.v * 0.0008; s.sw += Math.max(0, s.v - 9) * 0.004; s.msg = s.v > 9 ? 'Vysoký tlak – tok hmoty ohýba drôtiky!' : 'EMC (~175 °C) tečie do dutiny formy…';
      if (s.sw > 1) return fail(s, 'Tok hmoty ohol drôtiky až po vzájomný skrat (wire sweep). Zníž tlak.');
      if (s.f >= 1) { s.f = 1; win(s, 'Forma je zaplnená bez dutín. Nasleduje dotvrdenie (post-mold cure) ~175 °C.'); }
    },
    draw(s) {
      rr(30, 30, 300, 50, 4, '#6c7a82'); rr(30, 190, 300, 50, 4, '#6c7a82'); g.fillStyle = '#2a3a44'; g.fillRect(60, 80, 240, 110);
      g.fillStyle = '#1d2429'; g.fillRect(60, 80, 240 * s.f, 110); rr(10, 120, 50, 30, 3, '#4a5a64'); txt('piest', 14, 168, C.mut, 8);
      rr(70, 150, 220, 8, 1, '#c8894f'); rr(150, 136, 60, 14, 2, '#53616b');
      const sw = Math.min(1, s.sw) * 30 * Math.min(1, s.f * 2);
      [[150, 100], [210, 260]].forEach(([a, b]) => { g.beginPath(); g.moveTo(a < 180 ? 152 : 208, 138); g.quadraticCurveTo((a + b) / 2 + sw, 100, a < 180 ? 100 : 260, 150); g.strokeStyle = '#e6c35c'; g.lineWidth = 1.5; g.stroke(); });
      txt('EMC', 64, 96, C.mut, 9);
      panel(); meter(40, 'Prenosový tlak', s.v, 1, 15, 3, 9, 'MPa', 1); meter(90, 'Zaplnenie', s.f * 100, 0, 100, 100, 100, '%'); meter(140, 'Čas do gélovania', s.time, 0, 10, 0, 8, 's', 1); meter(190, 'Ohyb drôtikov', Math.min(1, s.sw) * 100, 0, 100, 0, 20, '%');
    }
  };

  LABS.xray = find({
    hint:'Prezri zapuzdrený čip röntgenom aj akustickým mikroskopom (SAT). Nájdi dutinu (void) v spoji pod čipom na röntgene a delamináciu na SAT – delamináciu röntgen neukáže.', views:['RÖNTGEN', 'SAT'],
    targets:() => [{x:rnd(140, 200), y:rnd(110, 150), r:9, label:'void', view:0}, {x:rnd(130, 210), y:96, r:10, label:'delaminácia', view:1}],
    draw(s) {
      const [v, d] = s.targets;
      if (s.view === 0) {
        g.fillStyle = '#c9ced2'; g.fillRect(40, 30, 260, 200); rr(70, 50, 200, 160, 6, '#9aa1a7'); rr(115, 85, 110, 90, 2, '#4d5358');
        for (let k = 0; k < 5; k++) { rr(44, 60 + k * 32, 26, 10, 1, '#4d5358'); rr(270, 60 + k * 32, 26, 10, 1, '#4d5358'); }
        rr(125, 95, 90, 70, 2, '#6b7177'); ell(v.x, v.y, 9, 7, '#a9b0b6');
        for (let k = 0; k < 4; k++) { line([[130, 102 + k * 18], [62, 65 + k * 32]], '#2e3236', 1); line([[210, 102 + k * 18], [278, 65 + k * 32]], '#2e3236', 1); }
      } else {
        g.fillStyle = '#0d1a3a'; g.fillRect(40, 30, 260, 200); rr(70, 50, 200, 160, 6, '#1d3b8a'); rr(125, 95, 90, 70, 2, '#2a5bb8');
        const grd = g.createRadialGradient(d.x, d.y, 1, d.x, d.y, 16); grd.addColorStop(0, '#fff36b'); grd.addColorStop(0.5, '#ff4d3a'); grd.addColorStop(1, '#2a5bb800'); g.fillStyle = grd; g.fillRect(d.x - 18, d.y - 18, 36, 36);
      }
    },
    side(s) { txt(s.view ? 'SAT: ultrazvuk cez vodu,' : 'RTG: hustý kov tieni,', 352, 96, C.mut, 9); txt(s.view ? 'odraz od rozhrania so vzduchom' : 'dutina je svetlejšia', 352, 112, C.mut, 9); },
    done:'Void zaberá < 5 % plochy (vyhovuje). Delaminácia je dôvod na vyradenie kusu a analýzu procesu zapuzdrenia.'
  });

  LABS.finaltest = {
    hint:'Tester meria každý zapuzdrený čip. Špecifikácia: U_th = 0,5–1,0 V a I_off < 1 nA. Zaraď čip do BIN 1 (vyhovuje) alebo BIN 2 (nevyhovuje).', buttons:['BIN 1 – PASS', 'BIN 2 – FAIL'],
    init(s) { s.chips = [[0.72, 0.05], [0.68, 0.08], [1.24, 0.04], [0.81, 3.2], [0.63, 0.1]].sort(() => Math.random() - 0.5); s.k = 0; s.bins = [0, 0]; },
    button(s, i) {
      const [vt, io] = s.chips[s.k], ok = vt >= 0.5 && vt <= 1 && io < 1;
      if ((i === 0) !== ok) return fail(s, ok ? `Čip vyhovuje (U_th = ${num(vt, 2)} V, I_off = ${num(io, 2)} nA) – patrí do BIN 1.` : `Čip nevyhovuje: ${vt > 1 || vt < 0.5 ? 'U_th = ' + num(vt, 2) + ' V je mimo 0,5–1,0 V' : 'I_off = ' + num(io, 1) + ' nA > 1 nA'} – patrí do BIN 2.`);
      s.bins[i]++; s.k++; s.msg = 'Zaradené do BIN ' + (i + 1) + '.';
      if (s.k === s.chips.length) win(s, `Hotovo: ${s.bins[0]} vyhovujúce, ${s.bins[1]} vyradené. Tranzistory sú pripravené na expedíciu!`);
    },
    draw(s) {
      const [vt, io] = s.chips[Math.min(s.k, s.chips.length - 1)];
      rr(20, 20, 310, 220, 6, '#0d2233'); line([[50, 40], [50, 210], [320, 210]], '#456', 1); txt('U_GS (V)', 270, 228, C.mut, 9); txt('I_D', 28, 42, C.mut, 9);
      const pts = []; for (let v = 0; v <= 3; v += 0.05) pts.push([50 + v / 3 * 270, 210 - Math.min(1, (v > vt ? (v - vt) ** 2 : 0) * 0.25 + io * 0.02) * 160]); line(pts, C.ok, 2);
      line([[50 + vt / 3 * 270, 205], [50 + vt / 3 * 270, 215]], C.warn, 2); txt('U_th', 50 + vt / 3 * 270 - 10, 200, C.warn, 9);
      panel(); txt(`Čip ${Math.min(s.k + 1, s.chips.length)} / ${s.chips.length}`, 352, 36, C.ink, 12); txt(`U_th = ${num(vt, 2)} V`, 352, 64, C.ink, 11); txt(`I_off = ${num(io, 2)} nA`, 352, 84, C.ink, 11);
      txt(`BIN 1: ${s.bins[0]}   BIN 2: ${s.bins[1]}`, 352, 120, C.mut, 10); txt('spec: 0,5 ≤ U_th ≤ 1,0 V', 352, 150, C.mut, 9); txt('      I_off < 1 nA', 352, 166, C.mut, 9);
    }
  };

  // ---------- engine ----------
  function runLab(id, host, onWin) {
    const L = LABS[id]; if (!L) return null;
    host.innerHTML = `<div class="lab"><p class="lab-hint"></p><canvas class="lab-canvas" tabindex="0" aria-label="Interaktívna ukážka procesu"></canvas><div class="lab-ui"></div><p class="lab-status" aria-live="polite"></p></div>`;
    host.querySelector('.lab-hint').textContent = L.hint;
    const cv = host.querySelector('canvas'), ui = host.querySelector('.lab-ui'), st = host.querySelector('.lab-status'), ctx = cv.getContext('2d');
    const dpr = Math.min(root.devicePixelRatio || 1, 2); cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const sl = L.slider;
    ui.innerHTML = (sl ? `<label class="lab-slider">${sl.label} <input type="range" min="${sl.min}" max="${sl.max}" step="${sl.step}"><output></output></label>` : '')
      + (L.buttons || []).map((b, i) => `<button type="button" class="secondary-btn lab-btn" data-i="${i}">${b}</button>`).join('')
      + (L.hold ? `<button type="button" class="primary-btn lab-hold">${L.hold}</button>` : '')
      + '<button type="button" class="secondary-btn lab-retry" hidden>↺ SKÚSIŤ ZNOVA</button>';
    const input = ui.querySelector('input'), out = ui.querySelector('output'), holdBtn = ui.querySelector('.lab-hold'), retry = ui.querySelector('.lab-retry');
    let s, raf, won = false, prev = false, last = performance.now(), acc = 0, shown = '';
    const showV = () => { if (out) out.textContent = num(s.v, sl.d || 0) + ' ' + sl.unit; };
    const reset = () => { s = {t:0, hold:false, v:sl ? sl.value : 0, msg:'', win:false, fail:null}; L.init && L.init(s); if (input) input.value = s.v; showV(); };
    const done = () => s.win || s.fail;
    const setHold = h => { s.hold = h && !done(); if (holdBtn) holdBtn.classList.toggle('on', s.hold); };
    reset();
    if (input) input.oninput = () => { s.v = +input.value; showV(); };
    ui.querySelectorAll('.lab-btn').forEach(b => b.onclick = () => { if (!done()) L.button(s, +b.dataset.i); });
    if (holdBtn) { holdBtn.addEventListener('pointerdown', e => { e.preventDefault(); holdBtn.setPointerCapture(e.pointerId); setHold(true); }); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev => holdBtn.addEventListener(ev, () => setHold(false))); }
    retry.onclick = () => { reset(); won = false; };
    const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
    cv.addEventListener('pointerdown', e => { if (done()) return; cv.setPointerCapture(e.pointerId); L.down && L.down(s, ...pos(e)); });
    cv.addEventListener('pointermove', e => { if (!done() && e.buttons) L.move && L.move(s, ...pos(e)); });
    cv.addEventListener('pointerup', e => { if (!done()) L.up && L.up(s, ...pos(e)); });
    const kd = e => {
      if (e.code === 'Space') { e.preventDefault(); if (!e.repeat && L.hold) setHold(true); }
      else if (L.key && e.key.startsWith('Arrow')) { e.preventDefault(); if (!done()) L.key(s, e.key); }
    };
    const ku = e => { if (e.code === 'Space') { e.preventDefault(); setHold(false); } };
    root.addEventListener('keydown', kd); root.addEventListener('keyup', ku);
    const frame = now => {
      acc += Math.min(100, now - last); last = now;
      while (acc >= 1000 / 60) { acc -= 1000 / 60; s.t++; s.rel = prev && !s.hold; prev = s.hold; if (!done() && L.tick) L.tick(s); if (done()) setHold(false); }
      g = ctx; g.clearRect(0, 0, W, H); g.fillStyle = C.bg; g.fillRect(0, 0, W, H); L.draw(s);
      const text = s.fail ? '✗ ' + s.fail : s.win ? '✓ ' + s.msg : s.msg;
      if (text !== shown) { st.textContent = shown = text; st.className = 'lab-status' + (s.fail ? ' bad' : s.win ? ' ok' : ''); }
      retry.hidden = !s.fail;
      if (s.win && !won) { won = true; onWin && onWin(); }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    const stop = () => { cancelAnimationFrame(raf); root.removeEventListener('keydown', kd); root.removeEventListener('keyup', ku); };
    stop.state = () => s;
    return stop;
  }

  if (typeof module !== 'undefined') module.exports = LABS; else { root.LABS = LABS; root.runLab = runLab; }
})(typeof window !== 'undefined' ? window : globalThis);
