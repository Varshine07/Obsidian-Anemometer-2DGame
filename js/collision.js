(function (root) {
  'use strict';

  const Constants =
    typeof module !== 'undefined' && module.exports
      ? require('./constants.js')
      : root.ObsidianGame.Constants;

  function getTowerRotorCenter(tower) {
    const slot = Constants.MAST_SLOTS[tower.slotIndex] || Constants.MAST_SLOTS[1];
    return {
      cx: tower.x,
      cy: tower.baseY + slot.yOffset
    };
  }

  function getRotorSpriteBounds(tower) {
    const center = getTowerRotorCenter(tower);
    const radius = tower.rotorRadius || 42;
    return {
      cx: center.cx,
      cy: center.cy,
      radius,
      x: center.cx - radius,
      y: center.cy - radius,
      width: radius * 2,
      height: radius * 2
    };
  }

  function getSlotSpriteBounds(tower, slotIndex) {
    const slot = Constants.MAST_SLOTS[slotIndex];
    const cy = tower.baseY + slot.yOffset;
    const size = 28;
    return {
      cx: tower.x,
      cy,
      radius: size / 2,
      x: tower.x - size / 2,
      y: cy - size / 2,
      width: size,
      height: size
    };
  }

  function getCleavageBounds(hazard) {
    const halfH = (hazard.thickness || 44) / 2;
    return {
      x: hazard.x,
      y: hazard.y - halfH,
      width: hazard.width,
      height: hazard.thickness || 44
    };
  }

  function rectsOverlap(a, b) {
    return (
      a.x < b.x + b.width &&
      a.x + a.width > b.x &&
      a.y < b.y + b.height &&
      a.y + a.height > b.y
    );
  }

  function circleIntersectsRect(circle, rect) {
    const closestX = Math.max(rect.x, Math.min(circle.cx, rect.x + rect.width));
    const closestY = Math.max(rect.y, Math.min(circle.cy, rect.y + rect.height));
    const dx = circle.cx - closestX;
    const dy = circle.cy - closestY;
    return dx * dx + dy * dy <= circle.radius * circle.radius;
  }

  function circlesOverlap(a, b) {
    const dx = a.cx - b.cx;
    const dy = a.cy - b.cy;
    const rSum = a.radius + b.radius;
    return dx * dx + dy * dy <= rSum * rSum;
  }

  function pointInCircle(px, py, cx, cy, radius) {
    const dx = px - cx;
    const dy = py - cy;
    return dx * dx + dy * dy <= radius * radius;
  }

  function pointInRect(px, py, rect) {
    return (
      px >= rect.x &&
      px <= rect.x + rect.width &&
      py >= rect.y &&
      py <= rect.y + rect.height
    );
  }

  function checkRotorHazardCollision(tower, hazard) {
    if (!hazard || hazard.phase !== 'shattering') return false;
    const rotorSprite = getRotorSpriteBounds(tower);
    const hazardSprite = getCleavageBounds(hazard);
    return rectsOverlap(rotorSprite, hazardSprite) && circleIntersectsRect(rotorSprite, hazardSprite);
  }

  function checkShardRotorCollision(shardSprite, tower) {
    if (!shardSprite || !shardSprite.active) return false;
    const rotorSprite = getRotorSpriteBounds(tower);
    return circlesOverlap(
      { cx: shardSprite.x, cy: shardSprite.y, radius: shardSprite.radius || 12 },
      rotorSprite
    );
  }

  const collision = {
    getTowerRotorCenter,
    getRotorSpriteBounds,
    getSlotSpriteBounds,
    getCleavageBounds,
    rectsOverlap,
    circleIntersectsRect,
    circlesOverlap,
    pointInCircle,
    pointInRect,
    checkRotorHazardCollision,
    checkShardRotorCollision
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = collision;
  } else {
    root.ObsidianGame = root.ObsidianGame || {};
    root.ObsidianGame.Collision = collision;
  }
}(typeof window !== 'undefined' ? window : globalThis));
