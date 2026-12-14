import { useEffect, useState } from 'react';
import './Explorer.css';
const shops = [
 {id:'cafe',name:'Café del Portal',tags:['gastronomia','cultura'],x:270,y:588},
 {id:'artesanias',name:'Artesanías del Centro',tags:['arte','cultura'],x:270,y:1048},
 {id:'antojitos',name:'Antojitos Capitalinos',tags:['gastronomia'],x:720,y:1318},
 {id:'souvenirs',name:'Souvenirs del Zócalo',tags:['arte','cultura'],x:1190,y:1318},
];
const chapters=['Centro Histórico','Barrio Chino y Alameda','Roma y Condesa','Chapultepec','Xochimilco','Paseo de la Reforma'];
function loadVisits():string[]{try {const v:unknown=JSON.parse(localStorage.getItem('pq-passport-v1')||'[]');return Array.isArray(v)?v.filter((x):x is string=>typeof x==='string'):[];}catch{return [];}}
export default function Explorer(){
 const [visits,setVisits]=useState(loadVisits);
 const [interest,setInterest]=useState('cultura');
 const [position,setPosition]=useState({x:960,y:850});
 const [panel,setPanel]=useState('ruta');
 useEffect(()=>{const visit=(e:Event)=>{const id=(e as CustomEvent<string>).detail;if(shops.some(s=>s.id===id)||['catedral','palacio','codi'].includes(id))setVisits(old=>old.includes(id)?old:[...old,id]);};const pos=(e:Event)=>setPosition((e as CustomEvent<{x:number;y:number}>).detail);window.addEventListener('pq:visit',visit);window.addEventListener('pq:position',pos);return()=>{window.removeEventListener('pq:visit',visit);window.removeEventListener('pq:position',pos);};},[]);
 useEffect(()=>{try{localStorage.setItem('pq-passport-v1',JSON.stringify(visits));}catch{/* storage unavailable */}},[visits]);
 const scored=shops.map(s=>({...s,score:(s.tags.includes(interest)?4:0)+(visits.includes(s.id)?0:3)-Math.hypot(s.x-position.x,s.y-position.y)/1500})).sort((a,b)=>b.score-a.score);
 const count=shops.filter(s=>visits.includes(s.id)).length;
 return <section className="pq-explorer"><header><div><small>CAPÍTULO I · CENTRO HISTÓRICO</small><h2>Tu aventura chilanga</h2></div><span>{count}/4 comercios</span></header><nav aria-label="Explorador">{[['ruta','Ruta inteligente'],['pasaporte','Pasaporte'],['capitulos','Capítulos']].map(([id,label])=><button key={id} className={panel===id?'selected':''} onClick={()=>setPanel(id)}>{label}</button>)}</nav><div className="pq-explore-grid"><div>{panel==='ruta'?<><label>¿Qué quieres descubrir? <select value={interest} onChange={e=>setInterest(e.target.value)}><option value="cultura">Cultura</option><option value="gastronomia">Gastronomía</option><option value="arte">Arte y artesanías</option></select></label><h3>Ruta recomendada</h3><p>Tu guía prioriza intereses, lugares no visitados y cercanía.</p>{scored.slice(0,3).map((s,i)=><article key={s.id}><b>{i+1}. {s.name}</b><span>{visits.includes(s.id)?'Visitado':'Por descubrir'} · {s.tags.includes(interest)?'Coincide con tu interés':'Exploración adicional'}</span></article>)}</>:panel==='pasaporte'?<><h3>Sellos de exploración</h3><div className="pq-stamps">{[...shops.map(s=>[s.id,s.name]),['catedral','Catedral'],['palacio','Palacio Nacional'],['codi','Explorador CoDi']].map(([id,name])=><div key={id} className={visits.includes(id)?'earned':''}>{visits.includes(id)?'✓':'◇'} {name}</div>)}</div><p>{count>=3?'¡Primera ruta chilanga completada!':'Visita tres comercios para completar tu ruta.'} Los sellos se guardan en este navegador.</p></>:<><h3>Ciudad por descubrir</h3>{chapters.map((c,i)=><article key={c}><b>{i+1}. {c}</b><span>{i===0?'Jugable':'Próximamente · expansión futura'}</span></article>)}</>}</div><aside><h3>Mapa del capítulo</h3><svg viewBox="0 0 192 140" aria-label="Minimapa del Zócalo"><rect width="192" height="140" fill="#a49c87"/><rect x="54" y="35" width="84" height="68" fill="#e8d9b7"/><rect x="62" y="4" width="70" height="25" fill="#766f60"/><rect x="151" y="28" width="32" height="76" fill="#ac7663"/>{shops.map(s=><circle key={s.id} cx={s.x/10} cy={s.y/10} r="4" fill={visits.includes(s.id)?'#4d8054':'#9e543e'} stroke="#fff"/>)}<circle cx={position.x/10} cy={position.y/10} r="3.5" fill="#254b89" stroke="white"/></svg><p>Azul: tú · Verde: visitado · Terracota: comercio</p></aside></div></section>;
}
