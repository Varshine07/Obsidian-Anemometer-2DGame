'use strict';

const assert = require('assert');
const Constants = require('../js/constants.js');
const Collision = require('../js/collision.js');

const tower = {
  id: 't1',
  x: 400,
  baseY: 560,
  slotIndex: 1, // MID => yOffset -135 => cy = 425
  rotorRadius: 42
};

const center = Collision.getTowerRotorCenter(tower);
assert.strictEqual(center.cx, 400);
assert.strictEqual(center.cy, 425);

const hazardWarning = {
  x: 80,
  y: 425,
  width: 1120,
  thickness: 46,
  phase: 'warning'
};
assert.strictEqual(Collision.checkRotorHazardCollision(tower, hazardWarning), false);

const hazardShattering = {
  ...hazardWarning,
  phase: 'shattering'
};
assert.strictEqual(Collision.checkRotorHazardCollision(tower, hazardShattering), true);

// Repositioning rotor to HIGH slot (slotIndex 0 => cy = 360) avoids MID hazard (402..448)
tower.slotIndex = 0;
assert.strictEqual(Collision.checkRotorHazardCollision(tower, hazardShattering), false);

// Active shard sprite collision
const shardHit = { x: 420, y: 365, radius: 10, active: true };
const shardMiss = { x: 600, y: 365, radius: 10, active: true };
assert.strictEqual(Collision.checkShardRotorCollision(shardHit, tower), true);
assert.strictEqual(Collision.checkShardRotorCollision(shardMiss, tower), false);

console.log('Collision verification passed!');
