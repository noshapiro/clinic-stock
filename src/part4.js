
/* ================= ВЫБОР И УДАЛЕНИЕ ================= */
function syncSel(box,btn,ids){
  const n=ids.filter(id=>picked.has(id)).length;
  if(box){box.checked=ids.length>0&&n===ids.length;box.indeterminate=n>0&&n<ids.length}
  if(!btn)return;
  if(btn.dataset.sure==='1'){btn.disabled=false;return}
  btn.disabled=n===0;
  btn.textContent=n?t('Удалить выбранные')+` (${n})`:t('Удалить выбранные');
}
function onPick(e,box,btn,idsFn){
  const ck=e.target;if(!ck.dataset||!ck.dataset.ck)return;
  if(ck.checked)picked.add(ck.dataset.ck);else picked.delete(ck.dataset.ck);
  btn.dataset.sure='';syncSel(box,btn,idsFn());
  if(btn.id==='delPrice')syncMerge();if(btn.id==='delStock')syncMergeStock();
}
function wireAll(box,idsFn){box.onchange=()=>{idsFn().forEach(id=>box.checked?picked.add(id):picked.delete(id));['delStock','delSum','delPrice'].forEach(id=>$(id).dataset.sure='');renderView()}}
function wireDel(btn,box,idsFn){
  btn.onclick=async()=>{
    const ids=idsFn().filter(id=>picked.has(id));if(!ids.length)return;
    if(btn.dataset.sure!=='1'){btn.dataset.sure='1';btn.disabled=false;btn.textContent=t('Точно удалить {n}?',{n:ids.length});setTimeout(()=>{btn.dataset.sure='';syncSel(box,btn,idsFn())},3500);return}
    btn.dataset.sure='';await deleteIds(ids);
  };
}
async function deleteIds(ids){
  const rows=ids.map(id=>items[id]).filter(Boolean).map(snapshot);if(!rows.length)return;
  const {error}=await sb.from('items').delete().in('id',rows.map(r=>r.id));
  if(error){fail('Не удалось удалить',error);return}
  rows.forEach(r=>picked.delete(r.id));
  const label=rows.length===1?t('удаление')+' «'+rows[0].name+'»':t('удаление {n} поз.',{n:rows.length});
  const u=pushUndo(label,{deleted:rows});
  toast(rows.length===1?t('Удалено')+': '+rows[0].name:t('Удалено позиций: {n}',{n:rows.length}),{acts:[{label:t('Отменить'),fn:()=>doUndo(u)}]});
  loadAll();
}
wireAll($('ckStock'),()=>stockIds);wireDel($('delStock'),$('ckStock'),()=>stockIds);
wireAll($('ckSum'),()=>sumIds);wireDel($('delSum'),$('ckSum'),()=>sumIds);
wireAll($('ckPrice'),()=>priceIds);wireDel($('delPrice'),$('ckPrice'),()=>priceIds);

/* ================= ОБЪЕДИНЕНИЕ ================= */
let mergeIds=[];
function syncMerge(){const n=priceIds.filter(id=>picked.has(id)).length;$('mergePrice').disabled=n<2;$('mergePrice').textContent=n>=2?t('Объединить {n} поз.',{n}):t('Объединить')}
function syncMergeStock(){const b=$('mergeStock');if(!b)return;const n=stockIds.filter(id=>picked.has(id)).length;b.disabled=n<2;b.textContent=n>=2?t('Объединить {n} поз.',{n}):t('Объединить выбранные')}
function mergeChoice(it){
  const en=enOf(it);
  return `<label class="fld" style="display:flex;gap:10px;align-items:flex-start;padding:10px;border:1px solid var(--line2);border-radius:10px;margin-bottom:8px">
    <input type="radio" name="mergeKeep" value="${esc(it.id)}" style="margin-top:3px">
    <span><b style="color:var(--ink)">${esc(it.name)}</b>${en?`<br><span class="muted">${esc(en)}</span>`:''}<br><span class="muted">${esc(t('Остаток'))}: ${fmtN(it.qty)} · ${esc(t('закупка'))} ${it.buy_price??'—'} · ${esc(t('пациенту'))} ${it.sell_price??'—'}</span></span>
  </label>`;
}
let mergeAfter=null;
function openMerge(fromIds,opt={}){
  const ids=(Array.isArray(fromIds)?fromIds:priceIds).filter(id=>(opt.force||picked.has(id))&&items[id]);
  if(ids.length<2)return;mergeIds=ids;mergeAfter=opt.after||null;
  const pair=ids.map(id=>items[id]);
  const score=it=>(isHe(it.name)?1:0)+(it.qty>0?4:0)+(it.sell_price!=null?2:0)+(it.supplier?1:0)+(enOf(it)?1:0);
  const prefer=(opt.prefer&&items[opt.prefer])||pair.slice().sort((a,b)=>score(b)-score(a))[0];
  $('mergeChoices').innerHTML=`<p class="muted">${esc(t('Какое название оставить:'))}</p>`+pair.map(mergeChoice).join('')+`<div style="display:grid;gap:6px;margin:10px 0 4px"><label class="small"><b>${esc(t('Название (иврит)'))}</b><input id="mgHe" dir="auto" style="width:100%"></label><label class="small"><b>${esc(t('Название (English)'))}</b><input id="mgEn" dir="ltr" style="width:100%"></label></div>`+`<p class="small muted">${esc(t('Остатки сложатся; мехирон, партии и история перейдут в оставшуюся позицию. Отменить объединение нельзя.'))}</p>`;
  const fillNm=()=>{const k=items[$('mergeChoices').querySelector('input[name=mergeKeep]:checked')?.value];if(k){$('mgHe').value=heOf(k)||k.name||'';$('mgEn').value=enOf(k)||''}};
  $('mergeChoices').querySelectorAll('input[name=mergeKeep]').forEach(r=>r.onchange=fillNm);setTimeout(fillNm,0);
  const radio=$('mergeChoices').querySelector(`input[value="${prefer.id}"]`);if(radio)radio.checked=true;
  $('mergeDlg').hidden=false;
}
$('mergePrice').onclick=()=>openMerge(priceIds);
if($('mergeStock'))$('mergeStock').onclick=()=>openMerge(stockIds);
$('mergeClose').onclick=()=>{$('mergeDlg').hidden=true};
$('mergeDlg').onclick=e=>{if(e.target===$('mergeDlg'))$('mergeDlg').hidden=true};
$('mergeOk').onclick=async()=>{
  const keepId=$('mergeChoices').querySelector('input[name=mergeKeep]:checked')?.value;
  const drops=mergeIds.filter(id=>id!==keepId&&items[id]);
  if(!keepId||!drops.length)return;
  $('mergeOk').disabled=true;
  const nhe=($('mgHe')&&$('mgHe').value||'').trim(),nen=($('mgEn')&&$('mgEn').value||'').trim();
  try{for(const d of drops)await mergePair(keepId,d);
    const k=items[keepId];if(k&&((nhe&&nhe!==heOf(k))||(nen!==enOf(k)))){const p={};if(nhe&&nhe!==heOf(k)){p.name_he=nhe;p.name=nhe}if(nen!==enOf(k))p.name_en=nen||null;await setField(keepId,p)}
    drops.forEach(id=>picked.delete(id));picked.delete(keepId);$('mergeDlg').hidden=true;if(mergeAfter){const f=mergeAfter;mergeAfter=null;await f(keepId)}toast(t('Объединено в «{n}»: {k} поз.',{n:items[keepId]?nm(items[keepId]):'',k:drops.length+1}));renderView()}
  catch(e){fail('Не удалось объединить',e)}
  $('mergeOk').disabled=false;
};
async function allReceiptLines(){
  const out=[];
  for(let from=0;;from+=1000){const {data,error}=await sb.from('receipts').select('id,lines').range(from,from+999);if(error)throw error;out.push(...(data||[]));if(!data||data.length<1000)break}
  return out;
}
/* ссылки на позицию в служебной записи (связки строк списков, сверка счёта, цены по дозировке и т.п.) переходят на оставшуюся позицию */
async function remapMeta(from,to){if(typeof metaSave!=='function'||!BINDS)return;const p={};
  for(const [k,v] of Object.entries(BINDS)){
    if(v===from)p[k]=to;
    else if(Array.isArray(v)&&v.includes(from))p[k]=[...new Set(v.map(x=>x===from?to:x))];
    else if(v&&typeof v==='object'&&!Array.isArray(v)&&k.startsWith('__')){let ch=false;const o={};for(const [a,b] of Object.entries(v)){const a2=a===from?to:a,b2=b===from?to:b;if(a2!==a||b2!==b)ch=true;o[a2]=b2}if(ch)p[k]=o}}
  if(Object.keys(p).length)await metaSave(p)}
async function mergePair(keepId,dropId){
  const keep=items[keepId],drop=items[dropId];
  if(!keep||!drop||keepId===dropId)throw new Error(t('выберите две разные позиции'));
  const keepBefore=snapshot(keep),dropSnap=snapshot(drop);
  const later=(a,b)=>!a?b:!b?a:String(a)>String(b)?a:b;
  const earlier=(a,b)=>!a?b:!b?a:String(a)<String(b)?a:b;
  const merged={...keep,
    qty:(+keep.qty||0)+(+drop.qty||0),
    buy_price:keep.buy_price??drop.buy_price??null,
    sell_price:keep.sell_price??drop.sell_price??null,
    ...('sell_unit' in keep?{sell_unit:keep.sell_unit??drop.sell_unit??null}:{}),
    name_he:keep.name_he||drop.name_he||(isHe(keep.name)?keep.name:isHe(drop.name)?drop.name:''),
    name_en:keep.name_en||drop.name_en||enOf(keep)||enOf(drop)||'',
    unit:keep.unit||drop.unit||'',
    per_pack:(+keep.per_pack||1)>1?keep.per_pack:(+drop.per_pack||1),
    min_packs:Math.max(+keep.min_packs||0,+drop.min_packs||0),
    last_in:later(keep.last_in,drop.last_in),
    expiry:earlier(keep.expiry,drop.expiry),
    grp:keep.grp&&keep.grp!=='Прочее'?keep.grp:(drop.grp||keep.grp||'Прочее'),
    barcode:keep.barcode||drop.barcode||'',
    supplier:keep.supplier||drop.supplier||'',
    ...('species' in keep?{species:keep.species||drop.species||''}:{})
  };
  const changed=[];
  for(const r of await allReceiptLines()){
    const lines=r.lines||[];
    if(!lines.some(l=>l&&l.item_id===dropId))continue;
    const next=lines.map(l=>l&&l.item_id===dropId?{...l,item_id:keepId,created:false}:l);
    const {error}=await sb.from('receipts').update({lines:next}).eq('id',r.id);if(error)throw error;
    changed.push({id:r.id,lines});
  }
  if(hasV2){await sb.from('batches').update({item_id:keepId}).eq('item_id',dropId)}
  try{await saveItem(merged)}
  catch(e){for(const c of changed)await sb.from('receipts').update({lines:c.lines}).eq('id',c.id);throw e}
  const {error}=await sb.from('items').delete().eq('id',dropId);
  if(error){await saveItem({...keepBefore,id:keepId});for(const c of changed)await sb.from('receipts').update({lines:c.lines}).eq('id',c.id);throw error}
  delete items[dropId];picked.delete(keepId);picked.delete(dropId);
  try{await remapMeta(dropId,keepId)}catch(e){console.warn(e)}
  pushUndo(t('объединение')+' «'+drop.name+'» + «'+keep.name+'»',{merge:{keep:keepBefore,drop:dropSnap,receipts:changed}});
  await loadAll();
}

/* ================= МЕХИРОН ================= */
const priceTog=new Set();let priceAllOpen=false,priceQ=false;
const isOpenP=k=>true;
const grpOf=it=>GROUPS.includes(it.grp)?it.grp:'Прочее';
function foodBrand(it){
  const blob=[it.name,it.name_en,it.name_he].filter(Boolean).join(' ').toLowerCase();
  if(/royal\s*canin|\broyal\b|רויאל|роял/.test(blob))return 'Royal Canin';
  if(/hill['’]?s|הילס|хиллс|prescription\s*diet|(^|[^a-z])[a-z]\s*\/\s*d([^a-z]|$)/.test(blob))return "Hill's";
  return 'Другое';
}
function foodSpecies(it){
  if(it.species==='cat')return 'Кошки';if(it.species==='dog')return 'Собаки';
  const blob=[it.name,it.name_en,it.name_he].filter(Boolean).join(' ').toLowerCase();
  const cat=/\bcats?\b|feline|kitten|חתול|קיטן|кош|кот/.test(blob),dog=/\bdogs?\b|canine|puppy|כלב|פפי|собак|щен/.test(blob);
  return cat&&!dog?'Кошки':dog&&!cat?'Собаки':'Не указано';
}
const BRANDS=["Hill's",'Royal Canin','Другое'],SPECIES=['Кошки','Собаки','Не указано'];
function renderPrice(){
  const q=norm($('pq').value);priceQ=!!q;
  const mode=$('pSort').value,bySup=mode==='sup',byNm=byNameU,fG=$('pGrp').value,fS=$('pSup').value;
  {const gs=$('pGrp'),ss=$('pSup'),sn=supNames();
    if(gs.options.length!==GROUPS.length+1)gs.innerHTML=`<option value="">${esc(t('Все категории'))}</option>`+GROUPS.map(g=>`<option value="${esc(g)}">${esc(t(g))}</option>`).join('');
    const sk=sn.join('|');if(ss.dataset.k!==sk){ss.innerHTML=`<option value="">${esc(t('Все поставщики'))}</option>`+sn.map(s=>`<option value="${esc(s)}">${esc(s)}</option>`).join('')+`<option value="__none">${esc(t('без поставщика'))}</option>`;ss.dataset.k=sk}
    gs.value=fG;ss.value=fS;}
  const list=Object.values(items).filter(it=>(!q||[it.name,it.name_he,it.name_en].some(v=>norm(v).includes(q)))&&(!fG||grpOf(it)===fG)&&(!fS||(fS==='__none'?!it.supplier:canonSup(it.supplier||'')===fS))).sort(bySup?(a,b)=>{const x=canonSup(a.supplier||''),y=canonSup(b.supplier||'');return (!x&&y?1:x&&!y?-1:x.localeCompare(y))||byNm(a,b)}:byNm);
  $('priceNote').textContent=Object.keys(items).length?t('Все позиции по группам. Корма разбиты по брендам и на кошек и собак. Закупка — из накладной; цену для пациента за упаковку и за штуку вписывают вручную.')+' '+t('Чтобы перенести позицию в другую группу, перетащите строку на заголовок группы.')+(isAdmin?' '+t('Если одна и та же позиция попала дважды, отметьте обе и нажмите «Объединить».'):' '+t('Цену для пациента меняет только администратор.')):t('Позиции появятся здесь после первой проведённой накладной.');
  const row=it=>{
    const en=enOf(it);
    return `<tr data-id="${esc(it.id)}" draggable="true" class="dragrow">
      <td class="ck adm"><input type="checkbox" data-ck="${esc(it.id)}"${picked.has(it.id)?' checked':''} aria-label="${esc(t('Выбрать'))}"></td>
      <td><button class="astext" data-open="${esc(it.id)}">${esc(nm(it))}</button>${isTier(it)?` <span class="chip" style="font-size:11px" title="${esc(t('Строка цены — не складская позиция'))}">₪ ${esc(t('цена'))}</span>`:''}</td>
      <td>${en?esc(en):'<span class="miss">—</span>'}${bySup?`<div class="muted small"><b>${esc(it.supplier?canonSup(it.supplier):t('без поставщика'))}</b></div>`:''}</td>
      <td class="n" data-l="${esc(t('Закупка'))}"><input data-k="buy_price" inputmode="decimal" value="${it.buy_price??''}" placeholder="${esc(t('из накладной'))}" aria-label="${esc(t('Закупка, ₪'))}"></td>
      ${!noSell(it)&&noPrice(it)&&tierKids(it).length?`<td class="n" colspan="2"><div class="muted small">${esc(t('цена по дозировке'))}</div>${tierKids(it).map(x=>`<div class="small"><span dir="auto">${esc(doseLbl(x,it))}</span> — <b>${pxOf(x)}</b></div>`).join('')}</td>`:noSell(it)?`<td class="n" colspan="2" style="text-align:center"><span class="miss" style="font-size:18px">—</span><div class="muted small">${esc(t('не продаём'))}${isAdmin?` · <button class="astext" data-nsoff="${esc(it.id)}">${esc(t('продаём'))}</button>`:''}</div></td>`:`<td class="n" data-l="${esc(t('Пациенту за уп.'))}"><input data-k="sell_price" inputmode="decimal" value="${it.sell_price??''}" placeholder="${esc(t('вручную'))}" aria-label="${esc(t('Пациенту за уп., ₪'))}"${isAdmin?'':' disabled'}></td>
      <td class="n" data-l="${esc(t('за шт.'))}">${'sell_unit' in it?`<input data-k="sell_unit" inputmode="decimal" value="${it.sell_unit??''}" placeholder="${esc(t('вручную'))}" aria-label="${esc(t('Пациенту за шт., ₪'))}"${isAdmin?'':' disabled'}><div class="muted small" style="text-align:center;margin-top:2px">${esc(t('за'))} ${esc(uL(it.unit))}</div>`:''}</td>`}
      <td><div style="display:flex;gap:4px;align-items:center;justify-content:flex-end;flex-wrap:wrap">${grpOf(it)==='Корма'&&foodSpecies(it)==='Не указано'?`<button class="pill" style="min-height:34px;padding:0 10px" data-sp="cat" data-id="${esc(it.id)}">${esc(t('Кошки'))}</button><button class="pill" style="min-height:34px;padding:0 10px" data-sp="dog" data-id="${esc(it.id)}">${esc(t('Собаки'))}</button>`:''}<button class="s" data-ed="${esc(it.id)}">${esc(t('Изменить'))}</button></div></td>
    </tr>`;
  };
  let html='',visible=[];
  if(!list.length)html=`<tr><td colspan="7" class="empty">${esc(t(Object.keys(items).length?'Ничего не найдено':'Пока нет позиций'))}</td></tr>`;
  else if(mode!=='grp'){let last=null;list.forEach(it=>{if(bySup){const s=it.supplier?canonSup(it.supplier):t('без поставщика');if(s!==last){html+=`<tr class="grp"><td colspan="7"><b style="padding:0 6px">${esc(s)}</b><span class="cnt">${list.filter(x=>(x.supplier?canonSup(x.supplier):t('без поставщика'))===s).length}</span></td></tr>`;last=s}}html+=row(it);visible.push(it.id)})}
  else GROUPS.forEach(g=>{
    const part=list.filter(it=>grpOf(it)===g);if(!part.length&&(priceQ||fG||fS||!Object.keys(items).length))return;
    const open=isOpenP(g);
    html+=`<tr class="grp droptg" data-dropg="${esc(g)}"><td colspan="7"><button type="button" class="grpbtn" data-grp="${esc(g)}" aria-expanded="${open}">${esc(t(g))}<span class="cnt">${part.length}</span></button></td></tr>`;
    if(!open)return;
    if(g!=='Корма'){html+=part.map(row).join('');visible.push(...part.map(it=>it.id));return}
    BRANDS.forEach(b=>{
      const inB=part.filter(it=>foodBrand(it)===b);if(!inB.length)return;
      const key=g+'·'+b,subOpen=isOpenP(key);
      html+=`<tr class="sub"><td colspan="7"><button type="button" class="subbtn" data-sub="${esc(key)}" aria-expanded="${subOpen}">${esc(t(b))}<span class="cnt">${inB.length}</span></button></td></tr>`;
      if(!subOpen)return;
      SPECIES.forEach(sp=>{
        const rows=inB.filter(it=>foodSpecies(it)===sp);if(!rows.length&&(sp==='Не указано'||!inB.some(it=>foodSpecies(it)==='Не указано')))return;
        const k2=key+'·'+sp,o2=isOpenP(k2);
        html+=`<tr class="sub${sp==='Не указано'?'':' droptg'}"${sp==='Не указано'?'':` data-drop="${sp==='Кошки'?'cat':'dog'}"`}><td colspan="7"><button type="button" class="subbtn sub2" data-sub="${esc(k2)}" aria-expanded="${o2}">${esc(t(sp))}<span class="cnt">${rows.length}</span></button></td></tr>`;
        if(o2){html+=rows.map(row).join('');visible.push(...rows.map(it=>it.id))}
      });
    });
  });
  priceIds=visible;$('priceBody').innerHTML=html;
  syncSel($('ckPrice'),$('delPrice'),priceIds);syncMerge();
}
function priceRows(){const H=[t('Категория'),t('Название (иврит)'),t('Название (English)'),t('Поставщик'),t('Единица'),t('Закупка, ₪'),t('Пациенту за уп., ₪'),t('Пациенту за шт., ₪'),t('Примечание')];
  const R=priceIds.map(id=>items[id]).filter(Boolean).map(it=>{const k=tierKids(it),ns=noSell(it);
    return [t(grpOf(it)),heOf(it)||it.name||'',enOf(it)||'',it.supplier?canonSup(it.supplier):'',uL(it.unit)||'',it.buy_price??'',ns?'—':it.sell_price??'',ns?'—':it.sell_unit??'',ns?t('не продаём'):k.length&&it.sell_price==null?t('цена по дозировке')+': '+k.map(x=>doseLbl(x,it)+' — '+(x.sell_price??x.sell_unit??'—')).join('; '):isTier(it)?t('строка цены'):'']});return [H,R]}
function priceTitle(){const p=[t('Мехирон')],g=$('pGrp').value,s=$('pSup').value,q=$('pq').value.trim();if(g)p.push(t(g));if(s)p.push(s==='__none'?t('без поставщика'):s);if(q)p.push('«'+q+'»');return p.join(' · ')}
$('pXls').onclick=async()=>{const b=$('pXls');b.disabled=true;try{await loadScript(XLSX_SRC);const [H,R]=priceRows();const ws=XLSX.utils.aoa_to_sheet([H,...R]);ws['!cols']=[{wch:18},{wch:34},{wch:34},{wch:18},{wch:8},{wch:10},{wch:12},{wch:12},{wch:30}];
  const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,t('Мехирон').slice(0,30));XLSX.writeFile(wb,(priceTitle()+' '+new Date().toISOString().slice(0,10)).replace(/[^\p{L}\p{N} ._-]/gu,'').replace(/\s+/g,' ').trim()+'.xlsx');toast(t('Скачано позиций: {n}',{n:R.length}))}catch(e){fail('Не удалось',e)}b.disabled=false};
$('pPrint').onclick=()=>{const [H,R]=priceRows(),w=window.open('','_blank');if(!w){toast(t('Разрешите всплывающие окна для печати'),{err:true});return}
  const e=x=>String(x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  w.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>${e(priceTitle())}</title><style>body{font:12px system-ui,sans-serif;margin:16px}h1{font-size:16px;margin:0 0 4px}p{color:#666;margin:0 0 10px}table{border-collapse:collapse;width:100%}th,td{border:1px solid #ccc;padding:4px 6px;text-align:start;vertical-align:top}th{background:#f2f0f7}td.n{text-align:end;white-space:nowrap}tr{page-break-inside:avoid}</style></head><body><h1>${e(priceTitle())}</h1><p>${e(new Date().toLocaleDateString(lang==='he'?'he-IL':'ru-RU'))} · ${e(t('позиций'))}: ${R.length}</p><table><thead><tr>${H.map(h=>`<th>${e(h)}</th>`).join('')}</tr></thead><tbody>${R.map(r=>`<tr>${r.map((c,i)=>`<td${i>=5&&i<=7?' class="n"':''} dir="auto">${e(c)}</td>`).join('')}</tr>`).join('')}</tbody></table><script>onload=()=>setTimeout(()=>print(),200)<\/script></body></html>`);w.document.close()};
$('pq').oninput=renderPrice;$('pSort').onchange=renderPrice;$('pGrp').onchange=renderPrice;$('pSup').onchange=renderPrice;
$('priceFold').onclick=()=>{priceAllOpen=false;priceTog.clear();renderPrice()};
$('priceOpen').onclick=()=>{priceAllOpen=true;priceTog.clear();renderPrice()};
$('priceBody').onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  const key=b.dataset.grp||b.dataset.sub;
  if(key){if(priceQ)return;priceTog.has(key)?priceTog.delete(key):priceTog.add(key);renderPrice();return}
  if(b.dataset.ed)openEdit(b.dataset.ed);
  if(b.dataset.nsoff){const id=b.dataset.nsoff;setNoSell([id],false).then(()=>{renderPrice();toast(t('Продаём пациентам')+': '+nm(items[id]))}).catch(err=>fail('Не удалось',err));return}
  if(b.dataset.sp)setSpecies(b.dataset.id,b.dataset.sp);
};
async function setSpecies(id,sp){
  const it=items[id];if(!it)return;
  if(!('species' in it)){toast(t('Нужно добавить в базу поле «вид животного» — одна строка SQL, она есть в update-v2.sql'),{err:true,ms:8000});return}
  const prev=it.species||'';
  try{await setField(id,{species:sp,...(grpOf(it)!=='Корма'?{grp:'Корма'}:{})});renderPrice();toast(nm(it)+' → '+t(sp==='cat'?'Кошки':'Собаки'),{acts:[{label:t('Отменить'),fn:async()=>{await setField(id,{species:prev});renderPrice()}}]})}
  catch(e){fail('Не удалось сохранить',e)}
}
let dragId=null;
$('priceBody').addEventListener('dragstart',e=>{const tr=e.target.closest('tr.dragrow');if(!tr)return;dragId=tr.dataset.id;e.dataTransfer.effectAllowed='move';try{e.dataTransfer.setData('text/plain',dragId)}catch(_){}tr.classList.add('dragging');$('priceBody').classList.add('dragmode')});
$('priceBody').addEventListener('dragend',e=>{dragId=null;$('priceBody').classList.remove('dragmode');document.querySelectorAll('#priceBody .dragging,#priceBody .over').forEach(x=>x.classList.remove('dragging','over'))});
$('priceBody').addEventListener('dragover',e=>{const d=e.target.closest('tr[data-drop],tr[data-dropg]');if(!d||!dragId)return;e.preventDefault();e.dataTransfer.dropEffect='move';document.querySelectorAll('#priceBody .over').forEach(x=>x!==d&&x.classList.remove('over'));d.classList.add('over')});
$('priceBody').addEventListener('dragleave',e=>{const d=e.target.closest('tr[data-drop],tr[data-dropg]');if(d&&!d.contains(e.relatedTarget))d.classList.remove('over')});
$('priceBody').addEventListener('drop',e=>{const d=e.target.closest('tr[data-drop],tr[data-dropg]');if(!d||!dragId)return;e.preventDefault();const id=dragId;dragId=null;if(d.dataset.dropg)setGroup(id,d.dataset.dropg);else setSpecies(id,d.dataset.drop)});
async function setGroup(id,g){
  const it=items[id];if(!it||grpOf(it)===g)return;
  const prev={grp:it.grp,...('species' in it?{species:it.species||''}:{})};
  const patch={grp:g};
  if('species' in it){if(g!=='Корма'&&isFood(it))patch.species='-';else if(g==='Корма'&&it.species==='-')patch.species='';}
  try{await setField(id,patch);renderView();toast(nm(it)+' → '+t(g),{acts:[{label:t('Отменить'),fn:async()=>{await setField(id,prev);renderView()}}]})}
  catch(e){fail('Не удалось сохранить',e)}
}
$('priceBody').onchange=async e=>{
  if(e.target.dataset.ck){onPick(e,$('ckPrice'),$('delPrice'),()=>priceIds);return}
  const inp=e.target;if(!inp.dataset.k)return;
  const id=inp.closest('tr')?.dataset.id,it=items[id];if(!it)return;
  const raw=String(inp.value).trim().replace(',','.');const v=raw===''?null:num(raw);
  if(raw!==''&&v==null){inp.value=it[inp.dataset.k]??'';return}
  try{await setField(id,{[inp.dataset.k]:v});toast(t('Цена сохранена'))}
  catch(err){fail('Не удалось сохранить цену',err);inp.value=it[inp.dataset.k]??''}
};

/* ================= СВОДНАЯ ================= */
let sortK='he',sortDir=1;
const grpIdx=g=>{const i=GROUPS.indexOf(g);return i<0?GROUPS.length-1:i};
function renderSum(){
  const q=norm($('sq').value),grouped=$('byGroup').checked;
  const val={he:it=>heOf(it),en:it=>enOf(it).toLowerCase(),sup:it=>it.supplier?canonSup(it.supplier):'',grp:it=>grpIdx(it.grp),packs:it=>packsOf(it),qty:it=>it.qty};
  const cmp=(a,b)=>{const x=val[sortK](a),y=val[sortK](b);const r=typeof x==='number'?x-y:(!x&&y?1:x&&!y?-1:String(x).localeCompare(String(y),isHe(x)?'he':'en'));return r*sortDir||a.name.localeCompare(b.name)};
  const list=Object.values(items).filter(inStock).filter(it=>!q||[it.name,it.name_he,it.name_en].some(v=>norm(v).includes(q))).sort(cmp);
  sumIds=list.map(it=>it.id);
  const row=it=>{const he=heOf(it),en=enOf(it),u=esc(uL(it.unit));return `<tr>
    <td class="ck adm"><input type="checkbox" data-ck="${esc(it.id)}"${picked.has(it.id)?' checked':''} aria-label="${esc(t('Выбрать'))}"></td>
    <td>${he?`<button class="astext he" data-open="${esc(it.id)}">${esc(he)}</button>`:`<button class="s" data-ed="${esc(it.id)}">${esc(t('Добавить'))}</button>`}</td>
    <td>${en?`<button class="astext" data-open="${esc(it.id)}">${esc(en)}</button>`:'<span class="miss">—</span>'}</td>
    <td>${esc(gL(it.grp))}</td>
    <td class="small">${it.supplier?esc(canonSup(it.supplier)):'<span class="miss">—</span>'}</td>
    <td class="n">${fmtN(packsOf(it))}</td>
    <td class="n">${it.per_pack>1?`<b>${fmtN(it.qty)}</b> ${u}`:'<span class="miss">—</span>'}</td>
    <td><button class="s" data-ed="${esc(it.id)}">${esc(t('Изменить'))}</button></td></tr>`};
  let html='';
  if(!list.length)html=`<tr><td colspan="8" class="empty">${esc(t(Object.keys(items).length?'Ничего не найдено':'Склад пуст'))}</td></tr>`;
  else if(grouped)GROUPS.forEach(g=>{const part=list.filter(it=>grpOf(it)===g);if(part.length)html+=`<tr class="grp"><td colspan="8" style="padding:12px 10px">${esc(t(g))}<span class="cnt">${part.length}</span></td></tr>`+part.map(row).join('')});
  else html=list.map(row).join('');
  $('sumBody').innerHTML=html;
  syncSel($('ckSum'),$('delSum'),sumIds);
  document.querySelectorAll('#sumTable th').forEach(th=>{if(!th.dataset.s)return;const on=th.dataset.s===sortK;on?th.setAttribute('aria-sort',sortDir>0?'ascending':'descending'):th.removeAttribute('aria-sort');th.querySelector('.ar').textContent=on?(sortDir>0?' ↑':' ↓'):''});
  fillSync();
}
function fillSync(){const miss=Object.values(items).filter(it=>!it.name_he||!it.name_en).length;
  if($('fillBtn').disabled)return;$('fillBtn').hidden=!miss||!isAdmin;$('fillNote').textContent=miss&&isAdmin?t('У {n} поз. не хватает названия на иврите или английском.',{n:miss}):''}
document.querySelector('#sumTable thead').onclick=e=>{const th=e.target.closest('th');if(!th||!th.dataset.s)return;if(sortK===th.dataset.s)sortDir=-sortDir;else{sortK=th.dataset.s;sortDir=1}renderSum()};
$('sumBody').onclick=e=>{const b=e.target.closest('button');if(b&&b.dataset.ed)openEdit(b.dataset.ed)};
$('sumBody').onchange=e=>onPick(e,$('ckSum'),$('delSum'),()=>sumIds);
$('sq').oninput=renderSum;$('byGroup').onchange=renderSum;

async function ai(body){
  const {data,error}=await sb.functions.invoke('rapid-endpoint',{body});
  if(error){
    let m=error.message;
    try{const j=await error.context.json();if(j.error)m=j.error;else if(j.code==='NOT_FOUND')m=t('сервер распознавания ещё не включён');else if(j.message)m=j.message}catch(_){}
    throw new Error(m);
  }
  if(data&&data.error)throw new Error(data.error);
  return data;
}
$('fillBtn').onclick=async()=>{
  const todo=Object.values(items).filter(it=>!it.name_he||!it.name_en);
  $('fillBtn').disabled=true;
  try{
    for(let i=0;i<todo.length;i+=40){
      $('fillNote').textContent=t('Заполняю… {a}/{b}',{a:i,b:todo.length});
      const part=todo.slice(i,i+40);
      const res=await ai({mode:'names',items:part.map(it=>({id:it.id,name:it.name,name_he:it.name_he||null,name_en:it.name_en||null,unit:it.unit}))});
      for(const r of (Array.isArray(res)?res:[])){const it=items[r.id];if(!it)continue;
        await saveItem({...it,name_he:it.name_he||String(r.name_he||''),name_en:it.name_en||String(r.name_en||''),grp:it.grp&&it.grp!=='Прочее'?it.grp:(GROUPS.includes(r.grp)?r.grp:'Прочее')})}
    }
  }catch(e){$('fillNote').textContent=t('Не удалось')+': '+e.message}
  $('fillBtn').disabled=false;renderView();
};

/* ================= СОТРУДНИКИ ================= */
/* ================= СОТРУДНИКИ, РОЛИ, АВАТАРКИ ================= */
let team=[],hasProfiles=false;
const avaHtml=(m,cls='')=>m&&m.avatar?`<img class="ava ${cls}" src="${esc(m.avatar)}" alt="">`:`<div class="ava ${cls}">${esc(((m&&m.name)||who(m&&m.email)||'·')[0].toUpperCase())}</div>`;
async function loadMyProfile(){
  const {data}=await sb.from('members').select('*').ilike('email',me).maybeSingle();
  hasProfiles=!!data&&('avatar' in data);
  if(!data)return;
  if(!hasProfiles)Object.assign(data,PROF[String(me).toLowerCase()]||{});
  const nmv=data.name||who(me);$('meName').textContent=nmv;
  for(const id of ['meAva','meAva2']){const el=$(id);if(data.avatar){el.innerHTML=`<img src="${esc(data.avatar)}" alt="" style="width:100%;height:100%;border-radius:50%;object-fit:cover">`}else el.textContent=(nmv[0]||'·').toUpperCase()}
  myProfile=data;
}
let myProfile=null;
async function loadTeam(){
  if(!isAdmin)return;
  const {data,error}=await sb.from('members').select('*').order('added_at');
  if(error){$('teamMsg').textContent=error.message;return}
  hasProfiles=data.some(m=>'avatar' in m);team=hasProfiles?data:data.map(m=>({...m,...(PROF[String(m.email).toLowerCase()]||{})}));
  $('teamBody').innerHTML=team.map(m=>{const mine=norm(m.email)===norm(me);
    return `<tr><td><div style="display:flex;gap:10px;align-items:center">${avaHtml(m)}<div style="min-width:0">${true?`<input class="tname" data-tn="${esc(m.email)}" value="${esc(m.name||'')}" placeholder="${esc(who(m.email))}" aria-label="${esc(t('Имя'))}">`:`<b>${esc(who(m.email))}</b>`}<div class="muted small ltr">${esc(m.email)}</div></div></div></td>
    <td><select data-trole="${esc(m.email)}"${mine?' disabled title="'+esc(t('Свою роль поменять нельзя'))+'"':''}><option value="staff"${m.role!=='admin'?' selected':''}>${esc(t('Сотрудник'))}</option><option value="admin"${m.role==='admin'?' selected':''}>${esc(t('Администратор'))}</option></select></td>
    <td>${fmtD(String(m.added_at).slice(0,10))}</td>
    <td class="n">${mine?`<span class="muted small">${esc(t('это вы'))}</span>`:`<button class="s" data-rm="${esc(m.email)}">${esc(t('Убрать доступ'))}</button>`}</td></tr>`}).join('');
  $('teamNoProf').hidden=true;
}
$('teamForm').onsubmit=async e=>{e.preventDefault();const email=$('tEmail').value.trim().toLowerCase();
  const row={email,role:$('tRole').value};const nmv=$('tName').value.trim();if(nmv&&hasProfiles)row.name=nmv;else if(nmv)profSave(email,{name:nmv}).catch(()=>{});
  const {error}=await sb.from('members').upsert(row);
  $('teamMsg').textContent=error?error.message:t('Добавлено: {e}. Пусть сотрудник зарегистрируется с этой почтой.',{e:email});
  if(!error){$('tEmail').value='';$('tName').value='';loadTeam()}};
$('teamBody').addEventListener('change',async e=>{
  const r=e.target.closest('[data-trole]'),n=e.target.closest('[data-tn]');
  if(r){const {error}=await sb.from('members').update({role:r.value}).eq('email',r.dataset.trole);$('teamMsg').textContent=error?error.message:t('Роль изменена: {e} — {r}',{e:r.dataset.trole,r:t(r.value==='admin'?'Администратор':'Сотрудник')});loadTeam()}
  if(n){const {error}=hasProfiles?await sb.from('members').update({name:n.value.trim()}).eq('email',n.dataset.tn):await profSave(n.dataset.tn,{name:n.value.trim()}).then(()=>({}),e=>({error:e}));$('teamMsg').textContent=error?error.message:t('Сохранено');if(norm(n.dataset.tn)===norm(me))loadMyProfile()}
});
$('teamBody').onclick=async e=>{const b=e.target.closest('[data-rm]');if(!b)return;
  if(b.dataset.sure!=='1'){b.dataset.sure='1';b.textContent=t('Точно убрать?');setTimeout(()=>{b.dataset.sure='';b.textContent=t('Убрать доступ')},3000);return}
  const {error}=await sb.from('members').delete().eq('email',b.dataset.rm);$('teamMsg').textContent=error?error.message:t('Доступ убран');loadTeam()};
/* мой профиль: имя и аватарка (картинка уменьшается до 160×160 и хранится прямо в базе) */
function openProfile(){
  $('pfEmail').textContent=me;$('pfRole').textContent=t(isAdmin?'Администратор':'Сотрудник');
  $('pfName').value=(myProfile&&myProfile.name)||'';$('pfName').placeholder=who(me);
  $('pfAva').innerHTML=avaHtml(myProfile||{email:me},'big');$('pfMsg').textContent='';
  $('pfDlg').hidden=false;
}
let pfPic=undefined;
/* имя и аватарка без отдельных колонок в базе: хранятся в общей служебной записи */
async function profSave(email,patch){const k=String(email).toLowerCase(),all={...(BINDS.__prof||{})},cur={...(all[k]||{})};
  if('name' in patch)cur.name=patch.name;if('avatar' in patch){if(patch.avatar)cur.avatar=patch.avatar;else delete cur.avatar}
  all[k]=cur;await metaSave({__prof:all});PROF=all}
function shrinkImg(file){return new Promise((ok,no)=>{const img=new Image();img.onload=()=>{const S=160,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d');
  const s=Math.min(img.width,img.height);g.drawImage(img,(img.width-s)/2,(img.height-s)/2,s,s,0,0,S,S);URL.revokeObjectURL(img.src);ok(c.toDataURL('image/jpeg',.85))};img.onerror=no;img.src=URL.createObjectURL(file)})}
$('pfFile').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{pfPic=await shrinkImg(f);$('pfAva').innerHTML=`<img class="ava big" src="${pfPic}" alt="">`}catch(_){toast(t('Не удалось открыть картинку'),{err:true})}e.target.value=''};
$('pfDel').onclick=()=>{pfPic=null;$('pfAva').innerHTML=avaHtml({email:me,name:$('pfName').value},'big')};
$('pfSave').onclick=async()=>{
  const row={name:$('pfName').value.trim()};if(pfPic!==undefined)row.avatar=pfPic;
  const {error}=hasProfiles?await sb.from('members').update(row).ilike('email',me):await profSave(me,row).then(()=>({}),e=>({error:e}));
  if(error){$('pfMsg').textContent=error.message;return}
  pfPic=undefined;$('pfDlg').hidden=true;await loadMyProfile();toast(t('Профиль сохранён'));if(view==='team')loadTeam();
};
$('pfClose').onclick=()=>{pfPic=undefined;$('pfDlg').hidden=true};
document.addEventListener('click',e=>{if(e.target.closest('#meAva,#meName,#meAva2,[data-profile]')){openProfile()}});
