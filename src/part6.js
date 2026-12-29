/* ================= ОБХОДЫ ПО СПИСКАМ ================= */
const RX_NUM=n=>`(?:^|[^\\d.,])${n}(?![\\d]|[.,]\\d)`;
const rxCache={};
function rowRx(kw){
  if(rxCache[kw])return rxCache[kw];
  return rxCache[kw]=kw.split(' & ').map(p=>{const neg=p[0]==='!';const src=(neg?p.slice(1):p).replace(/@([\d.,\[\]]+)/g,(_,n)=>RX_NUM(n));return {neg,re:new RegExp(src,'i')}});
}
const itemText=it=>norm([it.name,it.name_he,it.name_en].join(' | '));
function rowMatches(r){
  const rx=rowRx(r.kw);
  return Object.values(items).filter(it=>{const s=itemText(it);return rx.every(p=>p.re.test(s)!==p.neg)});
}
let LISTED=new Set(),rndMatch={};
function calcListed(){
  LISTED=new Set();rndMatch={};
  ROUNDS.forEach(L=>L.secs.forEach(S=>S.rows.forEach(r=>{const m=rowMatches(r);rndMatch[L.id+'|'+S.id+'|'+r.en]=m;m.forEach(it=>LISTED.add(it.id))})));
}
const rKey=(L,S,r)=>L.id+'|'+S.id+'|'+r.en;
const rName=r=>lang==='he'?r.he:r.he;
let rnd=null,rndHist=null,rndHistErr=false,rndMissOpen=false,rndDone=null;
function loadRnd(){try{rnd=JSON.parse(localStorage.getItem('round')||'null')}catch(_){rnd=null}
  /* один раз подставить отметки обхода 29.12.2026, сделанного до появления черновиков */
  try{for(const r of RECOVER){const fk='rec:'+r.started_at;if(localStorage.getItem(fk)||String(me||'').toLowerCase()!==r.by_email)continue;
    if(rnd&&rnd.kind!==r.kind)continue;
    if(!rnd)rnd={kind:r.kind,started:r.started_at,marks:{}};
    Object.entries(r.marks).forEach(([k,v])=>{const c=rnd.marks[k];if(!c||(!c.m&&(c.v==null||c.v==='')))rnd.marks[k]={...v}});
    localStorage.setItem(fk,'1');saveRnd()}}catch(_){}
}
function saveRnd(){try{rnd?localStorage.setItem('round',JSON.stringify(rnd)):localStorage.removeItem('round')}catch(_){}}
const curList=()=>rnd&&ROUNDS.find(L=>L.id===rnd.kind);
function missingRows(){
  const seen=new Set(),out=[];
  ROUNDS.forEach(L=>L.secs.forEach(S=>S.rows.forEach(r=>{if(r.ns||seen.has(r.en))return;seen.add(r.en);if(!(rndMatch[rKey(L,S,r)]||[]).length)out.push(r)})));
  return out;
}
/* обход 29.12.2026, сохранённый до создания таблицы истории — превращается в черновик */
const RECOVER=[{kind:'w',title:'Раз в неделю',started_at:'2026-12-29T12:25:00Z',by_email:'noshapiro4@gmail.com',marks:(()=>{const m={},a=(s,en,mk,v)=>m['w|'+s+'|'+en]={m:mk,...(v!=null?{v:String(v)}:{})};
  a('vac','Cat vaccines','ok');a('vac','Dog vaccines','ok');a('vac','Rabies vaccine','low');
  a('food',"Hill's c/d cat 3 kg",'ok',2);a('food',"Hill's c/d dog 4 kg",'ok',4);a('food','Royal Canin Early Renal 4 kg','ok',4);
  a('food','Royal Canin Gastrointestinal cat 2 kg','ok',4);a('food','Royal Canin Gastrointestinal cat 4 kg','low',0);
  a('food','Royal Canin Gastrointestinal Fibre Response 2 kg','ok',5);a('food','Royal Canin Gastrointestinal Low Fat','ok');a('food','Royal Canin Hypoallergenic','ok');
  a('food','Royal Canin Neutered 3.5 kg','ok',6);a('food','Royal Canin Recovery','low',13);a('food','Royal Canin Renal Select 2 kg','ok',4);
  a('food','Royal Canin Sensitivity Control','ok');a('food','Royal Canin Urinary 3.5 kg','low',1);a('food',"Hill's z/d dog 1 kg",'ok',4);
  a('food','Royal Canin Gastrointestinal (cans)','ok');a('food','Royal Canin Renal pouches','ok');a('food','Royal Canin Gastrointestinal pouches','ok');a('food','Royal Canin Urinary pouches','ok');
  return m})()}];
let rndDrafts=[];
const pendGet=()=>{try{return JSON.parse(localStorage.getItem('pendRounds')||'[]')}catch(_){return[]}};
const pendSet=a=>{try{a.length?localStorage.setItem('pendRounds',JSON.stringify(a)):localStorage.removeItem('pendRounds')}catch(_){}};
async function loadRndHist(){
  const {data,error}=await sb.from('count_rounds').select('id,kind,title,done_at,started_at,by_email,stats,status,marks').order('done_at',{ascending:false}).limit(80);
  rndHistErr=!!error;const all=error?[]:data||[];
  if(!error){
    let p=pendGet();for(const r of p.slice()){const {error:e}=await sb.from('count_rounds').insert(r);if(!e){p=p.filter(x=>x!==r);all.unshift(r)}}pendSet(p);
  }
  rndHist=all.filter(x=>x.status!=='draft');rndDrafts=all.filter(x=>x.status==='draft');
  if(view==='count'&&!rnd)renderRndBox();
}
const _renderCountBase=renderCount;
renderCount=function(){
  loadRnd();
  if(!Object.keys(rndMatch).length&&Object.keys(items).length)calcListed();
  $('cNormal').hidden=!!rnd;$('rndView').hidden=!rnd;
  if(rnd){renderRound();return}
  renderRndBox();_renderCountBase();
  if(rndHist==null)loadRndHist();
};
function renderRndBox(){
  const miss=isAdmin?missingRows():[];
  const hist=(rndHist||[]);
  $('rndBox').innerHTML=`<div class="card rbox">
    <div class="rb-h"><div><b style="font-size:17px">${esc(t('Начать инвентаризацию'))}</b><div class="muted small">${esc(t('Обход по списку: отметьте ✓ или ↓, количество — по желанию'))}</div></div></div>
    <div class="rb-btns">${ROUNDS.map(L=>`<button class="rb-go" data-rgo="${L.id}"><b>${esc(t(L.t))}</b><span class="muted small">${esc(t('{n} позиций',{n:L.secs.reduce((a,S)=>a+S.rows.length,0)}))}${(()=>{const h=hist.find(x=>x.kind===L.id);return h?' · '+esc(t('последний'))+' '+fmtD(String(h.done_at).slice(0,10)):''})()}</span></button>`).join('')}</div>
    ${rndDrafts.length?`<div class="rb-dr">${rndDrafts.map(d=>{const L=ROUNDS.find(x=>x.id===d.kind),tot=L?L.secs.reduce((a,S)=>a+S.rows.length,0):0,n=Object.values(d.marks||{}).filter(f=>f.m||(f.v!=null&&f.v!=='')).length;
      return `<div class="rb-hr"><span style="flex:1 1 220px"><b>${esc(t('Не завершён'))}: ${esc(t(d.title||''))}</b><span class="muted small"> · ${esc(t('начат'))} ${esc(fmtD(String(d.started_at||d.done_at).slice(0,10)))} · ${esc(t('Отмечено {a} из {b}',{a:n,b:tot}))}${d.by_email?' · '+esc(d.by_email):''}</span></span><button class="p" data-rres="${esc(d.id)}">${esc(t('Продолжить'))}</button></div>`}).join('')}</div>`:''}
    ${miss.length?`<div class="rb-miss"><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><span style="flex:1 1 220px">${esc(t('В списках {n} позиций, которых нет на складе',{n:miss.length}))}</span><button class="s" data-rmiss>${esc(t(rndMissOpen?'Скрыть':'Посмотреть и добавить'))}</button></div>
      ${rndMissOpen?`<div class="rb-ml">${miss.map(r=>`<label><input type="checkbox" checked data-mi="${esc(r.en)}"> <span dir="auto">${esc(r.he)}</span> <span class="muted">· ${esc(r.en)} · ${esc(t(r.grp))}</span></label>`).join('')}</div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:10px"><button class="p" data-raddm>${esc(t('Добавить в склад с остатком 0'))}</button></div>`:''}</div>`:''}
    ${hist.length?`<details class="rb-hist"><summary>${esc(t('История обходов'))} (${hist.length})</summary>${hist.map(h=>`<div class="rb-hr"><span style="flex:1 1 200px"><b>${esc(t(h.title||''))}</b> · ${esc(fmtD(String(h.done_at).slice(0,10)))} ${esc(String(h.done_at).slice(11,16))}<span class="muted small"> · ${esc(h.by_email||'')} · ✓ ${h.stats?.ok||0} · ↓ ${h.stats?.low||0}</span></span><button class="s" data-rpr="${esc(h.id)}">${esc(t('PDF / печать'))}</button></div>`).join('')}</details>`:''}
    ${rndHistErr&&isAdmin?`<div class="muted small" style="padding:0 16px 14px">${esc(t('Чтобы обходы сохранялись с датой, нужно один раз обновить базу (SQL в репозитории: db/update-v3.sql).'))}</div>`:''}
  </div>`;
}
$('rndBox').onclick=async e=>{
  const g=e.target.closest('[data-rgo]');
  if(g){rnd={kind:g.dataset.rgo,started:new Date().toISOString(),marks:{}};saveRnd();renderCount();window.scrollTo(0,0);return}
  const rs=e.target.closest('[data-rres]');
  if(rs){const d=rndDrafts.find(x=>x.id===rs.dataset.rres);if(!d)return;rnd={kind:d.kind,started:d.started_at||d.done_at,marks:d.marks||{},draftId:d.id};saveRnd();renderCount();window.scrollTo(0,0);return}
  if(e.target.closest('[data-rmiss]')){rndMissOpen=!rndMissOpen;renderRndBox();return}
  const p=e.target.closest('[data-rpr]');if(p){printRound(p.dataset.rpr);return}
  if(e.target.closest('[data-raddm]')){
    const pick=[...$('rndBox').querySelectorAll('[data-mi]:checked')].map(x=>x.dataset.mi);
    const rows=missingRows().filter(r=>pick.includes(r.en));if(!rows.length)return;
    const b=e.target.closest('[data-raddm]');b.disabled=true;
    const ins=rows.map(r=>({name:r.he,name_he:r.he,name_en:r.en,grp:r.grp,unit:'',per_pack:1,qty:0,min_packs:0,updated_by:me}));
    const {data,error}=await sb.from('items').insert(ins).select('id');
    if(error){fail('Не удалось сохранить',error);b.disabled=false;return}
    rndMissOpen=false;toast(t('Добавлено на склад: {n}',{n:rows.length}),{acts:[{label:t('Отменить'),fn:async()=>{await sb.from('items').delete().in('id',(data||[]).map(x=>x.id));await loadAll()}}]});
    await loadAll();
  }
};
/* ---- сам обход ---- */
/* единица счёта в строке обхода: упаковки (pk) или штуки (ампулы, таблетки…) */
function rowInfo(L,S,r,f){
  f=f||{};const m=rndMatch[rKey(L,S,r)]||[];
  const one=m.length===1&&!r.ns?m[0]:null;
  const piece=one?uL(one.unit):t('шт');
  const pk=f.pk!=null?!!f.pk:!!(one&&one.per_pack>1);
  const unit=pk?PK():piece;
  const base={one,pk,unit,alt:pk?piece:PK()};
  if(!m.length)return {...base,txt:t(r.ns?'общая строка':'нет на складе'),cls:r.ns?'muted':'amb'};
  if(one)return {...base,txt:t('в системе')+' '+qtyTxt(one,false),cls:'muted'};
  return {...base,txt:t('в системе: {n} поз.',{n:m.length})+' · '+m.slice(0,3).map(nm).join(', ')+(m.length>3?'…':''),cls:'muted'};
}
/* сколько штук на складе получится из введённого: null — нельзя пересчитать однозначно */
function rowPieces(inf,v){const it=inf.one;if(!it||v==null)return null;if(!inf.pk)return v;return it.per_pack>1?v*it.per_pack:null}
const rndHide=()=>{try{return localStorage.getItem('rndHide')==='1'}catch(_){return false}};
function renderRound(){
  const L=curList();if(!L){rnd=null;saveRnd();renderCount();return}
  let total=0,done=0,low=0;
  const html=L.secs.map(S=>`<div class="rsec"><h3>${esc(t(S.t))} <span class="cnt">${S.rows.length}</span></h3>${S.rows.map(r=>{
    total++;const k=rKey(L,S,r),f=rnd.marks[k]||{},inf=rowInfo(L,S,r,f);if(f.m||f.v)done++;if(f.m==='low')low++;
    return `<div class="crow ${f.m==='low'?'mlow':f.m==='ok'?'same':''}" data-rk="${esc(k)}">
      <div class="nm"><b dir="auto" style="display:block;text-align:${lang==='he'?'right':'left'}">${esc(r.he)}</b><span class="small ${inf.cls==='amb'?'amb':'muted'}">${esc(lang==='he'?'':r.ru+' · ')}${esc(inf.txt)}</span></div>
      <div class="nmen" dir="ltr">${esc(r.en)}</div>
      <div class="mk"><button type="button" class="mk-ok" data-rm="ok" aria-pressed="${f.m==='ok'}" aria-label="${esc(t('Есть достаточно'))}">✓</button><button type="button" class="mk-low" data-rm="low" aria-pressed="${f.m==='low'}" aria-label="${esc(t('Заканчивается'))}">↓</button></div>
      <input data-rv type="number" min="0" step="any" inputmode="decimal" value="${esc(f.v??'')}" placeholder="—" aria-label="${esc(t('Количество'))}">
      <button type="button" class="unit" data-ru title="${esc(t('Нажмите, чтобы считать в: {u}',{u:inf.alt}))}">${esc(inf.unit)} ⇄</button>
    </div>`}).join('')}</div>`).join('');
  $('rndView').classList.toggle('hidedone',rndHide());
  $('rndView').innerHTML=`<div class="rhead"><div><b style="font-size:18px">${esc(t(L.t))}</b><div class="muted small">${esc(t('Начат'))} ${fmtD(rnd.started.slice(0,10))} ${new Date(rnd.started).toTimeString().slice(0,5)}</div></div><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="s" data-rcancel>${esc(t(rnd.draftId?'Выйти без сохранения':'Отменить обход'))}</button></div></div>
    <div><div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap"><b id="rProg">${esc(t('Отмечено {a} из {b}',{a:done,b:total}))}</b><button type="button" class="pill" data-rhide aria-pressed="${rndHide()}">${esc(t(rndHide()?'Показать отмеченные':'Скрыть отмеченные'))}</button></div><div class="prog" style="margin-top:6px"><i id="rBar" style="width:${total?done/total*100:0}%"></i></div></div>
    <div class="rlist">${html}</div>
    <div class="sticky"><span class="muted" id="rSum" style="flex:1 1 200px">${esc(low?t('{n} заканчивается → в список к заказу',{n:low}):t('Отметьте ✓ или ↓ или впишите, сколько лежит на полке'))}</span><div class="rbtns"><button data-rdraft class="rdraft"><b>${esc(t('Сохранить'))}</b><span>${esc(t('Продолжить позже'))}</span></button><button class="p" data-rsave>${esc(t('Завершить'))}</button></div></div>`;
}
function rndUpd(){
  const L=curList();let total=0,done=0,low=0;
  L.secs.forEach(S=>S.rows.forEach(r=>{total++;const f=rnd.marks[rKey(L,S,r)]||{};if(f.m||f.v)done++;if(f.m==='low')low++}));
  $('rProg').textContent=t('Отмечено {a} из {b}',{a:done,b:total});$('rBar').style.width=(total?done/total*100:0)+'%';
  $('rSum').textContent=low?t('{n} заканчивается → в список к заказу',{n:low}):t('Отметьте ✓ или ↓ или впишите, сколько лежит на полке');
}
$('rndView').addEventListener('click',async e=>{
  if(e.target.closest('[data-rcancel]')){if(!confirm(t(rnd.draftId?'Выйти? Изменения после последнего сохранения пропадут.':'Отменить обход? Отметки не сохранятся.')))return;rnd=null;saveRnd();renderCount();return}
  if(e.target.closest('[data-rdraft]')){saveDraft(e.target.closest('[data-rdraft]'));return}
  if(e.target.closest('[data-rsave]')){finishRound(e.target.closest('[data-rsave]'));return}
  const u=e.target.closest('[data-ru]');
  if(u){const k=u.closest('[data-rk]').dataset.rk,f=rnd.marks[k]||{},[lid,sid,...en]=k.split('|');const L=curList(),S=L.secs.find(x=>x.id===sid),r=S.rows.find(x=>x.en===en.join('|'));
    f.pk=!rowInfo(L,S,r,f).pk;rnd.marks[k]=f;saveRnd();u.textContent=rowInfo(L,S,r,f).unit+' ⇄';u.title=t('Нажмите, чтобы считать в: {u}',{u:rowInfo(L,S,r,f).alt});return}
  const hb=e.target.closest('[data-rhide]');
  if(hb){const on=!rndHide();try{localStorage.setItem('rndHide',on?'1':'0')}catch(_){}hb.setAttribute('aria-pressed',on);hb.textContent=t(on?'Показать отмеченные':'Скрыть отмеченные');$('rndView').classList.toggle('hidedone',on);return}
  const b=e.target.closest('[data-rm]');if(!b)return;
  const row=b.closest('[data-rk]'),k=row.dataset.rk,f=rnd.marks[k]||{};
  row.classList.add('keep');setTimeout(()=>row.classList.remove('keep'),900);
  f.m=f.m===b.dataset.rm?'':b.dataset.rm;rnd.marks[k]=f;saveRnd();
  row.className='crow keep '+(f.m==='low'?'mlow':f.m==='ok'?'same':'');
  row.querySelectorAll('[data-rm]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.rm===f.m));rndUpd();
});
$('rndView').addEventListener('input',e=>{if(!e.target.hasAttribute('data-rv'))return;const k=e.target.closest('[data-rk]').dataset.rk;const f=rnd.marks[k]||{};f.v=e.target.value;rnd.marks[k]=f;saveRnd();rndUpd()});
async function saveDraft(btn){
  const L=curList();btn.disabled=true;
  const rec={kind:L.id,title:L.t,status:'draft',started_at:rnd.started,done_at:new Date().toISOString(),by_email:me,marks:rnd.marks,rows:[],stats:{}};
  const q=rnd.draftId?sb.from('count_rounds').update(rec).eq('id',rnd.draftId):sb.from('count_rounds').insert(rec).select('id').single();
  const {error}=await q;
  if(error){btn.disabled=false;console.error('count_rounds',error);toast(t('Не удалось сохранить на сервере. Отметки остаются на этом телефоне.')+' ['+[error.code,error.message,error.details,error.hint].filter(Boolean).join(' · ')+']',{err:true,ms:15000});return}
  rnd=null;saveRnd();rndHist=null;toast(t('Сохранено. Продолжить можно в любой момент — кнопка «Продолжить».'));renderCount();window.scrollTo(0,0);
}
async function finishRound(btn){
  const L=curList();const rows=[];let ok=0,low=0,cnt=0;const ch=[],ord=[];
  L.secs.forEach(S=>S.rows.forEach(r=>{
    const k=rKey(L,S,r),f=rnd.marks[k]||{},inf=rowInfo(L,S,r,f),v=f.v===''||f.v==null?null:num(f.v);
    if(f.m==='ok')ok++;if(f.m==='low')low++;if(v!=null)cnt++;
    rows.push({s:S.t,he:r.he,en:r.en,ru:r.ru,m:f.m||'',v,u:inf.unit,ids:(rndMatch[k]||[]).map(it=>it.id)});
    const q=rowPieces(inf,v);if(q!=null){const d=r2(q-inf.one.qty);if(d)ch.push({id:inf.one.id,delta:d})}
    if(inf.one&&f.m==='low')ord.push(inf.one);
  }));
  const marked=rows.filter(x=>x.m||x.v!=null).length;
  if(!marked){toast(t('Ничего не отмечено'));return}
  if(marked<rows.length&&!confirm(t('Отмечено {a} из {b}. Завершить обход?',{a:marked,b:rows.length})))return;
  btn.disabled=true;
  const rec={kind:L.id,title:L.t,status:'done',started_at:rnd.started,done_at:new Date().toISOString(),by_email:me,rows,marks:{},stats:{ok,low,cnt,total:rows.length,changed:ch.length}};
  try{
    for(const c of ch)await move(c.id,c.delta,'count','',t('Инвентаризация')+': '+t(L.t));
    if(hasV2)for(const it of ord){try{await setField(it.id,{order_qty:suggest(it)})}catch(_){}}
    if(hasV2)await sb.from('movements').insert({kind:'count',item_name:'',note:t(L.t)+' · ✓ '+ok+' · ↓ '+low+(ch.length?' · '+t('{n} расхождений',{n:ch.length}):''),by_email:me,delta:0});
    const {data,error}=rnd.draftId?await sb.from('count_rounds').update(rec).eq('id',rnd.draftId).then(r=>({...r,data:{id:rnd.draftId}})):await sb.from('count_rounds').insert(rec).select('id').single();
    if(error)pendSet([...pendGet(),rec]);
    rndDone={...rec,id:data&&data.id};
    rnd=null;saveRnd();rndHist=null;
    toast(error?t('Обход завершён. В историю он попадёт сам, как только база будет обновлена'):t('Обход сохранён'),{err:!!error,acts:[{label:t('PDF / печать'),fn:()=>printRound(null,rndDone)}]});
    await loadAll();
  }catch(e){fail('Не удалось сохранить',e);btn.disabled=false}
}
async function printRound(id,rec){
  const w=window.open('','_blank');if(!w){toast(t('Разрешите всплывающие окна для печати'),{err:true});return}
  w.document.write('<p style="font:16px sans-serif;padding:20px">…</p>');
  if(!rec){const {data,error}=await sb.from('count_rounds').select('*').eq('id',id).single();if(error){w.close();fail('Не удалось',error);return}rec=data}
  const mk=m=>m==='ok'?'<span style="color:#1f9d55;font-weight:800">✓</span>':m==='low'?'<span style="color:#d93636;font-weight:800">↓</span>':'';
  let sec='',body='';
  (rec.rows||[]).forEach(r=>{if(r.s!==sec){sec=r.s;body+=`<tr class="sh"><td colspan="5">${esc(t(sec))}</td></tr>`}
    body+=`<tr class="${r.m==='low'?'low':''}"><td dir="auto">${esc(r.he)}</td><td>${esc(r.en)}</td><td class="c">${mk(r.m)}</td><td class="c">${r.v!=null?esc(fmtN(r.v)+' '+(r.u||'')):''}</td><td></td></tr>`});
  const d=new Date(rec.done_at),st=rec.stats||{};
  w.document.open();w.document.write(`<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><title>${esc(t(rec.title||''))} ${fmtD(rec.done_at.slice(0,10))}</title><style>
  body{font:12px/1.35 -apple-system,Segoe UI,Arial,sans-serif;color:#1a1530;margin:24px}h1{font-size:20px;margin:0 0 4px}.m{color:#666;margin-bottom:14px}
  table{width:100%;border-collapse:collapse}th,td{border:1px solid #ddd;padding:4px 6px;vertical-align:top}th{background:#f4f2f8;text-align:start}
  td.c{text-align:center;width:52px;font-size:14px}.sh td{background:#ece8f6;font-weight:700}tr.low td{background:#fdecec}
  @media print{body{margin:10mm}button{display:none}tr{page-break-inside:avoid}}
  button{font:600 14px sans-serif;padding:8px 16px;border-radius:10px;border:0;background:#6d28d9;color:#fff;margin-bottom:12px}</style></head><body>
  <button onclick="print()">${esc(t('Печать / сохранить в PDF'))}</button>
  <h1>${esc(t('Инвентаризация'))}: ${esc(t(rec.title||''))}</h1>
  <div class="m">${fmtD(rec.done_at.slice(0,10))} ${d.toTimeString().slice(0,5)} · ${esc(rec.by_email||'')} · ✓ ${st.ok||0} · ↓ ${st.low||0} · ${esc(t('Отмечено {a} из {b}',{a:(rec.rows||[]).filter(r=>r.m||r.v!=null).length,b:(rec.rows||[]).length}))}</div>
  <table><thead><tr><th>${esc(t('Название (иврит)'))}</th><th>${esc(t('Название (English)'))}</th><th>✓ / ↓</th><th>${esc(t('Количество'))}</th><th>${esc(t('Примечание'))}</th></tr></thead><tbody>${body}</tbody></table>
  <script>setTimeout(()=>print(),400)<\/script></body></html>`);
  w.document.close();
}
