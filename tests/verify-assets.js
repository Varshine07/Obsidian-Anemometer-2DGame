'use strict';

const fs = require('fs');
const path = require('path');
const assert = require('assert');

const rootDir = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');

function extractMatches(regex) {
  const results = [];
  let match;
  while ((match = regex.exec(html)) !== null) {
    results.push(match[1]);
  }
  return results;
}

// Verify all script and stylesheet assets exist
const scripts = extractMatches(/<script[^>]+src="([^"]+)"/g);
const styles = extractMatches(/<link[^>]+href="([^"]+)"/g);
const images = extractMatches(/<img[^>]+src="([^"]+)"/g);

assert.ok(scripts.length >= 10, 'Expected modular script tags in index.html');
assert.ok(styles.length >= 1, 'Expected stylesheet link in index.html');
assert.ok(images.length >= 1, 'Expected image assets in index.html');

for (const relPath of [...scripts, ...styles, ...images]) {
  const abs = path.join(rootDir, relPath);
  assert.ok(fs.existsSync(abs), `Missing referenced asset: ${relPath}`);
}

// Verify sprite sheet files referenced by sprites.js exist
const spritesSrc = fs.readFileSync(path.join(rootDir, 'js', 'sprites.js'), 'utf8');
const spritePaths = [];
const spriteRegex = /\.src\s*=\s*'([^']+)'/g;
let spMatch;
while ((spMatch = spriteRegex.exec(spritesSrc)) !== null) {
  spritePaths.push(spMatch[1]);
}
assert.strictEqual(spritePaths.length, 2, 'Expected 2 sprite sheets in sprites.js');
for (const sp of spritePaths) {
  assert.ok(fs.existsSync(path.join(rootDir, sp)), `Missing sprite file: ${sp}`);
}

// Verify required DOM IDs exist in index.html
const requiredIds = [
  'game-canvas', 'hud-top', 'hud-bottom', 'hud-level-name', 'hud-timer',
  'hud-score', 'hud-balanced', 'hud-moves', 'hud-fog-bar', 'hud-fog-text',
  'hud-target-speed', 'hud-tolerance', 'tower-pills', 'hud-selected-name',
  'hud-selected-reading', 'hud-selected-angle', 'hud-selected-status',
  'reposition-controls', 'btn-confirm-rotor', 'tutorial-banner', 'tutorial-text',
  'screen-main-menu', 'screen-story', 'screen-instructions', 'screen-level-select',
  'screen-paused', 'screen-level-complete', 'screen-game-over', 'screen-final-victory',
  'level-grid', 'btn-play', 'btn-level-select', 'btn-story', 'btn-instructions',
  'btn-resume', 'btn-next-level', 'btn-retry', 'btn-mute', 'volume-slider'
];

for (const id of requiredIds) {
  assert.ok(html.includes(`id="${id}"`), `Missing DOM element id="${id}" in index.html`);
}

console.log(`Asset & DOM integrity verified (${scripts.length} scripts, ${spritePaths.length} sprite sheets, ${requiredIds.length} DOM IDs).`);
