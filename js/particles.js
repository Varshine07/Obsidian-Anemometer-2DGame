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
  }

  root.ObsidianGame = root.ObsidianGame || {};
  root.ObsidianGame.ParticleSystem = ParticleSystem;
}(window));
