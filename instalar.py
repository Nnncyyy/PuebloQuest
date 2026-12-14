from pathlib import Path
import sys, shutil, re
root=Path(sys.argv[1] if len(sys.argv)>1 else '.').resolve()
p=root/'frontend/src/game/scenes/PuebloScene.ts'
if not p.is_file(): sys.exit('Ejecuta desde la raíz de PuebloQuest.')
s=p.read_text(encoding='utf-8'); original=s
if 'pq03-art-v1' in s: sys.exit('Paquete ya instalado.')
# Add preloader before create; no changes to checkout or gameplay methods.
anchor='  create(): void {'
if anchor not in s: sys.exit('No se encontró create(). No se modificó nada.')
pre='''  // pq03-art-v1
  preload(): void {
    for (const key of ["catedral", "palacio", "cafe", "artesanias", "antojitos", "souvenirs", "pavement", "tree", "kiosk"]) {
      this.load.image("pq-art-" + key, import.meta.env.BASE_URL + "assets/pq03/" + key + ".png");
    }
  }

'''
s=s.replace(anchor,pre+anchor,1)
# Add texture on top of original terrain only, below all objects.
# Replace drawing methods using next method boundary, preserve interactions explicitly.
def replace_method(name,body):
 global s
 pattern=r'(?ms)^  private '+re.escape(name)+r'\([^\n]*.*?^  \}\s*\n'
 m=re.search(pattern,s)
 if not m: raise ValueError('No se encontró método '+name)
 s=s[:m.start()]+body+'\n\n'+s[m.end():]
try:
 replace_method('stoneArea','''  private stoneArea(x: number, y: number, width: number, height: number, color: number = 0xd4c9ae): void {
    this.add.tileSprite(x + width / 2, y + height / 2, width, height, "pq-art-pavement").setTileScale(2, 2).setTint(color === 0xd4c9ae ? 0xffffff : color === 0xded2b8 ? 0xffffff : 0xeee4d4);
  }''')
 replace_method('createCathedral','''  private createCathedral(): void {
    this.add.image(960, 150, "pq-art-catedral").setDisplaySize(720, 348);
    this.addCollider(960, 170, 700, 240);
    this.createLabel(960, 326, "CATEDRAL METROPOLITANA");
    this.interactionMarker(960, 365);
    this.points.push({id:"catedral",name:"Catedral Metropolitana",x:960,y:365,type:"landmark",message:"La Catedral Metropolitana es uno de los principales monumentos históricos del Zócalo."});
  }''')
 replace_method('createPalacioNacional','''  private createPalacioNacional(): void {
    this.add.image(1670, 660, "pq-art-palacio").setDisplaySize(330, 780);
    this.addCollider(1670, 660, 320, 760);
    this.createLabel(1670, 1060, "PALACIO NACIONAL");
    this.interactionMarker(1450, 670);
    this.points.push({id:"palacio",name:"Palacio Nacional",x:1450,y:670,type:"landmark",message:"Palacio Nacional forma parte del patrimonio histórico y político de México."});
  }''')
 replace_method('createShop','''  private createShop(merchant: Merchant): void {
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
  }''')
 replace_method('createTree','''  private createTree(x: number, y: number): void {
    this.add.image(x,y-30,"pq-art-tree").setDisplaySize(96,128).setDepth(y+25);
    this.addCollider(x,y+17,18,18);
  }''')
 replace_method('createCodiModule','''  private createCodiModule(): void {
    const x=1630,y=1220;
    this.add.image(x,y,"pq-art-kiosk").setDisplaySize(240,192);
    this.createLabel(x,y-90,"CoDi · Punto informativo");
    this.addCollider(x,y,240,145);
    this.interactionMarker(x,y+105);
    this.points.push({id:"codi",name:"Módulo CoDi",x,y:y+105,type:"codi",message:"Descubre cómo los pagos digitales pueden impulsar el comercio local."});
  }''')
except ValueError as e: sys.exit(str(e)+'. No se modificó nada.')
if 'puebloquest:shop' not in s: sys.exit('No se encontró conexión con catálogo; instala primero Paquete 01.')
backup=root/'pq02-backup'; backup.mkdir(exist_ok=True)
(backup/'PuebloScene.ts').write_text(original,encoding='utf-8')
dest=root/'frontend/public/assets/pq03'; dest.mkdir(parents=True,exist_ok=True)
for f in (Path(__file__).parent/'assets').glob('*.png'): shutil.copy2(f,dest/f.name)
p.write_text(s,encoding='utf-8')
print('Paquete 02 instalado. Respaldo:',backup)
print('Ejecuta npm run build desde frontend.')
