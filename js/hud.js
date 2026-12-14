(function (root) {
  'use strict';

  const Constants = root.ObsidianGame.Constants;

  class HudController {
    constructor(onSelectTower) {
      this.onSelectTower = onSelectTower;
      this.elTop = document.getElementById('hud-top');
      this.elBottom = document.getElementById('hud-bottom');
      this.elLevelName = document.getElementById('hud-level-name');
      this.elTimer = document.getElementById('hud-timer');
      this.elScore = document.getElementById('hud-score');
      this.elBalanced = document.getElementById('hud-balanced');
      this.elMoves = document.getElementById('hud-moves');
      this.elFogBar = document.getElementById('hud-fog-bar');
      this.elFogText = document.getElementById('hud-fog-text');
      this.elTargetSpeed = document.getElementById('hud-target-speed');
      this.elTolerance = document.getElementById('hud-tolerance');
      this.elPills = document.getElementById('tower-pills');
      this.elSelectedName = document.getElementById('hud-selected-name');
      this.elSelectedReading = document.getElementById('hud-selected-reading');
      this.elSelectedAngle = document.getElementById('hud-selected-angle');
      this.elSelectedStatus = document.getElementById('hud-selected-status');
      this.elReposition = document.getElementById('reposition-controls');
      this.elConfirmBtn = document.getElementById('btn-confirm-rotor');
      this.elTutorialBanner = document.getElementById('tutorial-banner');
      this.elTutorialText = document.getElementById('tutorial-text');

      this.timerCard = this.elTimer.closest('.metric-card');
      this.movesCard = this.elMoves.closest('.metric-card');
      this.fogCard = this.elFogText.closest('.metric-card');
    }

    setVisible(visible) {
      this.elTop.classList.toggle('hidden', !visible);
      this.elBottom.classList.toggle('hidden', !visible);
      if (!visible) {
        this.elTutorialBanner.classList.add('hidden');
      }
    }

    formatTime(seconds) {
      const s = Math.max(0, Math.ceil(seconds));
      const mins = Math.floor(s / 60);
      const rem = s % 60;
      return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
    }

    update(state) {
      const { level, towers, selectedTowerId, timeLeft, score, movesLeft, visibilityPct } = state;
      if (!level) return;

      this.elLevelName.textContent = `Level ${level.id} — ${level.name}`;
      this.elTimer.textContent = this.formatTime(timeLeft);
      this.elScore.textContent = String(Math.round(score));

      const balancedCount = towers.filter((t) => t.isBalanced).length;
      this.elBalanced.textContent = `${balancedCount} / ${towers.length}`;

      if (level.maxMoves === null) {
        this.elMoves.textContent = '∞';
        this.movesCard.classList.remove('warning', 'critical');
      } else {
        this.elMoves.textContent = `${movesLeft} / ${level.maxMoves}`;
        this.movesCard.classList.toggle('warning', movesLeft <= 4 && movesLeft > 2);
        this.movesCard.classList.toggle('critical', movesLeft <= 2);
      }

      this.timerCard.classList.toggle('warning', timeLeft <= 25 && timeLeft > 10);
      this.timerCard.classList.toggle('critical', timeLeft <= 10);

      const vis = Math.max(0, Math.min(100, Math.round(visibilityPct)));
      this.elFogBar.style.width = `${vis}%`;
      this.elFogText.textContent = `${vis}%`;
      this.fogCard.classList.toggle('warning', vis <= 40 && vis > 20);
      this.fogCard.classList.toggle('critical', vis <= 20);

      this.elTargetSpeed.textContent = `${level.targetSpeed.toFixed(1)} kt`;
      this.elTolerance.textContent = `±${level.tolerance.toFixed(1)} kt`;

      // Tower summary pills (reuse DOM nodes so clicks never hit detached buttons)
      const signature = `${level.id}:${towers.map((t) => t.id).join(',')}`;
      if (this.pillSignature !== signature) {
        this.pillSignature = signature;
        this.elPills.innerHTML = '';
        this.pillElements = new Map();
        for (const t of towers) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'tower-pill';
          const nameSpan = document.createElement('span');
          nameSpan.className = 'pill-name';
          const speedSpan = document.createElement('span');
          speedSpan.className = 'pill-speed';
          btn.appendChild(nameSpan);
          btn.appendChild(speedSpan);
          btn.addEventListener('click', () => {
            if (this.onSelectTower) this.onSelectTower(t.id);
          });
          this.elPills.appendChild(btn);
          this.pillElements.set(t.id, { btn, nameSpan, speedSpan });
        }
      }

      for (const t of towers) {
        const entry = this.pillElements.get(t.id);
        if (!entry) continue;
        entry.btn.className = `tower-pill state-${t.status}${t.id === selectedTowerId ? ' selected' : ''}`;
        entry.nameSpan.textContent = `${t.label}${t.locked ? ' 🔒' : ''}`;
        entry.speedSpan.textContent = `${t.currentSpeed.toFixed(1)} kt`;
      }

      const selected = towers.find((t) => t.id === selectedTowerId) || towers[0];
      if (selected) {
        this.elSelectedName.textContent = selected.label;
        this.elSelectedReading.textContent = `${selected.currentSpeed.toFixed(1)} kt`;
        this.elSelectedAngle.textContent = `Angle: ${Math.round(selected.angle)}°`;
        this.elSelectedStatus.className = `status-pill status-${selected.status}`;
        this.elSelectedStatus.textContent =
          selected.status === Constants.TOWER_STATUS.BALANCED
            ? 'Balanced'
            : selected.status === Constants.TOWER_STATUS.APPROACHING
              ? 'Approaching'
              : 'Unbalanced';
        this.elConfirmBtn.textContent = selected.locked ? '🔓 Unlock' : '✓ Confirm';
      }

      this.elReposition.classList.toggle('hidden', !level.repositionEnabled);
      this.updateTutorial(state);
    }

    updateTutorial(state) {
      if (!state.level || !state.level.tutorialEnabled || state.gameState !== Constants.GAME_STATES.PLAYING) {
        this.elTutorialBanner.classList.add('hidden');
        return;
      }

      this.elTutorialBanner.classList.remove('hidden');
      const towers = state.towers;
      const selected = towers.find((t) => t.id === state.selectedTowerId);
      const t1Balanced = towers[0] && towers[0].isBalanced;
      const t2Balanced = towers[1] && towers[1].isBalanced;

      if (!t1Balanced && selected && selected.id !== 't1') {
        this.elTutorialText.textContent = 'Step 1: Click Tower I (left) or press Tab to select its brass cup rotor.';
      } else if (!t1Balanced) {
        this.elTutorialText.textContent =
          'Step 2: Rotate Tower I toward 0° (use A/D, drag handle, or bottom buttons) until it reads 40.0 kt.';
      } else if (!t2Balanced) {
        this.elTutorialText.textContent =
          'Great! Now select Tower II (right) and angle it to 60° (cos 60° = 0.5 × 80 = 40.0 kt).';
      } else {
        this.elTutorialText.textContent =
          'Both towers are harmonized! Hold equilibrium or press Space / Confirm to complete Level 1.';
      }
    }
  }

  root.ObsidianGame = root.ObsidianGame || {};
  root.ObsidianGame.HudController = HudController;
}(window));
