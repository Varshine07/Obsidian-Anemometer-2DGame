# OBSIDIAN ANEMOMETER

A complete, 2D Volcanic Steampunk physics puzzle game built with HTML5 Canvas, CSS3, and Vanilla JavaScript.

## Overview

Set inside ancient volcanic glass quarries, **Obsidian Anemometer** challenges you to restore atmospheric equilibrium across five distinct quarry regions. By rotating mechanical brass cup rotors mounted on wind-monitoring towers—while navigating interconnected wind conduits, drifting sulfurous fog, limited calibration charges, and shattering obsidian cleavage planes—you must equalize every tower's wind-speed gauge simultaneously before time, visibility, or steam reserves run out.

## Core Physics Mechanic

Each wind tower computes its direct wind speed using deterministic cosine projection clamped to the gauge range (`0` to `120 kt`):

```js
effectiveSpeed = baseWindSpeed * Math.max(0, Math.cos(angleDifferenceRadians))
```

In interconnected quarries (Levels 3 and 5), upstream towers also channel a deterministic fraction of their active draft through copper conduits into downstream towers. A level is completed when all towers simultaneously fall within the target equilibrium tolerance.

## Five Playable Levels

| Level | Title | Difficulty | Towers | Target | Key Mechanics |
| :--- | :--- | :--- | :---: | :--- | :--- |
| **1** | **The First Breeze** | Beginner | 2 | `40.0 kt ±3.5` | Guided tutorial, unlimited charges, basic rotor balancing |
| **2** | **The Twin Currents** | Easy | 3 | `45.0 kt ±3.0` | Crosswind angles, 10 calibration charges |
| **3** | **The Veiled Quarry** | Intermediate | 3 | `50.0 kt ±3.0` | Interconnected conduits (`+15%`), rising fog visibility decay |
| **4** | **The Shattered Passage** | Intermediate-Hard | 4 | `55.0 kt ±3.0` | Shattering cleavage planes, sprite collision, vertical mast repositioning |
| **5** | **The Obsidian Mastery** | Final Challenge | 5 | `60.0 kt ±2.5` | Conduits + fog countdown + cleavage planes + strict 14-charge cap |

## Controls

### Mouse
- **Click Tower / HUD Pill**: Select a tower's brass cup rotor.
- **Drag Rotor Handle**: Rotate rotor smoothly around its hub.
- **Mouse Wheel**: Fine-tune angle by `1°` (`Shift + Wheel` for `5°`).
- **On-Screen Step Buttons**: Adjust by `±1°`, `±5°`, or `±15°`.
- **Click Mast Slot or ▲ / ▼**: Reposition rotor vertically along the mast rail (Levels 4–5).
- **Click Confirm**: Lock/unlock the selected tower's calibration.

### Keyboard
- `A` / `←` : Rotate counterclockwise (`5°`, or `1°` with `Shift`)
- `D` / `→` : Rotate clockwise (`5°`, or `1°` with `Shift`)
- `W` / `S` or `↑` / `↓` : Reposition rotor up/down mast rail (Levels 4–5)
- `Tab` : Cycle between wind towers
- `Space` : Confirm & lock calibration
- `R` : Instant restart current level
- `Esc` : Pause / Resume

## Project Structure

```text
Obsidian-Anemometer-2DGame/
├── index.html
├── README.md
├── assets/
│   ├── images/logo.svg
│   └── sprites/
│       ├── rotor-sheet.svg
│       └── shards.svg
├── css/
│   └── style.css
├── js/
│   ├── main.js
│   ├── game.js
│   ├── physics.js
│   ├── collision.js
│   ├── levels.js
│   ├── renderer.js
│   ├── particles.js
│   ├── sprites.js
│   ├── hud.js
│   ├── screens.js
│   ├── controls.js
│   ├── audio.js
│   └── constants.js
└── tests/
    ├── run-all.js
    ├── verify-physics.js
    ├── verify-collision.js
    ├── verify-levels.js
    ├── verify-assets.js
    ├── verify-mechanics.js
    └── verify-progression.js
```

## Running Locally

Open `index.html` directly in any modern browser, or serve the folder over a local static server:

```bash
python -m http.server 8123
```

Then visit `http://localhost:8123/index.html`.

## Automated Verification

Run all six verification suites (deterministic physics, sprite collision, 5-level solvability, asset/DOM integrity, hazard/fog schedules, and full 5-level `GameController` progression):

```bash
node tests/run-all.js
```
