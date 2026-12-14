
import Phaser from "phaser";

export class Player extends Phaser.Physics.Arcade.Sprite {
  private cursors: Phaser.Types.Input.Keyboard.CursorKeys;

  private wasd: Record<
    string,
    Phaser.Input.Keyboard.Key
  >;

  private readonly movementSpeed = 210;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number
  ) {
    super(scene, x, y, scene.textures.exists("pq07-player") ? "pq07-player" : "player");

    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setScale(1.5);
    this.setCollideWorldBounds(true);

    // Colision concentrada en los pies.
    this.setSize(18, 14);
    this.setOffset(7, 32);

    this.cursors =
      scene.input.keyboard!.createCursorKeys();

    this.wasd = scene.input.keyboard!.addKeys(
      "W,A,S,D"
    ) as Record<
      string,
      Phaser.Input.Keyboard.Key
    >;
  }

  update(): void {
    if (this.scene.textures.exists('pq10-walk')) {
      const key = 'pq10-walk-cycle';
      if (!this.scene.anims.exists(key)) {
        this.scene.anims.create({key, frames: this.scene.anims.generateFrameNumbers('pq10-walk',{start:0,end:3}), frameRate:8, repeat:-1});
      }
      const moving = !!this.body && this.body.velocity.lengthSq() > 0;
      if (moving) this.play(key,true);
      else { this.anims.stop(); this.setTexture('pq10-walk',0); }
    }

    let horizontal = 0;
    let vertical = 0;

    if (
      this.cursors.left.isDown ||
      this.wasd.A.isDown
    ) {
      horizontal = -1;
      this.setFlipX(true);
    }

    if (
      this.cursors.right.isDown ||
      this.wasd.D.isDown
    ) {
      horizontal = 1;
      this.setFlipX(false);
    }

    if (
      this.cursors.up.isDown ||
      this.wasd.W.isDown
    ) {
      vertical = -1;
    }

    if (
      this.cursors.down.isDown ||
      this.wasd.S.isDown
    ) {
      vertical = 1;
    }

    const direction = new Phaser.Math.Vector2(
      horizontal,
      vertical
    );

    direction.normalize();
    direction.scale(this.movementSpeed);

    this.setVelocity(
      direction.x,
      direction.y
    );

    // Profundidad dinamica.
    this.setDepth(this.y + 30);
  }
}
