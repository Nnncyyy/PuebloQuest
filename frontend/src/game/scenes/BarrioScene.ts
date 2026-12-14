import { UnifiedHUD } from "../systems/UnifiedHUD";
import { discover, stats } from "../systems/Progress";
import Phaser from 'phaser';
import { Player } from '../entities/Player';
import { ExplorationCoordinator } from '../systems/Agents';

const places = [
 {id:'dragon',name:'Casa del Dragón',tags:['gastronomia'],x:260,y:760,color:0xa83436,items:'Descubre platillos y tradiciones gastronómicas.'},
 {id:'te',name:'Jardín de Té',tags:['gastronomia','cultura'],x:1180,y:760,color:0x39766a,items:'Conoce la cultura del té.'},
 {id:'dulces',name:'Dulces de Oriente',tags:['gastronomia'],x:260,y:1080,color:0xc28537,items:'Explora dulces y snacks asiáticos.'},
 {id:'farol',name:'El Farol Dorado',tags:['arte','cultura'],x:1180,y:1080,color:0x9b536f,items:'Descubre decoraciones y recuerdos.'},
];
const coordinator = new ExplorationCoordinator(places);
export class BarrioScene extends Phaser.Scene {
 private pq12Hud?: UnifiedHUD;

 private player!: Player; private walls!: Phaser.Physics.Arcade.StaticGroup;
 private key!: Phaser.Input.Keyboard.Key; private hint!: Phaser.GameObjects.Text; private dialogue!: Phaser.GameObjects.Text; private hud!: Phaser.GameObjects.Text;
 private visits = new Set<string>(); private points: {id:string;name:string;x:number;y:number;message:string;shop?:boolean}[]=[];
 private interest='cultura'; private dot!:Phaser.GameObjects.Arc; private markers: {id:string;dot:Phaser.GameObjects.Arc}[]=[];
 constructor(){super('BarrioScene');}
 preload(){
 // PQ13B ACTIVE
 for(let i=0;i<11;i++)if(!this.textures.exists('pq13b-npc-'+i))this.load.image('pq13b-npc-'+i,import.meta.env.BASE_URL+'assets/pq13b/npc'+i+'.png');
 if(!this.textures.exists('pq13b-kiosk'))this.load.image('pq13b-kiosk',import.meta.env.BASE_URL+'assets/pq11/codi_kiosk_premium.png');

    // PQ11 ART
    if (!this.textures.exists('pq11-hero')) this.load.spritesheet('pq11-hero', import.meta.env.BASE_URL+'assets/pq11/hero_native.png',{frameWidth:32,frameHeight:48});
    for (let i=0;i<4;i++) if (!this.textures.exists('pq11-citizen-'+i)) this.load.image('pq11-citizen-'+i,import.meta.env.BASE_URL+'assets/pq11/citizen_'+i+'.png');

    this.load.spritesheet('pq10-walk',import.meta.env.BASE_URL+'assets/pq10/player_walk_native.png',{frameWidth:32,frameHeight:48});

 this.load.image('pq07-player',import.meta.env.BASE_URL+'assets/pq07/player_v2.png');
for(const p of places)this.load.image("pq06-"+p.id,import.meta.env.BASE_URL+"assets/pq06/"+p.id+".png");this.load.image('barrio-pavement',import.meta.env.BASE_URL+'assets/pq03/pavement.png');this.load.image('barrio-tree',import.meta.env.BASE_URL+'assets/pq03/tree.png');}
 create(){
 this.pq12Hud=undefined;

  this.points=[];this.markers=[];this.visits=new Set(stats().found.filter(id=>places.some(p=>p.id===id)||["hemiciclo","alameda","arco","codi2"].includes(id)));try{const v:unknown=JSON.parse(localStorage.getItem('pq-barrio-visits')||'[]');if(Array.isArray(v))this.visits=new Set([...this.visits,...v.filter((x):x is string=>typeof x==='string')]);}catch{/* storage unavailable */}
  this.physics.world.setBounds(0,0,1440,1280);this.walls=this.physics.add.staticGroup();
  this.add.rectangle(720,640,1440,1280,0x988b79);this.add.tileSprite(720,640,1440,1280,'barrio-pavement').setTileScale(.65);
  this.add.rectangle(720,220,1250,380,0x53754e).setStrokeStyle(10,0xe6d7b8);
  for(const x of [200,520,920,1240]){this.add.rectangle(x,220,66,370,0xd4c7a8);}
  this.add.rectangle(720,220,1240,80,0xd4c7a8);
  for(const x of [115,350,600,840,1090,1325])for(const y of [100,335]){this.add.image(x,y-20,'barrio-tree').setDisplaySize(80,100).setDepth(y+20);this.block(x,y+15,20,20);}
  // Hemiciclo, representación simplificada.
  this.add.rectangle(720,110,330,110,0xeee5d5).setStrokeStyle(4,0x9c9586);
  for(let i=0;i<8;i++){this.add.rectangle(575+i*41,115,14,88,0xf8f1df).setStrokeStyle(2,0xc0b8a9);}
  this.add.rectangle(720,165,350,16,0xd1c8b8);this.block(720,110,330,110);
  this.label(720,185,'HEMICICLO A JUÁREZ');this.point('hemiciclo','Hemiciclo a Juárez',720,228,'Monumento ubicado en la Alameda Central.');
  this.label(720,365,'ALAMEDA CENTRAL');this.point('alameda','Alameda Central',720,405,'Un espacio histórico de paseo y encuentro.');
  this.add.rectangle(720,475,1440,115,0x6b6a68);for(let x=40;x<1440;x+=100)this.add.rectangle(x,475,55,5,0xe7d6a0);
  this.label(180,475,'AV. JUÁREZ');
  // Arco abierto: sólo los pilares tienen colisión.
  for(const x of [575,865]){this.add.rectangle(x,590,35,150,0xa52d32).setStrokeStyle(5,0x6c292b);this.add.rectangle(x,650,45,20,0xc7a061);this.block(x,650,35,24);}
  const roof=this.add.graphics().setDepth(670);roof.fillStyle(0x65252c);roof.fillPoints([{x:530,y:540},{x:575,y:510},{x:865,y:510},{x:910,y:540},{x:870,y:557},{x:570,y:557}],true);roof.fillStyle(0xe0ad55);roof.fillRect(565,548,310,8);roof.fillStyle(0xa73335);roof.fillRect(585,559,270,42);
  this.label(720,577,'BARRIO CHINO',675);this.point('arco','Arco del Barrio Chino',720,680,'La calle Dolores conecta tradiciones chinas y mexicanas.');
  this.add.tileSprite(720,960,310,550,'barrio-pavement').setTileScale(.65);this.label(720,1240,'CALLE DOLORES');
  for(const p of places){this.shop(p);this.point(p.id,p.name,p.x,p.y+115,p.items,true);}
  for(const y of [720,900,1080]){this.add.line(0,0,420,y,1020,y,0x654b40).setOrigin(0);for(let x=450;x<=990;x+=90){this.add.ellipse(x,y+12,22,29,0xc0363f).setStrokeStyle(2,0xe7b760).setDepth(y+35);this.add.rectangle(x,y+29,4,10,0xe7b760).setDepth(y+35);}}
  this.add.image(720,1100,'pq13b-kiosk').setDisplaySize(120,144);this.label(720,1090,'CoDi');this.block(720,1110,135,88);this.point('codi2','Kiosco CoDi',720,1180,'Conoce cómo funcionan los cobros digitales.');
  if(!this.textures.exists('player')){const g=this.add.graphics();g.fillStyle(0x49382c);g.fillRect(6,0,20,12);g.fillStyle(0xe8b88d);g.fillRect(7,10,18,12);g.fillStyle(0x287d78);g.fillRect(4,22,24,13);g.fillStyle(0x35445d);g.fillRect(7,35,8,12);g.fillRect(17,35,8,12);g.generateTexture('player',32,48);g.destroy();}
  this.player=new Player(this,720,825);this.physics.add.collider(this.player,this.walls);this.cameras.main.setBounds(0,0,1440,1280);this.cameras.main.startFollow(this.player,true,.1,.1);
  this.key=this.input.keyboard!.addKey('E');
  this.add.rectangle(540,34,1080,68,0x29283c,.97).setScrollFactor(0).setDepth(10000);
  this.hud=this.text(20,12,'',19);this.hint=this.text(540,580,'',17).setOrigin(.5).setVisible(false);this.dialogue=this.text(540,654,'Explora el Barrio Chino y la Alameda. Visita tres comercios.',17).setOrigin(.5).setWordWrapWidth(920);
  this.add.rectangle(960,156,200,175,0x29283c,.94).setScrollFactor(0).setDepth(10000);
  this.text(870,78,'MAPA · CAPÍTULO II',12);this.add.rectangle(960,165,172,130,0xc8bba1).setScrollFactor(0).setDepth(10001);this.add.rectangle(960,126,150,36,0x53754e).setScrollFactor(0).setDepth(10002);
  for(const p of places){const dot=this.add.circle(874+p.x/1440*172,100+p.y/1280*130,4,0xc45c47).setScrollFactor(0).setDepth(10003);this.markers.push({id:p.id,dot});}
  this.dot=this.add.circle(960,165,4,0x4285ff).setStrokeStyle(1,0xffffff).setScrollFactor(0).setDepth(10004);
  this.text(20,83,'1 Cultura · 2 Gastronomía · 3 Arte',13);
  const keyboard=this.input.keyboard!; const keys=[keyboard.addKey('ONE'),keyboard.addKey('TWO'),keyboard.addKey('THREE')];
  keys.forEach((k,i)=>k.on('down',()=>{this.interest=['cultura','gastronomia','arte'][i];this.recommend();}));
  this.events.once(Phaser.Scenes.Events.SHUTDOWN,()=>keys.forEach(k=>k.removeAllListeners()));this.refresh();
 }
 private text(x:number,y:number,s:string,size:number){return this.add.text(x,y,s,{fontFamily:'monospace',fontSize:`${size}px`,color:'#f4deb2',backgroundColor:'#29283c',padding:{x:10,y:8}}).setScrollFactor(0).setDepth(10005);}
 private label(x:number,y:number,s:string,depth=1){this.add.text(x,y,s,{fontFamily:'monospace',fontSize:'15px',color:'#fff0cf',backgroundColor:'#49352e',padding:{x:8,y:5}}).setOrigin(.5).setDepth(depth);}
 private block(x:number,y:number,w:number,h:number){this.walls.add(this.add.zone(x,y,w,h));}
 private point(id:string,name:string,x:number,y:number,message:string,shop=false){this.points.push({id,name,x,y,message,shop});this.add.circle(x,y,13,0xe2b55e).setStrokeStyle(2,0x815333).setDepth(y);this.add.text(x,y,'E',{fontSize:'14px',color:'#483221'}).setOrigin(.5).setDepth(y+1);}
 private shop(p:typeof places[number]){const {x,y}=p;this.add.image(x,y-12,'pq06-'+p.id).setDisplaySize(288,240);this.label(x,y-42,p.name,2);this.block(x,y,270,175);this.add.image(x-64,y+100,'pq13b-npc-'+([3,1,4,5][places.findIndex(q=>q.id===p.id)] ?? 0)).setDisplaySize(40,60).setDepth(y+125);}
 private refresh(){const count=places.filter(p=>this.visits.has(p.id)).length;this.hud.setText(`PuebloQuest · CAPÍTULO II\nEncuentro de culturas: ${Math.min(count,3)}/3 ${count>=3?'· ¡Completada!':''}    Nivel ${stats().level} · ${stats().xp} XP`);for(const m of this.markers)m.dot.setFillStyle(this.visits.has(m.id)?0x4ea46a:0xc45c47);}
 private recommend(){const next=coordinator.plan({interest:this.interest,visits:[...this.visits],position:{x:this.player.x,y:this.player.y}}).find(p=>!this.visits.has(p.id));this.dialogue.setText(next?`Luna recomienda: ${next.name}. ${next.reason}`:'¡Has descubierto todos los comercios!');}
 update(){
 if(this.player && this.dialogue && this.hint){if(!this.pq12Hud)this.pq12Hud=new UnifiedHUD(this,2);this.pq12Hud.update(this.player,this.points,this.dialogue.text,this.hint.visible?this.hint.text:"");}
if(!this.player||!this.hint)return;this.player.update();this.dot.setPosition(874+this.player.x/1440*172,100+this.player.y/1280*130);const p=this.points.find(q=>Phaser.Math.Distance.Between(q.x,q.y,this.player.x,this.player.y+24)<78);this.hint.setVisible(!!p).setText(p?`E · ${p.name}`:'');if(p&&Phaser.Input.Keyboard.JustDown(this.key)){this.visits.add(p.id);discover(p.id);try{localStorage.setItem('pq-barrio-visits',JSON.stringify([...this.visits]));}catch{/* storage unavailable */}this.refresh();this.dialogue.setText(`${p.name}: ${p.message}`);if(p.shop)window.dispatchEvent(new CustomEvent('puebloquest:shop',{detail:p.id}));if(p.id==='codi2')window.dispatchEvent(new CustomEvent('puebloquest:open-codi'));}}
}
