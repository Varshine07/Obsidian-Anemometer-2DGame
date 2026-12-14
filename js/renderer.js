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

    render(state) {
      const ctx = this.ctx;
      const { level, time } = state;
      if (!level) {
        ctx.fillStyle = '#07080d';
        ctx.fillRect(0, 0, Constants.CANVAS_WIDTH, Constants.CANVAS_HEIGHT);
        return;
      }

      this.ensureBackdropCache(level);
      ctx.clearRect(0, 0, Constants.CANVAS_WIDTH, Constants.CANVAS_HEIGHT);
      ctx.drawImage(this.cliffCanvas, 0, 0);
      this.renderLavaFissures(ctx, level, time);

      if (state.particles) {
        state.particles.renderBackgroundParticles(ctx);
      }

      if (this.renderLinks) this.renderLinks(ctx, state);
      if (this.renderHazards) this.renderHazards(ctx, state);
      if (this.renderTowers) this.renderTowers(ctx, state);

      if (state.particles) {
        state.particles.renderForegroundEffects(ctx, this.sprites, state.visibilityPct);
      }

      if (this.renderDragOverlay) this.renderDragOverlay(ctx, state);
    }
  }

  root.ObsidianGame = root.ObsidianGame || {};
  root.ObsidianGame.QuarryRenderer = QuarryRenderer;
}(window));
