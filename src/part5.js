
/* ================= ПРОВЕРКА НАКЛАДНОЙ ================= */
let lines=[];
function matchOpts(sel){return `<option value="">${esc(t('Новая позиция'))}</option>`+Object.values(items).sort((a,b)=>nm(a).localeCompare(nm(b),lang==='he'?'he':'ru')).map(it=>`<option value="${esc(it.id)}"${it.id===sel?' selected':''}>→ ${esc(nm(it))}</option>`).join('')}
function renderReview(){
  const L=k=>esc(t(k));
  $('revBody').innerHTML=lines.map((l,i)=>`<tr data-i="${i}">
    <td class="wide" data-l="${L('Наименование')}"><input class="w-name" data-k="name" value="${esc(l.name)}"></td>
    <td data-l="${L('Упаковок')}"><input class="w-num" data-k="packs" type="number" step="any" min="0" value="${esc(l.packs??'')}"></td>
    <td data-l="${L('В упаковке')}"><input class="w-num" data-k="per_pack" type="number" step="any" min="1" value="${esc(l.per_pack??'')}"></td>
    <td data-l="${L('Ед.')}"><input class="w-unit" data-k="unit" value="${esc(l.unit||'')}" placeholder="шт"></td>
    <td class="tot" data-l="${L('Всего')}" data-tot>${fmtN((num(l.packs)||0)*(num(l.per_pack)||1))}</td>
    <td data-l="${L('Закупка, ₪')}"><input class="w-num" data-k="price" inputmode="decimal" value="${esc(l.price??'')}" placeholder="₪"></td>
    <td data-l="${L('Серия')}"><input class="w-unit" data-k="batch" value="${esc(l.batch||'')}"></td>
    <td data-l="${L('Годен до')}"><input data-k="expiry" type="date" value="${esc(l.expiry||'')}"></td>
    <td data-l="${L('Группа')}"><select data-k="grp">${grpOpts(l.grp)}</select></td>
    <td class="wide" data-l="${L('Куда добавить')}"><select data-k="match">${matchOpts(l.match)}</select></td>
    <td><button class="s danger" data-rm="${i}" aria-label="${L('Удалить строку')}">✕</button></td></tr>`).join('');
}
$('revBody').oninput=$('revBody').onchange=e=>{
  const tg=e.target,tr=tg.closest('tr');if(!tr||!tg.dataset.k)return;
  const l=lines[+tr.dataset.i];
  if(tg.dataset.k==='match')l.matchTouched=true;
  l[tg.dataset.k]=tg.value;
  tr.querySelector('[data-tot]').textContent=fmtN((num(l.packs)||0)*(num(l.per_pack)||1));
  if(!l.matchTouched&&tg.dataset.k==='name'){l.match=chooseMatch(l,l.modelMatch);const sel=tr.querySelector('[data-k=match]');if(sel)sel.value=l.match||''}
};
$('revBody').onclick=e=>{const b=e.target.closest('[data-rm]');if(b){lines.splice(+b.dataset.rm,1);renderReview()}};
$('rvAdd').onclick=()=>{lines.push({name:'',packs:1,per_pack:'',unit:'',grp:'Прочее',match:''});renderReview();$('revBody').lastElementChild.querySelector('input').focus()};
let queue=[],queueAt=0;
$('rvCancel').onclick=()=>{$('review').hidden=true;lines=[];queue=[];queueAt=0;$('rvQueue').textContent='';clearPending();status('')};
function openReview(d){
  lines=(d.lines||[]).map(l=>{
    const model=l.match&&items[l.match]?l.match:'';
    const line={name:l.name||'',packs:l.packs??1,per_pack:l.per_pack??'',unit:l.unit||'',price:l.price??'',batch:l.batch||'',expiry:l.expiry||'',name_he:l.name_he||'',name_en:l.name_en||'',grp:isFood(l)?'Корма':(GROUPS.includes(l.grp)?l.grp:'Прочее'),modelMatch:model,matchTouched:false,match:''};
    line.match=chooseMatch(line,model);return line;
  });
  $('rvSupplier').value=d.supplier||'';$('rvNumber').value=d.number||'';$('rvDate').value=today();
  $('rvQueue').textContent=queue.length>1?t('Накладная {a} из {b}. После сохранения откроется следующая.',{a:queueAt+1,b:queue.length}):'';
  renderReview();$('review').hidden=false;$('review').scrollIntoView({behavior:'smooth',block:'start'});
}
$('manualBtn').onclick=()=>{queue=[];queueAt=0;openReview({lines:[{name:'',packs:1}]});$('revBody').querySelector('input').focus()};
$('rvSave').onclick=async()=>{
  const good=lines.filter(l=>String(l.name).trim()&&num(l.packs)>0);
  const num0=$('rvNumber').value.trim(),sup0=$('rvSupplier').value.trim();
  const twin=num0&&receipts.find(r=>r.number===num0&&norm(r.supplier)===norm(sup0));
  if(twin&&$('rvSave').dataset.sure!=='1'){$('rvSave').dataset.sure='1';$('rvSave').textContent=t('Уже проведена {d}. Нажмите ещё раз, если это новая',{d:fmtD(twin.date)});setStatus(t('Накладная №{n} от этого поставщика уже есть в истории ({d}). Если провести снова, остатки задвоятся.',{n:num0,d:fmtD(twin.date)}),true);setTimeout(()=>{$('rvSave').dataset.sure='';$('rvSave').textContent=t('Добавить в остатки')},8000);return}
  $('rvSave').dataset.sure='';$('rvSave').textContent=t('Добавить в остатки');
  if(!good.length){status(t('Нет строк с названием и количеством'),true);return}
  $('rvSave').disabled=true;
  const prepared=[];
  for(const l of good){
    const match=l.matchTouched?(l.match||null):(chooseMatch(l,l.modelMatch)||null);
    const row={name:String(l.name).trim(),packs:num(l.packs),per_pack:num(l.per_pack)||1,unit:String(l.unit||'').trim(),price:num(l.price),batch:l.batch||'',expiry:l.expiry||'',name_he:l.name_he||'',name_en:l.name_en||'',grp:l.grp||'Прочее',match};
    if(match){prepared.push(row);continue}
    const prev=prepared.find(p=>!p.match&&sameId(identity(p),identity(row)));
    if(prev){prev.packs=(num(prev.packs)||0)+(num(row.packs)||0);continue}
    prepared.push(row);
  }
  const linked=prepared.filter(l=>l.match).length;
  const p={date:$('rvDate').value||today(),supplier:$('rvSupplier').value.trim(),number:$('rvNumber').value.trim(),lines:prepared};
  const {data:rid,error}=await sb.rpc('apply_receipt',{p});
  $('rvSave').disabled=false;
  if(error){status(t('Не удалось сохранить')+': '+error.message,true);return}
  const u=pushUndo(t('поступление от {d}',{d:fmtD(p.date)}),{receipt:rid});
  loadAll();
  queueAt++;
  if(queueAt<queue.length){openReview(queue[queueAt]);status(t('Сохранено. Проверьте накладную {a} из {b}.',{a:queueAt+1,b:queue.length}));return}
  const saved=queue.length;
  queue=[];queueAt=0;$('rvQueue').textContent='';
  $('review').hidden=true;lines=[];clearPending();
  const msg=saved>1?t('Добавлено накладных: {n}.',{n:saved}):(linked?t('Добавлено в остатки. {n} поз. присоединены к уже существующим.',{n:linked}):t('Добавлено {n} поз. в остатки',{n:prepared.length}));
  status(msg);toast(msg,{acts:[{label:t('Отменить'),fn:()=>doUndo(u)},{label:t('На склад'),fn:()=>go('stock')}]});
};
function renderHist(){
  $('hist').innerHTML=receipts.length?receipts.slice(0,60).map(r=>`<details><summary><b>${fmtD(r.date)}</b><span>${esc(r.supplier||t('Без поставщика'))}</span>${r.number?`<span class="muted">№ ${esc(r.number)}</span>`:''}<span class="muted">${(r.lines||[]).length} ${esc(t('поз.'))}</span>${r.created_by?`<span class="muted">${esc(who(r.created_by))}</span>`:''}</summary><ul>${(r.lines||[]).map(l=>`<li>${esc(l.name)} — ${fmtN(+l.packs)} ${PK()}${+l.per_pack>1?' × '+fmtN(+l.per_pack):''} = ${fmtN(+l.total)} ${esc(uL(l.unit))}${money(l.price)!=null?', '+esc(t('закупка'))+' '+fmtM(l.price)+' ₪':''}${l.batch?', '+esc(t('серия'))+' '+esc(l.batch):''}${l.expiry?', '+esc(t('годен до'))+' '+fmtD(l.expiry):''}</li>`).join('')}</ul></details>`).join(''):`<p class="muted">${esc(t('Пока нет поступлений'))}</p>`;
  if(!$('review').hidden)renderReview();
}

/* ================= ЗАГРУЗКА ФАЙЛОВ ================= */
const loaded={};
const loadScript=src=>loaded[src]||(loaded[src]=new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>{delete loaded[src];no(new Error(t('не загрузилась библиотека')))};document.head.appendChild(s)}));
const XLSX_SRC='https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';
const b64=blob=>new Promise((ok,no)=>{if(!blob){no(new Error(t('пустое фото')));return}const r=new FileReader();r.onload=()=>ok(String(r.result).split(',')[1]);r.onerror=()=>no(new Error(t('не удалось прочитать фото')));r.readAsDataURL(blob)});
function loadImg(file){
  return new Promise((ok,no)=>{const url=URL.createObjectURL(file),img=new Image();
    img.onload=()=>{URL.revokeObjectURL(url);ok(img)};
    img.onerror=()=>{URL.revokeObjectURL(url);no(new Error(t('телефон не открыл это фото. Снимите ещё раз кнопкой «Сфотографировать»')))};
    img.src=url});
}
async function shrink(file){
  let w,h,draw;
  try{const bmp=await createImageBitmap(file);w=bmp.width;h=bmp.height;draw=(ctx,cw,ch)=>{ctx.drawImage(bmp,0,0,cw,ch);bmp.close&&bmp.close()}}
  catch(_){const img=await loadImg(file);w=img.naturalWidth;h=img.naturalHeight;draw=(ctx,cw,ch)=>ctx.drawImage(img,0,0,cw,ch)}
  if(!w||!h)throw new Error(t('пустое фото'));
  const k=Math.min(1,1600/Math.max(w,h));
  const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*k));c.height=Math.max(1,Math.round(h*k));
  draw(c.getContext('2d'),c.width,c.height);
  const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.82));
  if(!blob)throw new Error(t('телефон не смог подготовить фото. Снимите ещё раз'));
  return blob;
}
async function sheetText(file){await loadScript(XLSX_SRC);const wb=XLSX.read(await file.arrayBuffer(),{type:'array'});return wb.SheetNames.map(n=>'### '+n+'\n'+XLSX.utils.sheet_to_csv(wb.Sheets[n])).join('\n')}
const isImg=f=>f.type.startsWith('image/')||/\.(jpe?g|png|gif|webp|heic|heif|bmp)$/i.test(f.name);
let pending=[],thumbUrls=[];
function clearPending(){thumbUrls.forEach(u=>URL.revokeObjectURL(u));thumbUrls=[];pending=[];$('thumbs').innerHTML='';$('intakeActs').hidden=true}
function renderPending(){
  thumbUrls.forEach(u=>URL.revokeObjectURL(u));thumbUrls=[];$('thumbs').innerHTML='';
  pending.forEach((f,i)=>{
    if(isImg(f)||!f.type){const url=URL.createObjectURL(f);thumbUrls.push(url);const im=document.createElement('img');im.alt=t('Фото')+' '+(i+1);im.src=url;$('thumbs').appendChild(im)}
    else{const chip=document.createElement('span');chip.className='fchip';chip.textContent=f.name||(t('Файл')+' '+(i+1));$('thumbs').appendChild(chip)}
  });
  const n=pending.length;
  $('intakeActs').hidden=!n;$('goInv').hidden=n!==1;$('oneInv').hidden=n<2;$('manyInv').hidden=n<2;
}
function addFiles(files){
  files=[...files];if(!files.length)return;
  pending.push(...files);renderPending();
  status(pending.length===1?t('Файл добавлен. Можно добавить ещё фото или нажать «Распознать».'):t('Файлов: {n}. Листы одной накладной — «Одна накладная». Разные накладные — «Разные накладные».',{n:pending.length}));
}
function setIntakeBusy(on){['goInv','oneInv','manyInv','clearInv','manualBtn'].forEach(id=>{$(id).disabled=on});$('cam').disabled=on;$('file').disabled=on}
async function packFiles(files){
  const images=[],pdfs=[];let text='';
  for(const f of files){const n=f.name.toLowerCase();
    if(f.type==='application/pdf'||n.endsWith('.pdf')){if(f.size>15e6)throw new Error(t('PDF больше 15 МБ'));pdfs.push(await b64(f))}
    else if(/\.(xlsx|xls|csv)$/.test(n))text+=await sheetText(f);
    else if(isImg(f)||!f.type){const b=await shrink(f);images.push({media_type:'image/jpeg',data:await b64(b)})}}
  if(!images.length&&!pdfs.length&&!text)throw new Error(t('Не удалось прочитать файл. Подойдут фото, PDF, Excel или CSV.'));
  if(images.length>8)throw new Error(t('За один раз можно распознать до 8 фото одной накладной'));
  if(pdfs.length>3)throw new Error(t('За один раз можно распознать до 3 PDF одной накладной'));
  return {images,pdfs,text};
}
async function parsePacked(pack){
  const known=Object.values(items).map(it=>({id:it.id,name:it.name,name_he:it.name_he||'',name_en:it.name_en||'',per_pack:it.per_pack,unit:it.unit}));
  const d=await ai({mode:'invoice',images:pack.images,pdfs:pack.pdfs,text:pack.text,known});
  if(!d||!Array.isArray(d.lines)||!d.lines.length)throw new Error(t('Не нашла строк с товарами. Попробуйте фото ровнее и при хорошем свете.'));
  return d;
}
function showQueued(failed){
  queueAt=0;openReview(queue[0]);
  const extra=queue.length>1?' '+t('Накладная 1 из {n}.',{n:queue.length}):'';
  const miss=failed.length?' '+t('Не распознаны')+': '+failed.join('; '):'';
  status(t('Найдено строк: {n}. Проверьте количество и фасовку.',{n:queue[0].lines.length})+extra+miss,!!failed.length&&queue.length===1);
}
async function recognize(m){
  if(!pending.length||$('goInv').disabled)return;
  const files=pending.slice();setIntakeBusy(true);
  try{
    if(m==='many'&&files.length>1){
      const found=[],failed=[];
      for(let i=0;i<files.length;i++){
        status(t('Распознаю {a} из {b}…',{a:i+1,b:files.length}));
        try{found.push(await parsePacked(await packFiles([files[i]])))}
        catch(e){failed.push((files[i].name||(t('фото')+' '+(i+1)))+': '+e.message)}
      }
      if(!found.length){status(t('Не удалось распознать файлы.')+' '+failed.join(' '),true);return}
      queue=found;showQueued(failed);
    }else{
      status(t(files.length>1?'Распознаю листы одной накладной… обычно до минуты':'Распознаю накладную… обычно 10–30 секунд'));
      const d=await parsePacked(await packFiles(files));
      queue=[d];showQueued([]);
    }
  }catch(e){status(t('Ошибка распознавания')+': '+e.message,true)}
  finally{setIntakeBusy(false)}
}
$('goInv').onclick=()=>recognize('one');
$('oneInv').onclick=()=>recognize('one');
$('manyInv').onclick=()=>recognize('many');
$('clearInv').onclick=()=>{clearPending();status('')};
$('cam').onchange=e=>{addFiles(e.target.files);e.target.value=''};
$('file').onchange=e=>{addFiles(e.target.files);e.target.value=''};
const drop=$('drop');
drop.ondragover=e=>{e.preventDefault();drop.classList.add('on')};
drop.ondragleave=()=>drop.classList.remove('on');
drop.ondrop=e=>{e.preventDefault();drop.classList.remove('on');addFiles(e.dataTransfer.files)};

/* ================= EXCEL ================= */
$('xlsBtn').onclick=async()=>{
  try{
    await loadScript(XLSX_SRC);
    const all=Object.values(items).filter(inStock);
    const sumRows=[['Название (иврит)','Название (English)','Упаковок','Штук / таблеток','Ед.']];
    GROUPS.forEach(g=>{const part=all.filter(it=>grpOf(it)===g).sort((a,b)=>heOf(a).localeCompare(heOf(b),'he'));if(!part.length)return;sumRows.push([g]);part.forEach(it=>sumRows.push([heOf(it),enOf(it),r2(packsOf(it)),it.per_pack>1?r2(it.qty):'',it.unit||'шт']))});
    const inv=all.slice().sort((a,b)=>a.name.localeCompare(b.name,'ru')).map(it=>({'Наименование':it.name,'Иврит':heOf(it),'English':enOf(it),'Группа':it.grp||'Прочее','Упаковок':r2(packsOf(it)),'В упаковке':it.per_pack||1,'Ед.':it.unit||'шт','Всего штук':r2(it.qty),'Закупка, ₪':it.buy_price??'','Пациенту за уп., ₪':it.sell_price??'','Пациенту за шт., ₪':it.sell_unit??'','Мин. остаток (уп.)':it.min_packs||'','Ближайший срок':fmtD(nearExp(it)),'Последнее поступление':fmtD(it.last_in),'Поставщик':it.supplier||'','Штрихкод':it.barcode||''}));
    const rec=[];[...receipts].reverse().forEach(r=>(r.lines||[]).forEach(l=>rec.push({'Дата':fmtD(r.date),'Поставщик':r.supplier,'№ накладной':r.number,'Наименование':l.name,'Упаковок':+l.packs,'В упаковке':+l.per_pack,'Ед.':l.unit,'Всего':+l.total,'Закупка, ₪':l.price??'','Серия':l.batch,'Годен до':fmtD(l.expiry),'Внёс':r.created_by||''})));
    const bat=batches.map(b=>{const it=items[b.item_id]||{};return {'Наименование':it.name||'','Партия':b.batch,'Годен до':fmtD(b.expiry),'Остаток, шт':+b.qty,'Ед.':it.unit||'','Поступила':fmtD(b.received)}}).sort((a,b)=>a['Наименование'].localeCompare(b['Наименование'],'ru'));
    const jr=moves.map(m=>({'Когда':new Date(m.at).toLocaleString('ru-RU'),'Что':(KIND[m.kind]||KIND.adjust)[0],'Наименование':m.item_name,'Изменение':+m.delta,'Остаток после':m.qty_after==null?'':+m.qty_after,'Причина':m.reason,'Примечание':m.note,'Кто':m.by_email}));
    const wb=XLSX.utils.book_new();
    const s0=XLSX.utils.aoa_to_sheet(sumRows);s0['!cols']=[{wch:34},{wch:34},{wch:10},{wch:16},{wch:8}];
    const s1=XLSX.utils.json_to_sheet(inv.length?inv:[{'Наименование':''}]);s1['!cols']=[{wch:40},{wch:30},{wch:30},{wch:20},{wch:10},{wch:11},{wch:8},{wch:12},{wch:12},{wch:12},{wch:16},{wch:14},{wch:20},{wch:18},{wch:16}];
    const s2=XLSX.utils.json_to_sheet(rec.length?rec:[{'Дата':''}]);s2['!cols']=[{wch:11},{wch:22},{wch:14},{wch:40},{wch:10},{wch:11},{wch:8},{wch:10},{wch:12},{wch:12},{wch:12},{wch:24}];
    XLSX.utils.book_append_sheet(wb,s0,'Сводная');XLSX.utils.book_append_sheet(wb,s1,'Остатки');XLSX.utils.book_append_sheet(wb,s2,'Поступления');
    if(hasV2){
      const s3=XLSX.utils.json_to_sheet(bat.length?bat:[{'Наименование':''}]);s3['!cols']=[{wch:40},{wch:14},{wch:12},{wch:12},{wch:8},{wch:12}];XLSX.utils.book_append_sheet(wb,s3,'Партии');
      const s4=XLSX.utils.json_to_sheet(jr.length?jr:[{'Когда':''}]);s4['!cols']=[{wch:18},{wch:14},{wch:36},{wch:10},{wch:12},{wch:14},{wch:24},{wch:24}];XLSX.utils.book_append_sheet(wb,s4,'Журнал');
    }
    XLSX.writeFile(wb,'Склад клиники '+today()+'.xlsx');
  }catch(e){fail('Не удалось выгрузить',e)}
};

/* ================= СТАРТ ================= */
window.addEventListener('hashchange',()=>{if(!$('app').hidden){const v=viewFromHash();if(v!==view)go(v)}});
applyStatic();
if(!cfg.SUPABASE_URL||/YOUR-PROJECT/.test(cfg.SUPABASE_URL)){document.body.innerHTML='<div style="padding:40px;font:18px system-ui">Заполните config.js — адрес и ключ проекта Supabase (см. README).</div>'}
else start();
}
</script>
</body>
</html>
