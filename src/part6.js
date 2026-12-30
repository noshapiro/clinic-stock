/* ================= ОБХОДЫ ПО СПИСКАМ ================= */
const RX_NUM=n=>`(?:^|[^\\d.,])${n}(?![\\d]|[.,]\\d)`;
const rxCache={};
function rowRx(kw){
  if(rxCache[kw])return rxCache[kw];
  return rxCache[kw]=kw.split(' & ').map(p=>{const neg=p[0]==='!';const src=(neg?p.slice(1):p).replace(/@([\d.,\[\]]+)/g,(_,n)=>RX_NUM(n));return {neg,re:new RegExp(src,'i')}});
}
const itemText=it=>it._txt||(it._txt=norm([it.name,it.name_he,it.name_en].join(' | ')));
/* позиция, которую приложение само добавило из списка обхода (кнопка «добавить недостающие») */
const LIST_KEYS=new Set();ROUNDS.forEach(L=>L.secs.forEach(S=>S.rows.forEach(r=>LIST_KEYS.add(r.he+'|'+r.en))));
const fromList=it=>it.name===it.name_he&&LIST_KEYS.has((it.name_he||'')+'|'+(it.name_en||''));
/* привязки строк списков к позициям склада (общие для всех, хранятся в count_rounds kind='bind') */
let BINDS={},bindRowId=null;
/* исходные списки + правки пользователя (убранные/добавленные строки хранятся в базе) */
const ROUNDS0=JSON.parse(JSON.stringify(ROUNDS));
function applyListEdits(){
  const hid=new Set(BINDS.__hiddenRows||[]),lh=new Set(BINDS.__listHide||[]),add=BINDS.__listAdd||[];
  ROUNDS.forEach((L,li)=>L.secs.forEach((S,si)=>{const S0=ROUNDS0[li].secs[si];
    S.rows=S0.rows.filter(r=>!hid.has(bKey(r))&&!lh.has(L.id+'|'+S.id+'|'+bKey(r))).concat(add.filter(a=>a.l===L.id&&a.s===S.id).map(a=>a.r));
  }));
}
const bKey=r=>r.he+'|'+r.en;
const boundOf=r=>{const id=BINDS[bKey(r)];return id&&items[id]?items[id]:null};
async function loadBinds(){
  const {data,error}=await sb.from('count_rounds').select('id,marks,kind').eq('kind','bind').limit(1);if(error)return;
  const r=(data||[])[0];bindRowId=r?r.id:null;BINDS=r&&r.marks||{};
  /* отклонённые подсказки — общие для всех устройств */
  PROF=BINDS.__prof||{};if(typeof loadMyProfile==='function'&&me)setTimeout(()=>loadMyProfile().catch(()=>{}),0);
  TIERS=new Set(BINDS.__tiers||[]);NOSELL=new Set(BINDS.__noSell||[]);
  try{(BINDS.__notDup||[]).forEach(k=>notDup.add(k));if(notDup.size>(BINDS.__notDup||[]).length&&isAdmin)metaSave({__notDup:[...notDup]}).catch(()=>{})}catch(_){}
  /* строки списков, убранные вместе с позицией («Удалить отовсюду») */
  applyListEdits();
  try{(BINDS.__chkIgn||[]).forEach(k=>chkIgn.add(k));(BINDS.__fxRej||[]).forEach(k=>fxRej.add(k));
    if(chkIgn.size>(BINDS.__chkIgn||[]).length||fxRej.size>(BINDS.__fxRej||[]).length)metaSave({__chkIgn:[...chkIgn],__fxRej:[...fxRej]}).catch(()=>{})}catch(_){}
}
async function metaSave(patch){
  const next={...BINDS,...patch};
  if(bindRowId){const {error}=await sb.from('count_rounds').update({marks:next}).eq('id',bindRowId);if(error)throw error}
  else{const now=new Date().toISOString();const {data,error}=await sb.from('count_rounds').insert({kind:'bind',title:'Привязки строк списков',status:'meta',marks:next,by_email:me,done_at:now,started_at:now,rows:[],stats:{}}).select('id');if(error)throw error;bindRowId=data&&data[0]?data[0].id:null}
  BINDS=next;bumpGen();
}
async function bindRow(r,id){
  const next={...BINDS,[bKey(r)]:id};
  if(bindRowId){const {error}=await sb.from('count_rounds').update({marks:next}).eq('id',bindRowId);if(error)throw error}
  else{const now=new Date().toISOString();const {data,error}=await sb.from('count_rounds').insert({kind:'bind',title:'Привязки строк списков',status:'meta',marks:next,by_email:me,done_at:now,started_at:now,rows:[],stats:{}}).select('id');if(error)throw error;bindRowId=data&&data[0]?data[0].id:null}
  BINDS=next;bumpGen();calcListed();
}
let rmGen=-1,rmCache=new Map();
function rowMatches(r){
  if(rmGen!==GEN){rmGen=GEN;rmCache=new Map()}
  const ck=r.he+'|'+r.en+'|'+r.kw;if(rmCache.has(ck))return rmCache.get(ck);
  const res=rowMatches0(r);rmCache.set(ck,res);return res;
}
function rowMatches0(r){
  const b=boundOf(r);if(b)return [b];
  const rx=rowRx(r.kw);
  const m=Object.values(items).filter(it=>!isTier(it)).filter(it=>{const s=itemText(it);return rx.every(p=>p.re.test(s)!==p.neg)});
  if(m.length>1){const orig=m.filter(it=>!fromList(it));if(orig.length===1)return [orig[0],...m.filter(it=>it!==orig[0])]}
  return m;
}
const mainOf=m=>m.length===1||(m.length>1&&!fromList(m[0])&&m.slice(1).every(fromList))?m[0]:null;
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
  rndHist=all.filter(x=>x.status!=='draft'&&x.kind!=='bind');rndDrafts=all.filter(x=>x.status==='draft'&&x.kind!=='bind');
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
    <div class="rb-h"><div><b style="font-size:17px">${esc(t('Начать инвентаризацию'))}</b><div class="muted small">${esc(t('Обход по списку: отметьте ✓ или ↓, количество — по желанию'))}</div></div>${isAdmin?`<button class="s" data-ledit>✎ ${esc(t('Редактировать списки'))}</button>`:''}</div>
    <div class="rb-btns">${ROUNDS.map(L=>`<button class="rb-go" data-rgo="${L.id}"><b>${esc(t(L.t))}</b><span class="muted small">${esc(t('{n} позиций',{n:L.secs.reduce((a,S)=>a+S.rows.length,0)}))}${(()=>{const h=hist.find(x=>x.kind===L.id);return h?' · '+esc(t('последний'))+' '+fmtD(String(h.done_at).slice(0,10)):''})()}</span></button>`).join('')}</div>
    ${rndDrafts.length?`<div class="rb-dr">${rndDrafts.map(d=>{const L=ROUNDS.find(x=>x.id===d.kind),tot=L?L.secs.reduce((a,S)=>a+S.rows.length,0):0,n=Object.values(d.marks||{}).filter(f=>f.m||(f.v!=null&&f.v!=='')).length;
      return `<div class="rb-hr"><span style="flex:1 1 220px"><b>${esc(t('Не завершён'))}: ${esc(t(d.title||''))}</b><span class="muted small"> · ${esc(t('начат'))} ${esc(fmtD(String(d.started_at||d.done_at).slice(0,10)))} · ${esc(t('Отмечено {a} из {b}',{a:n,b:tot}))}${d.by_email?' · '+esc(d.by_email):''}</span></span><button class="p" data-rres="${esc(d.id)}">${esc(t('Продолжить'))}</button></div>`}).join('')}</div>`:''}
    ${miss.length?`<div class="rb-miss"><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><span style="flex:1 1 220px">${esc(t('В списках {n} позиций, которых нет на складе',{n:miss.length}))}</span><button class="s" data-rmiss>${esc(t(rndMissOpen?'Скрыть':'Посмотреть и добавить'))}</button></div>
      ${rndMissOpen?`<div class="rb-ml">${miss.map(r=>`<label><input type="checkbox" checked data-mi="${esc(r.en)}"> <span dir="auto">${esc(r.he)}</span> <span class="muted">· ${esc(r.en)} · ${esc(t(r.grp))}</span></label>`).join('')}</div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:10px"><button class="p" data-raddm>${esc(t('Добавить в склад с остатком 0'))}</button></div>`:''}</div>`:''}
    ${hist.length?`<details class="rb-hist"><summary>${esc(t('История обходов'))} (${hist.length})</summary>${hist.map(h=>`<div class="rb-hr"><span style="flex:1 1 200px"><b>${esc(t(h.title||''))}</b> · ${esc(fmtD(String(h.done_at).slice(0,10)))} ${esc(String(h.done_at).slice(11,16))}<span class="muted small"> · ${esc(h.by_email||'')} · ✓ ${h.stats?.ok||0} · ↓ ${h.stats?.low||0}</span></span><button class="s" data-rrec="${esc(h.id)}">${esc(t('Обновить склад'))}</button><button class="s" data-rpr="${esc(h.id)}">${esc(t('PDF / печать'))}</button></div>`).join('')}</details>`:''}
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
  const rc=e.target.closest('[data-rrec]');if(rc){openRecon(rc.dataset.rrec);return}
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
  const one=!r.ns?mainOf(m):null;
  const piece=one?uL(one.unit):t('шт');
  const pk=f.pk!=null?!!f.pk:!!(one&&one.per_pack>1);
  const unit=pk?PK():piece;
  const base={one,pk,unit,alt:pk?piece:PK()};
  if(!m.length)return {...base,txt:t(r.ns?'общая строка':'нет на складе'),cls:r.ns?'muted':'amb'};
  if(one)return {...base,txt:t('в системе')+' '+qtyTxt(one,false)+(m.length>1?' · '+t('есть дубль'):''),cls:'muted'};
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
      <div class="nm"><b dir="auto" style="display:block;text-align:${lang==='he'?'right':'left'}">${esc(boundOf(r)?heOf(boundOf(r))||r.he:r.he)}</b><span class="small ${inf.cls==='amb'?'amb':'muted'}">${esc(lang==='he'?'':r.ru+' · ')}${esc(inf.txt)}</span></div>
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
    lastRound={title:rec.title,kind:rec.kind,done_at:rec.done_at};
    const {data,error}=rnd.draftId?await sb.from('count_rounds').update(rec).eq('id',rnd.draftId).then(r=>({...r,data:{id:rnd.draftId}})):await sb.from('count_rounds').insert(rec).select('id').single();
    if(error)pendSet([...pendGet(),rec]);
    rndDone={...rec,id:data&&data.id};
    rnd=null;saveRnd();rndHist=null;
    if(!error&&data&&data.id)setTimeout(()=>openRecon(data.id),600);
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

/* ================= СВЕРКА ЗАВЕРШЁННОГО ОБХОДА СО СКЛАДОМ ================= */
let recRec=null,recAll=false;
const rowDef=r=>{for(const L of ROUNDS)for(const S of L.secs)for(const x of S.rows)if(x.en===r.en&&x.he===r.he)return x;return null};
const isPkU=u=>['уп.','уп','אר׳',"אר'"].includes(String(u||'').trim());
/* сколько записать на склад: упаковки → штуки; мешки корма → кг/г по весу из названия */
const WEIGHT_RE=/(\d+(?:[.,]\d+)?)\s*(kg|кг|ק\s*["״']?\s*ג|g\b|גרם|гр?\b)/i;
function recTarget(it,r){
  const u=normUnit(it.unit),ru=normUnit(r.u);
  if((u==='кг'||u==='г')&&ru!=='кг'&&ru!=='г'&&(+it.per_pack||1)<=1){
    const m=String([it.name_en,it.name_he,it.name].join(' ')).match(WEIGHT_RE);
    if(m){const w=num(m[1]),wu=/^(kg|кг|ק)/i.test(m[2])?'кг':'г';if(w)return r2(r.v*(wu===u?w:wu==='кг'?w*1000:w/1000))}
  }
  /* «шт» в строке обхода без точной позиции = упаковки/коробки, как их считали на полке */
  return it.per_pack>1&&(isPkU(r.u)||ru==='шт')?r.v*it.per_pack:r.v;
}
/* из нескольких похожих оставляем те, где совпадают все числа строки (вес, дозировка) */
function narrow(m,def){
  if(m.length<2||!def)return m;
  const nums=(String(def.en).match(/\d+(?:[.,]\d+)?/g)||[]).map(n=>n.replace(',','.'));
  if(!nums.length)return m;
  const f=m.filter(it=>{const s=itemText(it).replace(/(\d),(\d)/g,'$1.$2');return nums.every(n=>new RegExp(RX_NUM(n.replace('.','\\.'))).test(s))});
  return f.length?f:m;
}
function recInfo(r){
  const def=rowDef(r);
  /* строки старых обходов, которых уже нет в списке (например «NexGard Combo» до разделения по весу): ищем по словам названия */
  const words=String(r.en||'').toLowerCase().split(/[^a-z\u0590-\u05ff]+/).filter(w=>w.length>2&&!['cat','dog','kg','mg','ml'].includes(w));
  const m=def?(!def.ns?narrow(rowMatches(def),def):[]):(words.length?Object.values(items).filter(it=>{const s=itemText(it);return words.every(w=>s.includes(w))}):[]);
  const main=r.done&&items[r.done]?items[r.done]:mainOf(m);
  const ok=!!r.done||(main&&m.length===1&&r2(recTarget(main,r)-main.qty)===0);
  return {def,m,main,ok};
}
async function recMarkDone(r,id){
  r.done=id;
  const {error}=await sb.from('count_rounds').update({rows:recRec.rows}).eq('id',recRec.id);
  if(error)console.warn('recMarkDone',error);
}
async function openRecon(id){
  const {data,error}=await sb.from('count_rounds').select('*').eq('id',id).single();
  if(error){fail('Не удалось',error);return}
  recRec=data;recAll=false;renderRecon();$('recDlg').hidden=false;
}
const canCreate=x=>!x.main&&!x.m.length&&x.def&&!x.def.ns;
async function recCreate(x){
  const r=x.r,d=x.def;
  const {data,error}=await sb.from('items').insert({name:d.he,name_he:d.he,name_en:d.en,grp:d.grp,unit:isPkU(r.u)?'уп.':'',per_pack:1,qty:0,min_packs:0,updated_by:me}).select('id').single();
  if(error)throw error;
  await loadAll();if(r.v)await move(data.id,r.v,'count','',t('Сверка обхода')+': '+t(recRec.title||''));
  await recMarkDone(r,data.id);
}
const bestCand=c=>c.slice().sort((a,b)=>(b.qty>0)-(a.qty>0)||recOf(b.id).length-recOf(a.id).length||(fromList(a)-fromList(b)))[0];
function renderRecon(){
  const rows=(recRec.rows||[]).filter(r=>r.v!=null);
  const info=rows.map(r=>({r,...recInfo(r)}));
  const bad=info.filter(x=>!x.ok),auto=bad.filter(x=>x.main||canCreate(x));
  $('recSum').innerHTML=esc(t('{a} позиций с количеством · {b} совпадают со складом · {c} нужно поправить',{a:rows.length,b:rows.length-bad.length,c:bad.length}));
  $('recAuto').hidden=!auto.length;$('recAuto').textContent=t('Обновить склад ({n})',{n:auto.length});
  $('recAllT').setAttribute('aria-pressed',recAll);
  const list=recAll?info:bad;
  $('recList').innerHTML=list.length?list.map((x,i)=>{
    const r=x.r,k=info.indexOf(x),cands=x.m.length?x.m:[];
    return `<div class="recrow ${x.ok?'ok':''}" data-ri="${k}">
      <div class="rr-h"><div style="min-width:0"><b dir="auto">${esc(r.he)}</b> <span class="muted">· ${esc(r.en)}</span></div><span class="chip ${x.ok?'c-ok':'c-amber'}">${esc(t('в обходе'))}: ${esc(fmtN(r.v)+' '+(r.u||''))}</span></div>
      ${x.ok?`<div class="small muted">✓ ${esc(r.done&&items[r.done]?t('записано в «{n}» — сейчас {q}',{n:heOf(items[r.done])||items[r.done].name,q:qtyTxt(items[r.done],false)}):t('на складе совпадает'))}</div>`:
      cands.length?`<div class="rr-c">${cands.map((it,j)=>`<label class="chk small"><input type="radio" name="rk${k}" value="${esc(it.id)}"${(x.main?it===x.main:it===bestCand(cands))?' checked':''}> <span dir="auto">${esc(heOf(it)||it.name)}</span> <span class="muted">· ${esc(enOf(it)||'')} · ${esc(t('сейчас'))} ${esc(qtyTxt(it,false))}${fromList(it)?' · '+esc(t('добавлена из списка')):''}</span></label>`).join('')}</div>
        <div class="acts" style="margin-top:6px"><button class="p" data-rap="${k}">${esc(cands.some(fromList)&&isAdmin?t('Объединить и записать'):t('Записать в выбранную'))}</button>${cands.length>1&&isAdmin?`<button data-rsame="${k}" title="${esc(t('Все варианты — это один и тот же препарат: они объединятся в выбранную позицию, количество запишется туда'))}">${esc(t('Это одно и то же — объединить'))}</button>`:''}${cands.length>1&&!cands.some(fromList)?`<span class="small muted">${esc(t('Строка подходит к нескольким позициям — выберите, к какой относится количество'))}</span>`:''}</div>`
      :`<div class="small amb">${esc(t('Нет такой позиции на складе'))}${canCreate(x)?' — '+esc(t('будет добавлена на склад и в мехирон')):''} · <button class="astext" data-rpk="${k}">${esc(t('или выбрать существующую'))}</button></div>${canCreate(x)?`<div class="acts" style="margin-top:6px"><button class="p" data-rnew="${k}">${esc(t('Добавить на склад'))}</button></div>`:''}`}
    </div>`}).join(''):`<div class="empty">${esc(t('Всё совпадает со складом'))}</div>`;
  recInfoCache=info;
}
let recInfoCache=[];
async function recApply(x,keepId){
  const r=x.r;let keep=items[keepId];if(!keep)return;
  /* объединяем только дубли, которые приложение само добавило из списка; настоящие разные позиции не трогаем */
  if(isAdmin){for(const it of x.m){if(it.id!==keepId&&items[it.id]&&fromList(it)){await mergePair(keepId,it.id);}}keep=items[keepId]}
  const want=recTarget(keep,r),d=r2(want-keep.qty);
  if(d)await move(keepId,d,'count','',t('Сверка обхода')+': '+t(recRec.title||''));
  await recMarkDone(r,keepId);
}
$('recList').addEventListener('click',async e=>{
  const ap=e.target.closest('[data-rap]'),pk=e.target.closest('[data-rpk]');
  if(pk){const x=recInfoCache[+pk.dataset.rpk];$('recDlg').hidden=true;openPick('','recon',{});$('pickDlg').dataset.rec=String(+pk.dataset.rpk);$('pickCode').textContent=t('Записать')+': '+x.r.he+' — '+fmtN(x.r.v)+' '+(x.r.u||'');return}
  const same=e.target.closest('[data-rsame]');
  if(same){const k=+same.dataset.rsame,x=recInfoCache[k];const sel=($('recList').querySelector(`input[name=rk${k}]:checked`)||{}).value;if(!sel)return;
    if(!confirm(t('Объединить {n} позиций в «{k}»? Остатки сложатся, потом запишется количество из обхода.',{n:x.m.length,k:heOf(items[sel])||items[sel].name})))return;
    same.disabled=true;
    try{for(const it of x.m)if(it.id!==sel&&items[it.id])await mergePair(sel,it.id);await recApply({...x,m:[]},sel);await loadAll();renderRecon();toast(t('Объединено и записано'))}
    catch(err){fail('Не удалось',err);same.disabled=false}
    return}
  const nw=e.target.closest('[data-rnew]');
  if(nw){nw.disabled=true;try{await recCreate(recInfoCache[+nw.dataset.rnew]);renderRecon();toast(t('Добавлено на склад'))}catch(err){fail('Не удалось',err);nw.disabled=false}return}
  if(!ap)return;const k=+ap.dataset.rap,x=recInfoCache[k];
  const sel=($('recList').querySelector(`input[name=rk${k}]:checked`)||{}).value;if(!sel)return;
  ap.disabled=true;
  try{await recApply(x,sel);await loadAll();renderRecon();toast(t('Записано на склад'))}catch(err){fail('Не удалось',err);ap.disabled=false}
});
$('recAuto').onclick=async()=>{
  const auto=recInfoCache.filter(x=>!x.ok&&(x.main||canCreate(x)));if(!auto.length)return;
  const nNew=auto.filter(canCreate).length;
  if(!confirm(t('Обновить склад по обходу: {a} позиций получат количество из обхода, {b} новых будут добавлены на склад и в мехирон. Позиции без количества не меняются.',{a:auto.length-nNew,b:nNew})))return;
  $('recAuto').disabled=true;let n=0;
  try{for(const x of auto){if(canCreate(x))await recCreate(x);else await recApply(x,x.main.id);n++}}catch(err){fail('Не удалось',err)}
  $('recAuto').disabled=false;await loadAll();renderRecon();toast(t('Исправлено: {n}',{n}));
};
$('recAllT').onclick=()=>{recAll=!recAll;renderRecon()};
/* откат: всё, что записала сверка, возвращается как было (повторный откат ничего не сломает) */
$('recUndo').onclick=async()=>{
  const {data,error}=await sb.from('movements').select('item_id,delta,note').or('note.ilike.Сверка обхода%,note.ilike.Откат сверки%').limit(5000);
  if(error){fail('Не удалось',error);return}
  const net={};(data||[]).forEach(m=>{if(m.item_id)net[m.item_id]=r2((net[m.item_id]||0)+ +m.delta)});
  const ids=Object.keys(net).filter(id=>net[id]&&items[id]);
  if(!ids.length){toast(t('Откатывать нечего'));return}
  if(!confirm(t('Вернуть остатки {n} позиций к тому, что было до сверки?',{n:ids.length})))return;
  $('recUndo').disabled=true;
  try{for(const id of ids)await move(id,-net[id],'adjust','',t('Откат сверки'));
    (recRec.rows||[]).forEach(r=>{delete r.done});await sb.from('count_rounds').update({rows:recRec.rows}).eq('id',recRec.id);
    await loadAll();renderRecon();toast(t('Откат сделан: {n} позиций',{n:ids.length}))}
  catch(err){fail('Не удалось',err)}
  $('recUndo').disabled=false;
};
$('recClose').onclick=()=>{$('recDlg').hidden=true};

/* ===== Редактирование списков обхода ===== */
let leList=null,leAddTo=null;
const escRx=s=>String(s).toLowerCase().replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
function openListEdit(){leList=leList||ROUNDS[0].id;renderListEdit();$('leDlg').hidden=false}
function renderListEdit(){
  $('leTabs').innerHTML=ROUNDS.map(L=>`<button type="button" data-lel="${L.id}" aria-pressed="${L.id===leList}">${esc(t(L.t))}</button>`).join('');
  const L=ROUNDS.find(x=>x.id===leList);
  $('leBody').innerHTML=L.secs.map(S=>`<div style="margin:6px 0 14px"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;position:sticky;top:0;background:var(--bg,#fff);padding:6px 0;z-index:1"><b>${esc(t(S.t))} <span class="muted small">${S.rows.length}</span></b><button class="s" data-leadd="${S.id}">+ ${esc(t('Добавить позицию'))}</button></div>
    ${S.rows.map(r=>{const m=r.ns?[]:rowMatches(r),it=m.length===1?m[0]:null;return `<div class="chk-r" style="padding:6px 0"><div style="flex:1;min-width:0"><span dir="auto">${esc(it?heOf(it)||r.he:r.he)}</span> <span class="muted small">· ${esc(it?enOf(it)||r.en:r.en)}</span>${r.ns?` <span class="chip" style="font-size:11px">${esc(t('общая строка'))}</span>`:!m.length?` <span class="chip c-amber" style="font-size:11px">${esc(t('нет на складе'))}</span>`:m.length>1?` <span class="chip c-amber" style="font-size:11px">${esc(t('несколько совпадений'))}</span>`:''}</div>
      <button class="s" data-ledel="${esc(S.id+'|'+bKey(r))}" title="${esc(t('Убрать из этого списка'))}" style="color:var(--warn)">✕</button></div>`}).join('')}</div>`).join('');
}
async function leSave(patch){try{await metaSave(patch);applyListEdits();calcListed();renderListEdit();if(view==='count')renderView()}catch(e){fail('Не удалось',e)}}
document.addEventListener('click',async e=>{
  if(e.target.closest('[data-ledit]'))return openListEdit();
  if(e.target.closest('#leClose')||e.target.id==='leDlg'){$('leDlg').hidden=true;return}
  const tb=e.target.closest('[data-lel]');if(tb){leList=tb.dataset.lel;renderListEdit();return}
  const d=e.target.closest('[data-ledel]');if(d){const [sid,...rest]=d.dataset.ledel.split('|'),key=rest.join('|');
    const added=(BINDS.__listAdd||[]);const ai=added.findIndex(a=>a.l===leList&&a.s===sid&&bKey(a.r)===key);
    if(ai>=0){const na=added.slice();na.splice(ai,1);return leSave({__listAdd:na})}
    return leSave({__listHide:[...new Set([...(BINDS.__listHide||[]),leList+'|'+sid+'|'+key])]})}
  const a=e.target.closest('[data-leadd]');if(a){leAddTo={l:leList,s:a.dataset.leadd};openPick('','ladd',{});return}
});
async function leAddItem(id){const it=items[id];if(!it||!leAddTo)return;
  const he=heOf(it)||it.name,en=enOf(it)||it.name,r={ru:nm(it),he,en,grp:it.grp||'Прочее',kw:escRx(en||he)};
  const key=bKey(r);
  const lh=(BINDS.__listHide||[]).filter(x=>x!==leAddTo.l+'|'+leAddTo.s+'|'+key);
  const add=(BINDS.__listAdd||[]).filter(x=>!(x.l===leAddTo.l&&x.s===leAddTo.s&&bKey(x.r)===key)).concat([{l:leAddTo.l,s:leAddTo.s,r}]);
  await leSave({__listAdd:add,__listHide:lh,[key]:id});leAddTo=null;toast(t('Добавлено в список')+': '+nm(it));
}

/* в каких списках обхода позиция (строки, которые указывают только на неё) */
function itemLists(it){const out={};if(!it||!it.id)return out;
  ROUNDS.forEach(L=>L.secs.forEach(S=>S.rows.forEach(r=>{if(r.ns)return;const m=rowMatches(r);if(m.length&&m[0].id===it.id)(out[L.id]=out[L.id]||[]).push({s:S.id,r})})));return out}
const grpSec=(L,g)=>{const want=g==='Вакцины'||g==='Тесты'?'vac':g==='Корма'?'food':g==='Расходные материалы'||g==='Оборудование'?'cons':'drug';return (L.secs.find(S=>S.id===want)||L.secs.find(S=>S.id==='drug')||L.secs[0]).id};
function renderItemLists(it){const have=it&&!it._new?itemLists(it):{};
  $('eLists').innerHTML=ROUNDS.map(L=>`<label class="chk" style="display:flex;gap:6px;align-items:center"><input type="checkbox" data-elist="${L.id}"${have[L.id]?' checked':''}> ${esc(t(L.t))}</label>`).join('');
  $('eListsW').hidden=!isAdmin}
async function saveItemLists(it){if(!isAdmin||!it||!it.id)return;
  const want=new Set([...document.querySelectorAll('#eLists [data-elist]:checked')].map(c=>c.dataset.elist)),have=itemLists(it);
  let add=(BINDS.__listAdd||[]).slice(),lh=new Set(BINDS.__listHide||[]),patch={},ch=false;
  for(const L of ROUNDS){const inL=have[L.id]||[];
    if(want.has(L.id)&&!inL.length){const he=heOf(it)||it.name,en=enOf(it)||it.name,r={ru:nm(it),he,en,grp:it.grp||'Прочее',kw:escRx(en||he)},sid=grpSec(L,it.grp);
      add=add.filter(x=>!(x.l===L.id&&bKey(x.r)===bKey(r)));add.push({l:L.id,s:sid,r});lh.delete(L.id+'|'+sid+'|'+bKey(r));patch[bKey(r)]=it.id;ch=true}
    if(!want.has(L.id)&&inL.length){for(const {s,r} of inL){const ai=add.findIndex(x=>x.l===L.id&&x.s===s&&bKey(x.r)===bKey(r));if(ai>=0)add.splice(ai,1);else lh.add(L.id+'|'+s+'|'+bKey(r))}ch=true}}
  if(!ch)return;await metaSave({...patch,__listAdd:add,__listHide:[...lh]});applyListEdits();calcListed();
}
