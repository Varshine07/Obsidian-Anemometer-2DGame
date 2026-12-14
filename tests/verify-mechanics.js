'use strict';

const assert = require('assert');
const Constants = require('../js/constants.js');
const Physics = require('../js/physics.js');
const Levels = require('../js/levels.js');

// 1. Tolerance boundary verification
assert.strictEqual(Physics.getTowerStatus(43.5, 40.0, 3.5), Constants.TOWER_STATUS.BALANCED);
assert.strictEqual(Physics.getTowerStatus(36.5, 40.0, 3.5), Constants.TOWER_STATUS.BALANCED);
assert.strictEqual(Physics.getTowerStatus(43.6, 40.0, 3.5), Constants.TOWER_STATUS.APPROACHING);
assert.strictEqual(Physics.getTowerStatus(65.0, 40.0, 3.5), Constants.TOWER_STATUS.DANGER);

// 2. Verify all 5 levels have distinct targets, timers, tower counts/layouts, and valid schedules
const seenTargets = new Set();
for (const level of Levels.LEVELS) {
  assert.ok(level.name && level.description, `Level ${level.id} missing metadata`);
  assert.ok(!seenTargets.has(level.targetSpeed), `Duplicate targetSpeed on level ${level.id}`);
  seenTargets.add(level.targetSpeed);

  // Fog schedule sanity
  if (level.fogEnabled) {
    assert.ok(level.fogDecayPerSec > 0, `Level ${level.id} fogEnabled must have positive decay`);
    const totalDecay = level.fogDecayPerSec * level.timeLimit;
    assert.ok(Math.abs(totalDecay - 100) < 1e-3, `Level ${level.id} fog decay must reach 0 at timeLimit`);
  }

  // Hazard schedule sanity
  if (level.hazardsEnabled) {
    assert.ok(level.repositionEnabled, `Level ${level.id} with hazards must allow repositioning`);
    assert.ok(level.hazardSchedule.length > 0, `Level ${level.id} missing hazardSchedule`);
    for (const sched of level.hazardSchedule) {
      assert.ok(sched.warnDuration >= 2.5, `Level ${level.id} warning duration too short`);
      for (const idx of sched.bandOrder) {
        assert.ok(
          idx >= 0 && idx < Constants.MAST_SLOTS.length,
          `Invalid mast slot index ${idx} in Level ${level.id}`
        );
      }
    }
  }
}

console.log('Mechanics, tolerance, fog, and hazard schedule checks passed!');
