// © 2026 Ing. Vratislav Režo, PhD. Všetky práva vyhradené. CHIPMAKER – From Wafer to Chip.
// Simulácia riešenia každej praktickej úlohy bez prehliadača: node tests/check-labs.js
const assert = require('assert');
const LABS = require('../labs.js');
const {steps} = require('../data.js');
steps.forEach(st => assert(LABS[st.id] && LABS[st.id].hint && LABS[st.id].draw, 'chýba úloha pre krok ' + st.id));

function sim(id) {
  const L = LABS[id], s = {t:0, hold:false, v:L.slider ? L.slider.value : 0, msg:'', win:false, fail:null}; L.init && L.init(s);
  let prev = false;
  const done = () => s.win || s.fail;
  const tick = n => { for (let k = 0; k < n && !done(); k++) { s.t++; s.rel = prev && !s.hold; prev = s.hold; L.tick && L.tick(s); } };
  const until = (p, max = 5000) => { for (let k = 0; k < max && !p() && !done(); k++) tick(1); };
  const hold = p => { s.hold = true; until(p); s.hold = false; tick(2); };
  return {s, L, tick, until, hold, btn:i => L.button(s, i), down:(x, y) => L.down(s, x, y), move:(x, y) => L.move(s, x, y), up:(x, y) => L.up && L.up(s, x, y)};
}
const solutions = {
  siemens: c => { c.s.v = 1100; c.hold(() => c.s.win); },
  cz: c => { c.s.v = 60; c.hold(() => c.s.win); },
  slice: c => { c.s.v = 0.6; c.hold(() => c.s.win); },
  polish: c => { c.s.v = 4; c.hold(() => c.s.win); },
  inqc: c => c.s.targets.forEach(t => c.down(t.x, t.y)),
  rca: c => [0, 3, 1, 3, 2, 3, 4].forEach(b => { c.btn(b); c.tick(80); }),
  fieldox: c => { c.btn(1); c.hold(() => c.s.x >= 500); },
  ellips: c => { c.s.v = c.s.d; c.btn(0); },
  coat: c => { c.btn(0); c.tick(45); c.s.v = 4000; c.hold(() => c.s.win); },
  oxetch: c => { c.btn(0); c.until(() => c.s.e >= 1.1); c.btn(1); },
  strip: c => c.hold(() => c.s.win),
  gateox: c => { c.btn(0); c.btn(2); c.hold(() => c.s.x >= 20); },
  poly: c => { c.s.v = 625; c.hold(() => c.s.win); },
  cdsem: c => { c.s.c = [c.s.eL, c.s.eR]; c.btn(0); },
  implant: c => { c.s.v = 0.8; c.hold(() => c.s.dose >= 2); },
  anneal: c => { c.s.v = 1000; c.hold(() => c.s.win); },
  rs: c => { c.down(80, 70); c.move(210, 150); c.up(210, 150); c.btn(1); },
  ild: c => { c.s.v = 200; c.hold(() => c.s.win); },
  sputter: c => { c.btn(0); c.s.v = 5; c.hold(() => c.s.win); },
  sinter: c => { c.s.v = 430; c.hold(() => c.s.win); },
  passiv: c => { c.s.v = 200; c.hold(() => c.s.win); },
  probe: c => { c.down(60, 70); c.move(95, 125); c.up(); c.btn(0); c.until(() => c.s.win); },
  dicing: c => { c.s.v = 60; c.hold(() => c.s.win); },
  dieattach: c => { const d = c.s.dies.find(d => d.ok); c.down(d.x + 5, d.y + 5); c.move(255, 113); c.up(255, 113); },
  wirebond: c => { [[134, 105, 40, 60], [134, 130, 40, 130], [134, 155, 40, 200]].forEach(([a, b, x, y]) => { c.down(a, b); c.down(x, y); }); c.btn(0); c.tick(100); },
  mold: c => { c.s.v = 6; c.hold(() => c.s.win); },
  xray: c => { const [v, d] = c.s.targets; c.down(v.x, v.y); c.btn(1); c.down(d.x, d.y); },
  finaltest: c => c.s.chips.forEach(([vt, io]) => c.btn(vt >= 0.5 && vt <= 1 && io < 1 ? 0 : 1))
};
const litho = c => { c.s.ox = 0; c.s.oy = 0; c.s.v = 140; c.btn(0); c.tick(120); };
['expose', 'litho2', 'litho3', 'litho4'].forEach(id => solutions[id] = litho);
['polyetch', 'contactetch', 'metaletch'].forEach(id => solutions[id] = solutions.oxetch);
solutions.adi = solutions.inqc;
// chybné nastavenia musia zlyhať
const mistakes = {
  cz: c => { c.s.v = 150; c.hold(() => false); },
  fieldox: c => { c.btn(1); c.hold(() => c.s.x > 560); },
  gateox: c => { c.btn(0); c.hold(() => c.s.x >= 20); },
  coat: c => { c.btn(0); c.tick(45); c.s.v = 1000; c.hold(() => false); },
  expose: c => { c.s.ox = 0; c.s.oy = 0; c.s.v = 60; c.btn(0); c.tick(120); },
  oxetch: c => { c.btn(0); c.tick(100); c.btn(1); },
  implant: c => { c.s.v = 0.514; c.hold(() => false); },
  sinter: c => { c.s.v = 600; c.hold(() => false); },
  mold: c => { c.s.v = 14; c.hold(() => false); },
  rca: c => { c.btn(0); c.tick(80); c.btn(1); }
};
let n = 0;
for (const st of steps) { const c = sim(st.id); solutions[st.id](c); assert(c.s.win && !c.s.fail, `úloha ${st.id} sa nedá vyriešiť: ${c.s.fail || c.s.msg}`); n++; }
for (const [id, f] of Object.entries(mistakes)) { const c = sim(id); f(c); assert(c.s.fail && !c.s.win, `úloha ${id} nezlyhala pri chybe`); }
console.log('OK:', n, 'úloh vyriešených,', Object.keys(mistakes).length, 'chybných postupov zlyhalo');
