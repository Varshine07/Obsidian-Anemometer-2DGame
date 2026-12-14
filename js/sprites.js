(function (root) {
  'use strict';

  class SpriteBank {
    constructor() {
      this.rotorImg = new Image();
      this.rotorReady = false;
      this.rotorImg.onload = () => {
        this.rotorReady = true;
      };
      this.rotorImg.onerror = () => {
        this.rotorReady = false;
      };
      this.rotorImg.src = 'assets/sprites/rotor-sheet.svg';

      this.shardImg = new Image();
      this.shardReady = false;
      this.shardImg.onload = () => {
        this.shardReady = true;
      };
      this.shardImg.onerror = () => {
        this.shardReady = false;
      };
      this.shardImg.src = 'assets/sprites/shards.svg';
    }
  }

  root.ObsidianGame = root.ObsidianGame || {};
  root.ObsidianGame.Sprites = new SpriteBank();
}(window));
