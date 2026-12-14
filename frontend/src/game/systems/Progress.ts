const KEY='pq-unified-v1';
export const chapterShops=[['cafe','artesanias','antojitos','souvenirs'],['dragon','te','dulces','farol'],['vinilo','jacaranda','libreria','atelier'],['cafe_bosque','antojitos_lago','souvenirs_chapultepec','artes_castillo'],['flores_xoch','sabores_xoch','trajineras_xoch','chinampa_xoch'],['cafe_reforma','lab_reforma','galeria_reforma','tienda_reforma']];
function read(key:string):string[]{try{const v:unknown=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(v)?v.filter((x):x is string=>typeof x==='string'):[];}catch{return [];}}
let memory:string[]=[];
export function visits():string[]{return [...new Set([...memory,...read(KEY),...read('pq-passport-v1'),...read('pq-barrio-visits')])];}
export function discover(id:string):void{memory=[...new Set([...visits(),id])];try{localStorage.setItem(KEY,JSON.stringify(memory));}catch{/* session fallback */}window.dispatchEvent(new Event('pq:progress'));}
export function stats(){const found=visits();const counts=chapterShops.map(s=>s.filter(id=>found.includes(id)).length);const xp=counts.reduce((n,c)=>n+c*25+(c>=3?50:0),0);return {found,counts,xp,level:1+Math.floor(xp/100)};}
