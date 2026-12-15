import { UnifiedHUD } from "../systems/UnifiedHUD";
import { discover, stats, chapterShops } from "../systems/Progress";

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
 private pq12Hud?: UnifiedHUD;

  private readonly WORLD_WIDTH = 1920;
  private readonly WORLD_HEIGHT = 1400;

  private player!: Player;
  private pqLastPosition = -1000;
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

  // pq03-art-v1
  preload(): void {
 // PQ13C
 for(const k of ['angel','diana','arco','hemiciclo','castillo','fuente','embarcadero','boat','bridge','jacaranda','bench','flag'])if(!this.textures.exists('pq13c-'+k))this.load.image('pq13c-'+k,import.meta.env.BASE_URL+'assets/pq13c/'+k+'.png');

 // PQ13B ACTIVE
 for(let i=0;i<11;i++)if(!this.textures.exists('pq13b-npc-'+i))this.load.image('pq13b-npc-'+i,import.meta.env.BASE_URL+'assets/pq13b/npc'+i+'.png');
 if(!this.textures.exists('pq13b-kiosk'))this.load.image('pq13b-kiosk',import.meta.env.BASE_URL+'assets/pq11/codi_kiosk_premium.png');

    // PQ11 ART
    this.load.image("pq11-lamp",import.meta.env.BASE_URL+"assets/pq11/lamp_post_hd.png");
    if (!this.textures.exists('pq11-hero')) this.load.spritesheet('pq11-hero', import.meta.env.BASE_URL+'assets/pq11/hero_native.png',{frameWidth:32,frameHeight:48});
    for (let i=0;i<4;i++) if (!this.textures.exists('pq11-citizen-'+i)) this.load.image('pq11-citizen-'+i,import.meta.env.BASE_URL+'assets/pq11/citizen_'+i+'.png');

    this.load.spritesheet('pq10-walk',import.meta.env.BASE_URL+'assets/pq10/player_walk_native.png',{frameWidth:32,frameHeight:48});

 this.load.image('pq07-player',import.meta.env.BASE_URL+'assets/pq07/player_v2.png');

    for (const key of ["catedral", "palacio", "cafe", "artesanias", "antojitos", "souvenirs", "pavement", "tree", "kiosk"]) {
      const upgrade: Record<string,string> = {catedral:'zocalo_cathedral_hd.png',cafe:'zocalo_cafe_portal_hd.png',artesanias:'zocalo_artesanias_hd.png',tree:'tree_city_hd.png',pavement:'plaza_tile_hd.png',kiosk:'codi_kiosk_premium.png'};
      this.load.image("pq-art-" + key, import.meta.env.BASE_URL + (upgrade[key] ? 'assets/pq11/'+upgrade[key] : 'assets/pq03/'+key+'.png'));
    }
  }

  create(): void {
 this.pq12Hud=undefined;

    this.points = [];
    this.visited = new Set(stats().found.filter(id=>chapterShops[0].includes(id)));
    this.xp = stats().xp;
    this.questCompleted = this.visited.size >= 3;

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
    this.updateProgress();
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

  private stoneArea(x: number, y: number, width: number, height: number, color: number = 0xd4c9ae): void {
    this.add.tileSprite(x + width / 2, y + height / 2, width, height, "pq-art-pavement").setTileScale(.32).setTint(color === 0xd4c9ae ? 0xffffff : color === 0xded2b8 ? 0xffffff : 0xeee4d4);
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
    this.add.image(960, 150, "pq-art-catedral").setDisplaySize(720, 348);
    this.addCollider(960, 170, 700, 240);
    this.createLabel(960, 326, "CATEDRAL METROPOLITANA");
    this.interactionMarker(960, 365);
    this.points.push({id:"catedral",name:"Catedral Metropolitana",x:960,y:365,type:"landmark",message:"La Catedral Metropolitana es uno de los principales monumentos históricos del Zócalo."});
  }

  // =====================================
  // PALACIO NACIONAL
  // =====================================

  private createPalacioNacional(): void {
    this.add.image(1670, 660, "pq-art-palacio").setDisplaySize(330, 780);
    this.addCollider(1670, 660, 320, 760);
    this.createLabel(1670, 1060, "PALACIO NACIONAL");
    this.interactionMarker(1450, 670);
    this.points.push({id:"palacio",name:"Palacio Nacional",x:1450,y:670,type:"landmark",message:"Palacio Nacional forma parte del patrimonio histórico y político de México."});
  }

  // =====================================
  // COMERCIOS
  // =====================================

  private createMerchants(): void {
    for (const merchant of this.merchants) {
      this.createShop(merchant);
    }
  }

  private createShop(merchant: Merchant): void {
    const {x,y,color,name}=merchant;
    this.stoneArea(x-100,y+96,200,45);
    this.add.image(x,y-12,"pq-art-"+merchant.id).setDisplaySize(288,240);
    this.createLabel(x,y-53,name);
    this.addCollider(x,y,260,190);
    this.createPlanter(x-107,y+112);
    this.createPlanter(x+107,y+112);
    this.createNPC(x-65,y+150,color);
    this.interactionMarker(x,y+148);
    this.points.push({id:merchant.id,name,x,y:y+148,type:"merchant",message:merchant.message});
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

  private createTree(x: number, y: number): void {
    this.add.image(x,y-30,"pq-art-tree").setDisplaySize(96,128).setDepth(y+25);
    this.addCollider(x,y+17,18,18);
  }

  private createLamp(x: number, y: number): void {
    this.add.image(x,y-32,'pq11-lamp').setDisplaySize(30,90).setDepth(y+5);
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

  private createNPC(x: number, y: number, color: number): void {
    const index = Math.abs(color) % 4;
    this.add.image(x,y,'pq13b-npc-'+([0,1,2,4][index] ?? 0)).setDisplaySize(40,60).setDepth(y+25);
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
    const x=1630,y=1220;
    this.add.image(x,y,"pq-art-kiosk").setDisplaySize(240,192);
    this.createLabel(x,y-90,"CoDi · Punto informativo");
    this.addCollider(x,y,240,145);
    this.interactionMarker(x,y+105);
    this.points.push({id:"codi",name:"Módulo CoDi",x,y:y+105,type:"codi",message:"Descubre cómo los pagos digitales pueden impulsar el comercio local."});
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
      this.xp = stats().xp;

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
      this.xp = stats().xp;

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
    if (point.type !== "guide") discover(point.id);
    window.dispatchEvent(new CustomEvent("pq:visit", {detail: point.id}));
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
 if(this.player && this.dialogue && this.interactionHint){if(!this.pq12Hud)this.pq12Hud=new UnifiedHUD(this,1);this.pq12Hud.update(this.player,this.points,this.dialogue.text,this.interactionHint.visible?this.interactionHint.text:"");}

    if (
      !this.player ||
      !this.interactionHint
    ) {
      return;
    }

    this.player.update();
    if (this.time.now - this.pqLastPosition > 350) {
      this.pqLastPosition = this.time.now;
      window.dispatchEvent(new CustomEvent("pq:position", {detail: {x: this.player.x, y: this.player.y}}));
    }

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
