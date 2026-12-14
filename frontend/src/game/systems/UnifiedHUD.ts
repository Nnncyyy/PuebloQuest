import Phaser from 'phaser';
import {stats} from './Progress';
type Point={id:string;name:string;x:number;y:number};
const zones=['Centro Histórico (Zócalo)','Barrio Chino y Alameda','Roma-Condesa','Chapultepec','Xochimilco','Paseo de la Reforma'];
const missions=['Primera ruta chilanga','Encuentro de culturas','La ruta creativa','Paseo por Chapultepec','Raíces sobre el agua','La ciudad del futuro'];
export class UnifiedHUD {
 private objects: Phaser.GameObjects.GameObject[]=[];
 private mission: Phaser.GameObjects.Text; private status: Phaser.GameObjects.Text; private count: Phaser.GameObjects.Text; private info: Phaser.GameObjects.Text; private hint: Phaser.GameObjects.Text; private bar: Phaser.GameObjects.Graphics; private map: Phaser.GameObjects.Graphics;
 private mapObjects: Phaser.GameObjects.GameObject[]=[]; private codiObjects: Phaser.GameObjects.GameObject[]=[]; private missionObjects: Phaser.GameObjects.GameObject[]=[]; private last=-1000;
 constructor(private scene:Phaser.Scene,private chapter:number){
  for(const o of scene.children.list){const obj=o as Phaser.GameObjects.GameObject & {depth?:number;setAlpha?:(v:number)=>unknown};if((obj.depth??0)>=10000)obj.setAlpha?.(0);}
  const g=()=>{const v=scene.add.graphics().setScrollFactor(0).setDepth(20000);this.objects.push(v);return v;};
  const text=(x:number,y:number,s:string,size=15,color='#fff0cf',width=650)=>{const t=scene.add.text(x,y,s,{fontFamily:'Arial, sans-serif',fontSize:size,color,wordWrap:{width},fontStyle:'bold'}).setScrollFactor(0).setDepth(20003);this.objects.push(t);return t;};
  const panel=(x:number,y:number,w:number,h:number,fill=0x242337)=>{const v=g();v.fillStyle(0x161324,.55).fillRoundedRect(x+3,y+4,w,h,9);v.fillStyle(fill,1).fillRoundedRect(x,y,w,h,9);v.lineStyle(3,0xe2bc78).strokeRoundedRect(x,y,w,h,9);v.lineStyle(1,0xffedca).strokeRoundedRect(x+4,y+4,w-8,h-8,6);return v;};
  const button=(x:number,y:number,w:number,h:number,label:string,action:()=>void)=>{const r=scene.add.rectangle(x+w/2,y+h/2,w,h,0x9c2867).setStrokeStyle(1,0xf0c681).setScrollFactor(0).setDepth(20004).setInteractive({useHandCursor:true});const t=text(x+w/2,y+h/2,label,12).setOrigin(.5).setDepth(20005);r.on('pointerdown',action);this.objects.push(r);return [r,t];};
  const toggle=(objects:Phaser.GameObjects.GameObject[])=>{for(const o of objects){const obj=o as Phaser.GameObjects.GameObject & {visible:boolean;setVisible(v:boolean):unknown};obj.setVisible(!obj.visible);}};
  const passport=()=>{const p=document.querySelector('.pq-global');p?.scrollIntoView({behavior:'smooth',block:'center'});};
  panel(3,3,1074,58);text(18,7,'♜  PuebloQuest',25);text(20,36,zones[chapter-1]+' · CDMX',13);
  panel(665,11,210,41);this.status=text(674,14,'',14);panel(883,11,151,41);this.count=text(890,24,'',14);button(1040,12,30,38,'M',()=>toggle(this.mapObjects));
  let start=this.objects.length;panel(12,74,253,120,0xf6e3bf);const head=g();head.fillStyle(0x382639).fillRoundedRect(16,78,245,26,6);text(25,82,'◉  Misión activa',17);this.mission=text(24,111,'',15,'#292334',228);this.missionObjects=this.objects.slice(start);
  start=this.objects.length;panel(887,74,181,145);text(898,82,zones[chapter-1],13,'#fff0cf',155);this.map=g();this.map.setDepth(20002);this.mapObjects=this.objects.slice(start);
  start=this.objects.length;panel(857,230,211,232,0xf6e3bf);const ch=g();ch.fillStyle(0x282439).fillRoundedRect(861,234,203,35,6);text(873,241,'▣  CoDi',20);text(869,280,'¿Qué es CoDi?',17,'#292334');text(869,304,'Pagos digitales de Banco de México mediante códigos QR.',14,'#292334',185).setFontStyle('normal');text(869,365,'✓ Revisa el importe\n✓ Desde tu banca móvil\n✓ Autoriza el pago',13,'#356a40',185);button(868,423,189,29,'Conoce cómo pagar',()=>window.dispatchEvent(new CustomEvent('puebloquest:open-codi')));this.codiObjects=this.objects.slice(start);button(1036,239,24,24,'×',()=>toggle(this.codiObjects));
  panel(180,606,720,75);this.info=text(195,617,'',15,'#fff0cf',686).setFontStyle('normal');this.hint=text(540,583,'',15).setOrigin(.5).setBackgroundColor('#292337').setPadding(10,5);
  panel(3,686,1074,31);text(17,694,'W A S D   Mover     E   Interactuar     1 2 3   Preferencias',13);button(680,689,67,25,'M · Mapa',()=>toggle(this.mapObjects));button(752,689,90,25,'J · Misiones',()=>toggle(this.missionObjects));button(848,689,220,25,'I · Pasaporte Chilango',passport);
  this.bar=g();this.bar.setDepth(20002);
  const kb=scene.input.keyboard;const mapKey=()=>toggle(this.mapObjects),missionKey=()=>toggle(this.missionObjects),passportKey=()=>passport();kb?.on('keydown-M',mapKey);kb?.on('keydown-J',missionKey);kb?.on('keydown-I',passportKey);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN,()=>{kb?.off('keydown-M',mapKey);kb?.off('keydown-J',missionKey);kb?.off('keydown-I',passportKey);for(const o of this.objects)o.destroy();});
 }
 update(player:{x:number;y:number},points:Point[],dialogue:string,hint:string){
  this.info.setText(dialogue);this.hint.setText(hint).setVisible(!!hint);
  if(this.scene.time.now-this.last<100)return;this.last=this.scene.time.now;
  const s=stats(),n=s.counts[this.chapter-1]??0;this.status.setText(`★ Nivel ${s.level}   XP ${s.xp}`);this.count.setText(`Comercios ${n}/4`);this.mission.setText(`${missions[this.chapter-1]}\n${n>=3?'¡Misión completada!':'Visita tres comercios'}\nProgreso: ${Math.min(n,3)} / 3`);
  this.bar.clear().fillStyle(0x575164).fillRoundedRect(675,40,186,6,3);if(s.xp%100)this.bar.fillStyle(0xc478dc).fillRoundedRect(675,40,186*(s.xp%100)/100,6,3);
  if(this.mission.visible){this.bar.lineStyle(3,0xa48b67).lineBetween(48,179,228,179);for(let i=0;i<3;i++){this.bar.fillStyle(i<n?0x4d9a5c:0xf7e6c3).fillCircle(48+i*90,179,8).lineStyle(1,0x5c4437).strokeCircle(48+i*90,179,8);}}
  const bounds=this.scene.physics.world.bounds,x=899,y=110,w=157,h=98;this.map.clear().fillStyle(0x8e9e69).fillRoundedRect(x,y,w,h,5).fillStyle(0xe3cbaa).fillRect(x+w*.36,y,w*.28,h).fillRect(x,y+h*.4,w,h*.2);
  const pos=(px:number,py:number)=>[x+Phaser.Math.Clamp(px/bounds.width,0,1)*w,y+Phaser.Math.Clamp(py/bounds.height,0,1)*h];for(const p of points){const [a,b]=pos(p.x,p.y);this.map.fillStyle(s.found.includes(p.id)?0x358748:0xe7a04f).fillCircle(a,b,3);}
  const [a,b]=pos(player.x,player.y);this.map.fillStyle(0xffffff).fillCircle(a,b,5).fillStyle(0x376cb7).fillCircle(a,b,3);
 }
}
