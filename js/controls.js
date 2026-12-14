(function (root) {
  'use strict';

  const Constants = root.ObsidianGame.Constants;
  const Collision = root.ObsidianGame.Collision;

  class InputController {
    constructor(canvas, callbacks) {
      this.canvas = canvas;
      this.cb = callbacks;
      this.dragState = {
        active: false,
        towerId: null,
        moved: false,
        startAngle: 0
      };

      this.bindCanvasEvents();
      this.bindKeyboardEvents();
      this.bindHudControls();
    }

    getCanvasCoords(clientX, clientY) {
      const rect = this.canvas.getBoundingClientRect();
      const scaleX = Constants.CANVAS_WIDTH / rect.width;
      const scaleY = Constants.CANVAS_HEIGHT / rect.height;
      return {
        x: (clientX - rect.left) * scaleX,
        y: (clientY - rect.top) * scaleY
      };
    }

    bindCanvasEvents() {
      this.canvas.addEventListener('pointerdown', (e) => {
        if (!this.cb.isPlaying()) return;
        const pt = this.getCanvasCoords(e.clientX, e.clientY);
        const state = this.cb.getState();

        // 1. Check rotor drag / selection hit first
        for (const tower of state.towers) {
          const bounds = Collision.getRotorSpriteBounds(tower);
          if (Collision.pointInCircle(pt.x, pt.y, bounds.cx, bounds.cy, bounds.radius + 26)) {
            this.cb.selectTower(tower.id);
            this.dragState.active = true;
            this.dragState.towerId = tower.id;
            this.dragState.moved = false;
            this.dragState.startAngle = tower.angle;
            this.canvas.setPointerCapture(e.pointerId);
            return;
          }
        }

        // 2. Check mast slot clicks for repositioning (Levels 4 & 5)
        if (state.level && state.level.repositionEnabled) {
          for (const tower of state.towers) {
            for (const slot of Constants.MAST_SLOTS) {
              const slotBounds = Collision.getSlotSpriteBounds(tower, slot.index);
              if (Collision.pointInCircle(pt.x, pt.y, slotBounds.cx, slotBounds.cy, 20)) {
                this.cb.selectTower(tower.id);
                this.cb.setTowerSlot(tower.id, slot.index);
                return;
              }
            }
          }
        }

        // 3. Check click anywhere on tower mast/base
        for (const tower of state.towers) {
          if (Math.abs(pt.x - tower.x) <= 50 && pt.y >= tower.baseY - 240 && pt.y <= tower.baseY + 95) {
            this.cb.selectTower(tower.id);
            return;
          }
        }
      });

      this.canvas.addEventListener('pointermove', (e) => {
        if (!this.dragState.active || !this.cb.isPlaying()) return;
        const pt = this.getCanvasCoords(e.clientX, e.clientY);
        const state = this.cb.getState();
        const tower = state.towers.find((t) => t.id === this.dragState.towerId);
        if (!tower) return;

        const center = Collision.getTowerRotorCenter(tower);
        const dx = pt.x - center.cx;
        const dy = pt.y - center.cy;
        if (dx * dx + dy * dy < 144) return; // deadzone near hub center

        const deg = (Math.atan2(dy, dx) * 180) / Math.PI;
        const snapped = Math.round(deg);
        this.dragState.moved = true;
        this.cb.setTowerAngleDrag(tower.id, snapped);
      });

      const endDrag = () => {
        if (this.dragState.active) {
          if (this.dragState.moved) {
            this.cb.commitDragAdjustment(this.dragState.towerId, this.dragState.startAngle);
          }
          this.dragState.active = false;
          this.dragState.towerId = null;
          this.dragState.moved = false;
        }
      };

      this.canvas.addEventListener('pointerup', endDrag);
      this.canvas.addEventListener('pointercancel', endDrag);

      this.canvas.addEventListener(
        'wheel',
        (e) => {
          if (!this.cb.isPlaying()) return;
          e.preventDefault();
          const step = e.shiftKey ? 5 : 1;
          const dir = e.deltaY > 0 ? 1 : -1;
          this.cb.rotateSelected(dir * step);
        },
        { passive: false }
      );
    }

    bindKeyboardEvents() {
      window.addEventListener('keydown', (e) => {
        const key = e.key;
        if (key === 'Escape') {
          e.preventDefault();
          this.cb.togglePause();
          return;
        }

        if (key === 'r' || key === 'R') {
          if (this.cb.canRestart()) {
            e.preventDefault();
            this.cb.restartLevel();
          }
          return;
        }

        if (!this.cb.isPlaying()) return;

        const step = e.shiftKey ? 1 : 5;

        if (key === 'a' || key === 'A' || key === 'ArrowLeft') {
          e.preventDefault();
          this.cb.rotateSelected(-step);
        } else if (key === 'd' || key === 'D' || key === 'ArrowRight') {
          e.preventDefault();
          this.cb.rotateSelected(step);
        } else if (key === 'w' || key === 'W' || key === 'ArrowUp') {
          e.preventDefault();
          this.cb.moveSelectedSlot(-1);
        } else if (key === 's' || key === 'S' || key === 'ArrowDown') {
          e.preventDefault();
          this.cb.moveSelectedSlot(1);
        } else if (key === 'Tab') {
          e.preventDefault();
          this.cb.cycleTower(e.shiftKey ? -1 : 1);
        } else if (key === ' ') {
          e.preventDefault();
          this.cb.confirmSelected();
        }
      });
    }

    bindHudControls() {
      document.querySelectorAll('.rot-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const delta = Number(btn.dataset.delta || 0);
          this.cb.rotateSelected(delta);
        });
      });

      const slotUp = document.getElementById('btn-slot-up');
      const slotDown = document.getElementById('btn-slot-down');
      const confirmBtn = document.getElementById('btn-confirm-rotor');
      const pauseHud = document.getElementById('btn-pause-hud');
      const restartHud = document.getElementById('btn-restart-hud');
      const muteBtn = document.getElementById('btn-mute');
      const menuMuteBtn = document.getElementById('btn-menu-mute');
      const volSlider = document.getElementById('volume-slider');

      if (slotUp) slotUp.addEventListener('click', () => this.cb.moveSelectedSlot(-1));
      if (slotDown) slotDown.addEventListener('click', () => this.cb.moveSelectedSlot(1));
      if (confirmBtn) confirmBtn.addEventListener('click', () => this.cb.confirmSelected());
      if (pauseHud) pauseHud.addEventListener('click', () => this.cb.togglePause());
      if (restartHud) restartHud.addEventListener('click', () => this.cb.restartLevel());

      const handleMute = () => this.cb.toggleMute();
      if (muteBtn) muteBtn.addEventListener('click', handleMute);
      if (menuMuteBtn) menuMuteBtn.addEventListener('click', handleMute);

      if (volSlider) {
        volSlider.addEventListener('input', (e) => {
          this.cb.setVolume(Number(e.target.value) / 100);
        });
      }
    }
  }

  root.ObsidianGame = root.ObsidianGame || {};
  root.ObsidianGame.InputController = InputController;
}(window));
