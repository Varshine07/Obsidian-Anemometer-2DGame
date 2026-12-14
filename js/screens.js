(function (root) {
  'use strict';

  const Constants = root.ObsidianGame.Constants;
  const Levels = root.ObsidianGame.Levels;

  class ScreenManager {
    constructor(actions) {
      this.actions = actions;
      this.screens = {
        [Constants.GAME_STATES.MAIN_MENU]: document.getElementById('screen-main-menu'),
        [Constants.GAME_STATES.STORY_INTRO]: document.getElementById('screen-story'),
        [Constants.GAME_STATES.INSTRUCTIONS]: document.getElementById('screen-instructions'),
        [Constants.GAME_STATES.LEVEL_SELECT]: document.getElementById('screen-level-select'),
        [Constants.GAME_STATES.PAUSED]: document.getElementById('screen-paused'),
        [Constants.GAME_STATES.LEVEL_COMPLETE]: document.getElementById('screen-level-complete'),
        [Constants.GAME_STATES.GAME_OVER]: document.getElementById('screen-game-over'),
        [Constants.GAME_STATES.FINAL_VICTORY]: document.getElementById('screen-final-victory')
      };

      this.elLevelGrid = document.getElementById('level-grid');
      this.elCompleteTitle = document.getElementById('complete-title');
      this.elCompleteStars = document.getElementById('complete-stars');
      this.elCompleteScore = document.getElementById('complete-score');
      this.elCompleteTime = document.getElementById('complete-time');
      this.elCompleteMoves = document.getElementById('complete-moves');
      this.elNextLevelBtn = document.getElementById('btn-next-level');
      this.elGameOverReason = document.getElementById('gameover-reason');
      this.elFinalScore = document.getElementById('final-total-score');
      this.elFinalStars = document.getElementById('final-total-stars');

      this.bindButtons();
    }

    bindButtons() {
      const bind = (id, fn) => {
        const el = document.getElementById(id);
        if (el) el.addEventListener('click', fn);
      };

      bind('btn-play', () => this.actions.startCampaign());
      bind('btn-level-select', () => this.actions.showState(Constants.GAME_STATES.LEVEL_SELECT));
      bind('btn-story', () => this.actions.showState(Constants.GAME_STATES.STORY_INTRO));
      bind('btn-instructions', () => this.actions.showState(Constants.GAME_STATES.INSTRUCTIONS));

      bind('btn-story-back', () => this.actions.showState(Constants.GAME_STATES.MAIN_MENU));
      bind('btn-story-start', () => this.actions.startLevel(1));

      bind('btn-instructions-back', () => this.actions.showState(Constants.GAME_STATES.MAIN_MENU));
      bind('btn-instructions-play', () => this.actions.startLevel(1));

      bind('btn-levels-back', () => this.actions.showState(Constants.GAME_STATES.MAIN_MENU));

      bind('btn-resume', () => this.actions.resumeGame());
      bind('btn-pause-restart', () => this.actions.restartLevel());
      bind('btn-pause-levels', () => this.actions.showState(Constants.GAME_STATES.LEVEL_SELECT));
      bind('btn-pause-menu', () => this.actions.showState(Constants.GAME_STATES.MAIN_MENU));

      bind('btn-replay-win', () => this.actions.restartLevel());
      bind('btn-levels-win', () => this.actions.showState(Constants.GAME_STATES.LEVEL_SELECT));
      bind('btn-next-level', () => this.actions.nextLevel());

      bind('btn-retry', () => this.actions.restartLevel());
      bind('btn-gameover-levels', () => this.actions.showState(Constants.GAME_STATES.LEVEL_SELECT));
      bind('btn-gameover-menu', () => this.actions.showState(Constants.GAME_STATES.MAIN_MENU));

      bind('btn-final-levels', () => this.actions.showState(Constants.GAME_STATES.LEVEL_SELECT));
      bind('btn-final-menu', () => this.actions.showState(Constants.GAME_STATES.MAIN_MENU));
    }

    showState(gameState, progress) {
      Object.entries(this.screens).forEach(([key, el]) => {
        if (!el) return;
        el.classList.toggle('active', key === gameState);
      });

      if (gameState === Constants.GAME_STATES.LEVEL_SELECT && progress) {
        this.renderLevelGrid(progress);
      }
    }

    renderLevelGrid(progress) {
      this.elLevelGrid.innerHTML = '';
      for (const lvl of Levels.LEVELS) {
        const unlocked = lvl.id <= progress.highestUnlocked;
        const record = progress.levels[lvl.id] || { stars: 0, bestScore: 0, completed: false };

        const card = document.createElement('button');
        card.type = 'button';
        card.className = `level-card${unlocked ? '' : ' locked'}`;
        card.disabled = !unlocked;

        const starsText = '★'.repeat(record.stars) + '☆'.repeat(3 - record.stars);
        card.innerHTML = `
          <div>
            <div class="level-num">LEVEL ${lvl.id} • ${lvl.difficulty.toUpperCase()}</div>
            <div class="level-card-title">${lvl.name}</div>
            <div class="level-card-meta">${lvl.towers.length} Towers • Target ${lvl.targetSpeed.toFixed(0)} kt</div>
          </div>
          <div>
            <div class="level-card-stars">${unlocked ? starsText : '🔒 LOCKED'}</div>
            <div class="level-card-meta">${record.completed ? `Best: ${record.bestScore}` : unlocked ? 'Ready to calibrate' : `Complete Level ${lvl.id - 1}`}</div>
          </div>
        `;

        if (unlocked) {
          card.addEventListener('click', () => this.actions.startLevel(lvl.id));
        }

        this.elLevelGrid.appendChild(card);
      }
    }

    showLevelComplete(summary) {
      this.elCompleteTitle.textContent = `Level ${summary.levelId} — ${summary.levelName}`;
      this.elCompleteStars.textContent = '★'.repeat(summary.stars) + '☆'.repeat(3 - summary.stars);
      this.elCompleteScore.textContent = String(summary.score);
      this.elCompleteTime.textContent = `${Math.max(0, Math.round(summary.timeLeft))}s`;
      this.elCompleteMoves.textContent =
        summary.movesLeft === null ? 'Unlimited' : String(summary.movesLeft);
      this.elNextLevelBtn.classList.toggle('hidden', summary.levelId >= Levels.LEVELS.length);
    }

    showGameOver(reason) {
      this.elGameOverReason.textContent = reason;
    }

    showFinalVictory(progress) {
      let totalScore = 0;
      let totalStars = 0;
      for (const lvl of Levels.LEVELS) {
        const rec = progress.levels[lvl.id];
        if (rec) {
          totalScore += rec.bestScore || 0;
          totalStars += rec.stars || 0;
        }
      }
      this.elFinalScore.textContent = String(totalScore);
      this.elFinalStars.textContent = `${totalStars} / ${Levels.LEVELS.length * 3} ★`;
    }
  }

  root.ObsidianGame = root.ObsidianGame || {};
  root.ObsidianGame.ScreenManager = ScreenManager;
}(window));
