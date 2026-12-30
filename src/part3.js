
/* ================= ГЛАВНАЯ ================= */
function greet(){const h=new Date().getHours();return t(h<12?'Доброе утро':h<18?'Добрый день':'Добрый вечер')}
function renderHome(){
  const list=Object.values(items).filter(inStock);
  const low=list.filter(it=>isLow(it)&&!noOrder(it)),exp=expiringBatches(),ord=orderList();
  const ordSum=ord.reduce((s,it)=>s+(it.buy_price||0)*suggest(it),0);
  const sups=new Set(ord.map(it=>it.supplier||'—')).size;
  const dateTxt=new Date().toLocaleDateString(lang==='he'?'he-IL':'ru-RU',{weekday:'long',day:'numeric',month:'long'});
  const attnN=(low.length?1:0)+(exp.length?1:0)+(ord.length?1:0);
  $('hello').textContent=$('hello2').textContent=greet()+', '+who(me);
  $('hDate2').textContent=dateTxt;
  $('helloSub').textContent=dateTxt+(attnN?' · '+t('{n} вещи требуют внимания сегодня',{n:attnN}):' · '+t('всё в порядке'));
  $('tLow').textContent=low.length;$('tExp').textContent=exp.length;
  $('tOrd').textContent=ord.length?(ordSum?fmtS(ordSum):ord.length):'0';
  $('tOrdS').textContent=ord.length?t('{n} поз. · {m} пост.',{n:ord.length,m:sups}):t('нечего заказывать');
  if(lastRound){const day=x=>{const z=new Date(x);z.setHours(0,0,0,0);return z},d=Math.round((day(Date.now())-day(lastRound.done_at))/864e5);$('tCnt').textContent=t('{n} дн.',{n:d});$('tCntS').innerHTML=esc(t('с последней'))+'<br><span class="small">'+esc(t(lastRound.title||''))+' · '+esc(fmtD(String(lastRound.done_at).slice(0,10)))+'</span>'}
  else{$('tCnt').textContent='—';$('tCntS').textContent=t('ещё не было')}
  $('dotHome').hidden=!low.length&&!exp.length;
  const rows=[];
  low.sort((a,b)=>packsOf(a)/a.min_packs-packsOf(b)/b.min_packs).slice(0,6).forEach(it=>rows.push(`<div class="lrow clk" data-open="${esc(it.id)}"><div class="nm"><b>${esc(nm(it))}</b><span class="muted small">${esc(gL(it.grp))} · ${esc(t('мин.'))} ${fmtN(it.min_packs)} ${PK()}</span></div><span class="chip c-warn">${it.per_pack>1?fmtN(it.qty)+' '+esc(uL(it.unit)):fmtN(packsOf(it))+' '+esc(uL(it.unit))}</span></div>`));
  exp.slice(0,5).forEach(({it,b})=>rows.push(`<div class="lrow clk" data-open="${esc(it.id)}"><div class="nm"><b>${esc(nm(it))}</b><span class="muted small">${esc(gL(it.grp))}${b.batch?' · '+esc(t('партия'))+' '+esc(b.batch):''}</span></div><span class="chip ${b.expiry<today()?'c-warn':'c-amber'}">${esc(t(b.expiry<today()?'просрочено':'до'))} ${fmtDs(b.expiry)}</span></div>`));
  $('attn').innerHTML=rows.join('')||`<div class="empty">${esc(t('Всё в порядке: ничего не заканчивается и сроки в норме'))}</div>`;
  $('jrHome').innerHTML=hasV2?(moves.slice(0,6).map(jRow).join('')||`<div class="empty">${esc(t('Пока пусто'))}</div>`):`<div class="empty">${esc(t('Журнал заработает после обновления базы'))}</div>`;
}
const mq=$('mq'),gq=$('gq');
/* подсказки при вводе: список подходящих препаратов, выбор открывает карточку */
function acFind(q){q=norm(q);if(q.length<2)return [];const out=[];
  for(const it of Object.values(items)){if(isTier(it))continue;const hs=[heOf(it),enOf(it),it.name].map(norm),bc=it.barcode&&it.barcode===q;
    let sc=bc?0:hs.some(h=>h.startsWith(q))?1:hs.some(h=>h.split(/[\s,·\-\/]+/).some(w=>w.startsWith(q)))?2:hs.some(h=>h.includes(q))?3:9;if(sc<9)out.push([sc,it])}
  return out.sort((a,b)=>a[0]-b[0]||byNameU(a[1],b[1])).slice(0,10).map(x=>x[1])}
function acBox(inp){let b=inp._ac;if(!b){b=document.createElement('div');b.className='acbox';b.setAttribute('role','listbox');inp.closest('label').appendChild(b);inp._ac=b}return b}
function acShow(inp){const b=acBox(inp),list=acFind(inp.value);inp._acSel=-1;
  if(!list.length){b.hidden=true;b.innerHTML='';return}
  b.innerHTML=list.map((it,i)=>`<button type="button" class="acit" data-acid="${esc(it.id)}" role="option"><span class="acn"><b dir="auto">${esc(heOf(it)||it.name)}</b>${enOf(it)?`<span class="muted small" dir="ltr">${esc(enOf(it))}</span>`:''}</span><span class="small muted">${esc(gL(it.grp))} · ${qtyTxt(it,false)}</span></button>`).join('');b.hidden=false}
function acHide(inp){if(inp._ac){inp._ac.hidden=true}}
[mq,gq].forEach(inp=>{
  inp.setAttribute('autocomplete','off');
  inp.addEventListener('input',()=>acShow(inp));
  inp.addEventListener('focus',()=>{if(inp.value.trim().length>=2)acShow(inp)});
  inp.addEventListener('blur',()=>setTimeout(()=>acHide(inp),180));
  inp.addEventListener('keydown',e=>{const b=inp._ac,opts=b&&!b.hidden?[...b.querySelectorAll('.acit')]:[];
    if((e.key==='ArrowDown'||e.key==='ArrowUp')&&opts.length){e.preventDefault();inp._acSel=(inp._acSel+(e.key==='ArrowDown'?1:-1)+opts.length)%opts.length;opts.forEach((o,i)=>o.classList.toggle('on',i===inp._acSel));opts[inp._acSel].scrollIntoView({block:'nearest'});return}
    if(e.key==='Escape'){acHide(inp);return}
    if(e.key==='Enter'&&opts.length&&inp._acSel>=0){e.preventDefault();const id=opts[inp._acSel].dataset.acid;inp.value='';acHide(inp);openItem(id);return}
  });
  inp.addEventListener('mousedown',()=>{});
});
document.addEventListener('mousedown',e=>{const o=e.target.closest('.acit');if(!o)return;e.preventDefault();const inp=o.closest('label').querySelector('input');inp.value='';acHide(inp);openItem(o.dataset.acid)});
[mq,gq].forEach(inp=>{
  inp.addEventListener('keydown',e=>{if(e.key!=='Enter')return;e.preventDefault();const v=inp.value.trim();if(!v)return;acHide(inp);
    const byCode=Object.values(items).find(it=>it.barcode&&it.barcode===v);
    if(byCode){inp.value='';openItem(byCode.id);return}
    $('q').value=v;inp.value='';stockFilter='all';go('stock')});
});

/* ================= СКЛАД ================= */
let stockFilter='all';const stepPack={};
let stockShown=()=>Object.values(items).filter(inStock);
function renderStock(){
  const list=Object.values(items).filter(inStock);
  const q=norm($('q').value),mode=$('stockSort').value,s=soonD();
  const gkey=it=>GROUPS.includes(it.grp)?it.grp:'Прочее';
  const present=GROUPS.filter(g=>list.some(it=>gkey(it)===g));
  const nLow=list.filter(isLow).length,nExp=list.filter(it=>{const e=nearExp(it);return e&&e<=s}).length;
  const chip=(k,l,cls='')=>`<button class="pill ${cls}" data-f="${esc(k)}" aria-pressed="${stockFilter===k}">${esc(l)}</button>`;
  $('chips').innerHTML=chip('all',t('Все')+' · '+list.length)+(nLow?chip('low',t('Мало')+' · '+nLow,'lowp'):'')+(nExp?chip('exp',t('Скоро срок')+' · '+nExp):'')+`<select id="grpSel" aria-label="${esc(t('Категория'))}" class="grpsel2${GROUPS.includes(stockFilter)?' on':''}"><option value="">${esc(t('Категория…'))}</option>${present.map(g=>`<option value="${esc(g)}"${stockFilter===g?' selected':''}>${esc(t(g))} · ${list.filter(it=>gkey(it)===g).length}</option>`).join('')}</select>`;
  let rows=list.filter(it=>(!q||[it.name,it.name_he,it.name_en,it.barcode].some(v=>norm(v).includes(q)))
    &&(stockFilter==='all'||(stockFilter==='low'&&isLow(it))||(stockFilter==='exp'&&(()=>{const e=nearExp(it);return e&&e<=s})())||gkey(it)===stockFilter));
  stockShown=()=>rows;
  const byName=byNameU;
  if(mode==='grp')rows.sort((a,b)=>(GROUPS.indexOf(gkey(a))-GROUPS.indexOf(gkey(b)))||byName(a,b));
  else if(mode==='sup')rows.sort((a,b)=>{const x=canonSup(a.supplier||''),y=canonSup(b.supplier||'');return (!x&&y?1:x&&!y?-1:x.localeCompare(y))||byName(a,b)});
  else if(mode==='exp')rows.sort((a,b)=>(nearExp(a)||'9999').localeCompare(nearExp(b)||'9999')||byName(a,b));
  else if(mode==='old'||mode==='new'){const dir=mode==='old'?1:-1;rows.sort((a,b)=>{if(!a.last_in&&!b.last_in)return byName(a,b);if(!a.last_in)return 1;if(!b.last_in)return -1;return (a.last_in<b.last_in?-1:a.last_in>b.last_in?1:0)*dir||byName(a,b)})}
  else rows.sort(byName);
  stockIds=rows.map(it=>it.id);
  $('stockSub').textContent=t('{n} позиций',{n:list.length})+(nLow?' · '+t('{n} заканчиваются',{n:nLow}):'')+(nExp?' · '+t('{n} с коротким сроком',{n:nExp}):'');
  const row=it=>{
    const e=nearExp(it),soon=e&&e<=s,pk=stepPack[it.id]&&it.per_pack>1;
    const su=pk||bagW(it)?PK():uL(it.unit);
    return `<div class="irow${isLow(it)?' low':''}">
      <span class="ck"><input type="checkbox" data-ck="${esc(it.id)}"${picked.has(it.id)?' checked':''} aria-label="${esc(t('Выбрать'))} ${esc(nm(it))}"></span>
      <button class="nm" data-open="${esc(it.id)}"><b dir="auto" style="text-align:${lang==='he'?'right':'left'}">${esc(heOf(it)||it.name)}</b><span class="muted small">${esc(gL(it.grp))}${noOrder(it)?' · <span title="'+esc(t('Не предлагать к заказу'))+'">⊘ '+esc(t('не заказываем'))+'</span>':''}${$('stockSort').value==='sup'?' · <b>'+esc(it.supplier?canonSup(it.supplier):t('без поставщика'))+'</b>':''}${it.ordered_at?' · '+esc(t('заказано'))+' '+fmtDs(it.ordered_at.slice(0,10)):''}</span><span class="enm" dir="ltr">${enOf(it)?esc(enOf(it)):'<span class="miss">—</span>'}</span></button>
      <span class="q"><button class="astext qe" data-qe="${esc(it.id)}" title="${esc(t('Ввести количество'))}">${qtyTxt(it)} <span class="muted" aria-hidden="true">✎</span></button>${isLow(it)?' <span class="chip c-warn" style="font-size:12px">'+esc(t('мало'))+'</span>':''}</span>
      <span class="exp">${e?(soon?`<span class="chip ${e<today()?'c-warn':'c-amber'}">${fmtD(e)}</span>`:fmtD(e)):'<span class="miss">—</span>'}</span>
      <span class="qa step"><button data-qm="${esc(it.id)}" aria-label="${esc(t('Списать'))} 1 ${esc(su)}">−</button><button data-qp="${esc(it.id)}" aria-label="${esc(t('Добавить'))} 1 ${esc(su)}">+</button>${it.per_pack>1?`<button class="u" data-qu="${esc(it.id)}" aria-label="${esc(t('Единица'))}">${esc(su)}</button>`:`<span class="u chip c-acc" style="min-height:0;height:auto">${esc(su)}</span>`}</span>
    </div>`};
  let html='';
  if(!rows.length)html=`<div class="empty">${esc(t(list.length?'Ничего не найдено':'Склад пуст. Добавьте первую накладную.'))}</div>`;
  else if(mode==='grp')GROUPS.forEach(g=>{const part=rows.filter(it=>gkey(it)===g);if(part.length)html+=`<div class="grow-h">${esc(t(g))} <span class="muted" style="font-weight:400">${part.length}</span></div>`+part.map(row).join('')});
  else html=rows.map(row).join('');
  $('invBody').innerHTML=html;
  syncSel($('ckStock'),$('delStock'),stockIds);if(typeof syncMergeStock==='function')syncMergeStock();
  renderDupNote();
  if(typeof fillSync==='function')fillSync();
}
$('chips').onclick=e=>{const b=e.target.closest('[data-f]');if(!b)return;stockFilter=b.dataset.f;renderStock()};
$('chips').onchange=e=>{if(e.target.id!=='grpSel')return;stockFilter=e.target.value||'all';renderStock()};
$('q').oninput=renderStock;$('stockSort').onchange=renderStock;
$('invBody').onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.qu){stepPack[b.dataset.qu]=!stepPack[b.dataset.qu];renderStock();return}
  if(b.dataset.qm)quick(b.dataset.qm,-1);
  if(b.dataset.qp)quick(b.dataset.qp,1);
};
$('invBody').onchange=e=>onPick(e,$('ckStock'),$('delStock'),()=>stockIds);
async function quick(id,sign,pcsOverride,reason){
  const it=items[id];if(!it)return;
  const pk=stepPack[id]&&it.per_pack>1;
  const pcs=pcsOverride||(pk?it.per_pack:(bagW(it)||1));
  const delta=sign*pcs;
  if(sign<0&&it.qty<=0){toast(t('Остаток уже 0'),{err:true});return}
  const r=reason||(sign<0?'На приёме':'Добавлено вручную');
  try{
    await move(id,delta,sign<0?'out':'adjust',r,'');
    const bw=bagW(it),lbl=bw?fmtN(r2(pcs/bw))+' '+PK():fmtN(pcs)+' '+uL(it.unit);
    const u=pushUndo((sign<0?'−':'+')+lbl+' · '+nm(it),{move:{id,delta}});
    renderView();if(drawerId===id)renderDrawer();
    const acts=[];
    if(sign<0&&hasV2&&!reason)acts.push({label:t('Причина'),box:true,fn:()=>pickReason(id)});
    acts.push({label:t('Отменить'),fn:()=>doUndo(u)});
    toast(`${sign<0?'−':'+'}${lbl} · ${nm(it)}${sign<0?' · '+t(r).toLowerCase():''}`,{acts});
  }catch(e){fail('Не удалось',e)}
}
function pickReason(id){
  $('reasonList').innerHTML=REASONS.map(r=>`<button class="pill" data-r="${esc(r)}">${esc(t(r))}</button>`).join('');
  $('reasonDlg').hidden=false;
  $('reasonList').onclick=async e=>{
    const b=e.target.closest('[data-r]');if(!b)return;$('reasonDlg').hidden=true;
    const {data}=await sb.from('movements').select('id').eq('item_id',id).eq('by_email',me).order('id',{ascending:false}).limit(1);
    if(data&&data[0]){const {error}=await sb.from('movements').update({reason:b.dataset.r}).eq('id',data[0].id);if(error)fail('Не удалось',error);else toast(t('Причина')+': '+t(b.dataset.r))}
  };
}
$('reasonClose').onclick=()=>{$('reasonDlg').hidden=true};

/* ================= КАРТОЧКА ПРЕПАРАТА ================= */
let drawerId=null,dw={n:1,pk:false,r:'На приёме',open:''},itemMoves=[];
async function openItem(id){
  if(!items[id])return;
  if(drawerId!==id){dw={n:1,pk:false,r:'На приёме',open:''};itemMoves=[]}
  drawerId=id;$('drawerWrap').hidden=false;renderDrawer();
  if(hasV2){const {data}=await sb.from('movements').select('*').eq('item_id',id).order('id',{ascending:false}).limit(30);if(drawerId===id){itemMoves=data||[];renderDrawer()}}
}
function closeDrawer(){$('drawerWrap').hidden=true;drawerId=null}
$('drawerWrap').onclick=e=>{if(e.target.id==='drawerWrap')closeDrawer()};
document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;
  if(!$('scanW').hidden){closeScan();return}
  for(const id of ['pfDlg','recDlg','pickDlg','reasonDlg','supDlg','mergeDlg','dupDlg','dlg','moreW'])if(!$(id).hidden){$(id).hidden=true;return}
  if(!$('drawerWrap').hidden)closeDrawer()});
function renderDrawer(){
  const it=items[drawerId];if(!it){closeDrawer();return}
  const u=uL(it.unit),bs=bOf(it.id),sumB=bs.reduce((s,b)=>s+ +b.qty,0),rest=r2(it.qty-sumB);
  const per=it.per_pack>1,pcs=dw.pk&&per?dw.n*it.per_pack:dw.n,su=dw.pk&&per?PK():u;
  $('drawer').innerHTML=`
  <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px">
    <div style="min-width:0"><select class="grpsel" data-dgrp="${esc(it.id)}" aria-label="${esc(t('Категория'))}">${GROUPS.map(g=>`<option value="${esc(g)}"${grpOf(it)===g?' selected':''}>${esc(t(g))}</option>`).join('')}</select>
      <h2 id="dName" style="margin:10px 0 2px;font-size:26px;font-weight:600">${esc(nm(it))}</h2>
      <div class="muted">${[nm(it)!==it.name?it.name:'',enOf(it)!==nm(it)?enOf(it):'',heOf(it)!==nm(it)?heOf(it):''].filter(Boolean).map(x=>`<span class="${isHe(x)?'he':''}">${esc(x)}</span>`).join(' · ')}</div></div>
    <button data-x aria-label="${esc(t('Закрыть'))}" style="width:44px;padding:0;flex:none"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
  </div>
  <div class="dtiles">
    <div><span class="muted small">${esc(t('Остаток'))}</span><b>${per||bagW(it)?fmtN(packsOf(it))+' '+PK():fmtN(it.qty)+' '+esc(u)}</b><span class="muted small">${bagW(it)?fmtN(it.qty)+' '+esc(u)+' · '+t('по {n}',{n:fmtN(bagW(it))})+(it.min_packs?' · '+t('мин.')+' '+fmtN(it.min_packs):''):per?fmtN(it.qty)+' '+esc(u)+' · '+t('по {n}',{n:fmtN(it.per_pack)}):(it.min_packs?t('мин.')+' '+fmtN(it.min_packs):'')}</span></div>
    <div><span class="muted small">${esc(t('Закупка'))}</span><b>${it.buy_price!=null?'₪ '+fmtP(it.buy_price):'—'}</b><span class="muted small">${esc(t('за упаковку'))}</span></div>
    <div><span class="muted small">${esc(t('Пациенту'))}</span><b>${noSell(it)?'—':it.sell_price!=null?'₪ '+fmtP(it.sell_price):tierKids(it).length?esc(t('по дозировке')):'—'}</b><span class="muted small">${noSell(it)?esc(t('не продаём')):tierKids(it).length&&it.sell_price==null?tierKids(it).map(x=>esc(doseLbl(x,it))+' — '+pxOf(x)).join('<br>'):esc(t('за упаковку'))+(it.sell_unit!=null?' · ₪ '+fmtP(it.sell_unit)+' '+esc(t('за'))+' '+esc(uL(it.unit)):'')}</span></div>
  </div>
  ${isLow(it)?`<div class="chip c-warn" style="align-self:flex-start">${esc(t('Ниже минимума'))} (${fmtN(it.min_packs)} ${PK()})</div>`:''}
  ${!isTier(it)&&(tierKids(it).length||dw.open==='dose')?`<div class="wobox"><b>${esc(t('Цены для пациента по дозировке / весу'))}</b>
    ${tierKids(it).map(x=>`<div style="display:flex;gap:8px;align-items:center;margin-top:6px"><span dir="auto" style="flex:1">${esc(doseLbl(x,it))}</span>${isAdmin?`<input data-tpx="${esc(x.id)}" inputmode="decimal" value="${x.sell_price??''}" placeholder="₪" style="width:90px"><button class="s" data-dw="tdel" data-tid="${esc(x.id)}" title="${esc(t('Удалить дозировку'))}">✕</button>`:`<b>${pxOf(x)}</b>`}</div>`).join('')||`<p class="muted small">${esc(t('Добавьте варианты, например «до 7 кг» и «7–12 кг», с ценой для каждого. На складе останется одна позиция.'))}</p>`}
    ${isAdmin?`<div style="display:flex;gap:8px;align-items:center;margin-top:8px"><input id="tdLbl" placeholder="${esc(t('например: до 7 кг'))}" style="flex:1" dir="auto"><input id="tdPx" inputmode="decimal" placeholder="₪" style="width:90px"><button class="s pri" data-dw="tadd">+ ${esc(t('Добавить'))}</button></div>`:''}
  </div>`:''}
  ${it.ordered_at?`<div class="chip c-acc" style="align-self:flex-start">${esc(t('заказано'))} ${fmtD(it.ordered_at.slice(0,10))}</div>`:''}
  <div style="display:flex;gap:8px;flex-wrap:wrap">
    <button class="p" data-dw="wo" style="flex:1">${esc(t('Списать…'))}</button>
    <button data-dw="in" style="flex:1">+ ${esc(t('Приход'))}</button>
    <button data-dw="edit">${esc(t('Изменить'))}</button>
    ${hasV2&&!inOrder(it)?`<button data-dw="ord">${esc(t('В заказ'))}</button>`:''}
    ${isAdmin?`<button data-dw="delall" style="color:var(--warn)" title="${esc(t('Препарат больше не выпускается: удалить со склада, из мехирона, сводной таблицы и списков обхода'))}"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex:none;vertical-align:-3px;margin-inline-end:4px"><path d="M4 7h16"/><path d="M10 11v6M14 11v6"/><path d="M6 7l1 13h10l1-13"/><path d="M9 7V4h6v3"/></svg>${esc(t('Удалить отовсюду'))}</button>`:''}
    ${isAdmin?`<button data-dw="tier" title="${esc(t('Строка цены (например, цена за дозу): видна только в мехироне, не на складе и не в обходе'))}">${isTier(it)?'↺ '+esc(t('Вернуть на склад')):'₪ '+esc(t('Только мехирон'))}</button>`:''}
    ${isAdmin&&!isTier(it)&&!tierKids(it).length&&dw.open!=='dose'?`<button data-dw="dose" title="${esc(t('Одна позиция на складе, но разные цены в зависимости от дозы или веса животного'))}">₪ ${esc(t('Цены по дозировке'))}</button>`:''}
    ${isAdmin?(noSell(it)?`<button data-dw="sellon">₪ ${esc(t('Продаём пациентам'))}</button>`:`<button data-dw="selloff" title="${esc(t('Не продаём пациентам — в мехироне будет прочерк'))}">⊘ ${esc(t('Не продаём'))}</button>`):''}
    ${hasV2?(noOrder(it)?`<button data-dw="reord" title="${esc(t('Снова предлагать к заказу, когда остаток ниже минимума'))}">↺ ${esc(t('Снова заказываем'))}</button>`:`<button data-dw="noord" title="${esc(t('Не предлагать к заказу, даже если остаток 0'))}">⊘ ${esc(t('Пока не заказываем'))}</button>`):''}
  </div>
  ${dw.open==='wo'?`<div class="wobox">
    <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap"><b style="flex:1">${esc(t('Списать'))}</b>
      <span class="step"><button data-dn="-1" aria-label="${esc(t('Меньше'))}">−</button><span class="v" style="font-size:20px">${fmtN(dw.n)}</span><button data-dn="1" aria-label="${esc(t('Больше'))}">+</button></span>
      ${per?`<div class="seg" role="group"><button data-pk="0" aria-pressed="${!dw.pk}">${esc(u)}</button><button data-pk="1" aria-pressed="${dw.pk}">${PK()}</button></div>`:''}</div>
    <div class="reasons">${REASONS.map(r=>`<button class="pill" data-rs="${esc(r)}" aria-pressed="${dw.r===r}">${esc(t(r))}</button>`).join('')}</div>
    <button class="p" data-dw="woGo">${esc(t('Списать'))} ${fmtN(dw.n)} ${esc(su)} · ${esc(t(dw.r).toLowerCase())}</button>
  </div>`:''}
  ${dw.open==='in'?`<form class="wobox" id="inForm">
    <b>${esc(t('Приход без накладной'))}</b>
    <div class="grid2">
      <label class="fld"><span>${esc(t('Упаковок'))}</span><input name="packs" type="number" min="0" step="any" value="1" required></label>
      <label class="fld"><span>${esc(t('В упаковке'))}</span><input name="per" type="number" min="1" step="any" value="${it.per_pack||1}"></label>
      <label class="fld"><span>${esc(t('Серия'))}</span><input name="batch"></label>
      <label class="fld"><span>${esc(t('Годен до'))}</span><input name="expiry" type="date"></label>
      <label class="fld"><span>${esc(t('Закупка, ₪'))}</span><input name="price" inputmode="decimal" value="${it.buy_price??''}"></label>
      <label class="fld"><span>${esc(t('Поставщик'))}</span><input name="sup" list="supList" value="${esc(it.supplier||'')}"></label>
    </div>
    <button class="p">${esc(t('Добавить в остатки'))}</button>
  </form>`:''}
  <div><h3 style="font-size:16px;margin-bottom:8px">${esc(t('Партии'))}</h3>
  ${bs.length||rest>0?`<table class="bt"><thead><tr><th>${esc(t('Партия'))}</th><th>${esc(t('Годен до'))}</th><th class="n">${esc(t('Остаток'))}</th></tr></thead><tbody>
    ${bs.map((b,i)=>`<tr><td>${esc(b.batch||'—')}${i===0&&bs.length>1?` <span class="chip c-acc" style="font-size:11px;padding:1px 7px">${esc(t('первой'))}</span>`:''}</td><td>${b.expiry?`<span class="${b.expiry<=soonD()?'chip '+(b.expiry<today()?'c-warn':'c-amber'):''}">${fmtD(b.expiry)}</span>`:'—'}</td><td class="n">${fmtN(+b.qty)} ${esc(u)}</td></tr>`).join('')}
    ${rest>0&&hasV2?`<tr><td class="muted">${esc(t('без партии'))}</td><td>${it.expiry&&!bs.length?fmtD(it.expiry):'—'}</td><td class="n">${fmtN(rest)} ${esc(u)}</td></tr>`:''}
    ${!hasV2&&it.qty>0?`<tr><td>—</td><td>${fmtD(it.expiry)||'—'}</td><td class="n">${fmtN(it.qty)} ${esc(u)}</td></tr>`:''}
  </tbody></table>${bs.length>1?`<p class="muted small" style="margin:6px 0 0">${esc(t('Списание идёт сначала из партии с ближайшим сроком'))}</p>`:''}`:`<p class="muted">${esc(t('Нет на складе'))}</p>`}</div>
  <div class="muted small" style="margin-bottom:6px">${esc(t('Списки обхода'))}: ${(()=>{const h=itemLists(it),ls=ROUNDS.filter(L=>h[L.id]).map(L=>t(L.t));return ls.length?'<b>'+esc(ls.join(', '))+'</b>':'—'})()}</div>
  <div class="muted small">${esc(t('Штрихкод'))}: ${it.barcode?`<b class="ltr">${esc(it.barcode)}</b>`:'—'} ${hasV2?`<button class="s" data-dw="bind">${esc(t(it.barcode?'Изменить':'Привязать'))}</button>`:''} · ${esc(t('Поставщик'))}: ${hasV2?supSelect(it,'data-dsup'):esc(it.supplier||'—')}</div>
  <div><h3 style="font-size:16px;margin-bottom:6px">${esc(t('История'))}</h3>
  ${hasV2?(itemMoves.length?itemMoves.map(m=>{const k=KIND[m.kind]||KIND.adjust;const col=+m.delta>0?'var(--ok)':+m.delta<0?'var(--warn)':'var(--acc)';
    return `<div class="hrow"><span><b style="color:${col}" class="ltr">${m.kind==='price'?'₪':(+m.delta>0?'+':'')+fmtN(+m.delta)}</b> ${esc(m.kind==='price'?m.note:[t(k[0]).toLowerCase(),m.reason?t(m.reason).toLowerCase():'',m.note].filter(Boolean).join(' · '))} · ${esc(who(m.by_email))}</span><span class="muted" style="white-space:nowrap">${esc(timeTxt(m.at))}</span></div>`}).join(''):`<p class="muted">${esc(t('Пока пусто'))}</p>`):`<p class="muted">${esc(t('Журнал заработает после обновления базы'))}</p>`}
  </div>`;
}
$('drawer').addEventListener('change',async e=>{const i=e.target.closest('[data-tpx]');if(!i)return;const p=money(i.value);if(i.value.trim()&&p==null){toast(t('Цена не похожа на число'),{err:true});return}
  try{await setField(i.dataset.tpx,{sell_price:p});toast(t('Цена сохранена'));if(view==='price')renderPrice()}catch(err){fail('Не удалось',err)}});
$('drawer').onclick=async e=>{
  const it=items[drawerId];if(!it)return;
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.x!=null){closeDrawer();return}
  if(b.dataset.dn){dw.n=Math.max(1,dw.n+ +b.dataset.dn);renderDrawer();return}
  if(b.dataset.pk){dw.pk=b.dataset.pk==='1';renderDrawer();return}
  if(b.dataset.rs){dw.r=b.dataset.rs;renderDrawer();return}
  const a=b.dataset.dw;
  if(a==='wo'||a==='in'){dw.open=dw.open===a?'':a;renderDrawer();return}
  if(a==='edit'){openEdit(it.id);return}
  if(a==='bind'){openScan('bind',it.id);return}
  if(a==='delall'){
    const rows=[];ROUNDS.forEach(L=>L.secs.forEach(S=>S.rows.forEach(r=>{if(!r.ns&&rowMatches(r).length===1&&rowMatches(r)[0].id===it.id&&!rows.some(x=>bKey(x)===bKey(r)))rows.push(r)})));
    if(!confirm(t('Удалить «{n}» отовсюду?',{n:nm(it)})+'\n\n'+t('Позиция исчезнет со склада, из мехирона и сводной таблицы.')+(rows.length?'\n'+t('Из списков обхода уберутся строки: {r}',{r:rows.map(r=>r.he).join(', ')}):'')+(it.qty>0?'\n\n⚠ '+t('На складе ещё есть остаток: {q}',{q:qtyTxt(it,false)}):'')))return;
    try{if(rows.length)await metaSave({__hiddenRows:[...new Set([...(BINDS.__hiddenRows||[]),...rows.map(bKey)])]});
      const hid=new Set(BINDS.__hiddenRows||[]);ROUNDS.forEach(L=>L.secs.forEach(S=>{S.rows=S.rows.filter(r=>!hid.has(bKey(r)))}));
      closeDrawer();await deleteIds([it.id])}catch(err){fail('Не удалось',err)}return}
  if(a==='tier'){try{const s=new Set(TIERS);s.has(it.id)?s.delete(it.id):s.add(it.id);await metaSave({__tiers:[...s]});TIERS=s;calcListed&&calcListed();toast(s.has(it.id)?t('Только мехирон')+': '+nm(it):t('Вернуть на склад')+': '+nm(it));renderView();renderDrawer()}catch(err){fail('Не удалось',err)}return}
  if(a==='dose'){dw.open='dose';renderDrawer();setTimeout(()=>{const f=$('tdLbl');if(f)f.focus()},30);return}
  if(a==='tadd'){const l=$('tdLbl').value.trim(),p=money($('tdPx').value);if(!l){toast(t('Впишите дозировку или вес'),{err:true});return}
    b.disabled=true;try{await addTier(it,l,p);toast(t('Добавлено')+': '+l);renderDrawer();renderView()}catch(err){fail('Не удалось',err);b.disabled=false}return}
  if(a==='tdel'){const x=items[b.dataset.tid];if(!x||!confirm(t('Удалить дозировку «{d}»?',{d:doseLbl(x,it)})))return;await deleteIds([x.id]);bumpGen();renderDrawer();return}
  if(a==='selloff'||a==='sellon'){try{await setNoSell([it.id],a==='selloff');toast((a==='selloff'?t('Не продаём'):t('Продаём пациентам'))+': '+nm(it));renderView();renderDrawer()}catch(err){fail('Не удалось',err)}return}
  if(a==='noord'||a==='reord'){try{await setField(it.id,{order_qty:a==='noord'?0:null});toast(a==='noord'?t('Не заказываем')+': '+nm(it):t('Снова заказываем')+': '+nm(it));renderView();renderDrawer();buildNav()}catch(err){fail('Не удалось',err)}return}
  if(a==='ord'){try{await setField(it.id,{order_qty:suggest(it)});toast(t('Добавлено в список к заказу'),{acts:[{label:t('Открыть'),fn:()=>{closeDrawer();go('order')}}]});renderView();renderDrawer()}catch(err){fail('Не удалось',err)}return}
  if(a==='woGo'){
    const pcs=dw.pk&&it.per_pack>1?dw.n*it.per_pack:dw.n;
    dw.open='';await quick(it.id,-1,pcs,dw.r);
    if(hasV2){const {data}=await sb.from('movements').select('*').eq('item_id',it.id).order('id',{ascending:false}).limit(30);itemMoves=data||[];renderDrawer()}
  }
};
$('drawer').addEventListener('submit',async e=>{
  if(e.target.id!=='inForm')return;e.preventDefault();
  const it=items[drawerId],f=new FormData(e.target);
  const packs=num(f.get('packs'));if(!packs||packs<=0)return;
  const p={date:today(),supplier:String(f.get('sup')||'').trim(),number:'',lines:[{name:it.name,packs,per_pack:num(f.get('per'))||1,unit:it.unit||'',price:num(f.get('price')),batch:String(f.get('batch')||''),expiry:String(f.get('expiry')||''),name_he:it.name_he||'',name_en:it.name_en||'',grp:it.grp||'Прочее',match:it.id}]};
  const {data:rid,error}=await sb.rpc('apply_receipt',{p});
  if(error){fail('Не удалось сохранить',error);return}
  const u=pushUndo(t('приход')+' · '+nm(it),{receipt:rid});
  dw.open='';toast(t('Добавлено')+': '+fmtN(packs)+' '+PK()+' · '+nm(it),{acts:[{label:t('Отменить'),fn:()=>doUndo(u)}]});
  await loadAll();openItem(it.id);
});

/* ================= ПРАВКА ПОЗИЦИИ ================= */
let cur=null;
/* новая позиция руками (без накладной) */
function openNew(grp){
  const any=Object.values(items)[0]||{};
  const g=grp&&GROUPS.includes(grp)?grp:'Прочее';
  const tmp={id:'__new',_new:true,name:'',name_he:'',name_en:'',grp:g,unit:g==='Корма'?'кг':'шт',per_pack:1,qty:0,min_packs:0,buy_price:null,sell_price:null,supplier:'',barcode:''};
  if('sell_unit' in any)tmp.sell_unit=null;if('species' in any)tmp.species=null;
  items.__new=tmp;openEdit('__new');delete items.__new;cur=tmp;
  $('dlgT').textContent=t('Новая позиция');$('eDel').hidden=true;$('eAiBox').hidden=false;$('eAiSt').textContent=t('Название, дозировка и фасовка заполнятся сами');$('eHe').focus();
}
function openEdit(id){
  cur=items[id];if(!cur)return;$('eDel').hidden=false;$('eAiBox').hidden=true;
  $('dlgT').textContent=nm(cur);
  $('eName').value=cur.name;$('eHe').value=cur.name_he||'';$('eEn').value=cur.name_en||'';$('eGrp').innerHTML=grpOpts(cur.grp);
  $('ePer').value=cur.per_pack||1;{const cu=normUnit(cur.unit);$('eUnit').innerHTML=UNIT_OK.filter(u=>u!=='').map(u=>`<option value="${esc(u)}">${esc(uL(u))}</option>`).join('')+(UNIT_OK.includes(cu)?'':`<option value="${esc(cu)}">${esc(cu)}</option>`);$('eUnit').value=cu||'шт';}$('ePacks').value=r2(packsOf(cur));$('eQty').value=r2(cur.qty);
  $('eMin').value=cur.min_packs||'';$('eBuy').value=cur.buy_price??'';$('eSell').value=cur.sell_price??'';$('eSellU').value=cur.sell_unit??'';$('eSellUL').hidden=!('sell_unit' in cur);
  $('eSup').value=cur.supplier||'';$('eBar').value=cur.barcode||'';
  $('eSp').value=cur.species==='-'?'':(cur.species||'');$('eSpL').hidden=!('species' in cur);
  $('eSup').disabled=$('eBar').disabled=!hasV2;
  $('eSell').disabled=!isAdmin;$('eSellU').disabled=!isAdmin;$('eSellNote').hidden=isAdmin;
  renderItemLists(cur);
  $('dlg').hidden=false;$('eName').focus();
}
const closeDlg=()=>{$('dlg').hidden=true;cur=null};
$('eClose').onclick=closeDlg;$('dlg').onclick=e=>{if(e.target.id==='dlg')closeDlg()};
const per=()=>num($('ePer').value)||1;
$('ePacks').oninput=()=>{const p=num($('ePacks').value);if(p!=null)$('eQty').value=r2(p*per())};
$('eQty').oninput=()=>{const q=num($('eQty').value);if(q!=null)$('ePacks').value=r2(q/per())};
$('ePer').oninput=$('ePacks').oninput;
$('eSave').onclick=async()=>{
  if(!cur)return;const prev={...cur};
  const it={...cur,name:$('eName').value.trim()||cur.name,name_he:$('eHe').value.trim(),name_en:$('eEn').value.trim(),grp:$('eGrp').value,per_pack:per(),unit:normUnit($('eUnit').value),qty:Math.max(0,num($('eQty').value)??cur.qty),min_packs:num($('eMin').value)||0,buy_price:money($('eBuy').value),sell_price:isAdmin?money($('eSell').value):cur.sell_price,...('sell_unit' in cur?{sell_unit:isAdmin?money($('eSellU').value):cur.sell_unit}:{}),supplier:$('eSup').value.trim(),barcode:$('eBar').value.trim(),...('species' in cur?{species:$('eGrp').value!=='Корма'&&isFood(cur)?'-':$('eSp').value}:{})};
  if(cur._new){const nmv=it.name_he||it.name_en||it.name;if(!nmv){toast(t('Введите название'),{err:true});return}
    closeDlg();
    try{const row=snapshot({...it,name:it.name||it.name_he||it.name_en,qty:0});delete row.id;delete row._new;row.barcode=row.barcode||'';row.supplier=row.supplier?canonSup(row.supplier):'';['name','name_he','name_en'].forEach(k=>{if(row[k]==null)row[k]=''});Object.keys(row).forEach(k=>{if(row[k]===undefined)delete row[k]});if(!isAdmin){delete row.sell_price;delete row.sell_unit}row.updated_at=new Date().toISOString();row.updated_by=me;
      const {data,error}=await sb.from('items').insert(row).select('*');if(error)throw error;const nw=fix(data[0]);items[nw.id]=nw;bumpGen();
      if(it.qty>0)await move(nw.id,it.qty,'adjust',t('Добавлено вручную'),'');
      await saveItemLists(nw);
      toast(t('Добавлено на склад')+': '+nm(nw),{acts:[{label:t('Открыть'),fn:()=>openItem(nw.id)}]});await loadAll();
    }catch(e){fail('Не удалось сохранить',e)}return}
  const wantLists=[...document.querySelectorAll('#eLists [data-elist]:checked')].map(c=>c.dataset.elist);
  closeDlg();
  try{await saveItem(it);document.querySelectorAll('#eLists [data-elist]').forEach(c=>c.checked=wantLists.includes(c.dataset.elist));await saveItemLists(items[it.id]);const u=pushUndo(t('изменение')+' «'+nm(it)+'»',{prev});toast(t('Сохранено')+': '+nm(it),{acts:[{label:t('Отменить'),fn:()=>doUndo(u)}]});if(drawerId===it.id)renderDrawer()}
  catch(e){fail('Не удалось сохранить',e)}
};
$('eDel').onclick=async()=>{
  if(!cur||!isAdmin)return;
  if($('eDel').dataset.sure!=='1'){$('eDel').dataset.sure='1';$('eDel').textContent=t('Точно удалить?');setTimeout(()=>{$('eDel').dataset.sure='';$('eDel').textContent=t('Удалить')},3000);return}
  $('eDel').dataset.sure='';$('eDel').textContent=t('Удалить');
  const prev=snapshot(cur);closeDlg();
  const {error}=await sb.from('items').delete().eq('id',prev.id);
  if(error){fail('Не удалось удалить',error);return}
  picked.delete(prev.id);if(drawerId===prev.id)closeDrawer();
  const u=pushUndo(t('удаление')+' «'+prev.name+'»',{deleted:prev});toast(t('Удалено')+': '+prev.name,{acts:[{label:t('Отменить'),fn:()=>doUndo(u)}]});loadAll();
};

/* ================= СКАНЕР ================= */
let scanMode='out',scanner=null,scanBusy=false,bindId=null,scanItem=null,sc={n:1,pk:false,fact:''};
const H5='https://cdn.jsdelivr.net/npm/html5-qrcode@2.3.8/html5-qrcode.min.js';
async function openScan(m,id){
  bindId=m==='bind'?id:null;
  scanMode=m==='bind'?'bind':(m||'out');
  $('scanMode').hidden=!!bindId;
  document.querySelectorAll('#scanMode [data-sm]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.sm===scanMode));
  $('scanHint').textContent=t(bindId?'Наведите камеру на штрихкод этой упаковки':'Наведите камеру на штрихкод упаковки');
  $('scanRes').hidden=true;$('scanCode').value='';
  $('scanW').hidden=false;$('moreW').hidden=true;document.body.classList.add('scanning');
  const inv=scanMode==='inv';$('scanInv').hidden=!inv;$('reader').hidden=inv;$('scanHint').hidden=inv;$('scanManual').hidden=inv;
  if(inv){try{if(scanner&&scanner.isScanning)await scanner.stop()}catch(_){}return}
  try{
    await loadScript(H5);
    if(!scanner)scanner=new Html5Qrcode('reader',{verbose:false});
    if(!scanner.isScanning)await scanner.start({facingMode:'environment'},{fps:10,qrbox:(w,h)=>({width:Math.min(300,w*.8),height:Math.min(170,h*.5)})},code=>onCode(code),()=>{});
  }catch(e){$('scanHint').textContent=t('Камера недоступна. Введите код вручную или откройте приложение в браузере телефона.')}
}
async function closeScan(){$('scanW').hidden=true;document.body.classList.remove('scanning');bindId=null;try{if(scanner&&scanner.isScanning)await scanner.stop()}catch(_){}}
$('scanClose').onclick=closeScan;
$('scanMode').onclick=e=>{const b=e.target.closest('[data-sm]');if(!b)return;if(b.dataset.sm==='inv'||scanMode==='inv'){openScan(b.dataset.sm);return}scanMode=b.dataset.sm;document.querySelectorAll('#scanMode [data-sm]').forEach(x=>x.setAttribute('aria-pressed',x===b));if(scanItem)showScanRes(scanItem.id)};
$('scanManual').onsubmit=e=>{e.preventDefault();const v=$('scanCode').value.trim();if(v)onCode(v,true)};
function pauseScan(){try{if(scanner&&scanner.isScanning)scanner.pause(true)}catch(_){}}
function resumeScan(){$('scanRes').hidden=true;scanItem=null;try{if(scanner&&scanner.getState&&scanner.getState()===3)scanner.resume()}catch(_){}}
async function onCode(code,manual){
  if(scanBusy)return;code=String(code).trim();if(!code)return;
  if(navigator.vibrate)try{navigator.vibrate(40)}catch(_){}
  pauseScan();
  if(bindId){
    try{await setField(bindId,{barcode:code});toast(t('Штрихкод привязан')+': '+nm(items[bindId]));const id=bindId;await closeScan();if(drawerId===id)renderDrawer()}
    catch(e){fail('Не удалось',e)}
    return;
  }
  const it=Object.values(items).find(x=>x.barcode&&x.barcode===code);
  if(it){sc={n:1,pk:false,fact:''};showScanRes(it.id);return}
  scanItem=null;
  $('scanRes').hidden=false;
  $('scanRes').innerHTML=`<div style="display:flex;gap:12px;align-items:center"><span class="jic c-amber" style="width:44px;height:44px">?</span><div><b style="font-size:18px">${esc(t('Код не найден'))}</b><div class="muted ltr">${esc(code)}</div></div></div>
    <p class="muted" style="margin:0">${esc(t('Привяжите этот штрихкод к позиции один раз — дальше она будет находиться сама.'))}</p>
    ${hasV2?`<button class="p" data-sr="pick" data-code="${esc(code)}">${esc(t('Привязать к позиции'))}</button>`:''}
    <button data-sr="again">${esc(t('Сканировать ещё'))}</button>`;
}
function showScanRes(id){
  const it=items[id];if(!it)return;scanItem=it;
  const per=it.per_pack>1,u=uL(it.unit),su=sc.pk&&per?PK():u,pcs=sc.pk&&per?sc.n*it.per_pack:sc.n;
  let body='';
  if(scanMode==='out'||scanMode==='in'){
    const isIn=scanMode==='in';const pkIn=isIn;
    body=`<div style="display:flex;align-items:center;gap:10px"><span class="step" style="flex:1;justify-content:space-between"><button data-sn="-1" aria-label="${esc(t('Меньше'))}" style="width:52px;height:52px">−</button><span style="text-align:center"><b style="font-size:28px;display:block;line-height:1">${fmtN(sc.n)}</b><span class="muted small">${esc(isIn?PK():su)}</span></span><button data-sn="1" aria-label="${esc(t('Больше'))}" style="width:52px;height:52px">+</button></span>
      ${per&&!isIn?`<div class="seg"><button data-spk="0" aria-pressed="${!sc.pk}">${esc(u)}</button><button data-spk="1" aria-pressed="${sc.pk}">${PK()}</button></div>`:''}</div>
      <button class="p" data-sr="${isIn?'in':'out'}" style="min-height:52px;font-size:17px">${esc(t(isIn?'Добавить':'Списать'))} ${fmtN(sc.n)} ${esc(isIn?PK():su)}${isIn?'':' · '+esc(t('на приёме'))}</button>`;
  }else{
    body=`<label class="fld" style="margin:0"><span>${esc(t('Фактически на полке'))} (${esc(per?PK():u)})</span><input id="scFact" type="number" min="0" step="any" inputmode="decimal" value="${esc(sc.fact)}" style="font-size:22px;font-weight:700;text-align:center"></label>
      <button class="p" data-sr="count" style="min-height:52px;font-size:17px">${esc(t('Сохранить пересчёт'))}</button>`;
  }
  $('scanRes').hidden=false;
  $('scanRes').innerHTML=`<div style="display:flex;gap:12px;align-items:center"><span class="jic c-ok" style="width:44px;height:44px"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg></span><div style="min-width:0"><b style="font-size:19px;display:block">${esc(nm(it))}</b><span class="muted small">${esc(t('на складе'))} ${qtyTxt(it,false)}</span></div></div>
    ${body}
    <div style="display:flex;gap:10px"><button style="flex:1" data-sr="open">${esc(t('Открыть карточку'))}</button><button style="flex:1" data-sr="again">${esc(t('Сканировать ещё'))}</button></div>`;
}
$('scanRes').onclick=async e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.sn){sc.n=Math.max(1,sc.n+ +b.dataset.sn);showScanRes(scanItem.id);return}
  if(b.dataset.spk){sc.pk=b.dataset.spk==='1';showScanRes(scanItem.id);return}
  const a=b.dataset.sr;
  if(a==='again'){resumeScan();return}
  if(a==='open'){const id=scanItem.id;await closeScan();openItem(id);return}
  if(a==='pick'){openPick(b.dataset.code);return}
  const it=scanItem;if(!it)return;
  scanBusy=true;
  try{
    if(a==='out'){const pcs=sc.pk&&it.per_pack>1?sc.n*it.per_pack:sc.n;await quick(it.id,-1,pcs,'На приёме')}
    if(a==='in'){
      const p={date:today(),supplier:it.supplier||'',number:'',lines:[{name:it.name,packs:sc.n,per_pack:it.per_pack||1,unit:it.unit||'',price:it.buy_price,batch:'',expiry:'',name_he:it.name_he||'',name_en:it.name_en||'',grp:it.grp||'Прочее',match:it.id}]};
      const {data:rid,error}=await sb.rpc('apply_receipt',{p});if(error)throw error;
      const u=pushUndo(t('приход')+' · '+nm(it),{receipt:rid});toast('+'+fmtN(sc.n)+' '+PK()+' · '+nm(it),{acts:[{label:t('Отменить'),fn:()=>doUndo(u)}]});await loadAll();
    }
    if(a==='count'){
      const f=num($('scFact').value);if(f==null){$('scFact').focus();scanBusy=false;return}
      const pcs=it.per_pack>1?f*it.per_pack:f,delta=r2(pcs-it.qty);
      if(delta)await move(it.id,delta,'count','',t('Пересчёт сканером'));
      if(hasV2)await sb.from('movements').insert({kind:'count',item_name:'',note:t('Пересчёт сканером')+': '+nm(it),by_email:me,delta:0});
      toast(delta?t('Исправлено')+': '+nm(it)+' '+(delta>0?'+':'')+fmtN(delta)+' '+uL(it.unit):t('Совпало')+': '+nm(it));await loadAll();
    }
    sc={n:1,pk:false,fact:''};resumeScan();
  }catch(err){fail('Не удалось',err)}
  scanBusy=false;
};
function openPick(code,mode,opt){
  mode=mode||'bind';const D=$('pickDlg');D.dataset.mode=mode;D.dataset.from=opt&&opt.from||'';D.dataset.sup=opt&&opt.sup||'';
  $('pickT').textContent=t(mode==='ladd'?'Какую позицию добавить в список':mode==='lbind'?'Какая это позиция на складе':mode==='rep'?'Заменить позицию в заказе':mode==='add'?'Добавить позицию в заказ':mode==='recon'?'Куда записать количество':'Привязать штрихкод к позиции');
  const from=opt&&opt.from&&items[opt.from];
  $('pickCode').textContent=mode==='bind'?t('Штрихкод')+': '+code:mode==='rep'?t('Вместо')+': '+nm(from)+' · '+fmtN(suggest(from))+' '+PK():(opt&&opt.sup?t('Поставщик')+': '+opt.sup:'');
  $('pickQ').value=mode==='rep'&&from?(String(nm(from)).match(/[\p{L}]{3,}/u)||[''])[0]:'';D.hidden=false;D.dataset.code=code||'';
  const draw=()=>{const q=norm($('pickQ').value);$('pickList').innerHTML=Object.values(items).filter(it=>it.id!==D.dataset.from).filter(it=>!q||[it.name,it.name_he,it.name_en].some(v=>norm(v).includes(q))).sort((a,b)=>nm(a).localeCompare(nm(b))).slice(0,60).map(it=>`<button class="opt" data-pid="${esc(it.id)}" style="width:100%;justify-content:space-between;border:0;border-bottom:1px solid var(--line);border-radius:0;font-weight:500;white-space:normal;text-align:start"><span>${esc(nm(it))}</span><span class="muted small">${qtyTxt(it,false)}${it.barcode?' · '+esc(t('есть код')):''}</span></button>`).join('')};
  $('pickQ').oninput=draw;draw();$('pickQ').focus();
}
$('pickList').onclick=async e=>{const b=e.target.closest('[data-pid]');if(!b)return;const code=$('pickDlg').dataset.code;
  const mode=$('pickDlg').dataset.mode||'bind';
  if(mode==='ladd'){$('pickDlg').hidden=true;await leAddItem(b.dataset.pid);return}
  if(mode==='lbind'){if(!lbRow)return;try{await bindRow(lbRow,b.dataset.pid);$('pickDlg').hidden=true;toast(t('Связано')+': '+lbRow.he+' → '+nm(items[b.dataset.pid]));lbRow=null;if(view==='check')renderCheck()}catch(err){fail('Не удалось',err)}return}
  if(mode==='recon'){const x=recInfoCache[+$('pickDlg').dataset.rec];if(!x)return;
    try{await recApply({...x,m:[]},b.dataset.pid);$('pickDlg').hidden=true;await loadAll();renderRecon();$('recDlg').hidden=false;toast(t('Записано на склад'))}catch(err){fail('Не удалось',err)}
    return}
  if(mode!=='bind'){
    const to=items[b.dataset.pid],from=items[$('pickDlg').dataset.from],sup=$('pickDlg').dataset.sup;if(!to)return;
    const prevTo={order_qty:to.order_qty,supplier:to.supplier||''},prevFrom=from?{order_qty:from.order_qty}:null;
    try{
      const q=mode==='rep'&&from?suggest(from):(to.order_qty>0?to.order_qty+1:suggest(to));
      const supTo=to.supplier||(mode==='rep'&&from?from.supplier:sup)||'';
      await setField(to.id,{order_qty:q,...(supTo!==(to.supplier||'')?{supplier:supTo}:{})});
      if(mode==='rep'&&from)await setField(from.id,{order_qty:0});
      $('pickDlg').hidden=true;renderOrder();buildNav();
      toast(mode==='rep'?t('Заменено')+': '+nm(from)+' → '+nm(to):t('Добавлено в заказ')+': '+nm(to),{acts:[{label:t('Отменить'),fn:async()=>{await setField(to.id,prevTo);if(prevFrom)await setField(from.id,prevFrom);renderOrder();buildNav()}}]});
    }catch(err){fail('Не удалось',err)}
    return}
  try{await setField(b.dataset.pid,{barcode:code});$('pickDlg').hidden=true;toast(t('Штрихкод привязан')+': '+nm(items[b.dataset.pid]));sc={n:1,pk:false,fact:''};showScanRes(b.dataset.pid)}catch(err){fail('Не удалось',err)}};
$('pickClose').onclick=()=>{$('pickDlg').hidden=true};

/* ================= ИНВЕНТАРИЗАЦИЯ ================= */
let cGroup='all',cFacts={};
const cKey=()=>'count:'+cGroup;
function loadFacts(){try{cFacts=JSON.parse(localStorage.getItem(cKey())||'{}')}catch(_){cFacts={}}}
function saveFacts(){try{localStorage.setItem(cKey(),JSON.stringify(cFacts))}catch(_){}}
function cItems(){
  const list=Object.values(items).filter(inStock);
  return list.filter(it=>cGroup==='all'||(GROUPS.includes(it.grp)?it.grp:'Прочее')===cGroup).sort(byNameU);
}
function factPcs(it){const f=cFacts[it.id];if(!f||f.v===''||f.v==null)return null;const v=num(f.v);if(v==null)return null;return f.pk&&it.per_pack>1?v*it.per_pack:v}
function renderCount(){
  loadFacts();
  const list=Object.values(items).filter(inStock);
  const present=GROUPS.filter(g=>list.some(it=>(GROUPS.includes(it.grp)?it.grp:'Прочее')===g));
  $('cChips').innerHTML=[['all',t('Все')]].concat(present.map(g=>[g,t(g)])).map(([k,l])=>`<button class="pill" data-cg="${esc(k)}" aria-pressed="${cGroup===k}">${esc(l)}</button>`).join('');
  const rows=cItems();
  $('cSub').textContent=lastRound?t('Последняя: {d}',{d:fmtD(String(lastRound.done_at).slice(0,10))})+' · '+t(lastRound.title||''):t('Пересчитайте, что лежит на полках — остатки исправятся сами');
  $('cList').innerHTML=rows.map(it=>{
    const f=cFacts[it.id]||{},p=factPcs(it),d=p==null?null:r2(p-it.qty),per=it.per_pack>1,pk=f.pk!=null?f.pk:per;
    return `<div class="crow ${p==null?(f.m==='low'?'mlow':f.m==='ok'?'same':''):d?'diff':'same'}" data-cid="${esc(it.id)}">
      <div class="nm"><b dir="auto" style="display:block;text-align:${lang==='he'?'right':'left'}">${esc(heOf(it)||it.name)}</b><span class="muted small">${esc(t('в системе'))} ${qtyTxt(it,false)}</span></div>
      <div class="nmen" dir="ltr">${enOf(it)?esc(enOf(it)):'<span class="miss">—</span>'}</div>
      <div class="mk" role="group" aria-label="${esc(t('Отметка'))}"><button type="button" class="mk-ok" data-mk="ok" data-id="${esc(it.id)}" aria-pressed="${f.m==='ok'}" title="${esc(t('Есть достаточно'))}" aria-label="${esc(t('Есть достаточно'))}">✓</button><button type="button" class="mk-low" data-mk="low" data-id="${esc(it.id)}" aria-pressed="${f.m==='low'}" title="${esc(t('Заканчивается'))}" aria-label="${esc(t('Заканчивается'))}">↓</button></div>
      ${p==null?'':`<span class="chip ${d?'c-amber':'c-ok'}">${d?(d>0?'+':'')+fmtN(d)+' '+esc(uL(it.unit)):esc(t('совпало'))}</span>`}
      <input data-cf="${esc(it.id)}" type="number" min="0" step="any" inputmode="decimal" value="${esc(f.v??'')}" placeholder="—" aria-label="${esc(t('Фактическое количество'))}">
      ${per?`<button class="unit" data-cu="${esc(it.id)}">${pk?PK():esc(uL(it.unit))}</button>`:`<span class="muted small" style="min-width:40px">${esc(uL(it.unit))}</span>`}
    </div>`}).join('')||`<div class="empty">${esc(t('Нет позиций'))}</div>`;
  updCount();
}
function updCount(){
  const rows=cItems();let done=0,diff=0;
  let low=0;rows.forEach(it=>{const p=factPcs(it),m=(cFacts[it.id]||{}).m;if(m==='low')low++;if(p!=null||m){done++;if(p!=null&&r2(p-it.qty))diff++}});
  $('cProg').textContent=t('Пересчитано {a} из {b}',{a:done,b:rows.length});
  $('cBar').style.width=(rows.length?done/rows.length*100:0)+'%';
  $('cSum').textContent=done?t('{n} расхождений · остатки обновятся после сохранения',{n:diff})+(low?' · '+t('{n} заканчивается → в список к заказу',{n:low}):''):t('Отметьте ✓ или ↓ или впишите, сколько лежит на полке');
  $('cSave').disabled=!done;
}
$('cChips').onclick=e=>{const b=e.target.closest('[data-cg]');if(!b)return;cGroup=b.dataset.cg;renderCount()};
$('cList').addEventListener('input',e=>{const id=e.target.dataset.cf;if(!id)return;const it=items[id];const f=cFacts[id]||{pk:it.per_pack>1};f.v=e.target.value;cFacts[id]=f;saveFacts();
  const row=e.target.closest('.crow'),p=factPcs(it),d=p==null?null:r2(p-it.qty);
  row.className='crow '+(p==null?'':d?'diff':'same');
  let ch=row.querySelector('.chip');if(p==null){if(ch)ch.remove()}else{if(!ch){ch=document.createElement('span');row.insertBefore(ch,e.target)}ch.className='chip '+(d?'c-amber':'c-ok');ch.textContent=d?(d>0?'+':'')+fmtN(d)+' '+uL(it.unit):t('совпало')}
  updCount()});
$('cList').onclick=e=>{const k=e.target.closest('[data-mk]');if(k){const id=k.dataset.id,f=cFacts[id]||{pk:items[id].per_pack>1};f.m=f.m===k.dataset.mk?'':k.dataset.mk;cFacts[id]=f;saveFacts();renderCount();return}
  const b=e.target.closest('[data-cu]');if(!b)return;const it=items[b.dataset.cu];const f=cFacts[it.id]||{pk:true};f.pk=!(f.pk!=null?f.pk:true);cFacts[it.id]=f;saveFacts();renderCount()};
$('cReset').onclick=()=>{cFacts={};saveFacts();renderCount()};
$('cSave').onclick=async()=>{
  const rows=cItems();const ch=[];let done=0;
  const lows=[];let oks=0;
  rows.forEach(it=>{const p=factPcs(it),m=(cFacts[it.id]||{}).m;if(m==='low')lows.push(it);if(m==='ok')oks++;if(p==null&&!m)return;done++;if(p==null)return;const d=r2(p-it.qty);if(d)ch.push({id:it.id,delta:d})});
  if(!done)return;
  $('cSave').disabled=true;
  const label=cGroup==='all'?t('Все'):t(cGroup);
  try{
    for(const c of ch)await move(c.id,c.delta,'count','',t('Инвентаризация')+': '+label);
    if(hasV2)for(const it of lows){try{await setField(it.id,{order_qty:suggest(it)})}catch(_){}}
    if(hasV2)await sb.from('movements').insert({kind:'count',item_name:'',note:t('{g} · {n} поз. · {m} расхождений',{g:label,n:done,m:ch.length})+(oks?' · ✓ '+oks:'')+(lows.length?' · ↓ '+lows.map(nm).join(', '):''),by_email:me,delta:0});
    cFacts={};saveFacts();
    const u=ch.length?pushUndo(t('инвентаризация')+' · '+label,{many:ch}):null;
    toast(t('Пересчёт сохранён: {n} поз., {m} расхождений',{n:done,m:ch.length})+(lows.length&&hasV2?' · '+t('{n} заканчивается → в список к заказу',{n:lows.length}):''),u?{acts:[{label:t('Отменить'),fn:()=>doUndo(u)}]}:{});
    await loadAll();
  }catch(e){fail('Не удалось сохранить',e)}
  $('cSave').disabled=false;
};

/* ================= К ЗАКАЗУ ================= */
let msgLang='he';
function msgText(sup,list){
  const L=msgLang;
  const name=it=>L==='he'?(heOf(it)||enOf(it)||it.name):(it.name);
  const pk=L==='he'?'אריזות':'уп.';
  const head=L==='he'?'שלום, הזמנה ממרפאה וטרינרית:':'Здравствуйте! Заказ от ветклиники:';
  const tail=L==='he'?'תודה!':'Спасибо!';
  return head+'\n'+list.map(it=>`• ${name(it)} — ${fmtN(suggest(it))} ${pk}`).join('\n')+'\n'+tail;
}
function renderOrder(){
  document.querySelectorAll('#msgLang [data-ml]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.ml===msgLang));
  const list=orderList();
  const total=list.reduce((s,it)=>s+(it.buy_price||0)*suggest(it),0);
  $('ordTotal').textContent=t('Весь заказ')+': '+(total?fmtS(total):'—');
  const exp=Object.values(items).filter(isExpected).sort((a,b)=>(a.supplier||'~').localeCompare(b.supplier||'~')||nm(a).localeCompare(nm(b)));
  Object.values(items).filter(arrived).forEach(it=>{if(it._arrClr)return;it._arrClr=1;setField(it.id,{order_qty:0,ordered_at:null}).catch(()=>{})});
  const expHtml=exp.length?`<section class="card" id="expCard"><div class="hd"><div><h2>${esc(t('Ожидаемые'))} <span class="muted" style="font-weight:400">${exp.length}</span></h2><div class="muted small">${esc(t('Заказано и ещё не пришло. Когда товар придёт — нажмите «Пришло» или внесите накладную в «Приход».'))}</div></div></div>
    <div class="scroll"><table class="ord"><thead><tr><th style="width:38%">${esc(t('Позиция'))}</th><th>${esc(t('Поставщик'))}</th><th>${esc(t('Заказано'))}</th><th>${esc(t('Когда'))}</th><th></th></tr></thead><tbody>
    ${exp.map(it=>`<tr data-eid="${esc(it.id)}"><td><button class="astext" data-open="${esc(it.id)}">${esc(nm(it))}</button></td><td class="small">${esc(it.supplier||'—')}</td><td><b>${fmtN(it.order_qty||0)}</b> ${PK()}</td><td class="small">${fmtDs(String(it.ordered_at).slice(0,10))}</td>
      <td class="n" style="white-space:nowrap"><button class="s" data-oexp="in">✓ ${esc(t('Пришло'))}${it.order_qty>0?' +'+fmtN(it.order_qty):''}</button> <button class="s" data-oexp="back" title="${esc(t('Вернуть в «К заказу»'))}">↩ ${esc(t('Не заказано'))}</button></td></tr>`).join('')}
    </tbody></table></div></section>`:'';
  if(!list.length){$('orderBody').innerHTML=expHtml+`<div class="card empty">${esc(t('Нечего заказывать: всё выше минимума. Минимальный остаток задаётся в карточке позиции.'))}${hasV2?`<div style="margin-top:12px"><button class="p" data-os="add">+ ${esc(t('Добавить позицию'))}</button></div>`:''}</div>`;return}
  const showExp=expHtml;
  const by={};list.forEach(it=>{const k=it.supplier||'';(by[k]=by[k]||[]).push(it)});
  $('orderBody').innerHTML=Object.keys(by).sort((a,b)=>!a?1:!b?-1:a.localeCompare(b)).map(sup=>{
    const rows=by[sup].sort(byNameU);
    const s=suppliers[sup]||{},sum=rows.reduce((x,it)=>x+(it.buy_price||0)*suggest(it),0);
    const chan=s.channel==='email'?t('Заказ по почте'):s.channel==='other'?t('Другой способ'):t('Заказ по WhatsApp');
    return `<section class="card" data-sup="${esc(sup)}">
      <div class="hd"><div><h2>${esc(sup||t('Без поставщика'))}</h2><div class="muted small">${sup?esc(t('{n} позиций',{n:rows.length})):esc(t('Выберите поставщика в строке или «Указать всем»'))}</div></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          ${!sup&&hasV2?`<span class="supall"><input list="supList" data-osall placeholder="${esc(t('Поставщик для всех'))}" aria-label="${esc(t('Поставщик для всех'))}"><button class="s" data-os="all">${esc(t('Указать всем'))}</button></span>`:''}
          ${hasV2&&sup?`<button class="p" data-os="done">✓ ${esc(t('Всё заказано'))}</button>`:''}
          <span class="icobtns">
            ${hasV2?`<button class="ico" data-os="add" title="${esc(t('Добавить позицию'))}" aria-label="${esc(t('Добавить позицию'))}"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg></button>`:''}
            <button class="ico" data-os="copy" title="${esc(t('Копировать'))}" aria-label="${esc(t('Копировать'))}"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/></svg></button>
            <button class="ico" data-os="dl" title="${esc(t('Скачать (Excel)'))}" aria-label="${esc(t('Скачать (Excel)'))}"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 10l5 5 5-5M4 21h16"/></svg></button>
            <button class="ico" data-os="print" title="${esc(t('Печать'))}" aria-label="${esc(t('Печать'))}"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 14h12v7H6z"/></svg></button>
          </span>
        </div></div>
      <div class="scroll"><table class="ord"><thead><tr><th style="width:38%">${esc(t('Позиция'))}</th><th>${esc(t('Сейчас / мин.'))}</th><th>${esc(t('Заказать'))}</th><th class="n">${esc(t('Цена'))}</th><th class="n">${esc(t('Сумма'))}</th><th></th></tr></thead><tbody>
      ${rows.map(it=>`<tr data-oid="${esc(it.id)}"><td><button class="astext" data-open="${esc(it.id)}">${esc(nm(it))}</button>${hasV2?supSelect(it,'data-osup'):''}${it.ordered_at?` <span class="chip c-acc" style="font-size:11px">${esc(t('заказано'))} ${fmtDs(it.ordered_at.slice(0,10))}</span>`:''}</td>
        <td class="c-now"><b style="color:var(--warn)">${fmtN(packsOf(it))}</b> / ${fmtN(it.min_packs)} ${PK()}</td>
        <td class="c-st"><span class="step"><button data-oq="-1" aria-label="${esc(t('Меньше'))}">−</button><span class="v">${fmtN(suggest(it))}</span><button data-oq="1" aria-label="${esc(t('Больше'))}">+</button></span></td>
        <td class="n c-pr">${it.buy_price!=null?'₪ '+fmtM(it.buy_price):'—'}</td>
        <td class="n c-sum">${it.buy_price!=null?fmtS(it.buy_price*suggest(it)):'—'}</td>
        <td class="n" style="white-space:nowrap">${hasV2?`<button class="s" data-orep="${esc(it.id)}" title="${esc(t('Заменить на другую позицию'))}" aria-label="${esc(t('Заменить на другую позицию'))}">⇄</button>`:''}${hasV2?`<button class="s" data-oq="done" title="${esc(t('Отметить заказанным — перейдёт в «Ожидаемые»'))}">✓ ${esc(t('Заказано'))}</button> `:''}<button class="s" data-oq="x" aria-label="${esc(t('Пока не заказываем'))}" title="${esc(t('Пока не заказываем — убрать из заказа'))}">✕</button></td></tr>`).join('')}
      </tbody><tfoot><tr><td>${esc(t('Итого'))} · ${rows.length}</td><td></td><td></td><td></td><td class="n">${sum?fmtS(sum):'—'}</td><td></td></tr></tfoot></table></div>
      <p class="muted small" style="margin:12px 18px 6px">${esc(t('Сообщение поставщику'))}</p>
      <div class="msg" dir="${msgLang==='he'?'rtl':'ltr'}">${esc(msgText(sup,rows))}</div>
    </section>`}).join('')+showExp;
}
/* выбор поставщика списком: все известные поставщики, «без поставщика» и «новый…» */
function supNames(){return [...new Set([...Object.keys(suppliers),...Object.values(items).map(i=>i.supplier).filter(Boolean)].map(canonSup))].sort((a,b)=>a.localeCompare(b))}
function supSelect(it,attr){
  const cur=it.supplier||'';
  return `<select class="supin${cur?'':' empty'}" ${attr}="${esc(it.id)}" aria-label="${esc(t('Поставщик'))}">
    <option value=""${cur?'':' selected'}>${esc(t(cur?'— без поставщика —':'Указать поставщика…'))}</option>
    ${supNames().map(s=>`<option value="${esc(s)}"${s===cur?' selected':''}>${esc(s)}</option>`).join('')}
    <option value="__new">+ ${esc(t('Новый поставщик…'))}</option></select>`;
}
function pickSup(el){
  let v=el.value;
  if(v==='__new'){v=(prompt(t('Название нового поставщика'))||'').trim();if(!v){const it=items[el.getAttribute('data-osup')||el.getAttribute('data-dsup')];el.value=it&&it.supplier||'';return null}}
  return v;
}
async function setSupplier(ids,sup){
  sup=canonSup(sup);const prev=ids.map(id=>({id,s:items[id].supplier||''})).filter(p=>p.s!==sup);if(!prev.length)return;
  try{
    const {error}=await sb.from('items').update({supplier:sup,updated_at:new Date().toISOString(),updated_by:me}).in('id',prev.map(p=>p.id));if(error)throw error;
    prev.forEach(p=>items[p.id].supplier=sup);
    if(sup&&!suppliers[sup]){const {error:e2}=await sb.from('suppliers').upsert({name:sup},{onConflict:'name',ignoreDuplicates:true});if(!e2)suppliers[sup]={name:sup,channel:'whatsapp',contact:'',lang:'he'};
      $('supList').innerHTML=Object.keys(suppliers).map(s=>`<option value="${esc(s)}">`).join('')}
    renderView();if(drawerId&&!$('drawerWrap').hidden)renderDrawer();
    toast((prev.length>1?t('Поставщик указан: {n} поз.',{n:prev.length}):t('Поставщик'))+(sup?': '+sup:' — '+t('убран')),{acts:[{label:t('Отменить'),fn:async()=>{for(const p of prev){await sb.from('items').update({supplier:p.s}).eq('id',p.id);items[p.id].supplier=p.s}renderView();if(drawerId&&!$('drawerWrap').hidden)renderDrawer()}}]});
  }catch(err){fail('Не удалось сохранить',err)}
}
document.addEventListener('change',e=>{
  const el=e.target;if(!el.matches)return;
  if(el.matches('[data-dgrp]')){const id=el.dataset.dgrp,it=items[id],prev=it.grp,g=el.value;
    (async()=>{try{await setField(id,{grp:g,...('species' in it?{species:g!=='Корма'&&isFood(it)?'-':(it.species==='-'?'':it.species)}:{})});renderView();renderDrawer();
      toast(nm(it)+' → '+t(g),{acts:[{label:t('Отменить'),fn:async()=>{await setField(id,{grp:prev});renderView();if(drawerId===id)renderDrawer()}}]})}catch(err){fail('Не удалось сохранить',err)}})();return}
  if(el.matches('[data-osup],[data-dsup]')){const v=pickSup(el);if(v!=null)setSupplier([el.dataset.osup||el.dataset.dsup],v)}
});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches&&e.target.matches('[data-osall]')){e.preventDefault();e.target.blur();if(e.target.matches('[data-osall]'))e.target.closest('[data-sup]').querySelector('[data-os="all"]').click()}});
$('msgLang').onclick=e=>{const b=e.target.closest('[data-ml]');if(!b)return;msgLang=b.dataset.ml;renderOrder()};
const ordT={};
$('orderBody').onclick=async e=>{
  const b=e.target.closest('button');if(!b)return;
  const tr=b.closest('tr'),card=b.closest('[data-sup]');
  if(b.dataset.orep){openPick('','rep',{from:b.dataset.orep});return}
  if(b.dataset.oexp){const it=items[b.closest('[data-eid]').dataset.eid];if(!it)return;b.disabled=true;
    try{
      if(b.dataset.oexp==='in'){const add=r2((it.order_qty||0)*((+it.per_pack||1)>1?+it.per_pack:(bagW(it)||1)));
        if(add)await move(it.id,add,'adjust',t('Получено по заказу'),'');
        await setField(it.id,{ordered_at:null,order_qty:0});
        toast(t('Пришло')+': '+nm(it)+(add?' · '+qtyTxt(items[it.id],false):''),{acts:add?[{label:t('Отменить'),fn:async()=>{await move(it.id,-add,'adjust',t('Отмена'),'');await setField(it.id,{ordered_at:ordStamp(),order_qty:it.order_qty||0});renderOrder()}}]:[]});
      }else{await setField(it.id,{ordered_at:null});toast(t('Возвращено в «К заказу»')+': '+nm(it))}
    }catch(err){fail('Не удалось',err);b.disabled=false;return}
    renderOrder();buildNav();return}
  if(b.dataset.os==='add'){openPick('','add',{sup:card?card.dataset.sup:''});return}
  if(b.dataset.os==='all'){const v=card.querySelector('[data-osall]').value.trim();if(!v){card.querySelector('[data-osall]').focus();return}
    setSupplier([...card.querySelectorAll('tr[data-oid]')].map(r=>r.dataset.oid),v);return}
  if(b.dataset.oq){
    const it=items[tr.dataset.oid];
    if(!hasV2){toast(t('Нужно обновить базу.'),{err:true});return}
    if(b.dataset.oq==='done'){await markOrdered([it]);toast(t('Заказано')+': '+nm(it)+' → '+t('Ожидаемые'),{acts:[{label:t('Отменить'),fn:async()=>{await setField(it.id,{ordered_at:null});renderOrder();buildNav()}}]});return}
    if(b.dataset.oq==='x'){try{await setField(it.id,{order_qty:0});const u=pushUndo(t('убрано из заказа'),{prev:{...it}});renderOrder();buildNav();toast(t('Убрано из заказа')+': '+nm(it),{acts:[{label:t('Отменить'),fn:()=>doUndo(u)}]})}catch(err){fail('Не удалось',err)}return}
    it.order_qty=Math.max(1,suggest(it)+ +b.dataset.oq);renderOrder();
    clearTimeout(ordT[it.id]);ordT[it.id]=setTimeout(()=>setField(it.id,{order_qty:it.order_qty}).catch(err=>fail('Не удалось',err)),600);
    return;
  }
  if(!card)return;
  const sup=card.dataset.sup,rows=orderList().filter(it=>(it.supplier||'')===sup),txt=msgText(sup,rows),s=suppliers[sup]||{};
  if(b.dataset.os==='set'){openSup(sup);return}
  if(b.dataset.os==='copy'){try{await navigator.clipboard.writeText(txt);toast(t('Скопировано'))}catch(_){toast(t('Не удалось скопировать'),{err:true})}return}
  if(b.dataset.os==='dl'){try{await orderXlsx(sup,rows)}catch(err){fail('Не удалось',err);return}return}
  if(b.dataset.os==='print'){orderPrint(sup,rows);return}
  if(b.dataset.os==='done'){if(!rows.length)return;await markOrdered(rows);toast(t('Заказано: {n}',{n:rows.length})+' → '+t('Ожидаемые'),{acts:[{label:t('Отменить'),fn:async()=>{for(const it of rows)await setField(it.id,{ordered_at:null});renderOrder();buildNav()}}]});return}
  if(b.dataset.os==='send'){
    if(s.channel==='email'){location.href='mailto:'+encodeURIComponent(s.contact||'')+'?subject='+encodeURIComponent(msgLang==='he'?'הזמנה':'Заказ')+'&body='+encodeURIComponent(txt)}
    else{const ph=String(s.contact||'').replace(/\D/g,'').replace(/^0/,'972');window.open('https://wa.me/'+(ph||'')+'?text='+encodeURIComponent(txt),'_blank')}
  }
};
function orderRows(rows){return rows.map((it,i)=>({n:i+1,he:heOf(it)||it.name,en:enOf(it),q:suggest(it),pr:it.buy_price,sum:it.buy_price!=null?it.buy_price*suggest(it):null}))}
async function orderXlsx(sup,rows){
  await loadScript(XLSX_SRC);
  const R=orderRows(rows),d=new Date().toISOString().slice(0,10);
  const aoa=[[t('Заказ'),sup||t('Без поставщика')],[t('Дата'),fmtD(d)],[],['#',t('Название (иврит)'),t('Название (English)'),t('Упаковок'),t('Цена, ₪'),t('Сумма, ₪')],...R.map(r=>[r.n,r.he,r.en,r.q,r.pr??'',r.sum??'']),[],['','','',t('Итого'),'',R.reduce((a,r)=>a+(r.sum||0),0)||'']];
  const ws=XLSX.utils.aoa_to_sheet(aoa);ws['!cols']=[{wch:5},{wch:40},{wch:36},{wch:10},{wch:10},{wch:12}];
  const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,t('Заказ'));
  XLSX.writeFile(wb,(t('Заказ')+' '+(sup||t('Без поставщика'))+' '+d).replace(/[^\p{L}\p{N} ._-]/gu,'')+'.xlsx');
}
function orderPrint(sup,rows){
  const w=window.open('','_blank');if(!w){toast(t('Разрешите всплывающие окна для печати'),{err:true});return}
  const R=orderRows(rows),tot=R.reduce((a,r)=>a+(r.sum||0),0),d=new Date();
  w.document.write(`<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><title>${esc(t('Заказ'))} ${esc(sup||'')} ${fmtD(d.toISOString().slice(0,10))}</title><style>
  body{font:13px/1.4 -apple-system,Segoe UI,Arial,sans-serif;color:#1a1530;margin:24px}h1{font-size:20px;margin:0 0 4px}.m{color:#666;margin-bottom:14px}
  table{width:100%;border-collapse:collapse}th,td{border:1px solid #ddd;padding:6px 8px;text-align:start}th{background:#f4f2f8}td.n{text-align:end;white-space:nowrap}tfoot td{font-weight:700;background:#f4f2f8}
  @media print{body{margin:12mm}button{display:none}}button{font:600 14px sans-serif;padding:8px 16px;border-radius:10px;border:0;background:#6d28d9;color:#fff;margin-bottom:12px}</style></head><body>
  <button onclick="print()">${esc(t('Печать'))}</button>
  <h1>${esc(t('Заказ'))}: <span dir="auto">${esc(sup||t('Без поставщика'))}</span></h1>
  <div class="m">${fmtD(d.toISOString().slice(0,10))} · ${esc(t('Склад клиники'))}</div>
  <table><thead><tr><th>#</th><th>${esc(t('Название (иврит)'))}</th><th>${esc(t('Название (English)'))}</th><th>${esc(t('Упаковок'))}</th><th>${esc(t('Цена, ₪'))}</th><th>${esc(t('Сумма, ₪'))}</th></tr></thead>
  <tbody>${R.map(r=>`<tr><td>${r.n}</td><td dir="auto">${esc(r.he)}</td><td dir="ltr">${esc(r.en)}</td><td class="n">${fmtN(r.q)}</td><td class="n">${r.pr!=null?fmtM(r.pr):''}</td><td class="n">${r.sum!=null?fmtM(r.sum):''}</td></tr>`).join('')}</tbody>
  <tfoot><tr><td colspan="3">${esc(t('Итого'))} · ${R.length}</td><td></td><td></td><td class="n">${tot?fmtM(tot):''}</td></tr></tfoot></table>
  <script>setTimeout(()=>print(),400)<\/script></body></html>`);
  w.document.close();
}
async function markOrdered(rows){
  if(!hasV2)return;
  const now=ordStamp();
  for(const it of rows){try{await setField(it.id,{ordered_at:now,order_qty:suggest(it)});it.ordered_at=now}catch(e){fail('Не удалось',e)}}
  renderOrder();buildNav();
}
function openSup(name){
  const s=suppliers[name]||{channel:'whatsapp',contact:''};
  $('supT').textContent=name;$('supCh').value=s.channel||'whatsapp';$('supContact').value=s.contact||'';$('supDlg').hidden=false;$('supDlg').dataset.name=name;
}
$('supClose').onclick=()=>{$('supDlg').hidden=true};
$('supSave').onclick=async()=>{
  const name=$('supDlg').dataset.name;
  const row={name,channel:$('supCh').value,contact:$('supContact').value.trim(),updated_at:new Date().toISOString()};
  const {error}=await sb.from('suppliers').upsert(row);
  if(error){fail('Не удалось сохранить',error);return}
  suppliers[name]=row;$('supDlg').hidden=true;renderOrder();toast(t('Сохранено'));
};

/* ================= ЖУРНАЛ ================= */
let jFilter='all',jAll=[];
const JF=[['all','Все'],['in','Приход'],['out','Списания'],['count','Инвентаризация'],['other','Правки и отмены']];
function renderJournal(){
  if(!hasV2){$('jChips').innerHTML='';$('jList').innerHTML=`<div class="empty">${esc(t('Журнал заработает после обновления базы'))}</div>`;$('jMore').hidden=true;return}
  if(!jAll.length||jAll[0]&&moves[0]&&moves[0].id>jAll[0].id)jAll=moves.slice();
  $('jChips').innerHTML=JF.map(([k,l])=>`<button class="pill" data-jf="${k}" aria-pressed="${jFilter===k}">${esc(t(l))}</button>`).join('');
  const q=norm($('jq').value);
  const rows=jAll.filter(m=>(jFilter==='all'||(jFilter==='other'?!['in','out','count'].includes(m.kind):m.kind===jFilter))&&(!q||[m.item_name,m.by_email,m.reason,m.note,items[m.item_id]&&nm(items[m.item_id])].some(v=>norm(v).includes(q))));
  let html='',day='';
  rows.forEach(m=>{const d=ymd(new Date(m.at));if(d!==day){day=d;html+=`<div class="grow-h" style="font-weight:600">${esc(new Date(m.at).toLocaleDateString(lang==='he'?'he-IL':'ru-RU',{weekday:'long',day:'numeric',month:'long'}))}</div>`}html+=jRow(m)});
  $('jList').innerHTML=html||`<div class="empty">${esc(t('Ничего не найдено'))}</div>`;
  $('jMore').hidden=jAll.length<300||jAll.length%300!==0;
}
$('jChips').onclick=e=>{const b=e.target.closest('[data-jf]');if(!b)return;jFilter=b.dataset.jf;renderJournal()};
$('jq').oninput=renderJournal;
$('jMore').onclick=async()=>{const min=jAll[jAll.length-1].id;const {data,error}=await sb.from('movements').select('*').lt('id',min).order('id',{ascending:false}).limit(300);if(error){fail('Не удалось',error);return}jAll=jAll.concat(data||[]);if(!data||data.length<300)$('jMore').dataset.end='1';renderJournal();if($('jMore').dataset.end)$('jMore').hidden=true};

/* ================= ДУБЛИ ================= */
let notDup=new Set();try{notDup=new Set(JSON.parse(localStorage.getItem('notdup')||'[]'))}catch(_){}
const pairKey=(a,b)=>[a.id,b.id].sort().join('|');
let fdGen=-1,fdCache=[];
function findDupes(){if(fdGen===GEN)return fdCache;fdGen=GEN;return fdCache=findDupes0()}
function findDupes0(){
  const list=Object.values(items).filter(inStock);
  list.forEach(it=>{if(!it._fold)it._fold={n:foldName(it.name),h:foldName(it.name_he),e:foldName(it.name_en)}});
  const idc=new Map(list.map(it=>[it.id,identity(it)]));
  const out=[];
  for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++){
    const a=list[i],b=list[j];
    if(notDup.has(pairKey(a,b)))continue;
    if((+a.per_pack||1)!==(+b.per_pack||1))continue;
    const A=idc.get(a.id),B=idc.get(b.id);
    if(!strengthEqual(A.strength,B.strength))continue;
    if((A.strength||'')!==(B.strength||'')&&!strengthEqual(A.strength,B.strength))continue;
    if(isDup(a,b))out.push([a,b]);
  }
  return out;
}
function closeTxt(x,y){if(!x||!y)return false;if(x===y)return true;if(Math.min(x.length,y.length)<10)return false;return lev(x,y)<=(Math.min(x.length,y.length)>=20?2:1)}
const dietCode=s=>(String(s||'').toLowerCase().match(/\b([a-z])\s?\/\s?d\b/)||[])[1]||'';
function isDup(a,b){
  {const ca=dietCode((a.name_en||'')+' '+(a.name||'')),cb=dietCode((b.name_en||'')+' '+(b.name||''));if(ca&&cb&&ca!==cb)return false}
  {const sp=x=>{const v=[x.name,x.name_he,x.name_en].join(' ').toLowerCase();const c=/\b(cat|cats|feline)\b|חתול|кош/.test(v),d=/\b(dog|dogs|canine)\b|כלב(?!ת)|соб/.test(v);return c&&!d?'c':d&&!c?'d':''};const x=sp(a),y=sp(b);if(x&&y&&x!==y)return false}
  const fa=a._fold||(a._fold={n:foldName(a.name),h:foldName(a.name_he),e:foldName(a.name_en)}),fb=b._fold||(b._fold={n:foldName(b.name),h:foldName(b.name_he),e:foldName(b.name_en)});
  const na=fa.n,nb=fb.n,ha=fa.h,hb=fb.h,ea=fa.e,eb=fb.e;
  if(ha&&hb&&!closeTxt(ha,hb))return false;
  if(ea&&eb&&!closeTxt(ea,eb))return false;
  return closeTxt(na,nb)||(ha&&ha===hb&&(!ea||!eb||closeTxt(ea,eb)))||(ea&&ea===eb&&(!ha||!hb||closeTxt(ha,hb)));
}
function recOf(id){return receipts.filter(r=>(r.lines||[]).some(l=>l&&l.item_id===id))}
let dupes=[];
function renderDupNote(){
  dupes=findDupes();
  $('dupNote').hidden=!dupes.length;
  if(dupes.length)$('dupTxt').textContent=t('Похоже на дубли: {n} пар позиций с почти одинаковым названием.',{n:dupes.length});
}
function renderDupList(){
  dupes=findDupes();
  if(!dupes.length){$('dupList').innerHTML=`<div class="empty">${esc(t('Дублей не осталось'))}</div>`;return}
  $('dupList').innerHTML=dupes.map(([a,b],i)=>{
    const ra=recOf(a.id),rb=recOf(b.id);
    const sameInv=ra.some(x=>x.number&&rb.some(y=>y.id!==x.id&&y.number===x.number&&norm(y.supplier)===norm(x.supplier)));
    const pref=keepFirst(a,b)[0].id;
    const side=it=>{const rs=recOf(it.id);return `<label style="flex:1 1 220px;min-width:0;border:1px solid var(--line);border-radius:12px;padding:10px 12px;display:block;cursor:pointer"><span class="chk small" style="min-height:28px"><input type="radio" name="dk${i}" value="${esc(it.id)}"${it.id===pref?' checked':''}>${esc(t('Оставить это название'))}</span><b style="display:block">${esc(it.name)}</b><span class="muted small">${esc(heOf(it)||'')}</span><div style="margin-top:4px">${qtyTxt(it)}</div><div class="muted small">${rs.length?rs.slice(0,3).map(r=>fmtD(r.date)+(r.number?' №'+esc(r.number):'')).join(', '):esc(t('без накладной'))}</div></label>`};
    return `<div class="card" style="padding:12px"><div style="display:flex;gap:10px;flex-wrap:wrap">${side(a)}${side(b)}</div>
      ${sameInv?`<p class="small" style="color:var(--amber);margin:8px 0 0"><b>${esc(t('Похоже, одну и ту же накладную провели дважды.'))}</b> ${esc(t('Тогда остаток задвоен — лучше оставить одну позицию без сложения.'))}</p>`:''}
      <div class="acts" style="margin-top:10px">${isAdmin?`<button class="p" data-dm="${i}">${esc(t('Объединить и сложить остатки'))}</button><button data-dk="${i}">${esc(t('Оставить одну без сложения'))}</button>`:`<span class="muted small">${esc(t('Объединить может администратор'))}</span>`}<button class="s" data-dn="${i}">${esc(t('Это разные'))}</button></div></div>`}).join('');
}
$('dupOpen').onclick=()=>{renderDupList();$('dupDlg').hidden=false};
$('dupClose').onclick=()=>{$('dupDlg').hidden=true};
$('dupDlg').onclick=e=>{if(e.target.id==='dupDlg')$('dupDlg').hidden=true};
function keepFirst(a,b){
  const score=it=>(it.sell_price!=null?2:0)+(isHe(it.name)?1:0)+recOf(it.id).length;
  return score(b)>score(a)?[b,a]:[a,b];
}
$('dupList').onclick=async e=>{
  const bt=e.target.closest('button');if(!bt)return;
  const i=+(bt.dataset.dm??bt.dataset.dk??bt.dataset.dn);const pr=dupes[i];if(!pr)return;
  const kid=($('dupList').querySelector(`input[name=dk${i}]:checked`)||{}).value;
  const [keep,drop]=kid?(kid===pr[0].id?[pr[0],pr[1]]:[pr[1],pr[0]]):keepFirst(pr[0],pr[1]);
  bt.disabled=true;
  try{
    if(bt.dataset.dn!=null){notDup.add(pairKey(pr[0],pr[1]));bumpGen();try{localStorage.setItem('notdup',JSON.stringify([...notDup]))}catch(_){}if(typeof metaSave==='function')metaSave({__notDup:[...notDup]}).catch(()=>{})}
    else if(bt.dataset.dm!=null){await mergePair(keep.id,drop.id);toast(t('Объединено в «{n}». Вторая позиция убрана.',{n:keep.name}))}
    else{
      const qtyBefore=keep.qty;
      await mergePair(keep.id,drop.id);
      if(items[keep.id]&&items[keep.id].qty!==Math.max(qtyBefore,drop.qty))await move(keep.id,Math.max(qtyBefore,drop.qty)-items[keep.id].qty,'adjust',t('Дубль накладной'),'');
      toast(t('Оставлена одна позиция: «{n}»',{n:keep.name}));await loadAll();
    }
  }catch(err){fail('Не удалось',err)}
  renderDupList();renderDupNote();if(!dupes.length)$('dupDlg').hidden=true;
};

/* печать склада: то, что сейчас на экране (категория, поиск, сортировка) */
$('stPrint').onclick=()=>{
  const w=window.open('','_blank');if(!w){toast(t('Разрешите всплывающие окна для печати'),{err:true});return}
  const rows=stockShown().slice(),d=new Date().toISOString().slice(0,10);
  if(stockFilter==='all'){const ord=it=>GROUPS.indexOf(grpOf(it));rows.sort((a,b)=>ord(a)-ord(b))}
  const title=stockFilter==='all'?t('Все'):stockFilter==='low'?t('Мало'):stockFilter==='exp'?t('Скоро срок'):t(stockFilter);
  let body='',g='';
  rows.forEach(it=>{const gg=grpOf(it);if(stockFilter==='all'&&gg!==g){g=gg;body+=`<tr class="sh"><td colspan="4">${esc(t(gg))}</td></tr>`}
    const e=nearExp(it);body+=`<tr><td dir="auto">${esc(heOf(it)||it.name)}</td><td dir="ltr">${esc(enOf(it)||'')}</td><td class="n">${esc(qtyTxt(it,false).replace(/<[^>]+>/g,''))}</td><td class="n">${e?fmtD(e):''}</td></tr>`});
  w.document.write(`<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><title>${esc(t('Склад'))} ${fmtD(d)}</title><style>
  body{font:12px/1.35 -apple-system,Segoe UI,Arial,sans-serif;color:#1a1530;margin:24px}h1{font-size:20px;margin:0 0 4px}.m{color:#666;margin-bottom:12px}
  table{width:100%;border-collapse:collapse}th,td{border:1px solid #ddd;padding:4px 6px;text-align:start}th{background:#f4f2f8}td.n{white-space:nowrap}.sh td{background:#ece8f6;font-weight:700}
  @media print{body{margin:10mm}button{display:none}tr{page-break-inside:avoid}}button{font:600 14px sans-serif;padding:8px 16px;border-radius:10px;border:0;background:#6d28d9;color:#fff;margin-bottom:12px}</style></head><body>
  <button onclick="print()">${esc(t('Печать'))}</button><h1>${esc(t('Склад'))} · ${esc(title)}</h1><div class="m">${fmtD(d)} · ${rows.length} ${esc(t('позиций'))}</div>
  <table><thead><tr><th>${esc(t('Название (иврит)'))}</th><th>${esc(t('Название (English)'))}</th><th>${esc(t('Остаток'))}</th><th>${esc(t('Ближайший срок'))}</th></tr></thead><tbody>${body}</tbody></table>
  <script>setTimeout(()=>print(),400)<\/script></body></html>`);w.document.close();
};

document.addEventListener('click',e=>{if(e.target.closest('[data-newitem]'))openNew(view==='stock'&&stockFilter&&GROUPS.includes(stockFilter)?stockFilter:null)});

$('invCam').onclick=()=>{closeScan();go('intake');$('cam').click()};
$('invFile').onclick=()=>{closeScan();go('intake');$('file').click()};

/* распознать упаковку по фото и заполнить карточку новой позиции */
async function eAiRecognize(files){
  files=[...files||[]].slice(0,4);if(!files.length||!cur||!cur._new)return;
  $('eAiSt').textContent=t('Распознаю упаковку… обычно 10–20 секунд');$('eSave').disabled=true;
  try{
    const images=[];for(const f of files){const b=await shrink(f);images.push({media_type:'image/jpeg',data:await b64(b)})}
    const known=Object.values(items).map(it=>({id:it.id,name:it.name,name_he:it.name_he||'',name_en:it.name_en||'',per_pack:it.per_pack,unit:it.unit}));
    const d=await ai({mode:'invoice',images,pdfs:[],text:'Это НЕ накладная, а фото упаковки одного ветеринарного препарата или товара. Верни ровно одну строку: название на иврите и английском (бренд, форма, дозировка, вес/объём), группу, единицу и сколько единиц в упаковке. Количество упаковок = 1.',known});
    const l=d&&Array.isArray(d.lines)&&d.lines[0];if(!l)throw new Error(t('Не удалось распознать. Сфотографируйте упаковку ровнее, чтобы было видно название.'));
    if(l.name_he)$('eHe').value=l.name_he;if(l.name_en)$('eEn').value=l.name_en;
    if(!$('eName').value)$('eName').value=l.name_he||l.name_en||l.name||'';
    if(l.grp&&GROUPS.includes(l.grp))$('eGrp').value=l.grp;
    const u=normUnit(l.unit||'');if(u&&[...$('eUnit').options].some(o=>o.value===u))$('eUnit').value=u;
    if(+l.per_pack>0)$('ePer').value=+l.per_pack;
    if(l.price!=null&&!$('eBuy').value)$('eBuy').value=l.price;
    if(l.expiry)cur._expiry=l.expiry;
    const m=l.match&&items[l.match];
    $('eAiSt').innerHTML=m?esc(t('Похоже, эта позиция уже есть на складе: «{n}».',{n:nm(m)}))+` <button type="button" class="astext" data-eaiopen="${esc(m.id)}">${esc(t('Открыть её'))}</button>`:esc(t('Готово — проверьте поля и нажмите «Сохранить».'));
  }catch(e){$('eAiSt').textContent=t('Ошибка распознавания')+': '+e.message}
  finally{$('eSave').disabled=false}
}
$('eAiCam').onchange=e=>{eAiRecognize(e.target.files);e.target.value=''};
$('eAiFile').onchange=e=>{eAiRecognize(e.target.files);e.target.value=''};
document.addEventListener('click',e=>{const b=e.target.closest('[data-eaiopen]');if(!b)return;closeDlg();openItem(b.dataset.eaiopen)});
