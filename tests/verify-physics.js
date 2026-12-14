'use strict';

const assert = require('assert');
const Physics = require('../js/physics.js');

// Angle normalization and shortest difference
assert.strictEqual(Physics.normalizeAngle(-30), 330);
assert.strictEqual(Physics.normalizeAngle(390), 30);
assert.strictEqual(Physics.shortestAngleDiffDeg(10, 350), 20);
assert.strictEqual(Physics.shortestAngleDiffDeg(350, 10), -20);

// Cosine effective wind speed law
assert.ok(Math.abs(Physics.computeEffectiveWindSpeed(80, 0, 0) - 80) < 1e-6);
assert.ok(Math.abs(Physics.computeEffectiveWindSpeed(80, 60, 0) - 40) < 1e-6);
assert.ok(Math.abs(Physics.computeEffectiveWindSpeed(80, 300, 0) - 40) < 1e-6);
assert.strictEqual(Physics.computeEffectiveWindSpeed(80, 120, 0), 0);
assert.strictEqual(Physics.computeEffectiveWindSpeed(200, 0, 0, 0, 120), 120);

// Interconnected conduit evaluation
const towers = [
  { id: 't1', baseWindSpeed: 50, angle: 0, windDirection: 0 },
  { id: 't2', baseWindSpeed: 60, angle: 65, windDirection: 20 }
];
const links = [{ fromId: 't1', toId: 't2', ratio: 0.15 }];
const res = Physics.evaluateAllTowers(towers, links, 50, 3);
assert.strictEqual(res.allBalanced, true);
assert.strictEqual(res.balancedCount, 2);
assert.ok(Math.abs(towers[1].conduitBonus - 7.5) < 1e-6);

console.log('Physics verification passed!');
