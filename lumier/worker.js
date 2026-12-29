// Лумьер: запись и админка. Cloudflare Worker + D1 (привязка DB), пароль админки — секрет ADMIN_KEY.
const TIMES=['11:00','14:00','17:00'], SERVICES=['Укладка','Макияж','Маникюр','Брови'];
const H={'Access-Control-Allow-Origin':'https://akra-studio1.github.io','Cache-Control':'no-store'};
const json=(o,s=200)=>Response.json(o,{status:s,headers:H});
const q=(db,s,...a)=>db.prepare(s).bind(...a);
const all=async(db,s,...a)=>(await q(db,s,...a).all()).results;
let ready;
async function init(db){
  for(const s of ['CREATE TABLE IF NOT EXISTS bookings(id INTEGER PRIMARY KEY,date TEXT,time TEXT,service TEXT,name TEXT,phone TEXT,ip TEXT,created INTEGER,UNIQUE(date,time))',
    'CREATE TABLE IF NOT EXISTS closed(date TEXT,time TEXT,UNIQUE(date,time))','CREATE TABLE IF NOT EXISTS fails(ip TEXT,at INTEGER)','CREATE TABLE IF NOT EXISTS meta(k TEXT PRIMARY KEY)'])await q(db,s).run();
  if((await q(db,"INSERT OR IGNORE INTO meta VALUES('seed')").run()).meta.changes)
    await q(db,"INSERT OR IGNORE INTO closed VALUES('2026-12-31',''),('2026-12-30','14:00')").run();
}
async function busy(db,date){
  const c=await all(db,'SELECT time FROM closed WHERE date=?',date);
  if(c.some(r=>!r.time))return TIMES;
  return [...c,...await all(db,'SELECT time FROM bookings WHERE date=?',date)].map(r=>r.time);
}
const isDate=d=>/^\d{4}-\d\d-\d\d$/.test(d);
const today=()=>new Date(Date.now()+5*36e5).toISOString().slice(0,10);
export default{async fetch(req,env){
  const url=new URL(req.url), p=url.pathname, db=env.DB, ip=req.headers.get('CF-Connecting-IP')||'', now=Date.now();
  if(req.method==='OPTIONS')return new Response(null,{headers:H});
  try{
    await(ready??=init(db).catch(e=>{ready=null;throw e}));
    if(p==='/busy')return json({busy:await busy(db,url.searchParams.get('date')||'')});
    if(p==='/book'&&req.method==='POST'){
      const b=await req.json(), name=String(b.name||'').trim(), phone=String(b.phone||'').trim();
      if(!isDate(b.date)||b.date<today()||!TIMES.includes(b.time)||!SERVICES.includes(b.service)||name.length<2||name.length>40||!/^\+?[\d ()-]{10,18}$/.test(phone)||b.consent!==true)return json({error:'Проверьте имя, телефон и дату.'},400);
      const n=await q(db,'SELECT SUM(ip=? AND created>?) a, SUM(phone=? AND date>=?) b FROM bookings',ip,now-6e5,phone,today()).first();
      if(n.a>=5||n.b>=3)return json({error:'Слишком много записей. Попробуйте позже.'},429);
      if((await busy(db,b.date)).includes(b.time))return json({error:'Это время уже занято.'},409);
      const r=await q(db,'INSERT OR IGNORE INTO bookings(date,time,service,name,phone,ip,created) VALUES(?,?,?,?,?,?,?)',b.date,b.time,b.service,name,phone,ip,now).run();
      return r.meta.changes?json({ok:true}):json({error:'Это время уже занято.'},409);
    }
    if(p==='/admin')return new Response(PAGE,{headers:{'Content-Type':'text/html;charset=utf-8','Cache-Control':'no-store','X-Frame-Options':'DENY'}});
    if(p.startsWith('/admin/')&&req.method==='POST'){
      if((await q(db,'SELECT COUNT(*) n FROM fails WHERE ip=? AND at>?',ip,now-9e5).first()).n>=5)return json({error:'Много неверных попыток. Подождите 15 минут.'},429);
      const b=await req.json();
      if(!env.ADMIN_KEY||b.key!==env.ADMIN_KEY){await q(db,'INSERT INTO fails VALUES(?,?)',ip,now).run();console.warn('admin: неверный пароль',ip);return json({error:'Неверный пароль.'},401)}
      const date=String(b.date||''), time=String(b.time||'');
      if(p!=='/admin/list'&&p!=='/admin/cancel'&&!(isDate(date)&&(time===''||TIMES.includes(time))))return json({error:'Выберите дату.'},400);
      if(p==='/admin/close')await q(db,'INSERT OR IGNORE INTO closed VALUES(?,?)',date,time).run();
      if(p==='/admin/open')await q(db,'DELETE FROM closed WHERE date=? AND time=?',date,time).run();
      if(p==='/admin/cancel')await q(db,'DELETE FROM bookings WHERE id=?',Number(b.id)).run();
      return json({bookings:await all(db,'SELECT id,date,time,service,name,phone FROM bookings WHERE date>=? ORDER BY date,time',today()),closed:await all(db,'SELECT date,time FROM closed WHERE date>=? ORDER BY date,time',today())});
    }
    return json({error:'Не найдено.'},404);
  }catch(e){console.error(e);return json({error:'Ошибка сервера.'},500)}
}};
const PAGE=`<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Лумьер: админка</title>
<style>body{font:16px sans-serif;max-width:560px;margin:auto;padding:16px;background:#f3eee7;color:#2b211d}input,select,button{font:inherit;padding:10px;margin:4px 0;border-radius:10px;border:1px solid #8c4a34}button{background:#8c4a34;color:#fff}li{margin:8px 0}</style>
<h1>Лумьер: админка</h1><form id="f"><input id="k" type="password" placeholder="Пароль" aria-label="Пароль" required> <button>Войти</button></form><p id="m" role="status"></p>
<div id="a" hidden><h2>Закрыть время</h2><input id="d" type="date" aria-label="Дата"> <select id="t" aria-label="Время"><option value="">Весь день</option><option>11:00</option><option>14:00</option><option>17:00</option></select> <button id="c">Закрыть</button><h2>Закрыто</h2><ul id="z"></ul><h2>Записи</h2><ul id="b"></ul></div>
<script>
const $=i=>document.getElementById(i);
async function api(path,data){const r=await fetch('/admin/'+path,{method:'POST',body:JSON.stringify({key:$('k').value,...data})}),j=await r.json();$('m').textContent=j.error||'';if(!r.ok)return;$('a').hidden=false;$('f').hidden=true;
list('z',j.closed,x=>x.date+' '+(x.time||'весь день'),'Открыть',x=>api('open',x));
list('b',j.bookings,x=>[x.date,x.time,x.service,x.name,x.phone].join(' · '),'Отменить',x=>confirm('Отменить запись?')&&api('cancel',{id:x.id}))}
function list(id,rows,text,label,act){$(id).replaceChildren(...rows.map(x=>{const li=document.createElement('li'),b=document.createElement('button');b.textContent=label;b.onclick=()=>act(x);li.append(text(x)+' ',b);return li}))}
$('f').onsubmit=e=>{e.preventDefault();api('list')};$('c').onclick=()=>api('close',{date:$('d').value,time:$('t').value});
</script></html>`;
