(function (root) {
  'use strict';

  const Constants =
    typeof module !== 'undefined' && module.exports
      ? require('./constants.js')
      : root.ObsidianGame.Constants;

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function normalizeAngle(deg) {
    let a = deg % 360;
    if (a < 0) a += 360;
    return a;
  }

  function shortestAngleDiffDeg(a, b) {
    let diff = normalizeAngle(a) - normalizeAngle(b);
    if (diff > 180) diff -= 360;
    if (diff < -180) diff += 360;
    return diff;
  }

  /**
   * Deterministic angle-driven wind response:
   * effectiveSpeed = baseWindSpeed * max(0, cos(angleDifferenceRadians))
   */
  function computeEffectiveWindSpeed(
    baseWindSpeed,
    rotorAngleDeg,
    windDirectionDeg,
    minSpeed = Constants.GAUGE_MIN,
    maxSpeed = Constants.GAUGE_MAX
  ) {
    const diffDeg = shortestAngleDiffDeg(rotorAngleDeg, windDirectionDeg);
    const angleDiffRad = (diffDeg * Math.PI) / 180;
    const raw = baseWindSpeed * Math.max(0, Math.cos(angleDiffRad));
    return clamp(raw, minSpeed, maxSpeed);
  }

  function getTowerStatus(currentSpeed, targetSpeed, tolerance) {
    const diff = Math.abs(currentSpeed - targetSpeed);
    if (diff <= tolerance) {
      return Constants.TOWER_STATUS.BALANCED;
    }
    if (diff <= Math.max(tolerance * 2.6, tolerance + 7)) {
      return Constants.TOWER_STATUS.APPROACHING;
    }
    return Constants.TOWER_STATUS.DANGER;
  }

  /**
   * Evaluates direct rotor wind speeds and deterministic interconnected conduit drafts.
   * Links are processed in level-defined order (acyclic upstream -> downstream).
   */
  function evaluateAllTowers(towers, links, targetSpeed, tolerance) {
    const byId = new Map();
    for (const t of towers) {
      t.directSpeed = computeEffectiveWindSpeed(
        t.baseWindSpeed,
        t.angle,
        t.windDirection
      );
      t.conduitBonus = 0;
      t.currentSpeed = t.directSpeed;
      byId.set(t.id, t);
    }

    if (Array.isArray(links)) {
      for (const link of links) {
        const src = byId.get(link.fromId);
        const dst = byId.get(link.toId);
        if (src && dst) {
          const bonus = src.currentSpeed * link.ratio;
          dst.conduitBonus += bonus;
          dst.currentSpeed = clamp(
            dst.directSpeed + dst.conduitBonus,
            Constants.GAUGE_MIN,
            Constants.GAUGE_MAX
          );
        }
      }
    }

    let balancedCount = 0;
    for (const t of towers) {
      t.status = getTowerStatus(t.currentSpeed, targetSpeed, tolerance);
      t.isBalanced = t.status === Constants.TOWER_STATUS.BALANCED;
      if (t.isBalanced) {
        balancedCount += 1;
      }
    }

    return {
      balancedCount,
      allBalanced: balancedCount === towers.length && towers.length > 0
    };
  }

  const physics = {
    clamp,
    normalizeAngle,
    shortestAngleDiffDeg,
    computeEffectiveWindSpeed,
    getTowerStatus,
    evaluateAllTowers
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = physics;
  } else {
    root.ObsidianGame = root.ObsidianGame || {};
    root.ObsidianGame.Physics = physics;
  }
}(typeof window !== 'undefined' ? window : globalThis));
