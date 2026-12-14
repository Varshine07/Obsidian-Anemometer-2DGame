(function (root) {
  'use strict';

  const Constants = root.ObsidianGame.Constants;
  const Collision = root.ObsidianGame.Collision;

  class QuarryRenderer {
    constructor(canvas, sprites) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.sprites = sprites;
      this.cliffCacheKey = null;
      this.cliffCanvas = null;
    }

    getStatusColor(status) {
      if (status === Constants.TOWER_STATUS.BALANCED) return Constants.COLORS.cyanBalanced;
      if (status === Constants.TOWER_STATUS.APPROACHING) return Constants.COLORS.amberApproaching;
      return Constants.COLORS.redDanger;
    }

    ensureBackdropCache(level) {
      if (this.cliffCacheKey === level.id && this.cliffCanvas) {
        return;
      }
      this.cliffCacheKey = level.id;
      const off = document.createElement('canvas');
      off.width = Constants.CANVAS_WIDTH;
      off.height = Constants.CANVAS_HEIGHT;
      const octx = off.getContext('2d');

      const theme = level.theme;
      const skyGrad = octx.createLinearGradient(0, 0, 0, Constants.CANVAS_HEIGHT);
      skyGrad.addColorStop(0, theme.skyTop);
      skyGrad.addColorStop(0.65, theme.skyBottom);
      skyGrad.addColorStop(1, '#09090d');
      octx.fillStyle = skyGrad;
      octx.fillRect(0, 0, Constants.CANVAS_WIDTH, Constants.CANVAS_HEIGHT);

      // Distant volcanic caldera moon / rim light
      const halo = octx.createRadialGradient(640, 175, 20, 640, 175, 360);
      halo.addColorStop(0, theme.ambientTint);
      halo.addColorStop(0.5, 'rgba(255, 130, 50, 0.06)');
      halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
      octx.fillStyle = halo;
      octx.fillRect(0, 0, Constants.CANVAS_WIDTH, Constants.CANVAS_HEIGHT);

      // Far obsidian mountain silhouette
      octx.fillStyle = theme.cliffPrimary;
      octx.beginPath();
      octx.moveTo(0, 540);
      const farPeaks = [
        [0, 340], [120, 220], [240, 310], [370, 165], [490, 275],
        [635, 145], [760, 255], [910, 175], [1050, 285], [1180, 195], [1280, 290]
      ];
      for (const [px, py] of farPeaks) {
        octx.lineTo(px, py);
      }
      octx.lineTo(1280, 720);
      octx.lineTo(0, 720);
      octx.closePath();
      octx.fill();

      // Faceted glass highlights on far obsidian cliffs
      octx.strokeStyle = 'rgba(130, 155, 210, 0.14)';
      octx.lineWidth = 1.5;
      for (let i = 1; i < farPeaks.length - 1; i += 2) {
        const [px, py] = farPeaks[i];
        octx.beginPath();
        octx.moveTo(px, py);
        octx.lineTo(px - 22, py + 115);
        octx.moveTo(px, py);
        octx.lineTo(px + 28, py + 95);
        octx.stroke();
      }

      // Midground stepped volcanic glass quarry walls
      octx.fillStyle = theme.cliffSecondary;
      octx.beginPath();
      octx.moveTo(0, 720);
      octx.lineTo(0, 415);
      octx.lineTo(145, 360);
      octx.lineTo(255, 470);
      octx.lineTo(420, 445);
      octx.lineTo(540, 510);
      octx.lineTo(745, 495);
      octx.lineTo(890, 435);
      octx.lineTo(1080, 455);
      octx.lineTo(1195, 355);
      octx.lineTo(1280, 390);
      octx.lineTo(1280, 720);
      octx.closePath();
      octx.fill();

      // Obsidian crystal spires flanking the quarry edges
      this.drawGlassCluster(octx, 56, 565, 1.05, theme.lavaGlow);
      this.drawGlassCluster(octx, 1218, 558, -1.0, theme.lavaGlow);
      this.drawGlassCluster(octx, 640, 625, 0.72, theme.lavaGlow);

      // Quarry ground deck
      const deckGrad = octx.createLinearGradient(0, 555, 0, 720);
      deckGrad.addColorStop(0, '#171925');
      deckGrad.addColorStop(0.25, '#0d0e15');
      deckGrad.addColorStop(1, '#040507');
      octx.fillStyle = deckGrad;
      octx.fillRect(0, 565, Constants.CANVAS_WIDTH, 155);

      // Metallic deck trim
      octx.strokeStyle = 'rgba(201, 137, 52, 0.35)';
      octx.lineWidth = 2;
      octx.beginPath();
      octx.moveTo(0, 566);
      octx.lineTo(Constants.CANVAS_WIDTH, 566);
      octx.stroke();

      this.cliffCanvas = off;
    }

    drawGlassCluster(ctx, x, y, scaleX, glowColor) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scaleX, 1);

      const shards = [
        [[-30, 0], [-14, -125], [8, -105], [18, 0]],
        [[4, 0], [22, -92], [44, -70], [42, 0]],
        [[-48, 0], [-38, -68], [-22, -55], [-18, 0]]
      ];

      for (const poly of shards) {
        const g = ctx.createLinearGradient(-20, -120, 25, 0);
        g.addColorStop(0, '#323a56');
        g.addColorStop(0.55, '#121521');
        g.addColorStop(1, '#07080d');
        ctx.fillStyle = g;
        ctx.beginPath();
        poly.forEach(([px, py], idx) => {
          if (idx === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = glowColor;
        ctx.globalAlpha = 0.35;
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
      ctx.restore();
    }

    renderLavaFissures(ctx, level, time) {
      const intensity = level.theme.lavaIntensity || 0.4;
      const pulse = 0.72 + Math.sin(time * 2.4) * 0.28;
      ctx.save();
      ctx.strokeStyle = level.theme.lavaGlow;
      ctx.shadowColor = level.theme.lavaGlow;
      ctx.shadowBlur = 14 * intensity * pulse;
      ctx.lineWidth = 2.2;
      ctx.globalAlpha = 0.35 + intensity * 0.45 * pulse;

      const cracks = [
        [[110, 615], [195, 642], [285, 628], [340, 668]],
        [[470, 608], [555, 640], [645, 622], [730, 658]],
        [[860, 612], [950, 645], [1055, 624], [1165, 665]]
      ];

      for (const crack of cracks) {
        ctx.beginPath();
        crack.forEach(([cx, cy], i) => {
          if (i === 0) ctx.moveTo(cx, cy);
          else ctx.lineTo(cx, cy);
        });
        ctx.stroke();
      }
      ctx.restore();
    }

    renderLinks(ctx, state) {
      const { level, towers, time } = state;
      if (!level.links || level.links.length === 0) return;

      const byId = new Map(towers.map((t) => [t.id, t]));
      ctx.save();

      for (const link of level.links) {
        const src = byId.get(link.fromId);
        const dst = byId.get(link.toId);
        if (!src || !dst) continue;

        const p1 = Collision.getTowerRotorCenter(src);
        const p2 = Collision.getTowerRotorCenter(dst);
        const midX = (p1.cx + p2.cx) * 0.5;
        const midY = Math.max(p1.cy, p2.cy) + 52;

        // Outer copper conduit casing
        ctx.strokeStyle = 'rgba(130, 74, 30, 0.72)';
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(p1.cx, p1.cy);
        ctx.quadraticCurveTo(midX, midY, p2.cx, p2.cy);
        ctx.stroke();

        // Inner glowing draft stream
        ctx.strokeStyle = 'rgba(53, 232, 200, 0.52)';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([12, 10]);
        ctx.lineDashOffset = -time * 65;
        ctx.beginPath();
        ctx.moveTo(p1.cx, p1.cy);
        ctx.quadraticCurveTo(midX, midY, p2.cx, p2.cy);
        ctx.stroke();
        ctx.setLineDash([]);

        // Flow ratio badge at midpoint
        const badgeX = 0.25 * p1.cx + 0.5 * midX + 0.25 * p2.cx;
        const badgeY = 0.25 * p1.cy + 0.5 * midY + 0.25 * p2.cy;
        ctx.fillStyle = 'rgba(13, 15, 22, 0.9)';
        ctx.strokeStyle = 'rgba(53, 232, 200, 0.55)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(badgeX - 30, badgeY - 11, 60, 22, 6);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#8ef5e2';
        ctx.font = 'bold 11px Segoe UI, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`+${Math.round(link.ratio * 100)}% →`, badgeX, badgeY);
      }

      ctx.restore();
    }

    renderTowers(ctx, state) {
      const { towers, selectedTowerId, level, visibilityPct, time } = state;
      const indicatorAlpha = level.fogEnabled
        ? Math.max(0.08, Math.min(1, visibilityPct / 100))
        : 1;

      for (const tower of towers) {
        const isSelected = tower.id === selectedTowerId;
        const statusColor = this.getStatusColor(tower.status);
        const center = Collision.getTowerRotorCenter(tower);

        ctx.save();

        // Pedestal base
        const baseGrad = ctx.createLinearGradient(tower.x - 42, tower.baseY - 22, tower.x + 42, tower.baseY + 24);
        baseGrad.addColorStop(0, '#2a2e40');
        baseGrad.addColorStop(0.5, '#131622');
        baseGrad.addColorStop(1, '#08090e');
        ctx.fillStyle = baseGrad;
        ctx.strokeStyle = isSelected ? '#ffe194' : 'rgba(201, 137, 52, 0.55)';
        ctx.lineWidth = isSelected ? 2.4 : 1.5;
        ctx.beginPath();
        ctx.moveTo(tower.x - 44, tower.baseY + 20);
        ctx.lineTo(tower.x - 30, tower.baseY - 18);
        ctx.lineTo(tower.x + 30, tower.baseY - 18);
        ctx.lineTo(tower.x + 44, tower.baseY + 20);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Brass vertical mast
        const mastTopY = tower.baseY - 236;
        const mastGrad = ctx.createLinearGradient(tower.x - 10, 0, tower.x + 10, 0);
        mastGrad.addColorStop(0, '#6e4014');
        mastGrad.addColorStop(0.45, '#f2c36b');
        mastGrad.addColorStop(1, '#58310d');
        ctx.fillStyle = mastGrad;
        ctx.fillRect(tower.x - 7, mastTopY, 14, 220);

        // Cross-bracing rivets
        ctx.strokeStyle = 'rgba(255, 225, 148, 0.35)';
        ctx.lineWidth = 1.2;
        for (let y = mastTopY + 18; y < tower.baseY - 26; y += 26) {
          ctx.beginPath();
          ctx.moveTo(tower.x - 7, y);
          ctx.lineTo(tower.x + 7, y + 14);
          ctx.moveTo(tower.x + 7, y);
          ctx.lineTo(tower.x - 7, y + 14);
          ctx.stroke();
        }

        // Mast mount slots (highlighted when repositioning is enabled)
        for (const slot of Constants.MAST_SLOTS) {
          const sy = tower.baseY + slot.yOffset;
          const activeSlot = tower.slotIndex === slot.index;
          ctx.fillStyle = activeSlot ? statusColor : '#252838';
          ctx.strokeStyle = level.repositionEnabled ? '#f2c36b' : 'rgba(201, 137, 52, 0.35)';
          ctx.lineWidth = level.repositionEnabled ? 1.8 : 1;
          ctx.beginPath();
          ctx.arc(tower.x, sy, activeSlot ? 9 : 6, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }

        // Selection ring around rotor
        if (isSelected) {
          const pulse = 54 + Math.sin(time * 5) * 4;
          ctx.strokeStyle = '#ffe194';
          ctx.shadowColor = '#ff9632';
          ctx.shadowBlur = 16;
          ctx.lineWidth = 2.4;
          ctx.setLineDash([8, 6]);
          ctx.beginPath();
          ctx.arc(center.cx, center.cy, pulse, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.shadowBlur = 0;
        }

        // Ambient status glow behind rotor
        const aura = ctx.createRadialGradient(center.cx, center.cy, 8, center.cx, center.cy, 58);
        aura.addColorStop(0, `${statusColor}44`);
        aura.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(center.cx, center.cy, 58, 0, Math.PI * 2);
        ctx.fill();

        // Brass degree compass ticks on selected rotor
        if (isSelected) {
          ctx.save();
          ctx.translate(center.cx, center.cy);
          ctx.strokeStyle = 'rgba(242, 195, 107, 0.45)';
          for (let deg = 0; deg < 360; deg += 30) {
            const rad = (deg * Math.PI) / 180;
            const inner = deg % 90 === 0 ? 50 : 54;
            ctx.lineWidth = deg % 90 === 0 ? 2 : 1.1;
            ctx.beginPath();
            ctx.moveTo(Math.cos(rad) * inner, Math.sin(rad) * inner);
            ctx.lineTo(Math.cos(rad) * 60, Math.sin(rad) * 60);
            ctx.stroke();
          }
          ctx.restore();
        }

        // Ambient wind direction indicator arrow around rotor
        const windRad = (tower.windDirection * Math.PI) / 180;
        const wx = center.cx + Math.cos(windRad) * 62;
        const wy = center.cy + Math.sin(windRad) * 62;
        ctx.save();
        ctx.translate(wx, wy);
        ctx.rotate(windRad);
        ctx.fillStyle = 'rgba(138, 206, 255, 0.8)';
        ctx.beginPath();
        ctx.moveTo(12, 0);
        ctx.lineTo(-6, -6);
        ctx.lineTo(-2, 0);
        ctx.lineTo(-6, 6);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        // Spinning anemometer cups (speed proportional to currentSpeed)
        ctx.save();
        ctx.translate(center.cx, center.cy);
        ctx.rotate(tower.spinPhase);
        if (this.sprites && this.sprites.rotorReady) {
          ctx.drawImage(this.sprites.rotorImg, 0, 0, 128, 128, -46, -46, 92, 92);
        } else {
          ctx.strokeStyle = '#d99a42';
          ctx.lineWidth = 3.2;
          for (let k = 0; k < 4; k++) {
            const a = (Math.PI / 2) * k;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(Math.cos(a) * 36, Math.sin(a) * 36);
            ctx.stroke();
            ctx.fillStyle = '#cf6729';
            ctx.beginPath();
            ctx.arc(Math.cos(a) * 38, Math.sin(a) * 38, 7, a, a + Math.PI);
            ctx.fill();
          }
        }
        ctx.restore();

        // Oriented intake vane + draggable handle showing tower.angle
        const vaneRad = (tower.angle * Math.PI) / 180;
        ctx.save();
        ctx.translate(center.cx, center.cy);
        ctx.rotate(vaneRad);
        if (this.sprites && this.sprites.rotorReady) {
          ctx.drawImage(this.sprites.rotorImg, 128, 0, 128, 128, -44, -44, 88, 88);
        } else {
          ctx.strokeStyle = '#ffe194';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(-26, 0);
          ctx.lineTo(36, 0);
          ctx.stroke();
        }
        // Brass handle knob at tip
        ctx.fillStyle = isSelected ? '#ffe194' : statusColor;
        ctx.strokeStyle = '#14151f';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(44, 0, isSelected ? 7.5 : 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        // Analog Gauge & Readout Plaque below tower pedestal
        this.renderTowerGauge(ctx, tower, statusColor, indicatorAlpha);

        ctx.restore();
      }
    }

    renderTowerGauge(ctx, tower, statusColor, indicatorAlpha) {
      const gx = tower.x;
      const gy = tower.baseY + 62;

      ctx.save();
      ctx.fillStyle = 'rgba(13, 15, 22, 0.92)';
      ctx.strokeStyle = statusColor;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(gx - 68, gy - 34, 136, 72, 9);
      ctx.fill();
      ctx.stroke();

      // Tower name & locked indicator
      ctx.fillStyle = '#d4cbbd';
      ctx.font = 'bold 11px Segoe UI, sans-serif';
      ctx.textAlign = 'center';
      const lockBadge = tower.locked ? ' 🔒' : '';
      ctx.fillText(`${tower.label}${lockBadge}`, gx, gy - 19);

      // Speed bar gauge
      const barX = gx - 52;
      const barY = gy - 8;
      const barW = 104;
      const barH = 10;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.fillRect(barX, barY, barW, barH);

      const ratio = Math.max(0, Math.min(1, tower.currentSpeed / Constants.GAUGE_MAX));
      ctx.fillStyle = statusColor;
      ctx.fillRect(barX, barY, barW * ratio, barH);

      // Target marker on gauge bar (fades under fog in Levels 3 & 5)
      if (tower.targetSpeedRef !== undefined) {
        const targetRatio = Math.max(0, Math.min(1, tower.targetSpeedRef / Constants.GAUGE_MAX));
        const tx = barX + barW * targetRatio;
        ctx.save();
        ctx.globalAlpha = indicatorAlpha;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(tx, barY - 3);
        ctx.lineTo(tx, barY + barH + 3);
        ctx.stroke();
        ctx.restore();
      }

      // Digital reading & angle
      ctx.fillStyle = statusColor;
      ctx.font = 'bold 14px Consolas, monospace';
      ctx.fillText(`${tower.currentSpeed.toFixed(1)} kt`, gx, gy + 18);

      ctx.fillStyle = '#9e978b';
      ctx.font = '10.5px Segoe UI, sans-serif';
      const bonusPart = tower.conduitBonus > 0.05 ? ` (+${tower.conduitBonus.toFixed(1)})` : '';
      ctx.fillText(`${Math.round(tower.angle)}° • Base ${tower.baseWindSpeed}${bonusPart}`, gx, gy + 31);

      ctx.restore();
    }

    renderDragOverlay(ctx, state) {
      if (!state.dragState || !state.dragState.active) return;
      const tower = state.towers.find((t) => t.id === state.dragState.towerId);
      if (!tower) return;

      const center = Collision.getTowerRotorCenter(tower);
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 225, 148, 0.65)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.arc(center.cx, center.cy, 72, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    renderHazards(ctx, state) {
      if (!state.hazards || state.hazards.length === 0) return;

      ctx.save();
      for (const h of state.hazards) {
        const bounds = Collision.getCleavageBounds(h);
        if (h.phase === 'warning') {
          const blink = 0.45 + 0.55 * Math.abs(Math.sin(state.time * 9));
          ctx.fillStyle = `rgba(255, 162, 42, ${0.12 + 0.16 * blink})`;
          ctx.fillRect(bounds.x, bounds.y, bounds.width, bounds.height);

          ctx.strokeStyle = `rgba(255, 184, 56, ${0.55 + 0.4 * blink})`;
          ctx.lineWidth = 2;
          ctx.setLineDash([14, 8]);
          ctx.strokeRect(bounds.x, bounds.y, bounds.width, bounds.height);
          ctx.setLineDash([]);

          // Jagged warning crack line
          ctx.beginPath();
          ctx.strokeStyle = `rgba(255, 220, 120, ${0.65 + 0.35 * blink})`;
          ctx.lineWidth = 2.2;
          const segments = 16;
          for (let i = 0; i <= segments; i++) {
            const px = bounds.x + (bounds.width * i) / segments;
            const py = h.y + (i % 2 === 0 ? -7 : 7);
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.stroke();

          ctx.fillStyle = '#ffe29c';
          ctx.font = 'bold 13px Segoe UI, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(
            `⚠ CLEAVAGE FRACTURE IMMINENT (${Math.max(0, h.timer).toFixed(1)}s) — MOVE ROTOR!`,
            Constants.CANVAS_WIDTH * 0.5,
            bounds.y - 10
          );
        } else if (h.phase === 'shattering') {
          ctx.fillStyle = 'rgba(255, 58, 74, 0.34)';
          ctx.fillRect(bounds.x, bounds.y, bounds.width, bounds.height);

          ctx.strokeStyle = '#ff6b78';
          ctx.shadowColor = '#ff3648';
          ctx.shadowBlur = 18;
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          const segments = 20;
          for (let i = 0; i <= segments; i++) {
            const px = bounds.x + (bounds.width * i) / segments;
            const py = h.y + Math.sin(i * 2.1 + state.time * 28) * 12;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    renderShowcaseTowers(ctx, time) {
      const demoTowers = [
        { x: 215, baseY: 565, spin: time * 1.4 },
        { x: 1065, baseY: 565, spin: -time * 1.15 }
      ];
      ctx.save();
      ctx.globalAlpha = 0.72;
      for (const dt of demoTowers) {
        const mastGrad = ctx.createLinearGradient(dt.x - 8, 0, dt.x + 8, 0);
        mastGrad.addColorStop(0, '#58310d');
        mastGrad.addColorStop(0.5, '#d99a42');
        mastGrad.addColorStop(1, '#4a2809');
        ctx.fillStyle = mastGrad;
        ctx.fillRect(dt.x - 6, dt.baseY - 220, 12, 220);

        const cy = dt.baseY - 165;
        ctx.save();
        ctx.translate(dt.x, cy);
        ctx.rotate(dt.spin);
        if (this.sprites && this.sprites.rotorReady) {
          ctx.drawImage(this.sprites.rotorImg, 0, 0, 128, 128, -48, -48, 96, 96);
        } else {
          ctx.strokeStyle = '#c98934';
          ctx.lineWidth = 3;
          for (let k = 0; k < 4; k++) {
            const a = (Math.PI / 2) * k;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(Math.cos(a) * 38, Math.sin(a) * 38);
            ctx.stroke();
          }
        }
        ctx.restore();
      }
      ctx.restore();
    }

    renderStatusOverlays(ctx, state) {
      if (!state.level) return;

      // Crimson edge flash on cleavage impact
      if (state.flashTimer > 0) {
        ctx.save();
        ctx.fillStyle = `rgba(255, 62, 72, ${Math.min(0.45, state.flashTimer * 1.1)})`;
        ctx.fillRect(0, 0, Constants.CANVAS_WIDTH, Constants.CANVAS_HEIGHT);
        ctx.restore();
      }

      // Level entry briefing banner
      if (state.levelIntroTimer > 0 && !state.level.tutorialEnabled) {
        const alpha = Math.min(1, state.levelIntroTimer / 0.7);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = 'rgba(12, 14, 21, 0.88)';
        ctx.strokeStyle = 'rgba(242, 195, 107, 0.55)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.roundRect(Constants.CANVAS_WIDTH * 0.5 - 260, 16, 520, 56, 10);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#ffe194';
        ctx.font = 'bold 14px Segoe UI, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(
          `LEVEL ${state.level.id}: ${state.level.name.toUpperCase()} — ${state.level.region}`,
          Constants.CANVAS_WIDTH * 0.5,
          38
        );
        ctx.fillStyle = '#b9b2a5';
        ctx.font = '12px Segoe UI, sans-serif';
        ctx.fillText(
          `Target ${state.level.targetSpeed.toFixed(1)} kt (±${state.level.tolerance.toFixed(1)} kt)`,
          Constants.CANVAS_WIDTH * 0.5,
          57
        );
        ctx.restore();
      }

      // Equilibrium lock-in progress bar
      if (state.equilibriumHold > 0) {
        const pct = Math.min(1, state.equilibriumHold / 0.75);
        ctx.save();
        ctx.fillStyle = 'rgba(10, 18, 22, 0.88)';
        ctx.strokeStyle = '#35e8c8';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(Constants.CANVAS_WIDTH * 0.5 - 150, 82, 300, 32, 16);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#35e8c8';
        ctx.beginPath();
        ctx.roundRect(Constants.CANVAS_WIDTH * 0.5 - 144, 88, 288 * pct, 20, 10);
        ctx.fill();

        ctx.fillStyle = '#071412';
        ctx.font = 'bold 12px Segoe UI, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('HARMONIZING QUARRY EQUILIBRIUM...', Constants.CANVAS_WIDTH * 0.5, 102);
        ctx.restore();
      }
    }

    render(state) {
      const ctx = this.ctx;
      const level = state.level || root.ObsidianGame.Levels.LEVELS[0];
      const time = state.time || 0;

      this.ensureBackdropCache(level);
      ctx.clearRect(0, 0, Constants.CANVAS_WIDTH, Constants.CANVAS_HEIGHT);

      ctx.save();
      if (state.shakeTimer > 0) {
        const mag = state.shakeTimer * 18;
        ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
      }

      ctx.drawImage(this.cliffCanvas, 0, 0);
      this.renderLavaFissures(ctx, level, time);

      if (state.particles) {
        state.particles.renderBackgroundParticles(ctx);
      }

      if (state.level && state.towers && state.towers.length > 0) {
        this.renderLinks(ctx, state);
        this.renderHazards(ctx, state);
        this.renderTowers(ctx, state);
      } else {
        this.renderShowcaseTowers(ctx, time);
      }

      if (state.particles) {
        state.particles.renderForegroundEffects(
          ctx,
          this.sprites,
          state.level ? state.visibilityPct : 88
        );
      }

      if (state.level) {
        this.renderDragOverlay(ctx, state);
        this.renderStatusOverlays(ctx, state);
      }
      ctx.restore();
    }
  }

  root.ObsidianGame = root.ObsidianGame || {};
  root.ObsidianGame.QuarryRenderer = QuarryRenderer;
}(window));
