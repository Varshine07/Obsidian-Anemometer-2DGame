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
    },
    {
      id: 3,
      name: 'The Veiled Quarry',
      region: 'Sulfur Mist Chasm',
      difficulty: 'Intermediate',
      description:
        'Interconnected resonance conduits link three towers while sulfurous fog thickens. Balance all three to 50.0 kt before visibility reaches zero.',
      targetSpeed: 50.0,
      tolerance: 3.0,
      timeLimit: 90,
      maxMoves: 12,
      fogEnabled: true,
      fogDecayPerSec: 100 / 90,
      initialVisibility: 100,
      hazardsEnabled: false,
      repositionEnabled: false,
      tutorialEnabled: false,
      theme: {
        skyTop: '#0d111a',
        skyBottom: '#1c2029',
        cliffPrimary: '#12151f',
        cliffSecondary: '#080a10',
        lavaGlow: '#ff7024',
        ambientTint: 'rgba(165, 190, 210, 0.08)',
        lavaIntensity: 0.55
      },
      links: [
        { fromId: 't1', toId: 't2', ratio: 0.15 },
        { fromId: 't2', toId: 't3', ratio: 0.15 }
      ],
      towers: [
        {
          id: 't1',
          label: 'Intake I',
          x: 270,
          baseY: 565,
          baseWindSpeed: 50,
          windDirection: 0,
          startAngle: 60,
          startSlot: 1
        },
        {
          id: 't2',
          label: 'Relay II',
          x: 640,
          baseY: 545,
          baseWindSpeed: 60,
          windDirection: 20,
          startAngle: 20,
          startSlot: 0
        },
        {
          id: 't3',
          label: 'Vent III',
          x: 1010,
          baseY: 575,
          baseWindSpeed: 85,
          windDirection: 340,
          startAngle: 10,
          startSlot: 1
        }
      ],
      hazardSchedule: []
    },
    {
      id: 4,
      name: 'The Shattered Passage',
      region: 'Fractured Obsidian Gorge',
      difficulty: 'Intermediate-Hard',
      description:
        'Unstable cleavage planes fracture across the gorge. Reposition rotors along their brass masts to dodge shattering glass while balancing all four towers to 55.0 kt.',
      targetSpeed: 55.0,
      tolerance: 3.0,
      timeLimit: 100,
      maxMoves: 14,
      fogEnabled: false,
      fogDecayPerSec: 0,
      initialVisibility: 88,
      hazardsEnabled: true,
      repositionEnabled: true,
      tutorialEnabled: false,
      theme: {
        skyTop: '#160d14',
        skyBottom: '#331518',
        cliffPrimary: '#1a121b',
        cliffSecondary: '#0b080d',
        lavaGlow: '#ff5c21',
        ambientTint: 'rgba(255, 110, 64, 0.09)',
        lavaIntensity: 0.72
      },
      links: [],
      towers: [
        {
          id: 't1',
          label: 'Gorge I',
          x: 220,
          baseY: 560,
          baseWindSpeed: 55,
          windDirection: 0,
          startAngle: 70,
          startSlot: 1
        },
        {
          id: 't2',
          label: 'Gorge II',
          x: 500,
          baseY: 560,
          baseWindSpeed: 78,
          windDirection: 30,
          startAngle: 30,
          startSlot: 0
        },
        {
          id: 't3',
          label: 'Gorge III',
          x: 780,
          baseY: 560,
          baseWindSpeed: 110,
          windDirection: 315,
          startAngle: 315,
          startSlot: 2
        },
        {
          id: 't4',
          label: 'Gorge IV',
          x: 1060,
          baseY: 560,
          baseWindSpeed: 64,
          windDirection: 15,
          startAngle: 80,
          startSlot: 1
        }
      ],
      hazardSchedule: [
        { startDelay: 4.5, interval: 8.5, warnDuration: 2.6, activeDuration: 1.5, bandOrder: [1, 0, 2] }
      ]
    },
    {
      id: 5,
      name: 'The Obsidian Mastery',
      region: 'Caldera Crown Core',
      difficulty: 'Final Challenge',
      description:
        'Five interconnected towers above molten fissures, rising fog, and shattering cleavage planes. Equalize every gauge to 60.0 kt within 14 charges before time or visibility runs out.',
      targetSpeed: 60.0,
      tolerance: 2.5,
      timeLimit: 110,
      maxMoves: 14,
      fogEnabled: true,
      fogDecayPerSec: 100 / 110,
      initialVisibility: 100,
      hazardsEnabled: true,
      repositionEnabled: true,
      tutorialEnabled: false,
      theme: {
        skyTop: '#1a0a10',
        skyBottom: '#3d1614',
        cliffPrimary: '#160f16',
        cliffSecondary: '#09060b',
        lavaGlow: '#ff4818',
        ambientTint: 'rgba(255, 92, 40, 0.12)',
        lavaIntensity: 0.95
      },
      links: [
        { fromId: 't1', toId: 't2', ratio: 0.10 },
        { fromId: 't3', toId: 't4', ratio: 0.10 },
        { fromId: 't2', toId: 't5', ratio: 0.05 },
        { fromId: 't4', toId: 't5', ratio: 0.05 }
      ],
      towers: [
        {
          id: 't1',
          label: 'Alpha',
          x: 175,
          baseY: 560,
          baseWindSpeed: 60,
          windDirection: 0,
          startAngle: 55,
          startSlot: 1
        },
        {
          id: 't2',
          label: 'Beta',
          x: 405,
          baseY: 560,
          baseWindSpeed: 76,
          windDirection: 30,
          startAngle: 30,
          startSlot: 0
        },
        {
          id: 't3',
          label: 'Gamma',
          x: 640,
          baseY: 560,
          baseWindSpeed: 69,
          windDirection: 330,
          startAngle: 45,
          startSlot: 2
        },
        {
          id: 't4',
          label: 'Delta',
          x: 875,
          baseY: 560,
          baseWindSpeed: 108,
          windDirection: 15,
          startAngle: 15,
          startSlot: 1
        },
        {
          id: 't5',
          label: 'Omega',
          x: 1105,
          baseY: 560,
          baseWindSpeed: 76,
          windDirection: 345,
          startAngle: 75,
          startSlot: 0
        }
      ],
      hazardSchedule: [
        { startDelay: 5.5, interval: 9.0, warnDuration: 2.8, activeDuration: 1.4, bandOrder: [0, 2, 1] }
      ]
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
