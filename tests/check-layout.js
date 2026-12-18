// © 2026 Ing. Vratislav Režo, PhD. Všetky práva vyhradené. CHIPMAKER – From Wafer to Chip.
// Kontrola rozmiestnenia zariadení: neprekrývajú sa, sú v hale aj s popisom a neblokujú dvere. node tests/check-layout.js
const assert = require('assert'), fs = require('fs');
const {rooms, machines} = require('../data.js');
const src = fs.readFileSync(__dirname + '/../game.js', 'utf8');
const SIZE = Function('return ' + src.match(/const SIZE = (\{[\s\S]*?\});/)[1])();
const SLOTS = Function('return ' + src.match(/const SLOTS = (\[[\s\S]*?\]);/)[1])();
const RW = 880, RH = 620, WALL = 14, DOOR = 130, LABEL = 16, M = 8;
const rect = machines.map(m => { const r = rooms.find(r => r.id === m.room), [w, h] = SIZE[m.icon] || assert.fail('chýba rozmer pre ' + m.icon); return {id:m.id, r, x:r.col * RW + SLOTS[m.slot][0] * RW, y:r.row * RH + SLOTS[m.slot][1] * RH, w, h:h + LABEL}; });
const over = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
rect.forEach((a, i) => {
  const x0 = a.r.col * RW + WALL, y0 = a.r.row * RH + WALL;
  assert(a.x >= x0 && a.y >= y0 && a.x + a.w <= x0 + RW - 2 * WALL && a.y + a.h <= y0 + RH - 2 * WALL, a.id + ' presahuje stenu haly');
  // priechod pred každými dverami (šírka dverí, hĺbka 60 px) musí zostať voľný
  [[RW / 2 - DOOR / 2, 0, DOOR, 60], [RW / 2 - DOOR / 2, RH - 60, DOOR, 60], [0, RH / 2 - DOOR / 2, 60, DOOR], [RW - 60, RH / 2 - DOOR / 2, 60, DOOR]]
    .forEach(([dx, dy, w, h]) => assert(!over(a, {x:a.r.col * RW + dx, y:a.r.row * RH + dy, w, h}), a.id + ' blokuje dvere'));
  rect.slice(i + 1).forEach(b => assert(!over({x:a.x - M, y:a.y - M, w:a.w + 2 * M, h:a.h + 2 * M}, b), a.id + ' sa prekrýva s ' + b.id));
});
console.log('OK: rozmiestnenie', rect.length, 'zariadení');
