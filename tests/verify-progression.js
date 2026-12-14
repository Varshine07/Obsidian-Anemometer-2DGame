'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

function makeClassList() {
  const set = new Set();
  return {
    add: (...cls) => cls.forEach((c) => set.add(c)),
    remove: (...cls) => cls.forEach((c) => set.delete(c)),
    toggle: (c, force) => {
      if (force === undefined) {
        if (set.has(c)) set.delete(c);
        else set.add(c);
      } else if (force) {
        set.add(c);
      } else {
        set.delete(c);
      }
    },
    contains: (c) => set.has(c)
  };
}

function makeElement(id) {
  const el = {
    id,
    textContent: '',
    innerHTML: '',
    value: '70',
    disabled: false,
    dataset: {},
    style: {},
    children: [],
    className: '',
    classList: makeClassList(),
    listeners: {},
    addEventListener(evt, fn) {
      this.listeners[evt] = this.listeners[evt] || [];
      this.listeners[evt].push(fn);
    },
    appendChild(child) {
      this.children.push(child);
      return child;
    },
    closest() {
      return makeElement('card');
    },
    getBoundingClientRect() {
      return { left: 0, top: 0, width: 1280, height: 720 };
    },
    setPointerCapture() {},
    getContext() {
      return new Proxy(
        {
          createLinearGradient: () => ({ addColorStop: () => {} }),
          createRadialGradient: () => ({ addColorStop: () => {} }),
          measureText: () => ({ width: 40 })
        },
        {
          get(target, prop) {
            if (prop in target) return target[prop];
            return () => {};
          }
        }
      );
    }
  };
  return el;
}

const elements = new Map();
const getEl = (id) => {
  if (!elements.has(id)) elements.set(id, makeElement(id));
  return elements.get(id);
};

const store = new Map();
const sandbox = {
  console,
  Math,
  Number,
  String,
  Boolean,
  Array,
  Object,
  Map,
  Set,
  JSON,
  Error,
  Proxy,
  setTimeout,
  clearTimeout,
  setInterval: () => 1,
  clearInterval: () => {},
  performance: { now: () => 1000 },
  requestAnimationFrame: () => 1,
  cancelAnimationFrame: () => {},
  Image: class {
    set src(_v) {}
  },
  localStorage: {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v))
  },
  document: {
    getElementById: getEl,
    querySelectorAll: () => [],
    createElement: (tag) => makeElement(tag),
    addEventListener: () => {}
  },
  addEventListener: () => {},
  window: null
};
sandbox.window = sandbox;
sandbox.globalThis = sandbox;
vm.createContext(sandbox);

const rootDir = path.resolve(__dirname, '..');
const loadOrder = [
  'js/constants.js',
  'js/physics.js',
  'js/collision.js',
  'js/levels.js',
  'js/audio.js',
  'js/particles.js',
  'js/sprites.js',
  'js/renderer.js',
  'js/hud.js',
  'js/screens.js',
  'js/controls.js',
  'js/game.js'
];

for (const rel of loadOrder) {
  const code = fs.readFileSync(path.join(rootDir, rel), 'utf8');
  vm.runInContext(code, sandbox, { filename: rel });
}

const { Constants, GameController } = sandbox.ObsidianGame;
const canvas = getEl('game-canvas');
canvas.width = 1280;
canvas.height = 720;

const game = new GameController(canvas);
assert.strictEqual(game.state.gameState, Constants.GAME_STATES.MAIN_MENU);

// Test Level 1 -> Level 5 progression & Final Victory
const solutions = {
  1: [0, 60],
  2: [0, 90, 0],
  3: [0, 65, 40],
  4: [0, 75, 15, 45],
  5: [0, 75, 0, 75, 30]
};

for (let lvl = 1; lvl <= 5; lvl++) {
  game.startLevel(lvl);
  assert.strictEqual(game.state.gameState, Constants.GAME_STATES.PLAYING);

  const angles = solutions[lvl];
  angles.forEach((targetAngle, idx) => {
    const tower = game.state.towers[idx];
    game.selectTower(tower.id);
    const delta = targetAngle - tower.angle;
    game.rotateSelected(delta);
  });

  // Hold equilibrium for 0.8s
  game.update(0.4);
  game.update(0.4);

  if (lvl < 5) {
    assert.strictEqual(
      game.state.gameState,
      Constants.GAME_STATES.LEVEL_COMPLETE,
      `Level ${lvl} should transition to LEVEL_COMPLETE`
    );
    assert.strictEqual(game.progress.highestUnlocked, lvl + 1);
  } else {
    assert.strictEqual(
      game.state.gameState,
      Constants.GAME_STATES.FINAL_VICTORY,
      'Level 5 should transition to FINAL_VICTORY'
    );
  }
}

// Test Pause freezes gameplay timers and Restart resets everything
game.startLevel(3);
const startTimer = game.state.timeLeft;
const startVis = game.state.visibilityPct;
game.togglePause();
assert.strictEqual(game.state.gameState, Constants.GAME_STATES.PAUSED);
game.update(5.0);
assert.strictEqual(game.state.timeLeft, startTimer, 'Timer must stay frozen while paused');
assert.strictEqual(game.state.visibilityPct, startVis, 'Fog must stay frozen while paused');

game.resumeGame();
assert.strictEqual(game.state.gameState, Constants.GAME_STATES.PLAYING);
game.update(2.0);
assert.ok(game.state.timeLeft < startTimer, 'Timer must advance when playing');
assert.ok(game.state.visibilityPct < startVis, 'Fog must advance when playing');

game.restartLevel();
assert.strictEqual(game.state.timeLeft, startTimer, 'Restart must reset timer');
assert.strictEqual(game.state.visibilityPct, startVis, 'Restart must reset fog visibility');
assert.strictEqual(game.state.movesLeft, 12, 'Restart must reset calibration charges');

// Test Fog Zero triggers GAME_OVER
game.startLevel(3);
game.update(95);
assert.strictEqual(game.state.gameState, Constants.GAME_STATES.GAME_OVER);

// Test Resource Exhaustion triggers GAME_OVER
game.startLevel(2);
for (let i = 0; i < 12; i++) {
  if (game.state.gameState !== Constants.GAME_STATES.PLAYING) break;
  game.selectTower(game.state.towers[i % 3].id);
  game.rotateSelected(5);
}
assert.strictEqual(
  game.state.gameState,
  Constants.GAME_STATES.GAME_OVER,
  'Exhausting charges without solving must trigger GAME_OVER'
);

console.log('Full GameController state machine & 5-level progression tests passed!');
