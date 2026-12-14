(function (root) {
  'use strict';

  const Constants = root.ObsidianGame.Constants;
  const Physics = root.ObsidianGame.Physics;
  const Collision = root.ObsidianGame.Collision;
  const Levels = root.ObsidianGame.Levels;
  const Audio = root.ObsidianGame.Audio;
  const ParticleSystem = root.ObsidianGame.ParticleSystem;
  const QuarryRenderer = root.ObsidianGame.QuarryRenderer;
  const HudController = root.ObsidianGame.HudController;
  const ScreenManager = root.ObsidianGame.ScreenManager;
  const InputController = root.ObsidianGame.InputController;

  class GameController {
    constructor(canvas) {
      this.canvas = canvas;
      this.particles = new ParticleSystem();
      this.renderer = new QuarryRenderer(canvas, root.ObsidianGame.Sprites);
      this.progress = this.loadProgress();

      this.state = {
        gameState: Constants.GAME_STATES.MAIN_MENU,
        level: null,
        towers: [],
        selectedTowerId: null,
        lastChargedTowerId: null,
        timeLeft: 0,
        score: 0,
        movesLeft: null,
        visibilityPct: 100,
        hazards: [],
        hazardCycleIndex: 0,
        hazardCooldown: 0,
        equilibriumHold: 0,
        shakeTimer: 0,
        flashTimer: 0,
        levelIntroTimer: 0,
        time: 0,
        particles: this.particles,
        dragState: null
      };

      this.hud = new HudController((towerId) => this.selectTower(towerId));
      this.screens = new ScreenManager({
        startCampaign: () => this.startCampaign(),
        startLevel: (id) => this.startLevel(id),
        nextLevel: () => this.nextLevel(),
        restartLevel: () => this.restartLevel(),
        resumeGame: () => this.resumeGame(),
        showState: (s) => this.showState(s)
      });

      this.input = new InputController(canvas, {
        isPlaying: () => this.state.gameState === Constants.GAME_STATES.PLAYING,
        canRestart: () =>
          this.state.level !== null &&
          (this.state.gameState === Constants.GAME_STATES.PLAYING ||
            this.state.gameState === Constants.GAME_STATES.PAUSED ||
            this.state.gameState === Constants.GAME_STATES.GAME_OVER),
        getState: () => this.state,
        selectTower: (id) => this.selectTower(id),
        rotateSelected: (delta) => this.rotateSelected(delta),
        setTowerAngleDrag: (id, deg) => this.setTowerAngleDrag(id, deg),
        commitDragAdjustment: (id, startAngle) => this.commitDragAdjustment(id, startAngle),
        moveSelectedSlot: (dir) => this.moveSelectedSlot(dir),
        setTowerSlot: (id, slotIdx) => this.setTowerSlot(id, slotIdx),
        cycleTower: (dir) => this.cycleTower(dir),
        confirmSelected: () => this.confirmSelected(),
        togglePause: () => this.togglePause(),
        restartLevel: () => this.restartLevel(),
        toggleMute: () => this.toggleMute(),
        setVolume: (v) => Audio.setVolume(v)
      });

      this.state.dragState = this.input.dragState;
      this.lastFrameTs = 0;
      this.rafId = null;

      this.showState(Constants.GAME_STATES.MAIN_MENU);
    }

    loadProgress() {
      const fallback = { highestUnlocked: 1, levels: {} };
      try {
        const raw = localStorage.getItem(Constants.STORAGE_KEY);
        if (!raw) return fallback;
        const parsed = JSON.parse(raw);
        return {
          highestUnlocked: Math.max(1, Math.min(Levels.LEVELS.length, parsed.highestUnlocked || 1)),
          levels: parsed.levels || {}
        };
      } catch (_err) {
        return fallback;
      }
    }

    saveProgress() {
      try {
        localStorage.setItem(Constants.STORAGE_KEY, JSON.stringify(this.progress));
      } catch (_err) {
        // Ignore storage restrictions in private browsing
      }
    }

    startLoop() {
      if (this.rafId !== null) return;
      this.lastFrameTs = performance.now();
      const tick = (ts) => {
        const dt = Math.min(0.05, Math.max(0, (ts - this.lastFrameTs) / 1000));
        this.lastFrameTs = ts;
        this.update(dt);
        this.renderer.render(this.state);
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }

    showState(nextState) {
      this.state.gameState = nextState;
      const inPlay = nextState === Constants.GAME_STATES.PLAYING;
      const showHud =
        inPlay ||
        nextState === Constants.GAME_STATES.PAUSED ||
        nextState === Constants.GAME_STATES.LEVEL_COMPLETE ||
        nextState === Constants.GAME_STATES.GAME_OVER;

      this.hud.setVisible(showHud);
      this.screens.showState(nextState, this.progress);

      if (nextState === Constants.GAME_STATES.FINAL_VICTORY) {
        this.screens.showFinalVictory(this.progress);
      }
      if (showHud) {
        this.hud.update(this.state);
      }
    }

    startCampaign() {
      Audio.ensureContext();
      Audio.startAmbience();
      Audio.playClick();
      const hasStarted = Object.keys(this.progress.levels).length > 0;
      if (!hasStarted) {
        this.showState(Constants.GAME_STATES.STORY_INTRO);
      } else {
        this.startLevel(this.progress.highestUnlocked);
      }
    }

    startLevel(levelId) {
      Audio.ensureContext();
      Audio.startAmbience();
      Audio.playClick();

      const level = Levels.getLevelById(levelId);
      this.state.level = level;
      this.state.towers = level.towers.map((cfg) => ({
        id: cfg.id,
        label: cfg.label,
        x: cfg.x,
        baseY: cfg.baseY,
        baseWindSpeed: cfg.baseWindSpeed,
        windDirection: cfg.windDirection,
        angle: cfg.startAngle,
        slotIndex: cfg.startSlot,
        rotorRadius: 42,
        spinPhase: Math.random() * Math.PI * 2,
        directSpeed: 0,
        conduitBonus: 0,
        currentSpeed: 0,
        targetSpeedRef: level.targetSpeed,
        status: Constants.TOWER_STATUS.DANGER,
        isBalanced: false,
        locked: false,
        wasBalanced: false
      }));

      this.state.selectedTowerId = this.state.towers[0].id;
      this.state.lastChargedTowerId = null;
      this.state.timeLeft = level.timeLimit;
      this.state.score = 1000;
      this.state.movesLeft = level.maxMoves;
      this.state.visibilityPct = level.initialVisibility;
      this.state.hazards = [];
      this.state.hazardCycleIndex = 0;
      this.state.hazardCooldown =
        level.hazardsEnabled && level.hazardSchedule.length > 0
          ? level.hazardSchedule[0].startDelay
          : 0;
      this.state.equilibriumHold = 0;
      this.state.shakeTimer = 0;
      this.state.flashTimer = 0;
      this.state.levelIntroTimer = 2.8;

      this.particles.clearDynamic();
      this.evaluatePhysics(false);
      this.showState(Constants.GAME_STATES.PLAYING);
    }

    restartLevel() {
      if (!this.state.level) return;
      this.startLevel(this.state.level.id);
    }

    nextLevel() {
      if (!this.state.level) return;
      const nextId = this.state.level.id + 1;
      if (nextId <= Levels.LEVELS.length) {
        this.startLevel(nextId);
      } else {
        this.showState(Constants.GAME_STATES.FINAL_VICTORY);
      }
    }

    togglePause() {
      if (this.state.gameState === Constants.GAME_STATES.PLAYING) {
        Audio.playClick();
        this.showState(Constants.GAME_STATES.PAUSED);
      } else if (this.state.gameState === Constants.GAME_STATES.PAUSED) {
        this.resumeGame();
      }
    }

    resumeGame() {
      if (this.state.gameState === Constants.GAME_STATES.PAUSED) {
        Audio.playClick();
        this.showState(Constants.GAME_STATES.PLAYING);
      }
    }

    toggleMute() {
      const muted = Audio.toggleMute();
      const muteBtn = document.getElementById('btn-mute');
      const menuMuteBtn = document.getElementById('btn-menu-mute');
      if (muteBtn) muteBtn.textContent = muted ? '🔇' : '🔊';
      if (menuMuteBtn) menuMuteBtn.textContent = muted ? '🔇 Sound: OFF' : '🔊 Sound: ON';
    }

    selectTower(towerId) {
      if (this.state.selectedTowerId === towerId) return;
      this.state.selectedTowerId = towerId;
      Audio.playClick();
      this.hud.update(this.state);
    }

    cycleTower(dir) {
      const idx = this.state.towers.findIndex((t) => t.id === this.state.selectedTowerId);
      if (idx === -1) return;
      const nextIdx = (idx + dir + this.state.towers.length) % this.state.towers.length;
      this.selectTower(this.state.towers[nextIdx].id);
    }

    consumeCalibrationCharge(towerId) {
      if (this.state.movesLeft === null) return true;
      if (this.state.lastChargedTowerId === towerId) return true;
      if (this.state.movesLeft <= 0) {
        return false;
      }
      this.state.movesLeft -= 1;
      this.state.lastChargedTowerId = towerId;
      return true;
    }

    rotateSelected(deltaDeg) {
      if (this.state.gameState !== Constants.GAME_STATES.PLAYING) return;
      const tower = this.state.towers.find((t) => t.id === this.state.selectedTowerId);
      if (!tower || tower.locked) return;

      if (!this.consumeCalibrationCharge(tower.id)) {
        this.triggerGameOver('Calibration charges exhausted before all towers were balanced.');
        return;
      }

      tower.angle = Physics.normalizeAngle(tower.angle + deltaDeg);
      Audio.playRotorTick();
      this.evaluatePhysics(true);
      this.hud.update(this.state);
    }

    setTowerAngleDrag(towerId, deg) {
      const tower = this.state.towers.find((t) => t.id === towerId);
      if (!tower || tower.locked) return;
      const normalized = Physics.normalizeAngle(deg);
      if (normalized !== tower.angle) {
        tower.angle = normalized;
        Audio.playRotorTick();
        this.evaluatePhysics(true);
        this.hud.update(this.state);
      }
    }

    commitDragAdjustment(towerId, startAngle) {
      const tower = this.state.towers.find((t) => t.id === towerId);
      if (!tower || tower.angle === startAngle) return;
      if (!this.consumeCalibrationCharge(towerId)) {
        tower.angle = startAngle;
        this.evaluatePhysics(false);
        this.triggerGameOver('Calibration charges exhausted before all towers were balanced.');
      } else {
        this.hud.update(this.state);
      }
    }

    moveSelectedSlot(dir) {
      if (!this.state.level || !this.state.level.repositionEnabled) return;
      const tower = this.state.towers.find((t) => t.id === this.state.selectedTowerId);
      if (!tower) return;
      const nextSlot = Math.max(0, Math.min(Constants.MAST_SLOTS.length - 1, tower.slotIndex + dir));
      this.setTowerSlot(tower.id, nextSlot);
    }

    setTowerSlot(towerId, slotIndex) {
      if (!this.state.level || !this.state.level.repositionEnabled) return;
      const tower = this.state.towers.find((t) => t.id === towerId);
      if (!tower || tower.slotIndex === slotIndex) return;
      tower.slotIndex = slotIndex;
      Audio.playReposition();
      this.hud.update(this.state);
    }

    confirmSelected() {
      if (this.state.gameState !== Constants.GAME_STATES.PLAYING) return;
      const tower = this.state.towers.find((t) => t.id === this.state.selectedTowerId);
      if (!tower) return;

      tower.locked = !tower.locked;
      if (tower.locked) {
        this.state.lastChargedTowerId = null; // Next adjustment on any tower starts a fresh session
        Audio.playConfirmLock();
        const center = Collision.getTowerRotorCenter(tower);
        this.particles.spawnBalanceSparks(
          center.cx,
          center.cy,
          tower.isBalanced ? '#35e8c8' : '#ffb838'
        );
      } else {
        Audio.playClick();
      }

      const evalRes = this.evaluatePhysics(true);
      if (evalRes.allBalanced) {
        this.completeLevel();
        return;
      }

      this.hud.update(this.state);
    }

    evaluatePhysics(playChime) {
      const { level, towers } = this.state;
      const res = Physics.evaluateAllTowers(
        towers,
        level.links,
        level.targetSpeed,
        level.tolerance
      );

      for (const t of towers) {
        if (playChime && t.isBalanced && !t.wasBalanced) {
          Audio.playTowerBalanced();
          const center = Collision.getTowerRotorCenter(t);
          this.particles.spawnBalanceSparks(center.cx, center.cy, '#35e8c8');
        }
        t.wasBalanced = t.isBalanced;
      }

      const avg = towers.reduce((acc, t) => acc + t.currentSpeed, 0) / Math.max(1, towers.length);
      Audio.updateWindIntensity(avg);
      return res;
    }

    update(dt) {
      if (this.state.gameState === Constants.GAME_STATES.PAUSED) {
        return;
      }

      this.state.time += dt;

      if (this.state.gameState !== Constants.GAME_STATES.PLAYING) {
        if (this.state.gameState === Constants.GAME_STATES.FINAL_VICTORY) {
          for (const t of this.state.towers) {
            t.spinPhase += 3.2 * dt;
          }
          if (Math.random() < dt * 2.2) {
            const colors = ['#ffe194', '#35e8c8', '#42e685', '#ff9632'];
            this.particles.spawnBalanceSparks(
              140 + Math.random() * 1000,
              110 + Math.random() * 260,
              colors[Math.floor(Math.random() * colors.length)]
            );
          }
        }
        this.particles.update(dt, 38);
        return;
      }

      const level = this.state.level;
      this.state.timeLeft = Math.max(0, this.state.timeLeft - dt);
      if (this.state.shakeTimer > 0) this.state.shakeTimer = Math.max(0, this.state.shakeTimer - dt);
      if (this.state.flashTimer > 0) this.state.flashTimer = Math.max(0, this.state.flashTimer - dt);
      if (this.state.levelIntroTimer > 0) {
        this.state.levelIntroTimer = Math.max(0, this.state.levelIntroTimer - dt);
      }

      if (level.fogEnabled) {
        this.state.visibilityPct = Math.max(
          0,
          this.state.visibilityPct - level.fogDecayPerSec * dt
        );
      }

      // Spin anemometer cups proportionally to effective wind speed
      for (const t of this.state.towers) {
        const spinRate = 0.5 + (t.currentSpeed / 22) * Math.PI;
        t.spinPhase += spinRate * dt;
      }

      const avgSpeed =
        this.state.towers.reduce((sum, t) => sum + t.currentSpeed, 0) /
        Math.max(1, this.state.towers.length);
      this.particles.update(dt, avgSpeed);

      this.updateHazards(dt);
      if (this.state.gameState !== Constants.GAME_STATES.PLAYING) return;

      // Dynamic score based on remaining time & balance accuracy
      const balancedCount = this.state.towers.filter((t) => t.isBalanced).length;
      this.state.score = Math.max(
        100,
        Math.round(this.state.timeLeft * 12 + balancedCount * 220 + (this.state.movesLeft || 0) * 45)
      );

      // Check simultaneous equilibrium hold
      if (balancedCount === this.state.towers.length) {
        this.state.equilibriumHold += dt;
        if (this.state.equilibriumHold >= 0.75) {
          this.completeLevel();
          return;
        }
      } else {
        this.state.equilibriumHold = 0;
      }

      if (level.fogEnabled && this.state.visibilityPct <= 0) {
        this.triggerGameOver('Atmospheric visibility reached zero inside the veiled quarry.');
        return;
      }

      if (this.state.timeLeft <= 0) {
        this.triggerGameOver('Time expired before all wind towers were equalized.');
        return;
      }

      this.hud.update(this.state);
    }

    updateHazards(dt) {
      const level = this.state.level;
      if (!level.hazardsEnabled || !level.hazardSchedule || level.hazardSchedule.length === 0) {
        return;
      }

      const sched = level.hazardSchedule[0];

      if (this.state.hazards.length === 0) {
        this.state.hazardCooldown -= dt;
        if (this.state.hazardCooldown <= 0) {
          const slotIdx = sched.bandOrder[this.state.hazardCycleIndex % sched.bandOrder.length];
          this.state.hazardCycleIndex += 1;
          const slot = Constants.MAST_SLOTS[slotIdx];
          const baseY = level.towers[0].baseY;
          this.state.hazards.push({
            x: 80,
            y: baseY + slot.yOffset,
            width: Constants.CANVAS_WIDTH - 160,
            thickness: 46,
            slotIndex: slotIdx,
            phase: 'warning',
            timer: sched.warnDuration,
            hitTowers: new Set()
          });
          Audio.playGlassCrack(false);
        }
        return;
      }

      for (let i = this.state.hazards.length - 1; i >= 0; i--) {
        const h = this.state.hazards[i];
        h.timer -= dt;
        if (h.phase === 'warning' && h.timer <= 0) {
          h.phase = 'shattering';
          h.timer = sched.activeDuration;
          this.state.shakeTimer = Math.max(this.state.shakeTimer, 0.25);
          Audio.playGlassCrack(true);
          for (const t of this.state.towers) {
            this.particles.spawnGlassShatter(t.x, h.y, 12, true);
          }
        } else if (h.phase === 'shattering') {
          for (const t of this.state.towers) {
            if (!h.hitTowers.has(t.id) && Collision.checkRotorHazardCollision(t, h)) {
              h.hitTowers.add(t.id);
              this.applyHazardImpact(t);
            }
          }
          if (h.timer <= 0) {
            this.state.hazards.splice(i, 1);
            this.state.hazardCooldown = sched.interval;
          }
        }
      }

      // Also check flying active glass shard sprites
      for (const shard of this.particles.shards) {
        if (!shard.active || shard.hit) continue;
        for (const t of this.state.towers) {
          if (Collision.checkShardRotorCollision(shard, t)) {
            shard.hit = true;
            shard.active = false;
            this.applyHazardImpact(t, true);
            break;
          }
        }
      }
    }

    applyHazardImpact(tower, minor = false) {
      tower.locked = false;
      tower.angle = Physics.normalizeAngle(tower.angle + (minor ? 10 : 20));
      this.state.timeLeft = Math.max(0, this.state.timeLeft - (minor ? 5 : 12));
      this.state.equilibriumHold = 0;
      this.state.shakeTimer = 0.42;
      this.state.flashTimer = 0.35;
      const center = Collision.getTowerRotorCenter(tower);
      this.particles.spawnBalanceSparks(center.cx, center.cy, '#ff4f5a');
      this.evaluatePhysics(false);
      this.hud.update(this.state);
      if (this.state.timeLeft <= 0) {
        this.triggerGameOver('Shattering obsidian cleavage plane destroyed the quarry timer!');
      }
    }

    completeLevel() {
      const level = this.state.level;
      const timeRatio = this.state.timeLeft / level.timeLimit;
      const stars = timeRatio >= 0.5 ? 3 : timeRatio >= 0.25 ? 2 : 1;

      const finalScore = Math.round(
        1000 + this.state.timeLeft * 18 + (this.state.movesLeft || 6) * 60 + stars * 250
      );
      this.state.score = finalScore;

      const prev = this.progress.levels[level.id] || { stars: 0, bestScore: 0, completed: false };
      this.progress.levels[level.id] = {
        completed: true,
        stars: Math.max(prev.stars, stars),
        bestScore: Math.max(prev.bestScore, finalScore)
      };
      if (level.id + 1 <= Levels.LEVELS.length) {
        this.progress.highestUnlocked = Math.max(this.progress.highestUnlocked, level.id + 1);
      }
      this.saveProgress();

      for (const t of this.state.towers) {
        const c = Collision.getTowerRotorCenter(t);
        this.particles.spawnBalanceSparks(c.cx, c.cy, '#42e685');
      }

      if (level.id === Levels.LEVELS.length) {
        Audio.playFinalVictory();
        this.showState(Constants.GAME_STATES.FINAL_VICTORY);
      } else {
        Audio.playLevelComplete();
        this.screens.showLevelComplete({
          levelId: level.id,
          levelName: level.name,
          stars,
          score: finalScore,
          timeLeft: this.state.timeLeft,
          movesLeft: this.state.movesLeft
        });
        this.showState(Constants.GAME_STATES.LEVEL_COMPLETE);
      }
    }

    triggerGameOver(reason) {
      Audio.playGameOver();
      this.screens.showGameOver(reason);
      this.showState(Constants.GAME_STATES.GAME_OVER);
    }
  }

  root.ObsidianGame = root.ObsidianGame || {};
  root.ObsidianGame.GameController = GameController;
}(window));
