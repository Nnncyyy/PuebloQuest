import { ReformaScene } from "../scenes/ReformaScene";
import { XochimilcoScene } from "../scenes/XochimilcoScene";
import { ChapultepecScene } from "../scenes/ChapultepecScene";
import { RomaScene } from "../scenes/RomaScene";
import { BarrioScene } from "../scenes/BarrioScene";

import Phaser from "phaser";
import { PuebloScene } from "../scenes/PuebloScene";

export function createGameConfig(
  parent: HTMLElement, chapter = 1
): Phaser.Types.Core.GameConfig {
  return {
    type: Phaser.AUTO,
    parent,
    width: 1080,
    height: 720,
    backgroundColor: "#b7b29e",

    pixelArt: true,
    roundPixels: true,
    antialias: false,

    physics: {
      default: "arcade",
      arcade: {
        gravity: { x: 0, y: 0 },
        debug: false,
      },
    },

    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },

    scene: [chapter === 6 ? ReformaScene : chapter === 5 ? XochimilcoScene : chapter === 4 ? ChapultepecScene : chapter === 3 ? RomaScene : chapter === 2 ? BarrioScene : PuebloScene],
  };
}
