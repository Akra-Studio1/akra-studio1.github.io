// База записей «Лумьер»: Google Таблица + Apps Script. Один раз запустите setup, затем разверните как веб-приложение.
const TIMES=['11:00','14:00','17:00'], SERVICES=['Укладка','Макияж','Маникюр','Брови'];
const book=()=>SpreadsheetApp.getActive();
const rows=n=>book().getSheetByName(n).getDataRange().getDisplayValues().slice(1);
const out=o=>ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
function setup(){
  [['Записи',['Создано','Дата','Время','Услуга','Имя','Телефон']],['Закрыто',['Дата (ГГГГ-ММ-ДД)','Время (пусто = весь день)']]].forEach(([n,h])=>{
    if(book().getSheetByName(n))return;
    const s=book().insertSheet(n);s.getRange('A:F').setNumberFormat('@');s.appendRow(h);
    if(n==='Закрыто'){s.appendRow(["'2026-12-31",'']);s.appendRow(["'2026-12-30","'14:00"]);}
  });
}
function busy(date){
  const closed=rows('Закрыто').filter(r=>r[0]===date);
  if(closed.some(r=>!r[1]))return TIMES;
  return closed.map(r=>r[1]).concat(rows('Записи').filter(r=>r[1]===date).map(r=>r[2]));
}
function doGet(e){return out({busy:busy(String(e.parameter.date||''))});}
function doPost(e){
  const lock=LockService.getScriptLock();lock.waitLock(10000);
  try{
    const b=JSON.parse(e.postData.contents), name=String(b.name||'').trim(), phone=String(b.phone||'').trim();
    const today=Utilities.formatDate(new Date(),'Asia/Almaty','yyyy-MM-dd');
    if(!/^\d{4}-\d\d-\d\d$/.test(b.date)||b.date<today||!TIMES.includes(b.time)||!SERVICES.includes(b.service)
      ||name.length<2||name.length>40||!/^\+?[\d ()-]{10,18}$/.test(phone)||b.consent!==true)return out({error:'Проверьте имя, телефон и дату.'});
    const cache=CacheService.getScriptCache(), n=Number(cache.get('n')||0);
    if(n>=20||rows('Записи').filter(r=>r[5]===phone&&r[1]>=today).length>=3)return out({error:'Слишком много записей. Попробуйте позже.'});
    if(busy(b.date).includes(b.time))return out({error:'Это время уже занято.'});
    book().getSheetByName('Записи').appendRow([new Date(),b.date,b.time,b.service,name,phone].map(v=>"'"+(v instanceof Date?v.toISOString():v)));
    cache.put('n',String(n+1),600);
    return out({ok:true});
  }catch(err){return out({error:'Не получилось записаться.'});}
  finally{lock.releaseLock();}
}
