
import Phaser from "phaser";
import { Player } from "../entities/Player";

interface Merchant {
  id: string;
  name: string;
  category: string;
  x: number;
  y: number;
  color: number;
  message: string;
}

interface InteractionPoint {
  id: string;
  name: string;
  x: number;
  y: number;
  message: string;
  type: "merchant" | "guide" | "codi" | "landmark";
}

export class PuebloScene extends Phaser.Scene {
  private readonly WORLD_WIDTH = 1920;
  private readonly WORLD_HEIGHT = 1400;

  private player!: Player;
  private obstacles!: Phaser.Physics.Arcade.StaticGroup;

  private interactionKey!: Phaser.Input.Keyboard.Key;
  private dialogue!: Phaser.GameObjects.Text;
  private interactionHint!: Phaser.GameObjects.Text;
  private progressText!: Phaser.GameObjects.Text;
  private xpText!: Phaser.GameObjects.Text;
  private questText!: Phaser.GameObjects.Text;

  private points: InteractionPoint[] = [];
  private visited = new Set<string>();

  private xp = 0;
  private questCompleted = false;

  private merchants: Merchant[] = [
    {
      id: "cafe",
      name: "Café del Portal",
      category: "Cafetería",
      x: 270,
      y: 440,
      color: 0x287d78,
      message:
        "¡Bienvenido! Descubre el sabor del café mexicano en el Centro Histórico.",
    },
    {
      id: "artesanias",
      name: "Artesanías del Centro",
      category: "Artesanías",
      x: 270,
      y: 900,
      color: 0xa85c77,
      message:
        "Conoce las creaciones de los artesanos y la riqueza cultural de México.",
    },
    {
      id: "antojitos",
      name: "Antojitos Capitalinos",
      category: "Gastronomía",
      x: 720,
      y: 1170,
      color: 0xc47c45,
      message:
        "Explora los sabores tradicionales de la Ciudad de México.",
    },
    {
      id: "souvenirs",
      name: "Souvenirs del Zócalo",
      category: "Recuerdos",
      x: 1190,
      y: 1170,
      color: 0x82719a,
      message:
        "Llévate un recuerdo de tu aventura por el corazón de la capital.",
    },
  ];

  constructor() {
    super("PuebloScene");
  }

  create(): void {
    this.points = [];
    this.visited.clear();
    this.xp = 0;
    this.questCompleted = false;

    this.physics.world.setBounds(
      0,
      0,
      this.WORLD_WIDTH,
      this.WORLD_HEIGHT
    );

    this.obstacles =
      this.physics.add.staticGroup();

    this.createTextures();
    this.createTerrain();
    this.createZocalo();

    this.createCathedral();
    this.createPalacioNacional();

    this.createMerchants();
    this.createStreetDecoration();
    this.createGuide();
    this.createCodiModule();

    this.player = new Player(
      this,
      960,
      850
    );

    this.physics.add.collider(
      this.player,
      this.obstacles
    );

    this.cameras.main.setBounds(
      0,
      0,
      this.WORLD_WIDTH,
      this.WORLD_HEIGHT
    );

    this.cameras.main.startFollow(
      this.player,
      true,
      0.1,
      0.1
    );

    this.interactionKey =
      this.input.keyboard!.addKey(
        Phaser.Input.Keyboard.KeyCodes.E
      );

    this.createInterface();
  }

  // =====================================
  // TEXTURAS
  // =====================================

  private createTextures(): void {
    if (!this.textures.exists("player")) {
      const g = this.make.graphics({
        x: 0,
        y: 0,
      });

      // Sombra.
      g.fillStyle(0x302c39, 0.25);
      g.fillEllipse(16, 44, 27, 7);

      // Cabello.
      g.fillStyle(0x47332d);
      g.fillRect(6, 0, 20, 12);

      g.fillStyle(0x674638);
      g.fillRect(8, 2, 16, 4);

      // Rostro.
      g.fillStyle(0xe8b88d);
      g.fillRect(7, 9, 18, 13);

      g.fillStyle(0xf4cba1);
      g.fillRect(9, 10, 13, 5);

      // Ojos.
      g.fillStyle(0x302c39);
      g.fillRect(11, 14, 2, 3);
      g.fillRect(20, 14, 2, 3);

      // Camiseta.
      g.fillStyle(0x225f59);
      g.fillRect(5, 22, 22, 13);

      g.fillStyle(0x398e83);
      g.fillRect(8, 23, 15, 10);

      // Brazos.
      g.fillStyle(0xe8b88d);
      g.fillRect(2, 23, 4, 11);
      g.fillRect(26, 23, 4, 11);

      // Pantalones.
      g.fillStyle(0x35445d);
      g.fillRect(7, 35, 8, 8);
      g.fillRect(17, 35, 8, 8);

      // Zapatos.
      g.fillStyle(0x43352c);
      g.fillRect(6, 43, 10, 4);
      g.fillRect(17, 43, 10, 4);

      g.generateTexture("player", 32, 48);
      g.destroy();
    }
  }

  // =====================================
  // FUNCIONES AUXILIARES
  // =====================================

  private addCollider(
    x: number,
    y: number,
    width: number,
    height: number
  ): void {
    const zone = this.add.zone(
      x,
      y,
      width,
      height
    );

    this.obstacles.add(zone);
  }

  private stoneArea(
    x: number,
    y: number,
    width: number,
    height: number,
    color: number = 0xd4c9ae
  ): void {
    const g = this.add.graphics();

    g.fillStyle(color);
    g.fillRect(x, y, width, height);

    g.lineStyle(1, 0x9c927c, 0.35);

    const tileWidth = 48;
    const tileHeight = 30;

    for (
      let row = 0;
      row < height / tileHeight;
      row++
    ) {
      const tileY = y + row * tileHeight;

      g.lineBetween(
        x,
        tileY,
        x + width,
        tileY
      );

      const offset =
        row % 2 === 0 ? 0 : tileWidth / 2;

      for (
        let tileX = x + offset;
        tileX < x + width;
        tileX += tileWidth
      ) {
        g.lineBetween(
          tileX,
          tileY,
          tileX,
          Math.min(
            tileY + tileHeight,
            y + height
          )
        );
      }
    }
  }

  private createLabel(
    x: number,
    y: number,
    text: string
  ): void {
    this.add.text(x, y, text, {
      fontFamily: "monospace",
      fontSize: "15px",
      fontStyle: "bold",
      color: "#fff0d2",
      backgroundColor: "#44382d",
      padding: {
        x: 12,
        y: 7,
      },
    })
      .setOrigin(0.5)
      .setDepth(y + 20);
  }

  private interactionMarker(
    x: number,
    y: number
  ): void {
    const marker = this.add.circle(
      x,
      y,
      13,
      0xf4d9a0
    );

    marker.setStrokeStyle(2, 0x8f7547);
    marker.setDepth(y + 5);

    const letter = this.add.text(
      x,
      y,
      "E",
      {
        fontFamily: "monospace",
        fontSize: "14px",
        fontStyle: "bold",
        color: "#49382b",
      }
    )
      .setOrigin(0.5)
      .setDepth(y + 6);

    this.tweens.add({
      targets: [marker, letter],
      alpha: 0.65,
      duration: 800,
      yoyo: true,
      repeat: -1,
    });
  }

  // =====================================
  // TERRENO Y CALLES
  // =====================================

  private createTerrain(): void {
    this.add.rectangle(
      960,
      700,
      this.WORLD_WIDTH,
      this.WORLD_HEIGHT,
      0xb7b29e
    );

    const random =
      new Phaser.Math.RandomDataGenerator([
        "centro-historico",
      ]);

    const texture = this.add.graphics();

    for (let i = 0; i < 2200; i++) {
      texture.fillStyle(
        random.pick([
          0x989582,
          0xa6a18e,
          0xc4bfad,
        ]),
        0.4
      );

      texture.fillRect(
        random.between(0, this.WORLD_WIDTH),
        random.between(0, this.WORLD_HEIGHT),
        random.between(2, 8),
        random.between(2, 5)
      );
    }

    // Avenida horizontal.
    this.stoneArea(
      0, 620, 1920, 190, 0xd3c2a3
    );

    // Calle peatonal Madero.
    this.stoneArea(
      0, 670, 560, 110, 0xded0b1
    );

    // Banquetas laterales.
    this.stoneArea(
      420, 260, 100, 900
    );

    this.stoneArea(
      1400, 260, 100, 900
    );

    // Calle sur.
    this.stoneArea(
      380, 1020, 1100, 105
    );

    this.add.text(
      130,
      710,
      "FCO. I. MADERO",
      {
        fontFamily: "monospace",
        fontSize: "20px",
        color: "#796b55",
      }
    );
  }

  // =====================================
  // ZOCALO
  // =====================================

  private createZocalo(): void {
    this.add.rectangle(
      960,
      690,
      850,
      690,
      0x999078
    );

    this.stoneArea(
      545,
      355,
      830,
      670,
      0xded2b8
    );

    this.add.rectangle(
      960,
      690,
      820,
      660
    ).setStrokeStyle(5, 0xece2ca);

    // Base del asta bandera.
    this.add.ellipse(
      960,
      735,
      125,
      38,
      0x6e6857,
      0.25
    );

    this.add.circle(
      960,
      720,
      48,
      0x938e80
    );

    this.add.circle(
      960,
      716,
      36,
      0xc4c1b2
    );

    this.add.circle(
      960,
      713,
      24,
      0xaba99d
    );

    // Asta.
    this.add.rectangle(
      960,
      610,
      7,
      220,
      0x73766f
    ).setDepth(740);

    this.add.circle(
      960,
      500,
      6,
      0xd0bc7d
    ).setDepth(741);

    // Bandera mexicana.
    const flag = this.add.container(
      964,
      513
    );

    const green = this.add.rectangle(
      26, 24, 52, 48, 0x087c50
    );

    const white = this.add.rectangle(
      78, 24, 52, 48, 0xfff9ea
    );

    const red = this.add.rectangle(
      130, 24, 52, 48, 0xc63239
    );

    const emblem = this.add.circle(
      78, 24, 8, 0x8a7044
    );

    flag.add([green, white, red, emblem]);
    flag.setDepth(742);

    this.tweens.add({
      targets: flag,
      scaleX: 0.94,
      duration: 1200,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut",
    });

    this.addCollider(
      960,
      720,
      78,
      55
    );

    this.add.text(
      960,
      915,
      "PLAZA DE LA CONSTITUCIÓN",
      {
        fontFamily: "monospace",
        fontSize: "26px",
        fontStyle: "bold",
        color: "#87795e",
      }
    ).setOrigin(0.5);
  }

  // =====================================
  // CATEDRAL METROPOLITANA
  // =====================================

  private createCathedral(): void {
    const x = 960;
    const y = 165;

    this.add.rectangle(
      x + 15,
      y + 25,
      720,
      240,
      0x5d584d,
      0.3
    );

    // Cuerpo principal.
    this.add.rectangle(
      x,
      y,
      700,
      240,
      0xbfb29b
    ).setStrokeStyle(5, 0x847865);

    // Molduras.
    for (const offset of [-75, 0, 70]) {
      this.add.rectangle(
        x,
        y + offset,
        700,
        12,
        0x968871
      );
    }

    // Torres laterales.
    for (const side of [-1, 1]) {
      const towerX = x + side * 270;

      this.add.rectangle(
        towerX,
        y - 35,
        118,
        280,
        0xada28e
      ).setStrokeStyle(4, 0x7b6f60);

      this.add.rectangle(
        towerX,
        y - 95,
        75,
        67,
        0x625a4b
      ).setStrokeStyle(9, 0xcfc2aa);

      this.add.circle(
        towerX,
        y - 165,
        52,
        0x867d6c
      );

      this.add.rectangle(
        towerX,
        y - 212,
        7,
        42,
        0x635c4e
      );

      this.add.rectangle(
        towerX,
        y - 208,
        25,
        6,
        0x635c4e
      );
    }

    // Acceso principal.
    this.add.rectangle(
      x,
      y + 62,
      100,
      115,
      0x655448
    ).setStrokeStyle(9, 0xe0d0b4);

    this.add.arc(
      x,
      y + 7,
      50,
      180,
      360,
      false,
      0x655448
    );

    // Portadas laterales.
    for (const offset of [-150, 150]) {
      this.add.rectangle(
        x + offset,
        y + 65,
        66,
        88,
        0x716252
      ).setStrokeStyle(7, 0xd5c5ac);
    }

    // Columnas.
    for (const offset of [
      -210, -95, 95, 210,
    ]) {
      this.add.rectangle(
        x + offset,
        y + 20,
        20,
        175,
        0xd0c1a7
      );

      this.add.rectangle(
        x + offset,
        y - 72,
        34,
        13,
        0x8b7b65
      );
    }

    // Escalinata.
    for (let i = 0; i < 4; i++) {
      this.add.rectangle(
        x,
        y + 127 + i * 9,
        510 + i * 20,
        9,
        i % 2 === 0
          ? 0xc8bba3
          : 0xa89b82
      );
    }

    this.addCollider(
      x,
      y + 5,
      700,
      240
    );

    this.createLabel(
      x,
      326,
      "CATEDRAL METROPOLITANA"
    );

    this.points.push({
      id: "catedral",
      name: "Catedral Metropolitana",
      x: 960,
      y: 365,
      type: "landmark",
      message:
        "La Catedral Metropolitana es uno de los principales monumentos históricos del Zócalo.",
    });
  }

  // =====================================
  // PALACIO NACIONAL
  // =====================================

  private createPalacioNacional(): void {
    const x = 1670;
    const y = 660;

    this.add.rectangle(
      x + 15,
      y + 15,
      330,
      770,
      0x675a4c,
      0.25
    );

    this.add.rectangle(
      x,
      y,
      320,
      760,
      0xb98268
    ).setStrokeStyle(5, 0x886151);

    // Molduras arquitectonicas.
    for (let i = 0; i < 3; i++) {
      this.add.rectangle(
        x - 115 + i * 115,
        y,
        12,
        760,
        0xe1c0a3
      );
    }

    // Ventanas y balcones.
    for (let i = 0; i < 9; i++) {
      const wy = y - 325 + i * 80;

      for (const offset of [-72, 45]) {
        this.add.rectangle(
          x + offset,
          wy,
          50,
          40,
          0x5a5147
        ).setStrokeStyle(6, 0xdac2a5);

        this.add.rectangle(
          x + offset,
          wy + 26,
          62,
          7,
          0x4c4944
        );
      }
    }

    this.add.rectangle(
      x - 155,
      y,
      20,
      760,
      0xd8b69a
    );

    // Puerta representativa.
    this.add.rectangle(
      x - 75,
      y + 30,
      75,
      95,
      0x554639
    ).setStrokeStyle(7, 0xd8b69a);

    this.addCollider(
      x,
      y,
      320,
      760
    );

    this.createLabel(
      x,
      1060,
      "PALACIO NACIONAL"
    );

    this.points.push({
      id: "palacio",
      name: "Palacio Nacional",
      x: 1450,
      y: 670,
      type: "landmark",
      message:
        "Palacio Nacional forma parte del patrimonio histórico y político de México.",
    });
  }

  // =====================================
  // COMERCIOS
  // =====================================

  private createMerchants(): void {
    for (const merchant of this.merchants) {
      this.createShop(merchant);
    }
  }

  private createShop(
    merchant: Merchant
  ): void {
    const { x, y, color, name } = merchant;

    const width = 260;

    // Sombra del edificio.
    this.add.rectangle(
      x + 12,
      y + 18,
      width,
      195,
      0x685d4c,
      0.3
    );

    // Fachada.
    this.add.rectangle(
      x,
      y,
      width,
      190,
      0xf0dfbe
    ).setStrokeStyle(4, 0x998369);

    // Techo.
    this.add.rectangle(
      x,
      y - 90,
      width + 22,
      62,
      color
    ).setStrokeStyle(4, 0x66564a);

    // Textura del techo.
    for (
      let offset = -125;
      offset <= 125;
      offset += 22
    ) {
      this.add.rectangle(
        x + offset,
        y - 90,
        3,
        57,
        0x493c34,
        0.22
      );
    }

    // Moldura.
    this.add.rectangle(
      x,
      y - 55,
      width + 12,
      12,
      0xa38a6d
    );

    // Ventanas superiores.
    for (const offset of [-85, 0, 85]) {
      this.add.rectangle(
        x + offset,
        y - 21,
        45,
        42,
        0x648c92
      ).setStrokeStyle(5, 0x88765e);

      this.add.rectangle(
        x + offset,
        y - 21,
        3,
        36,
        0xe2d6bf
      );
    }

    // Toldo.
    for (let i = 0; i < 10; i++) {
      this.add.rectangle(
        x - 110 + i * 24,
        y + 15,
        24,
        28,
        i % 2 === 0 ? color : 0xf6e7cb
      );
    }

    // Escaparates.
    for (const offset of [-80, 80]) {
      this.add.rectangle(
        x + offset,
        y + 57,
        65,
        53,
        0x7eb4bc
      ).setStrokeStyle(5, 0x79634d);

      this.add.rectangle(
        x + offset,
        y + 57,
        3,
        48,
        0xdce6dc
      );
    }

    // Puerta.
    this.add.rectangle(
      x,
      y + 61,
      47,
      67,
      0x6a503b
    );

    this.add.circle(
      x + 13,
      y + 66,
      3,
      0xd3b16d
    );

    // Letrero.
    this.createLabel(
      x,
      y - 53,
      name
    );

    // Banqueta de acceso.
    this.stoneArea(
      x - 100,
      y + 96,
      200,
      45
    );

    this.addCollider(
      x,
      y,
      width,
      190
    );

    // Macetas fuera de la entrada.
    this.createPlanter(
      x - 107,
      y + 112
    );

    this.createPlanter(
      x + 107,
      y + 112
    );

    // NPC comerciante.
    this.createNPC(
      x - 65,
      y + 150,
      color
    );

    this.interactionMarker(
      x,
      y + 148
    );

    this.points.push({
      id: merchant.id,
      name,
      x,
      y: y + 148,
      type: "merchant",
      message: merchant.message,
    });
  }

  // =====================================
  // DECORACION
  // =====================================

  private createPlanter(
    x: number,
    y: number
  ): void {
    const planter = this.add.rectangle(
      x,
      y,
      24,
      19,
      0xa36b4e
    );

    planter.setDepth(y);

    this.add.circle(
      x,
      y - 11,
      13,
      0x4f7847
    ).setDepth(y + 1);

    this.add.circle(
      x - 5,
      y - 18,
      7,
      0x83a65b
    ).setDepth(y + 2);
  }

  private createTree(
    x: number,
    y: number
  ): void {
    this.add.ellipse(
      x + 12,
      y + 17,
      82,
      34,
      0x4e513f,
      0.22
    );

    this.add.rectangle(
      x,
      y,
      14,
      60,
      0x79563d
    ).setDepth(y);

    const canopy = this.add.container(
      x,
      y - 30
    );

    const leaves = [
      this.add.circle(0, 0, 37, 0x486844),
      this.add.circle(-15, -15, 27, 0x698c50),
      this.add.circle(15, -8, 29, 0x567c48),
      this.add.circle(-8, -23, 19, 0x87a75d),
      this.add.circle(10, 14, 23, 0x527448),
    ];

    canopy.add(leaves);
    canopy.setDepth(y + 25);

    // Solo el tronco bloquea el paso.
    this.addCollider(
      x,
      y + 17,
      18,
      18
    );
  }

  private createLamp(
    x: number,
    y: number
  ): void {
    const lamp = this.add.container(x, y);

    lamp.add([
      this.add.ellipse(
        5, 5, 28, 10, 0x564b3c, 0.25
      ),

      this.add.rectangle(
        0, -24, 5, 55, 0x454742
      ),

      this.add.rectangle(
        0, -56, 19, 22, 0xf6db91
      ).setStrokeStyle(3, 0x454742),

      this.add.triangle(
        0, -73,
        0, 10,
        24, 10,
        12, 0,
        0x454742
      ),
    ]);

    lamp.setDepth(y + 5);
  }

  private createBench(
    x: number,
    y: number
  ): void {
    this.add.rectangle(
      x,
      y,
      68,
      18,
      0x8f603c
    ).setStrokeStyle(3, 0x584c3a);

    this.add.rectangle(
      x,
      y - 12,
      68,
      9,
      0x9e7047
    );

    this.addCollider(
      x,
      y,
      66,
      14
    );
  }

  private createStreetDecoration(): void {
    const trees = [
      [70, 80],
      [460, 120],
      [1450, 100],
      [1850, 100],
      [70, 330],
      [70, 1070],
      [460, 970],
      [1460, 990],
      [1850, 1200],
      [70, 1320],
    ];

    for (const [x, y] of trees) {
      this.createTree(x, y);
    }

    const lamps = [
      [520, 370],
      [1400, 370],
      [520, 980],
      [1400, 980],
      [520, 580],
      [1400, 580],
      [640, 1050],
      [1280, 1050],
    ];

    for (const [x, y] of lamps) {
      this.createLamp(x, y);
    }

    this.createBench(640, 405);
    this.createBench(1280, 405);
    this.createBench(640, 970);
    this.createBench(1280, 970);
  }

  // =====================================
  // NPCS
  // =====================================

  private createNPC(
    x: number,
    y: number,
    color: number
  ): void {
    const npc = this.add.container(x, y);

    npc.add([
      this.add.ellipse(
        0, 18, 32, 10, 0x514c3e, 0.2
      ),

      this.add.rectangle(
        0, -19, 24, 16, 0x49382c
      ),

      this.add.rectangle(
        0, -12, 19, 16, 0xe8b68d
      ),

      this.add.rectangle(
        -4, -12, 2, 3, 0x302c39
      ),

      this.add.rectangle(
        4, -12, 2, 3, 0x302c39
      ),

      this.add.rectangle(
        0, 5, 24, 18, color
      ),

      this.add.rectangle(
        -6, 19, 9, 10, 0x454b60
      ),

      this.add.rectangle(
        6, 19, 9, 10, 0x454b60
      ),
    ]);

    npc.setDepth(y + 25);

    this.tweens.add({
      targets: npc,
      y: y - 2,
      duration: 900,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut",
    });
  }

  private createGuide(): void {
    const x = 820;
    const y = 840;

    this.createNPC(
      x,
      y,
      0x9a536f
    );

    this.createLabel(
      x,
      y - 48,
      "Luna · Guía del Centro"
    );

    this.interactionMarker(
      x,
      y + 42
    );

    this.points.push({
      id: "guide",
      name: "Luna",
      x,
      y: y + 42,
      type: "guide",
      message:
        "¡Bienvenido al Centro Histórico! Visita tres comercios y completa tu primera ruta chilanga.",
    });
  }

  // =====================================
  // MODULO INFORMATIVO CODI
  // =====================================

  private createCodiModule(): void {
    const x = 1630;
    const y = 1220;

    this.add.rectangle(
      x,
      y,
      240,
      145,
      0x285f52
    ).setStrokeStyle(5, 0x183e36);

    this.add.rectangle(
      x,
      y - 72,
      260,
      27,
      0x39796a
    );

    this.add.text(
      x,
      y - 40,
      "CoDi",
      {
        fontFamily: "monospace",
        fontSize: "34px",
        fontStyle: "bold",
        color: "#ffffff",
      }
    ).setOrigin(0.5);

    this.add.text(
      x,
      y + 5,
      "COBRO DIGITAL",
      {
        fontFamily: "monospace",
        fontSize: "16px",
        color: "#d2ecdc",
      }
    ).setOrigin(0.5);

    this.add.text(
      x,
      y + 36,
      "Punto informativo",
      {
        fontSize: "13px",
        color: "#d2ecdc",
      }
    ).setOrigin(0.5);

    this.addCollider(
      x,
      y,
      240,
      145
    );

    this.interactionMarker(
      x,
      y + 105
    );

    this.points.push({
      id: "codi",
      name: "Módulo CoDi",
      x,
      y: y + 105,
      type: "codi",
      message:
        "Descubre cómo los pagos digitales pueden impulsar el comercio local.",
    });
  }

  // =====================================
  // INTERFAZ DEL VIDEOJUEGO
  // =====================================

  private createInterface(): void {
    this.add.rectangle(
      540,
      35,
      1080,
      70,
      0x272d2b,
      0.96
    )
      .setScrollFactor(0)
      .setDepth(10000);

    this.add.text(
      22,
      10,
      "PuebloQuest",
      {
        fontFamily: "monospace",
        fontSize: "27px",
        fontStyle: "bold",
        color: "#f4d9a0",
      }
    )
      .setScrollFactor(0)
      .setDepth(10001);

    this.add.text(
      24,
      42,
      "CAPÍTULO I · CENTRO HISTÓRICO",
      {
        fontFamily: "monospace",
        fontSize: "12px",
        color: "#b7c8b7",
      }
    )
      .setScrollFactor(0)
      .setDepth(10001);

    this.xpText = this.add.text(
      1055,
      16,
      "NIVEL 1  |  XP 0",
      {
        fontFamily: "monospace",
        fontSize: "18px",
        color: "#f4d9a0",
      }
    )
      .setOrigin(1, 0)
      .setScrollFactor(0)
      .setDepth(10001);

    this.progressText = this.add.text(
      1055,
      42,
      "COMERCIOS 0 / 4",
      {
        fontFamily: "monospace",
        fontSize: "13px",
        color: "#b7c8b7",
      }
    )
      .setOrigin(1, 0)
      .setScrollFactor(0)
      .setDepth(10001);

    // Panel de misiones.
    this.add.rectangle(
      150,
      130,
      270,
      90,
      0x272d2b,
      0.94
    )
      .setStrokeStyle(1, 0xb6a47c)
      .setScrollFactor(0)
      .setDepth(10000);

    this.add.text(
      27,
      93,
      "MISIÓN ACTIVA",
      {
        fontFamily: "monospace",
        fontSize: "13px",
        color: "#d9ba79",
      }
    )
      .setScrollFactor(0)
      .setDepth(10001);

    this.questText = this.add.text(
      27,
      119,
      "Primera ruta chilanga\nVisita 3 comercios: 0/3",
      {
        fontSize: "15px",
        color: "#f6f0df",
        lineSpacing: 6,
        wordWrap: { width: 245 },
      }
    )
      .setScrollFactor(0)
      .setDepth(10001);

    this.interactionHint = this.add.text(
      540,
      583,
      "",
      {
        fontFamily: "monospace",
        fontSize: "17px",
        color: "#f4d9a0",
        backgroundColor: "#272d2b",
        padding: { x: 15, y: 9 },
      }
    )
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(10002)
      .setVisible(false);

    this.dialogue = this.add.text(
      540,
      665,
      "Bienvenido al Centro Histórico. Explora el Zócalo y encuentra a Luna.",
      {
        fontSize: "18px",
        color: "#fff2dc",
        backgroundColor: "#272d2b",
        padding: { x: 20, y: 15 },
        wordWrap: { width: 940 },
        align: "center",
      }
    )
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(10002);
  }

  // =====================================
  // MISIONES Y RECOMPENSAS
  // =====================================

  private visitMerchant(
    point: InteractionPoint
  ): void {
    if (!this.visited.has(point.id)) {
      this.visited.add(point.id);
      this.xp += 25;

      this.dialogue.setText(
        `${point.name}: ${point.message}\n+25 XP · Nuevo comercio descubierto.`
      );
    } else {
      this.dialogue.setText(
        `${point.name}: ${point.message}`
      );
    }

    if (
      this.visited.size >= 3 &&
      !this.questCompleted
    ) {
      this.questCompleted = true;
      this.xp += 50;

      this.dialogue.setText(
        "¡Misión completada! Obtuviste el sello Explorador del Centro y 50 XP adicionales."
      );
    }

    this.updateProgress();
  }

  private updateProgress(): void {
    const level =
      Math.floor(this.xp / 100) + 1;

    this.xpText.setText(
      `NIVEL ${level}  |  XP ${this.xp}`
    );

    this.progressText.setText(
      `COMERCIOS ${this.visited.size} / 4`
    );

    if (this.questCompleted) {
      this.questText.setText(
        "Primera ruta chilanga\n¡Misión completada!"
      );

      this.questText.setColor("#a8dfa5");
    } else {
      this.questText.setText(
        `Primera ruta chilanga\nVisita 3 comercios: ${this.visited.size}/3`
      );
    }
  }

  // =====================================
  // INTERACCIONES
  // =====================================

  private interact(
    point: InteractionPoint
  ): void {
    if (point.type === "merchant") {
    this.visitMerchant(point);

    window.dispatchEvent(
        new CustomEvent("puebloquest:shop", {
        detail: point.id,
            })
        );

    return;
    }

    if (point.type === "codi") {
      this.dialogue.setText(
        "CoDi: escanea, revisa y autoriza un pago desde una aplicación financiera compatible."
      );

      window.dispatchEvent(
        new CustomEvent(
          "puebloquest:open-codi"
        )
      );

      return;
    }

    this.dialogue.setText(
      `${point.name}: ${point.message}`
    );
  }

  update(): void {
    if (
      !this.player ||
      !this.interactionHint
    ) {
      return;
    }

    this.player.update();

    let nearby:
      | InteractionPoint
      | undefined;

    let nearestDistance = 90;

    for (const point of this.points) {
      const distance =
        Phaser.Math.Distance.Between(
          this.player.x,
          this.player.y + 24,
          point.x,
          point.y
        );

      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearby = point;
      }
    }

    this.interactionHint.setVisible(
      Boolean(nearby)
    );

    this.interactionHint.setText(
      nearby
        ? `Presiona E · ${nearby.name}`
        : ""
    );

    if (
      nearby &&
      Phaser.Input.Keyboard.JustDown(
        this.interactionKey
      )
    ) {
      this.interact(nearby);
    }
  }
}
