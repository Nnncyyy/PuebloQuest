
import { useEffect, useRef } from "react";
import Phaser from "phaser";
import { createGameConfig } from "../game/config/GameConfig";

export default function GameCanvas({chapter = 1}: {chapter?: number}) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const game = new Phaser.Game(
      createGameConfig(containerRef.current, chapter)
    );

    return () => {
      game.destroy(true);
    };
  }, [chapter]);

  return (
    <div
      ref={containerRef}
      className="game-container"
    />
  );
}
