/* ================= ПРОВЕРКА ДАННЫХ ================= */
/* Сверяет склад, мехирон, инвентаризацию и заказ между собой и предлагает исправления. */
const SUPPL_RE=/wehemo|wewit|nutri.?plus|נוטרי ?פלוס|synbiotic|סינביוטיק|pro.?fib(er|re)|פרו.?פייבר|calmatonin|essential ?6|omeglo|nutracoat|nutrabio|multiplex|glu[ck]oflex|endofer|vitamin|ויטמין|витамин|probiotic|פרוביוטי|omega|אומגה|supplement|תוסף/i;
const GUESS=[
  ['Оборудование',/analy[sz]|system ?vm|vm ?120|device|machine|centrifug|microscop|מערכת|מכשיר|מנתח|צנטריפוג|מיקרוסקופ|оборудован|анализатор/i],
  ['Вакцины',/vacc|nobivac|purevax|felocell|rabisin|חיסון|вакцин/i],
  ['Тесты',/\btests?\b|test ?strip|\bsnap\b|\bfiv\b|felv|\bfip\b|\bfcv\b|\bfhv\b|parvo|giardi|probnp|\bbnp\b|3dx|4dx|בדיק|ערכת בדיקה|тест/i],
  ['Расходные материалы',/syring|needle|glove|catheter|gauze|tape|bandage|swab|tube|collar|מזרק|מחט|כפפ|קטטר|גזה|פלסטר|תחבוש|מבחנ|קולר|שקיות|כוסות|נייר/i],
  ['Мази и наружные',/oint|cream|gel\b|spray|shampoo|משחה|משחת|קרם|ג'ל|ספריי|שמפו|мазь|крем/i],
  ['Сиропы',/syrup|oral ?susp|oral ?solution|oil ?susp|propalin|סירופ|סוספנסיה|תרחיף|דרך הפה|сироп/i],
  ['Капли и жидкости',/drop|solution|ear|eye|טיפות|תמיסה|капл/i],
  ['Инъекции',/inj|vial|ampoule|\/ml|mg\/ml|זריק|אמפול|инъек/i],
  ['Таблетки и капсулы',/\btab|tablet|caps|chew|\bmg\b|טבל|כמוס|כדור|таб|капс/i],
];
const INJ_RE=/inj|ampoul|vial|זריק|אמפול|הזרק|инъек|ампул/i;
const guessGrp=it=>{const s=[it.name,it.name_he,it.name_en].filter(Boolean).join(' ');if(INJ_RE.test(s))return 'Инъекции';if(SUPPL_RE.test(s))return 'Добавки и витамины';const g=GUESS.find(([,re])=>re.test(s));return g?g[0]:null};
/* корм из списка: единица по весу в названии (мешок в кг, банка в г) */
const rowUnit=r=>{if(r.grp!=='Корма')return '';const m=String(r.en+' '+r.he).match(/(\d+(?:[.,]\d+)?)\s*(kg|кг|ק"ג|g\b|גרם|г\b)/i);return m?(/^(kg|кг|ק)/i.test(m[2])?'кг':'г'):''};
/* позиция с ценой, которая, судя по спискам и названию, — то же самое (часто дубль, добавленный из списка обхода) */
const nums=s=>(String(s||'').match(/\d+(?:[.,]\d+)?/g)||[]).map(x=>x.replace(',','.')).sort().join(' ');
const brand=s=>(String(s||'').toLowerCase().match(/[a-z]{3,}/)||[''])[0];
function priceTwin(it){
  const cands=new Set();
  ROUNDS.forEach(L=>L.secs.forEach(S=>S.rows.forEach(r=>{if(r.ns)return;const m=rowMatches(r);if(m.includes(it))m.forEach(x=>{if(x!==it)cands.add(x)})})));
  const priced=[...cands].filter(x=>x.sell_price!=null&&!isTier(x)&&nums(enOf(x)||heOf(x))===nums(enOf(it)||heOf(it)));
  if(priced.length===1)return priced[0];
  const b=brand(enOf(it)),n=nums(enOf(it));if(!b)return null;
  const byName=Object.values(items).filter(x=>x!==it&&x.sell_price!=null&&!isTier(x)&&brand(enOf(x))===b&&nums(enOf(x))===n);
  return byName.length===1?byName[0]:null;
}
const hasHe=s=>/[\u0590-\u05FF]/.test(s||''),hasLat=s=>/[A-Za-z]/.test(s||'');

function checkIssues(){
  const all=Object.values(items).filter(inStock),st=all;
  const S={dup:[],names:[],grp:[],units:[],price:[],sup:[],lists:[],miss:[],qty:[]};
  /* дубли: похожие названия и позиции, добавленные из списка обхода рядом с настоящими */
  findDupes().forEach(([a,b])=>S.dup.push({its:[a,b],txt:t('Похожие названия — возможно, одна и та же позиция'),fix:isAdmin?{l:t('Открыть дубли'),f:()=>{renderDupList();$('dupDlg').hidden=false}}:null}));
  const seen=new Set();
  ROUNDS.forEach(L=>L.secs.forEach(S2=>S2.rows.forEach(r=>{if(r.ns)return;const m=rowMatches(r);const k=m.map(i=>i.id).sort().join();
    if(m.length>1&&!seen.has(k)){seen.add(k);const main=mainOf(m);
      if(main)S.dup.push({its:m,txt:t('Добавлена из списка обхода, а на складе уже есть такая позиция'),fix:isAdmin?{l:t('Объединить'),f:async()=>{for(const it of m)if(it.id!==main.id&&items[it.id])await mergePair(main.id,it.id)}}:null});
      else S.lists.push({its:m,row:r,pick:true,txt:t('Строка списка «{n}» подходит к нескольким позициям склада. Отметьте галочкой ту, что это она (или несколько, если это один и тот же товар — они объединятся), и нажмите «Связать».',{n:r.he})});}
    if(!m.length)S.miss.push({its:[],row:r,txt:t('Строка списка «{n}» ({e}) не найдена на складе',{n:r.he,e:r.en}),fix:isAdmin?{l:t('Добавить на склад'),f:async()=>{const {error}=await sb.from('items').insert({name:r.he,name_he:r.he,name_en:r.en,grp:r.grp,unit:rowUnit(r),per_pack:1,qty:0,min_packs:0,updated_by:me});if(error)throw error}}:null});
  })));
  S.lists.sort((a,b)=>(b.pick?1:0)-(a.pick?1:0));
  /* названия */
  st.forEach(it=>{
    const he=heOf(it),en=enOf(it);
    if(!he&&!en)S.names.push({its:[it],txt:t('Нет ни ивритского, ни английского названия')});
    else if(!he)S.names.push({its:[it],txt:t('Нет названия на иврите'),fix:hasHe(it.name)?{l:t('Взять из основного названия'),f:()=>setField(it.id,{name_he:it.name})}:null});
    else if(!en)S.names.push({its:[it],txt:t('Нет названия на английском'),fix:hasLat(it.name)&&!hasHe(it.name)?{l:t('Взять из основного названия'),f:()=>setField(it.id,{name_en:it.name})}:null});
  });
  /* категории */
  st.forEach(it=>{const g=grpOf(it),gs=guessGrp(it);
    if(gs==='Добавки и витамины'&&g!==gs&&g!=='Корма'&&g!==FLEA)S.grp.push({its:[it],txt:t('Похоже на добавку, а стоит в «{g}»',{g:t(g)}),fix:{l:t('Перенести в «{g}»',{g:t(gs)}),f:()=>setField(it.id,{grp:gs})}});
    else if(g==='Прочее'&&gs)S.grp.push({its:[it],txt:t('Стоит в «Прочее», похоже на «{g}»',{g:t(gs)}),fix:{l:t('Перенести в «{g}»',{g:t(gs)}),f:()=>setField(it.id,{grp:gs})}});
    else if(g==='Прочее')S.grp.push({its:[it],txt:t('Стоит в «Прочее» — выберите категорию в карточке')});
  });
  /* единицы и остатки */
  all.forEach(it=>{
    {const w=bagW(it),q=+it.qty||0;if(w&&q>0){const n=q/w;if(Math.abs(n-Math.round(n))>0.02)S.qty.push({its:[it],txt:t('Остаток {q} {u} не делится на упаковки по {w} {u} — похоже, при вводе указали число упаковок',{q:fmtN(q),u:uL(it.unit),w:fmtN(w)}),fix:{l:t('Это {n} уп.',{n:fmtN(q)}),f:()=>move(it.id,r2(q*w-q),'adjust',t('Проверка данных'),t('Остаток был введён в упаковках'))}})}}
    if(it.qty<0)S.qty.push({its:[it],txt:t('Отрицательный остаток: {q}',{q:fmtN(it.qty)}),fix:{l:t('Поставить 0'),f:()=>move(it.id,-it.qty,'adjust',t('Проверка данных'),'')}});
    if(!UNIT_OK.includes(it.unit||''))S.units.push({its:[it],txt:t('Непонятная единица «{u}» — выберите в карточке: уп., шт, таб, капс, амп, флак., мл, г, кг',{u:it.unit})});
    if(it.per_pack>1&&isPkU(it.unit))S.units.push({its:[it],txt:t('В упаковке {n}, но единица тоже «уп.» — остаток показывается непонятно',{n:fmtN(it.per_pack)}),fix:{l:t('Единица → шт'),f:()=>setField(it.id,{unit:''})}});
    if(hasV2&&inStock(it)){const bs=batches.filter(b=>b.item_id===it.id&&+b.qty>0),sum=bs.reduce((a,b)=>a+ +b.qty,0);
      if(bs.length&&r2(sum-it.qty)!==0)S.qty.push({its:[it],txt:t('По партиям {b}, а остаток {q} — сроки годности могут считаться неточно',{b:fmtN(sum),q:fmtN(it.qty)})});}
  });
  /* мехирон */
  st.forEach(it=>{
    if(it.sell_price==null&&(it.qty>0||LISTED.has(it.id))){const tw=priceTwin(it);
      S.price.push({its:tw?[it,tw]:[it],txt:tw?t('Нет цены для пациента. Похоже, это та же позиция, что «{n}» — там цена {p} ₪',{n:nm(tw),p:fmtN(tw.sell_price)}):t('Есть на складе, но нет цены для пациента'),
        fix:tw&&isAdmin?{l:t('Объединить с «{n}» (цена сохранится)',{n:nm(tw)}),f:()=>mergePair(tw.id,it.id)}:null})}
    else if(it.sell_price!=null&&it.buy_price!=null&&+it.sell_price<+it.buy_price)S.price.push({its:[it],txt:t('Цена для пациента ₪{s} ниже закупки ₪{b}',{s:fmtM(it.sell_price),b:fmtM(it.buy_price)})});
    if(it.sell_unit!=null&&it.sell_price!=null&&it.per_pack>1&&+it.sell_unit*it.per_pack<+it.sell_price*0.5)S.price.push({its:[it],txt:t('Цена за штуку × {n} заметно меньше цены за упаковку — проверьте',{n:fmtN(it.per_pack)})});
  });
  /* поставщики */
  if(hasV2)st.filter(it=>!it.supplier&&(it.qty>0||it.min_packs>0)).forEach(it=>S.sup.push({its:[it],txt:t('Не указан поставщик — заказ попадёт в «Без поставщика»')}));
  return S;
}
const CHECK_SECS=[['dup','Дубли'],['miss','Есть в списках, нет на складе'],['lists','Списки инвентаризации'],['names','Названия'],['grp','Категории'],['units','Единицы'],['qty','Остатки и партии'],['price','Мехирон'],['sup','Поставщики']];
let checkOpen={},checkData=null,chkShowIgn=false,lbRow=null;
/* «Всё верно»: отклонённые подсказки больше не показываем (хранятся в этом браузере) */
const chkKey=(k,x)=>k+'|'+x.its.map(it=>it.id).sort().join(',')+'|'+x.txt;
let chkIgn=(()=>{try{return new Set(JSON.parse(localStorage.getItem('chkIgnore')||'[]'))}catch(_){return new Set()}})();
const chkSaveIgn=()=>{try{localStorage.setItem('chkIgnore',JSON.stringify([...chkIgn]))}catch(_){}if(typeof metaSave==='function')metaSave({__chkIgn:[...chkIgn]}).catch(e=>console.warn(e))};
function renderCheck(){
  if(typeof renderFixes==='function')renderFixes();
  const S=checkData=checkIssues();let nIgn=0;
  CHECK_SECS.forEach(([k])=>{S[k]=S[k].filter(x=>{const ig=chkIgn.has(chkKey(k,x));if(ig)nIgn++;return chkShowIgn?true:!ig})});
  const total=CHECK_SECS.reduce((a,[k])=>a+S[k].length,0);
  $('chkSum').innerHTML=total?CHECK_SECS.filter(([k])=>S[k].length).map(([k,l])=>`<button class="pill" data-chj="${k}">${esc(t(l))} · ${S[k].length}</button>`).join(''):`<span class="chip c-ok">${esc(t('Всё сходится'))}</span>`;
  if(nIgn)$('chkSum').innerHTML+=` <button class="astext small" data-chign>${esc(t(chkShowIgn?'Скрыть отклонённые ({n})':'Показать отклонённые ({n})',{n:nIgn}))}</button>`;
  $('chkBody').innerHTML=CHECK_SECS.filter(([k])=>S[k].length).map(([k,l])=>{
    const list=S[k],fixable=list.filter(x=>x.fix&&x.fix.f).length,open=checkOpen[k];
    return `<div class="card chksec" id="chk-${k}"><div class="chk-h"><b>${esc(t(l))}</b><span class="muted small">${list.length}</span>
      ${fixable>1&&k!=='lists'&&k!=='dup'&&!chkShowIgn?`<button class="${k==='miss'?'p':'s'}" data-chall="${k}">${esc(k==='miss'?t('Добавить все на склад ({n})',{n:fixable}):t('Исправить все ({n})',{n:fixable}))}</button>`:''}</div>${k==='miss'?`<p class="small muted" style="margin:0 0 6px">${esc(t('Эти позиции есть в списках обхода, но их нет на складе. Добавьте их — они появятся на складе, в мехироне и сводной таблице с остатком 0. Если какая-то из них уже есть на складе под другим названием, нажмите «Другая позиция…» и свяжите вместо добавления.'))}</p>`:''}
      ${list.slice(0,open?999:8).map((x,i)=>`<div class="chk-r">
        <div style="min-width:0;flex:1 1 280px">${x.pick?`<div class="small" style="margin-bottom:4px"><b>${esc(t('Строка списка'))}:</b> <span dir="auto">${esc(x.row.he)}</span> <span class="muted">· ${esc(x.row.en)}</span></div>`+x.its.map(it=>`<label class="chk" style="display:flex;gap:8px;align-items:center;margin:2px 0"><input type="checkbox" data-lbc value="${esc(it.id)}"> <span><span dir="auto">${esc(heOf(it)||it.name)}</span>${enOf(it)?` <span class="muted">· ${esc(enOf(it))}</span>`:''} <span class="muted small">(${qtyTxt(it,false)})</span></span></label>`).join(''):x.its.map(it=>`<button class="astext" data-open="${esc(it.id)}"><span dir="auto">${esc(heOf(it)||it.name)}</span>${enOf(it)?` <span class="muted">· ${esc(enOf(it))}</span>`:''}</button>`).join('<br>')||''}
          <div class="small ${x.fix?'amb':'muted'}">${esc(x.txt)}</div></div>
        <span class="chk-acts">${chkIgn.has(chkKey(k,x))?`<span class="chip">${esc(t('отклонено'))}</span><button class="s" data-chun="${k}:${i}">${esc(t('Вернуть'))}</button>`:`${x.pick&&isAdmin?`<button class="s pri" data-chbind="${k}:${i}">${esc(t('Связать'))}</button>`:''}${x.row&&isAdmin?`<button class="s" data-chpick="${k}:${i}">${esc(t('Другая позиция…'))}</button>`:''}${x.fix?`<button class="s" data-chf="${k}:${i}">${esc(x.fix.l)}</button>`:''}${k==='lists'||k==='miss'?'':`<button class="s" data-chok="${k}:${i}" title="${esc(t('Здесь всё правильно — убрать подсказку'))}">✓ ${esc(t('Всё верно'))}</button>`}`}</span></div>`).join('')}
      ${list.length>8?`<button class="astext" data-chmore="${k}">${esc(t(open?'Свернуть':'Показать все ({n})',{n:list.length}))}</button>`:''}</div>`}).join('');
}
$('chkBody').addEventListener('click',async e=>{
  const mg=e.target.closest('[data-chbind]');if(mg&&mg.closest('.chk-r').querySelectorAll('input[data-lbc]:checked').length>1){const [k,i]=mg.dataset.chbind.split(':'),x=checkData[k][+i];
    const picked=[...mg.closest('.chk-r').querySelectorAll('input[data-lbc]:checked')].map(c=>items[c.value]).filter(Boolean);
    if(picked.length<2){toast(t('Отметьте галочками минимум две позиции, которые — один и тот же товар'),{err:true});return}
    const score=it=>(it.qty>0?4:0)+(it.sell_price!=null?2:0)+(it.supplier?1:0)+(enOf(it)?1:0);
    const keep=picked.slice().sort((a,b)=>score(b)-score(a))[0];
    const drops=picked.filter(it=>it.id!==keep.id);
    openMerge(picked.map(it=>it.id),{force:true,prefer:keep.id,after:async keepId=>{await loadAll();await bindRow(x.row,keepId);renderCheck()}});return}
  const bd=e.target.closest('[data-chbind]');if(bd){const [k,i]=bd.dataset.chbind.split(':'),x=checkData[k][+i];const chs=[...bd.closest('.chk-r').querySelectorAll('input[data-lbc]:checked')];
    if(!chs.length){toast(t('Отметьте, какая позиция склада — это строка списка'),{err:true});return}
    const sel=chs[0];
    bd.disabled=true;try{await bindRow(x.row,sel.value);toast(t('Связано')+': '+x.row.he+' → '+nm(items[sel.value]));renderCheck()}catch(err){fail('Не удалось',err);bd.disabled=false}return}
  const pk=e.target.closest('[data-chpick]');if(pk){const [k,i]=pk.dataset.chpick.split(':'),x=checkData[k][+i];lbRow=x.row;openPick('','lbind',{});$('pickCode').textContent=t('Строка списка')+': '+x.row.he+' · '+x.row.en;$('pickQ').value=(String(x.row.en).match(/[A-Za-z]{3,}/)||[''])[0];$('pickQ').oninput();return}
  const ok=e.target.closest('[data-chok],[data-chun]');if(ok){const [k,i]=(ok.dataset.chok||ok.dataset.chun).split(':'),key=chkKey(k,checkData[k][+i]);
    if(ok.dataset.chok){chkIgn.add(key);chkSaveIgn();renderCheck();toast(t('Подсказка убрана'),{acts:[{label:t('Отменить'),fn:()=>{chkIgn.delete(key);chkSaveIgn();renderCheck()}}]})}
    else{chkIgn.delete(key);chkSaveIgn();renderCheck()}return}
  const m=e.target.closest('[data-chmore]');if(m){checkOpen[m.dataset.chmore]=!checkOpen[m.dataset.chmore];renderCheck();return}
  const f=e.target.closest('[data-chf]'),a=e.target.closest('[data-chall]');
  if(!f&&!a)return;
  const btn=f||a;btn.disabled=true;
  try{
    if(f){const [k,i]=f.dataset.chf.split(':');const x=checkData[k][+i];await x.fix.f();}
    else if(a.dataset.chall==='miss'){const rows=checkData.miss.filter(x=>x.row).map(x=>({name:x.row.he,name_he:x.row.he,name_en:x.row.en,grp:x.row.grp,unit:rowUnit(x.row),per_pack:1,qty:0,min_packs:0,updated_by:me}));
      if(!confirm(t('Добавить на склад {n} позиций из списков с остатком 0?',{n:rows.length})))throw Object.assign(new Error('cancel'),{cancel:1});
      for(let i=0;i<rows.length;i+=50){const {error}=await sb.from('items').insert(rows.slice(i,i+50));if(error)throw error}}
    else{for(const x of checkData[a.dataset.chall])if(x.fix&&x.fix.f)await x.fix.f();}
    await loadAll();toast(t('Исправлено'));
  }catch(err){if(!err.cancel)fail('Не удалось',err);btn.disabled=false}
  if(view==='check')renderCheck();
});
$('chkSum').addEventListener('click',e=>{if(e.target.closest('[data-chign]')){chkShowIgn=!chkShowIgn;renderCheck();return}const b=e.target.closest('[data-chj]');if(b){const el=$('chk-'+b.dataset.chj);if(el)el.scrollIntoView({behavior:'smooth',block:'start'})}});
