import { UnifiedHUD } from "../systems/UnifiedHUD";
import Phaser from 'phaser';
import { discover, stats } from '../systems/Progress';
import { Player } from '../entities/Player';
import { ExplorationCoordinator } from '../systems/Agents';

const places = [
 {id:'flores_xoch',name:'Flores de Xochimilco',tags:['arte','cultura'],x:260,y:760,color:0x655479,items:'Descubre flores y plantas.'},
 {id:'sabores_xoch',name:'Sabores de la Chinampa',tags:['gastronomia'],x:1180,y:760,color:0x926a99,items:'Descubre antojitos tradicionales.'},
 {id:'trajineras_xoch',name:'Recuerdos de la Trajinera',tags:['cultura','arte'],x:260,y:1080,color:0x437c70,items:'Conoce las artesanías de las trajineras.'},
 {id:'chinampa_xoch',name:'Huerto de la Chinampa',tags:['arte'],x:1180,y:1080,color:0xb77a55,items:'Conoce los productos de la chinampa.'},
];
const coordinator = new ExplorationCoordinator(places);
export class XochimilcoScene extends Phaser.Scene {
 private pq12Hud?: UnifiedHUD;

 private player!: Player; private walls!: Phaser.Physics.Arcade.StaticGroup;
 private key!: Phaser.Input.Keyboard.Key; private hint!: Phaser.GameObjects.Text; private dialogue!: Phaser.GameObjects.Text; private hud!: Phaser.GameObjects.Text;
 private visits = new Set<string>(); private points: {id:string;name:string;x:number;y:number;message:string;shop?:boolean}[]=[];
 private interest='cultura'; private dot!:Phaser.GameObjects.Arc; private markers: {id:string;dot:Phaser.GameObjects.Arc}[]=[];
 constructor(){super('XochimilcoScene');}
 preload(){
 // PQ13C
 for(const k of ['angel','diana','arco','hemiciclo','castillo','fuente','embarcadero','boat','bridge','jacaranda','bench','flag'])if(!this.textures.exists('pq13c-'+k))this.load.image('pq13c-'+k,import.meta.env.BASE_URL+'assets/pq13c/'+k+'.png');

 // PQ13B ACTIVE
 for(let i=0;i<11;i++)if(!this.textures.exists('pq13b-npc-'+i))this.load.image('pq13b-npc-'+i,import.meta.env.BASE_URL+'assets/pq13b/npc'+i+'.png');
 if(!this.textures.exists('pq13b-kiosk'))this.load.image('pq13b-kiosk',import.meta.env.BASE_URL+'assets/pq11/codi_kiosk_premium.png');

    // PQ11 ART
    if (!this.textures.exists('pq11-hero')) this.load.spritesheet('pq11-hero', import.meta.env.BASE_URL+'assets/pq11/hero_native.png',{frameWidth:32,frameHeight:48});
    for (let i=0;i<4;i++) if (!this.textures.exists('pq11-citizen-'+i)) this.load.image('pq11-citizen-'+i,import.meta.env.BASE_URL+'assets/pq11/citizen_'+i+'.png');

    this.load.spritesheet('pq10-walk',import.meta.env.BASE_URL+'assets/pq10/player_walk_native.png',{frameWidth:32,frameHeight:48});
for(const p of places)this.load.image('xoch-'+p.id,import.meta.env.BASE_URL+'assets/pq08/'+p.id+'.png');this.load.image('xoch-pavement',import.meta.env.BASE_URL+'assets/pq08/paved_path.png');this.load.image('xoch-tree',import.meta.env.BASE_URL+'assets/pq08/tree_chinampas.png');for(const k of ['embarcadero','canal','kiosk_xochimilco','npc_single','boat'])this.load.image('xoch-'+k,import.meta.env.BASE_URL+'assets/pq08/'+k+'.png');this.load.image('pq07-player',import.meta.env.BASE_URL+'assets/pq08/player_v2.png');}
 create(){
 this.pq12Hud=undefined;

  this.points=[];this.markers=[];this.visits=new Set(stats().found.filter(id=>places.some(p=>p.id===id)||['chinampas','embarcadero','canal','codi5'].includes(id)));try{const v:unknown=JSON.parse(localStorage.getItem('pq-xoch-visits')||'[]');if(Array.isArray(v))this.visits=new Set([...this.visits,...v.filter((x):x is string=>typeof x==='string')]);}catch{/* storage unavailable */}
  this.physics.world.setBounds(0,0,1440,1280);this.walls=this.physics.add.staticGroup();
  this.add.rectangle(720,640,1440,1280,0x759b60);
  this.add.tileSprite(720,640,1440,1280,'xoch-pavement').setTileScale(.32);
  this.add.rectangle(720,220,1300,370,0x557b47).setStrokeStyle(8,0xc2a877);
  for(const x of [170,420,970,1220])for(let i=0;i<5;i++){this.add.rectangle(x,95+i*45,180,28,0x68553b);for(let j=0;j<8;j++)this.add.circle(x-75+j*21,95+i*45,8,[0xd96f98,0xf0bd55,0xeae3ba][(i+j)%3]);}
  this.add.image(720,205,'xoch-embarcadero').setDisplaySize(330,220);this.block(720,205,290,155);this.label(720,332,'EMBARCADERO');this.point('embarcadero','Embarcadero',720,380,'Conoce las trajineras de Xochimilco.');
  this.point('chinampas','Chinampas',220,415,'Descubre el cultivo tradicional sobre chinampas.');
  const water=this.add.tileSprite(720,510,1440,180,'xoch-canal');this.tweens.add({targets:water,tilePositionX:64,duration:4200,repeat:-1,yoyo:true});
  this.block(300,510,600,180);this.block(1140,510,600,180);
  for(const x of [300,1120]){const boat=this.add.image(x,510,'xoch-boat').setDisplaySize(190,95);this.tweens.add({targets:boat,x:x+70,duration:3400,yoyo:true,repeat:-1});}
  this.add.image(720,510,'pq13c-bridge').setDisplaySize(240,200);this.label(720,610,'PUENTE PEATONAL');
  this.point('canal','Canales de Xochimilco',720,650,'Las trajineras recorren los canales; cruza por el puente.');
  this.label(720,1240,'MERCADO DE XOCHIMILCO');
  for(const p of places){this.shop(p);this.point(p.id,p.name,p.x,p.y+115,p.items,true);}
  for(const y of [700,900,1080])for(const x of [480,960]){this.add.image(x,y-25,'xoch-tree').setDisplaySize(85,112).setDepth(y+25);this.block(x,y+15,18,18);this.add.image(x+58,y,'pq13c-bench').setDisplaySize(54,38).setDepth(y+20);}
  this.add.image(720,1100,'xoch-kiosk_xochimilco').setDisplaySize(120,144);this.label(720,1090,'CoDi');this.block(720,1110,135,88);this.point('codi5','Kiosco CoDi',720,1180,'Conoce cómo funcionan los cobros digitales.');
  if(!this.textures.exists('player')){const g=this.add.graphics();g.fillStyle(0x49382c);g.fillRect(6,0,20,12);g.fillStyle(0xe8b88d);g.fillRect(7,10,18,12);g.fillStyle(0x287d78);g.fillRect(4,22,24,13);g.fillStyle(0x35445d);g.fillRect(7,35,8,12);g.fillRect(17,35,8,12);g.generateTexture('player',32,48);g.destroy();}
  this.player=new Player(this,720,825);this.player.setTexture("pq07-player");this.physics.add.collider(this.player,this.walls);this.cameras.main.setBounds(0,0,1440,1280);this.cameras.main.startFollow(this.player,true,.1,.1);
  this.key=this.input.keyboard!.addKey('E');
  this.add.rectangle(540,34,1080,68,0x29283c,.97).setScrollFactor(0).setDepth(10000);
  this.hud=this.text(20,12,'',19);this.hint=this.text(540,580,'',17).setOrigin(.5).setVisible(false);this.dialogue=this.text(540,654,'Explora Xochimilco. Visita tres comercios.',17).setOrigin(.5).setWordWrapWidth(920);
  this.add.rectangle(960,156,200,175,0x29283c,.94).setScrollFactor(0).setDepth(10000);
  this.text(870,78,'MAPA · CAPÍTULO V',12);this.add.rectangle(960,165,172,130,0xc8bba1).setScrollFactor(0).setDepth(10001);this.add.rectangle(960,126,150,36,0x53754e).setScrollFactor(0).setDepth(10002);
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
 private shop(p:typeof places[number]){const {x,y}=p;this.add.image(x,y-12,'xoch-'+p.id).setDisplaySize(288,240);this.label(x,y-42,p.name,2);this.block(x,y,270,175);this.add.image(x-64,y+100,'pq13b-npc-'+([4,3,2,1][places.findIndex(q=>q.id===p.id)] ?? 0)).setDisplaySize(40,60).setDepth(y+125);}
 private refresh(){const count=places.filter(p=>this.visits.has(p.id)).length;this.hud.setText(`PuebloQuest · CAPÍTULO V\nRaíces sobre el agua: ${Math.min(count,3)}/3 ${count>=3?'· ¡Completada!':''}    Nivel ${stats().level} · ${stats().xp} XP`);for(const m of this.markers)m.dot.setFillStyle(this.visits.has(m.id)?0x4ea46a:0xc45c47);}
 private recommend(){const next=coordinator.plan({interest:this.interest,visits:[...this.visits],position:{x:this.player.x,y:this.player.y}}).find(p=>!this.visits.has(p.id));this.dialogue.setText(next?`Luna recomienda: ${next.name}. ${next.reason}`:'¡Has descubierto todos los comercios!');}
 update(){
 if(this.player && this.dialogue && this.hint){if(!this.pq12Hud)this.pq12Hud=new UnifiedHUD(this,5);this.pq12Hud.update(this.player,this.points,this.dialogue.text,this.hint.visible?this.hint.text:"");}
if(!this.player||!this.hint)return;this.player.update();this.dot.setPosition(874+this.player.x/1440*172,100+this.player.y/1280*130);const p=this.points.find(q=>Phaser.Math.Distance.Between(q.x,q.y,this.player.x,this.player.y+24)<78);this.hint.setVisible(!!p).setText(p?`E · ${p.name}`:'');if(p&&Phaser.Input.Keyboard.JustDown(this.key)){this.visits.add(p.id);discover(p.id);try{localStorage.setItem('pq-xoch-visits',JSON.stringify([...this.visits]));}catch{/* storage unavailable */}this.refresh();this.dialogue.setText(`${p.name}: ${p.message}`);if(p.shop)window.dispatchEvent(new CustomEvent('puebloquest:shop',{detail:p.id}));if(p.id==='codi5')window.dispatchEvent(new CustomEvent('puebloquest:open-codi'));}}
}
