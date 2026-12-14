(function (root) {
  'use strict';

  const Constants = root.ObsidianGame.Constants;

  class ParticleSystem {
    constructor() {
      this.embers = [];
      this.windStreams = [];
      this.shards = [];
      this.sparks = [];
      this.fogBanks = [];
      this.initAmbient();
    }

    initAmbient() {
      this.embers = [];
      for (let i = 0; i < 65; i++) {
        this.embers.push({
          x: Math.random() * Constants.CANVAS_WIDTH,
          y: Math.random() * Constants.CANVAS_HEIGHT,
          vx: (Math.random() - 0.3) * 18,
          vy: -12 - Math.random() * 26,
          size: 1.5 + Math.random() * 2.8,
          alpha: 0.25 + Math.random() * 0.65,
          isEmber: Math.random() > 0.45,
          phase: Math.random() * Math.PI * 2
        });
      }

      this.windStreams = [];
      for (let i = 0; i < 24; i++) {
        this.windStreams.push({
          x: Math.random() * Constants.CANVAS_WIDTH,
          y: 110 + Math.random() * 440,
          len: 50 + Math.random() * 90,
          speed: 90 + Math.random() * 140,
          alpha: 0.08 + Math.random() * 0.14,
          waveAmp: 4 + Math.random() * 8,
          phase: Math.random() * Math.PI * 2
        });
      }

      this.fogBanks = [];
      for (let i = 0; i < 14; i++) {
        this.fogBanks.push({
          x: Math.random() * (Constants.CANVAS_WIDTH + 300) - 150,
          y: 130 + Math.random() * 460,
          rx: 180 + Math.random() * 210,
          ry: 55 + Math.random() * 65,
          speed: 14 + Math.random() * 22,
          phase: Math.random() * Math.PI * 2
        });
      }
    }

    clearDynamic() {
      this.shards = [];
      this.sparks = [];
    }

    spawnGlassShatter(cx, cy, count = 18, activeCollider = false) {
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
        const speed = 90 + Math.random() * 220;
        this.shards.push({
          x: cx + (Math.random() - 0.5) * 24,
          y: cy + (Math.random() - 0.5) * 14,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 40,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 10,
          size: 8 + Math.random() * 10,
          radius: 10,
          life: 0.9 + Math.random() * 0.7,
          maxLife: 1.6,
          variant: i % 3,
          active: activeCollider && i % 4 === 0,
          hit: false
        });
      }
    }

    spawnBalanceSparks(cx, cy, color = '#35e8c8') {
      for (let i = 0; i < 20; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 45 + Math.random() * 130;
        this.sparks.push({
          x: cx,
          y: cy,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          life: 0.55 + Math.random() * 0.45,
          maxLife: 1.0,
          size: 2 + Math.random() * 3,
          color
        });
      }
    }

    update(dt, windStrength = 45) {
      const windFactor = 0.5 + windStrength / 60;

      for (const p of this.embers) {
        p.phase += dt * 2.2;
        p.x += (p.vx * windFactor + Math.sin(p.phase) * 8) * dt;
        p.y += p.vy * dt;
        if (p.y < -12) {
          p.y = Constants.CANVAS_HEIGHT + 12;
          p.x = Math.random() * Constants.CANVAS_WIDTH;
        }
        if (p.x > Constants.CANVAS_WIDTH + 16) p.x = -16;
        if (p.x < -16) p.x = Constants.CANVAS_WIDTH + 16;
      }

      for (const w of this.windStreams) {
        w.phase += dt * 3;
        w.x += w.speed * windFactor * dt;
        if (w.x - w.len > Constants.CANVAS_WIDTH + 40) {
          w.x = -w.len - 20;
          w.y = 110 + Math.random() * 440;
        }
      }

      for (const f of this.fogBanks) {
        f.phase += dt * 0.6;
        f.x += f.speed * dt;
        if (f.x - f.rx > Constants.CANVAS_WIDTH + 100) {
          f.x = -f.rx - 100;
        }
      }

      for (let i = this.shards.length - 1; i >= 0; i--) {
        const s = this.shards[i];
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vy += 320 * dt;
        s.rot += s.vrot * dt;
        s.life -= dt;
        if (s.life <= 0) {
          this.shards.splice(i, 1);
        }
      }

      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const sp = this.sparks[i];
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.vx *= 0.96;
        sp.vy *= 0.96;
        sp.life -= dt;
        if (sp.life <= 0) {
          this.sparks.splice(i, 1);
        }
      }
    }

    renderBackgroundParticles(ctx) {
      // Wind ribbons
      ctx.save();
      for (const w of this.windStreams) {
        ctx.beginPath();
        ctx.strokeStyle = `rgba(210, 228, 255, ${w.alpha})`;
        ctx.lineWidth = 1.5;
        ctx.moveTo(w.x, w.y);
        ctx.bezierCurveTo(
          w.x - w.len * 0.33,
          w.y + Math.sin(w.phase) * w.waveAmp,
          w.x - w.len * 0.66,
          w.y - Math.cos(w.phase) * w.waveAmp,
          w.x - w.len,
          w.y
        );
        ctx.stroke();
      }

      // Floating embers and volcanic ash
      for (const p of this.embers) {
        if (p.isEmber) {
          const glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 3.2);
          glow.addColorStop(0, `rgba(255, 224, 150, ${p.alpha})`);
          glow.addColorStop(0.5, `rgba(255, 118, 36, ${p.alpha * 0.65})`);
          glow.addColorStop(1, 'rgba(255, 80, 15, 0)');
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 3.2, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = `rgba(175, 178, 194, ${p.alpha * 0.45})`;
          ctx.fillRect(p.x, p.y, p.size, p.size * 0.8);
        }
      }
      ctx.restore();
    }

    renderForegroundEffects(ctx, sprites, visibilityPct = 100) {
      ctx.save();

      // Shattering glass shard sprites
      for (const s of this.shards) {
        const alpha = Math.max(0, Math.min(1, s.life / 0.8));
        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.rotate(s.rot);
        ctx.globalAlpha = alpha;
        if (sprites && sprites.shardReady) {
          const sx = s.variant * 64;
          const sz = s.size * 2.2;
          ctx.drawImage(sprites.shardImg, sx, 0, 64, 64, -sz / 2, -sz / 2, sz, sz);
        } else {
          ctx.fillStyle = '#181c2b';
          ctx.strokeStyle = s.active ? '#ff5247' : '#ff9f40';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(0, -s.size);
          ctx.lineTo(s.size * 0.75, 0);
          ctx.lineTo(0, s.size * 0.9);
          ctx.lineTo(-s.size * 0.65, s.size * 0.15);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
      }

      // Calibration sparks
      for (const sp of this.sparks) {
        const alpha = Math.max(0, sp.life / sp.maxLife);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = sp.color;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.size, 0, Math.PI * 2);
        ctx.fill();
      }

      // Drifting atmospheric fog veil
      const veilFactor = Math.max(0, Math.min(1, (100 - visibilityPct) / 100));
      if (veilFactor > 0.02) {
        ctx.globalAlpha = 1;
        for (const f of this.fogBanks) {
          const fy = f.y + Math.sin(f.phase) * 14;
          const grad = ctx.createRadialGradient(f.x, fy, 10, f.x, fy, f.rx);
          const peakAlpha = 0.08 + veilFactor * 0.56;
          grad.addColorStop(0, `rgba(176, 186, 198, ${peakAlpha})`);
          grad.addColorStop(0.55, `rgba(110, 118, 134, ${peakAlpha * 0.52})`);
          grad.addColorStop(1, 'rgba(60, 66, 80, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.ellipse(f.x, fy, f.rx, f.ry, 0, 0, Math.PI * 2);
          ctx.fill();
        }

        if (veilFactor > 0.35) {
          ctx.fillStyle = `rgba(18, 22, 30, ${(veilFactor - 0.35) * 0.72})`;
          ctx.fillRect(0, 0, Constants.CANVAS_WIDTH, Constants.CANVAS_HEIGHT);
        }
      }

      ctx.restore();
    }
  }

  root.ObsidianGame = root.ObsidianGame || {};
  root.ObsidianGame.ParticleSystem = ParticleSystem;
}(window));
