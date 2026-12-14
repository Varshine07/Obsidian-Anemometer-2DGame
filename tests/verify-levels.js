'use strict';

const assert = require('assert');
const Levels = require('../js/levels.js');
const Physics = require('../js/physics.js');

assert.strictEqual(Levels.LEVELS.length, 5, 'Must define exactly 5 levels');

function cloneTowers(level) {
  return level.towers.map((t) => ({
    ...t,
    angle: t.startAngle,
    slotIndex: t.startSlot
  }));
}

function solveLevelInFiveDegreeSteps(level) {
  const towers = cloneTowers(level);

  // Verify level does not start already solved
  const initial = Physics.evaluateAllTowers(
    towers,
    level.links,
    level.targetSpeed,
    level.tolerance
  );
  assert.strictEqual(
    initial.allBalanced,
    false,
    `Level ${level.id} should not start already solved`
  );

  // Solve upstream-to-downstream (since links are acyclic in order)
  for (let i = 0; i < towers.length; i++) {
    let bestAngle = towers[i].angle;
    let bestDiff = Infinity;

    for (let deg = 0; deg < 360; deg += 5) {
      towers[i].angle = deg;
      Physics.evaluateAllTowers(towers, level.links, level.targetSpeed, level.tolerance);
      const diff = Math.abs(towers[i].currentSpeed - level.targetSpeed);
      if (diff < bestDiff) {
        bestDiff = diff;
        bestAngle = deg;
      }
    }
    towers[i].angle = bestAngle;
  }

  const finalEval = Physics.evaluateAllTowers(
    towers,
    level.links,
    level.targetSpeed,
    level.tolerance
  );

  assert.strictEqual(
    finalEval.allBalanced,
    true,
    `Level ${level.id} must be solvable in 5-degree steps`
  );

  const movesNeeded = towers.filter((t, idx) => t.angle !== level.towers[idx].startAngle).length;
  if (level.maxMoves !== null) {
    assert.ok(
      movesNeeded <= level.maxMoves,
      `Level ${level.id} requires ${movesNeeded} moves, exceeding cap ${level.maxMoves}`
    );
  }

  return {
    id: level.id,
    name: level.name,
    movesNeeded,
    angles: towers.map((t) => t.angle),
    readings: towers.map((t) => Number(t.currentSpeed.toFixed(2)))
  };
}

for (const level of Levels.LEVELS) {
  const result = solveLevelInFiveDegreeSteps(level);
  console.log(
    `Level ${result.id} (${result.name}) verified: angles=${JSON.stringify(result.angles)} readings=${JSON.stringify(result.readings)} minMoves=${result.movesNeeded}`
  );
}

console.log('All 5 levels verified solvable!');
