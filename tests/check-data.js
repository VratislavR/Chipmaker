// © 2026 Ing. Vratislav Režo, PhD. Všetky práva vyhradené. CHIPMAKER – From Wafer to Chip.
// Kontrola konzistencie herných dát: node tests/check-data.js
const assert = require('assert');
const {rooms, machines, steps} = require('../data.js');
const ids = a => a.map(x => x.id);
const uniq = a => assert.strictEqual(new Set(a).size, a.length, 'duplicitné id: ' + a);
uniq(ids(rooms)); uniq(ids(machines)); uniq(ids(steps));
uniq(machines.map(m => m.room + m.slot)); // jedno zariadenie na slot
const room = new Set(ids(rooms)), mach = new Set(ids(machines));
machines.forEach(m => { assert(room.has(m.room), m.id); assert(m.slot >= 0 && m.slot < 8, m.id); });
steps.forEach(s => {
  assert(mach.has(s.m), 'neznáme zariadenie ' + s.m);
  assert(s.t && s.p && s.q && s.def && s.why && s.par.length, 'chýba obsah ' + s.id);
  assert(Number.isInteger(s.c) && s.c >= 0 && s.c < s.a.length, 'zlá odpoveď ' + s.id);
});
machines.forEach(m => assert(steps.some(s => s.m === m.id), 'nepoužité zariadenie ' + m.id));
// poradie: FEOL pred BEOL pred back-endom, litografia vždy pred leptaním svojej masky
const i = id => steps.findIndex(s => s.id === id);
[['coat','expose'],['expose','oxetch'],['oxetch','strip'],['gateox','poly'],['poly','litho2'],['litho2','polyetch'],['polyetch','implant'],['implant','anneal'],
 ['ild','litho3'],['litho3','contactetch'],['contactetch','sputter'],['sputter','litho4'],['litho4','metaletch'],['metaletch','sinter'],['sinter','passiv'],['passiv','probe'],
 ['probe','dicing'],['dicing','dieattach'],['dieattach','wirebond'],['wirebond','mold'],['mold','finaltest']].forEach(([a, b]) => assert(i(a) >= 0 && i(a) < i(b), a + ' musí byť pred ' + b));
console.log('OK:', rooms.length, 'hál,', machines.length, 'zariadení,', steps.length, 'krokov');
