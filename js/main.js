(function (root) {
  'use strict';

  document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('game-canvas');
    if (!canvas) return;

    const game = new root.ObsidianGame.GameController(canvas);
    root.ObsidianGame.instance = game;
    game.startLoop();
  });
}(window));
