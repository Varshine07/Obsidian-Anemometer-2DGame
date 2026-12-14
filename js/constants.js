(function (root) {
  'use strict';

  const GAME_STATES = {
    MAIN_MENU: 'MAIN_MENU',
    STORY_INTRO: 'STORY_INTRO',
    INSTRUCTIONS: 'INSTRUCTIONS',
    LEVEL_SELECT: 'LEVEL_SELECT',
    PLAYING: 'PLAYING',
    PAUSED: 'PAUSED',
    LEVEL_COMPLETE: 'LEVEL_COMPLETE',
    GAME_OVER: 'GAME_OVER',
    FINAL_VICTORY: 'FINAL_VICTORY'
  };

  const TOWER_STATUS = {
    BALANCED: 'balanced',
    APPROACHING: 'approaching',
    DANGER: 'danger'
  };

  const CANVAS_WIDTH = 1280;
  const CANVAS_HEIGHT = 720;

  const GAUGE_MIN = 0;
  const GAUGE_MAX = 120;

  // Vertical mount slot y-offsets relative to tower base mast top
  // Slot 0 = HIGH, Slot 1 = MID, Slot 2 = LOW
  const MAST_SLOTS = [
    { index: 0, label: 'HIGH', yOffset: -200 },
    { index: 1, label: 'MID', yOffset: -135 },
    { index: 2, label: 'LOW', yOffset: -70 }
  ];

  const COLORS = {
    obsidianDark: '#090a0f',
    obsidianMid: '#181b26',
    obsidianLight: '#2b3042',
    brassLight: '#ffe194',
    brassMid: '#c98934',
    brassDark: '#6b3e12',
    copper: '#cf6729',
    amberGlow: '#ff9632',
    lavaCore: '#ff521b',
    cyanBalanced: '#35e8c8',
    greenBalanced: '#42e685',
    amberApproaching: '#ffb838',
    redDanger: '#ff4f5a',
    textMain: '#f4efe6',
    textMuted: '#b0a89b'
  };

  const STORAGE_KEY = 'obsidian_anemometer_progress_v1';

  const constants = {
    GAME_STATES,
    TOWER_STATUS,
    CANVAS_WIDTH,
    CANVAS_HEIGHT,
    GAUGE_MIN,
    GAUGE_MAX,
    MAST_SLOTS,
    COLORS,
    STORAGE_KEY
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = constants;
  } else {
    root.ObsidianGame = root.ObsidianGame || {};
    root.ObsidianGame.Constants = constants;
  }
}(typeof window !== 'undefined' ? window : globalThis));
