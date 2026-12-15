import os, time, uuid, sqlite3, re
from pathlib import Path
from decimal import Decimal
import httpx
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

ROOT = Path(__file__).resolve().parents[1]
load_dotenv(ROOT / '.env')
DB = Path(
    os.getenv(
        "PQ_DB_PATH",
        str(ROOT / "puebloquest_orders.sqlite3")
    )
)
DB.parent.mkdir(parents=True, exist_ok=True)
PRICE = Decimal('0.01')
# PQ17_SHOPS
import json
CATALOG = {'cafe': ['Café mexicano', 'Pan dulce'], 'artesanias': ['Cerámica', 'Textiles'], 'antojitos': ['Tacos', 'Quesadillas'], 'souvenirs': ['Postales', 'Recuerdos'], 'dragon': ['Platillos chinos', 'Dim sum'], 'te': ['Té verde', 'Infusiones'], 'dulces': ['Dulces asiáticos', 'Snacks'], 'farol': ['Faroles', 'Recuerdos'], 'vinilo': ['Discos', 'Vinilos'], 'jacaranda': ['Ilustraciones', 'Diseño'], 'libreria': ['Libros', 'Revistas'], 'atelier': ['Moda', 'Accesorios'], 'cafe_bosque': ['Café', 'Bebidas'], 'antojitos_lago': ['Antojitos', 'Snacks'], 'souvenirs_chapultepec': ['Recuerdos', 'Postales'], 'artes_castillo': ['Arte', 'Ilustraciones'], 'flores_xoch': ['Flores', 'Plantas'], 'sabores_xoch': ['Antojitos', 'Bebidas'], 'trajineras_xoch': ['Artesanías', 'Recuerdos'], 'chinampa_xoch': ['Hortalizas', 'Hierbas'], 'cafe_reforma': ['Café', 'Bebidas'], 'lab_reforma': ['Diseño', 'Prototipos'], 'galeria_reforma': ['Ilustraciones', 'Arte'], 'tienda_reforma': ['Accesorios', 'Tecnología']}
LEGACY = {'', 'artesanias'}
app = FastAPI(title='PuebloQuest')
app.add_middleware(CORSMiddleware, allow_origins=['http://localhost:5173','http://127.0.0.1:5173'] + [x.strip() for x in os.getenv('PQ_FRONTEND_ORIGINS','').split(',') if x.strip()], allow_methods=['GET','POST'], allow_headers=['Content-Type'])

def db():
    c = sqlite3.connect(DB)
    c.row_factory = sqlite3.Row
    c.execute('CREATE TABLE IF NOT EXISTS orders (id TEXT PRIMARY KEY, qr TEXT, expires INTEGER, status TEXT, tx TEXT UNIQUE, checked INTEGER DEFAULT 0)')
    # Migración aditiva; conserva todas las órdenes y sus transacciones.
    c.execute('BEGIN IMMEDIATE')
    cols={r[1] for r in c.execute('PRAGMA table_info(orders)')}
    for name, spec in [('merchant', "TEXT NOT NULL DEFAULT 'artesanias'"), ('items', "TEXT NOT NULL DEFAULT '[]'"), ('amount_cents', 'INTEGER NOT NULL DEFAULT 1')]:
        if name not in cols: c.execute('ALTER TABLE orders ADD COLUMN '+name+' '+spec)
    c.commit()
    return c

class PeyClient:
    def request(self, method, path, **kwargs):
        key = os.getenv('PEY_API_KEY')
        if not key: raise HTTPException(503,'API Key no configurada')
        try:
            r = httpx.request(method, 'https://api.pey.mx'+path, headers={'Authorization':f'Bearer {key}'}, timeout=20, **kwargs)
            r.raise_for_status()
            return r.json()
        except (httpx.HTTPError, ValueError):
            raise HTTPException(502,'No fue posible consultar Pey. No se confirma ningún pago.')

    def create(self, order, amount=PRICE, concept="PuebloQuest Postal"):
        payload = {'amount':float(amount),'concept':concept,'expiration':600,'numRef':str(int(order[:7],16)%1000000),'generateImage':True,'metadata':{'orderId':order}}
        account = os.getenv('PQ_BANK_ACCOUNT_ID','').strip()
        if account: payload['bankAccountId']=account
        return self.request('POST','/codi/qr',json=payload)

    def paid(self, qr, amount=PRICE):
        result = self.request('GET','/transaction/codi/qr/'+qr)
        return find_paid(result, amount)

def find_paid(result, amount=PRICE):
    for item in result.get('items',[]):
        try:
            if item.get('status')=='PAID' and item.get('currency')=='MXN' and item.get('paymentMethod')=='CODI' and Decimal(str(item.get('amount')))==amount and item.get('id'):
                return item['id']
        except (ArithmeticError, ValueError):
            continue
    return None

class OrderRequest(BaseModel):
    accepted: bool
    merchant: str = 'artesanias'
    items: list[str] = []

def selection(merchant, items):
    if merchant in LEGACY:
        if items: raise HTTPException(422,'La postal original no requiere selección')
        return 1
    if merchant not in CATALOG: raise HTTPException(422,'Comercio desconocido')
    if not 1 <= len(items) <= 2 or len(set(items)) != len(items) or any(i not in ('a','b') for i in items):
        raise HTTPException(422,'Selecciona uno o dos productos distintos')
    return len(items)

@app.get('/api/catalog/{merchant}')
def catalog_for(merchant: str):
    if merchant not in CATALOG: raise HTTPException(404,'Comercio desconocido')
    if merchant=='artesanias': return {'legacy':True,'items':[]}
    return {'legacy':False,'items':[{'id':i,'name':'Recuerdo digital · '+n,'price_cents':1} for i,n in zip(('a','b'),CATALOG[merchant])]}


@app.get('/api/health')
def health(): return {'ok':True}

@app.get('/api/shop')
def shop():
    return {'receiver':os.getenv('PQ_RECEIVER','').strip(),'enabled':os.getenv('PQ_ENABLE_PAYMENTS')=='true' and bool(os.getenv('PQ_RECEIVER','').strip()),'price':0.01}

@app.post('/api/orders')
def create_order(body:OrderRequest):
    if not body.accepted or not shop()['enabled']: raise HTTPException(403,'Cobro no habilitado o no autorizado')
    cents=selection(body.merchant, body.items)
    oid=uuid.uuid4().hex
    now=int(time.time())
    # Limit creation globally for the small public demo, including failed attempts.
    with db() as c:
        c.execute('BEGIN IMMEDIATE')
        if c.execute('SELECT COUNT(*) FROM orders WHERE expires > ?', (now+540,)).fetchone()[0]>=3:
            raise HTTPException(429,'Límite temporal de cobros. Intenta en un minuto.')
        c.execute('INSERT INTO orders(id,expires,status,merchant,items,amount_cents) VALUES(?,?,?,?,?,?)',(oid,now+600,'CREATING',body.merchant or 'artesanias',json.dumps(body.items),cents))
    result=PeyClient().create(oid) if body.merchant in LEGACY else PeyClient().create(oid,Decimal(cents)/100,'PuebloQuest Recuerdos')
    qr=result.get('id'); image=result.get('qrImage')
    if not isinstance(qr,str) or not re.fullmatch(r'[A-Za-z0-9_-]+',qr) or not isinstance(image,str) or not image:
        raise HTTPException(502,'Respuesta de QR incompleta')
    with db() as c: c.execute('UPDATE orders SET qr=?,status=? WHERE id=?',(qr,'PENDING',oid))
    return {'id':oid,'image':image if image.startswith('data:image/png;base64,') else 'data:image/png;base64,'+image,'status':'PENDING','expires':now+600,'merchant':body.merchant or 'artesanias','items':body.items,'amount_cents':cents}

@app.get('/api/orders/{oid}')
def status(oid:str):
    now=int(time.time())
    with db() as c:
        c.execute('BEGIN IMMEDIATE')
        row=c.execute('SELECT * FROM orders WHERE id=?',(oid,)).fetchone()
        if not row or not row['qr']: raise HTTPException(404,'Orden no encontrada')
        details={'merchant':row['merchant'],'items':json.loads(row['items']),'amount_cents':row['amount_cents']}
        if row['status']=='PAID': return {'status':'PAID',**details}
        if now-row['checked']<10: return {'status':row['status'],**details}
        c.execute('UPDATE orders SET checked=? WHERE id=?',(now,oid))
    amount=Decimal(row['amount_cents'])/100
    tx=PeyClient().paid(row['qr']) if amount==PRICE else PeyClient().paid(row['qr'],amount)
    state='PAID' if tx else ('EXPIRED' if now>=row['expires'] else 'PENDING')
    with db() as c:
        if tx: c.execute('UPDATE orders SET status=?,tx=? WHERE id=?',('PAID',tx,oid))
        else: c.execute("UPDATE orders SET status=? WHERE id=? AND status!='PAID'",(state,oid))
        state=c.execute('SELECT status FROM orders WHERE id=?',(oid,)).fetchone()[0]
    return {'status':state,**details}
