(function (root) {
  'use strict';

  const LEVELS = [
    {
      id: 1,
      name: 'The First Breeze',
      region: 'Upper Vitric Terrace',
      difficulty: 'Beginner',
      description:
        'A calm obsidian glass quarry. Rotate the two brass cup rotors until both wind-speed gauges match 40.0 kt.',
      targetSpeed: 40.0,
      tolerance: 3.5,
      timeLimit: 120,
      maxMoves: null, // Unlimited adjustments for beginner tutorial
      fogEnabled: false,
      fogDecayPerSec: 0,
      initialVisibility: 100,
      hazardsEnabled: false,
      repositionEnabled: false,
      tutorialEnabled: true,
      theme: {
        skyTop: '#161420',
        skyBottom: '#2d1c19',
        cliffPrimary: '#131620',
        cliffSecondary: '#0a0c12',
        lavaGlow: '#ff7d29',
        ambientTint: 'rgba(255, 168, 86, 0.08)',
        lavaIntensity: 0.35
      },
      links: [],
      towers: [
        {
          id: 't1',
          label: 'Tower I',
          x: 410,
          baseY: 565,
          baseWindSpeed: 40,
          windDirection: 0,
          startAngle: 90,
          startSlot: 1
        },
        {
          id: 't2',
          label: 'Tower II',
          x: 870,
          baseY: 545,
          baseWindSpeed: 80,
          windDirection: 0,
          startAngle: 0,
          startSlot: 1
        }
      ],
      hazardSchedule: []
    },
    {
      id: 2,
      name: 'The Twin Currents',
      region: 'Split Ridge Basin',
      difficulty: 'Easy',
      description:
        'Crosswinds weave through three tiered obsidian spires. Equalize all three gauges to 45.0 kt within 10 calibration charges.',
      targetSpeed: 45.0,
      tolerance: 3.0,
      timeLimit: 105,
      maxMoves: 10,
      fogEnabled: false,
      fogDecayPerSec: 0,
      initialVisibility: 92,
      hazardsEnabled: false,
      repositionEnabled: false,
      tutorialEnabled: false,
      theme: {
        skyTop: '#121524',
        skyBottom: '#291a20',
        cliffPrimary: '#161926',
        cliffSecondary: '#0b0d14',
        lavaGlow: '#ff8a2e',
        ambientTint: 'rgba(130, 175, 255, 0.06)',
        lavaIntensity: 0.45
      },
      links: [],
      towers: [
        {
          id: 't1',
          label: 'West Spire',
          x: 290,
          baseY: 575,
          baseWindSpeed: 45,
          windDirection: 0,
          startAngle: 75,
          startSlot: 1
        },
        {
          id: 't2',
          label: 'Crown Spire',
          x: 640,
          baseY: 515,
          baseWindSpeed: 90,
          windDirection: 30,
          startAngle: 30,
          startSlot: 0
        },
        {
          id: 't3',
          label: 'East Spire',
          x: 990,
          baseY: 565,
          baseWindSpeed: 64,
          windDirection: 315,
          startAngle: 15,
          startSlot: 1
        }
      ],
      hazardSchedule: []
    }
  ];

  function getLevelById(id) {
    return LEVELS.find((lvl) => lvl.id === id) || LEVELS[0];
  }

  const levelsApi = {
    LEVELS,
    getLevelById
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = levelsApi;
  } else {
    root.ObsidianGame = root.ObsidianGame || {};
    root.ObsidianGame.Levels = levelsApi;
  }
}(typeof window !== 'undefined' ? window : globalThis));
