
<script src="config.js"></script>
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/dist/umd/supabase.min.js"></script>
<script src="i18n-he.js"></script>
<script>
{
const $=id=>document.getElementById(id);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ymd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const today=()=>ymd(new Date());
const plusDays=n=>{const d=new Date();d.setDate(d.getDate()+n);return ymd(d)};
const fmtD=s=>{if(!s)return'';const m=/^(\d{4})-(\d{2})-(\d{2})/.exec(s);return m?m[3]+'.'+m[2]+'.'+m[1]:s};
const fmtDs=s=>{if(!s)return'';const m=/^(\d{4})-(\d{2})-(\d{2})/.exec(s);return m?m[3]+'.'+m[2]:s};
const num=v=>{const x=parseFloat(String(v??'').replace(',','.'));return isFinite(x)?x:null};
const r2=x=>Math.round(x*100)/100;
const fmtN=x=>x==null?'':(Math.round(x*10)/10).toLocaleString(lang==='he'?'he-IL':'ru-RU');
const fmtS=x=>'₪ '+Math.round(x).toLocaleString(lang==='he'?'he-IL':'ru-RU');
const norm=s=>String(s||'').toLowerCase().replace(/\s+/g,' ').trim();
const status=(m,err)=>{const s=$('status');s.textContent=m;s.className=err?'err':''};

/* ================= ЯЗЫК ================= */
const HE=window.I18N_HE||{};
let lang='ru';try{lang=localStorage.getItem('lang')==='he'?'he':'ru'}catch(_){}
const t=(s,v)=>{let r=(lang==='he'&&HE[s])||s;if(v)r=r.replace(/\{(\w+)\}/g,(_,k)=>v[k]??'');return r};
const U_HE={'таб':'טב׳','таб.':'טב׳','капс':'כמ׳','капс.':'כמ׳','амп':'אמפ׳','амп.':'אמפ׳','мл':'מ״ל','г':'גר׳','шт':'יח׳','шт.':'יח׳','флак':'בקב׳','флак.':'בקב׳','фл.':'בקב׳','доз':'מנות','пипетка':'פיפטה','уп.':'אר׳','уп':'אר׳','кг':'ק״ג','л':'ל׳'};
const uL=u=>{u=u||'шт';return lang==='he'?(U_HE[u]||U_HE[String(u).toLowerCase()]||u):u};
const PK=()=>lang==='he'?'אר׳':'уп.';
const GROUPS=['Корма','Таблетки и капсулы','Инъекции','Вакцины','Тесты','Капли и жидкости','Сиропы','Мази и наружные','Блохи и клещи','Добавки и витамины','Расходные материалы','Оборудование','Прочее'];
const gL=g=>t(GROUPS.includes(g)?g:'Прочее');
const grpOpts=sel=>GROUPS.map(g=>`<option value="${esc(g)}"${g===(GROUPS.includes(sel)?sel:'Прочее')?' selected':''}>${esc(t(g))}</option>`).join('');
const FOOD_RE=/hill['’]?s|הילס|royal\s*canin|רויאל\s*קני|purina|pro\s*plan|פורינה|\bspecific\b|ספסיפיק|farmina|פרמינה|פארמינה|\bmonge\b|\bacana\b|orijen|\bbrit\b|vet\s*life|prescription\s*diet|veterinary\s*diet|(^|[^a-z])[a-z]\s*\/\s*d([^a-z]|$)|gastro\s*intestinal|gastrointestinal|urinary\s*s\/?o|hypoallergenic|anallergenic|satiety|renal\s*select|early\s*renal|recovery\s*can|metabolic|derm\s*defense|פחית|שימורים|מזון|פאוץ|תבשיל|\bpouch\b|\bcans?\b|корм/i;
const isFood=it=>FOOD_RE.test([it.name,it.name_he,it.name_en].filter(Boolean).join(' ').toLowerCase());
const REASONS=['На приёме','Просрочка','Брак','Другое'];
const isHe=s=>/[\u0590-\u05FF]/.test(s||'');
const heOf=it=>it.name_he||(isHe(it.name)?it.name:'');
const enOf=it=>it.name_en||(!isHe(it.name)&&/[a-z]/i.test(it.name||'')?it.name:'');
/* единый порядок по алфавиту: по английскому названию (оно везде «Бренд, детали»), числа — по значению */
const sortKey=it=>{const en=enOf(it);return en?String(en).toLowerCase():String(heOf(it)||it.name||'')};
const byNameU=(a,b)=>sortKey(a).localeCompare(sortKey(b),'en',{numeric:true,sensitivity:'base'});
const nm=it=>lang==='he'?(heOf(it)||it.name):it.name;
const alt=it=>{const a=lang==='he'?(enOf(it)||(it.name!==nm(it)?it.name:'')):(heOf(it)||enOf(it));return a&&a!==nm(it)?a:''};
function applyStatic(){
  document.documentElement.lang=lang;document.documentElement.dir=lang==='he'?'rtl':'ltr';
  document.querySelectorAll('[data-i]').forEach(el=>{if(el.dataset.ru==null)el.dataset.ru=el.textContent.trim();el.textContent=t(el.dataset.ru)});
  document.querySelectorAll('[data-ip]').forEach(el=>{el.placeholder=t(el.dataset.ip)});
  document.querySelectorAll('[data-ia]').forEach(el=>{el.setAttribute('aria-label',t(el.dataset.ia))});
  document.querySelectorAll('.langseg button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.lang===lang));
  document.title=t('Склад клиники');
}
function setLang(l){lang=l==='he'?'he':'ru';try{localStorage.setItem('lang',lang)}catch(_){}applyStatic();buildNav();if(!$('app').hidden)renderView()}
document.addEventListener('click',e=>{const b=e.target.closest('.langseg [data-lang]');if(b)setLang(b.dataset.lang)});

/* ================= TOAST ================= */
let toastT=null;
function toast(msg,o={}){
  const el=$('toast');el.hidden=false;el.className=o.err?'err':'';
  el.innerHTML='';const s=document.createElement('span');s.textContent=msg;el.appendChild(s);
  (o.acts||[]).forEach(a=>{const b=document.createElement('button');b.textContent=a.label;if(a.box)b.className='box';b.onclick=()=>{hideToast();a.fn()};el.appendChild(b)});
  clearTimeout(toastT);toastT=setTimeout(hideToast,o.ms||(o.acts&&o.acts.length?7000:3500));
}
function hideToast(){$('toast').hidden=true}
const fail=(m,e)=>toast(t(m)+': '+(e&&e.message||e),{err:true,ms:7000});

/* ================= DATA ================= */
const cfg=window.APP_CONFIG||{};
const sb=supabase.createClient(cfg.SUPABASE_URL,cfg.SUPABASE_ANON_KEY);
let items={},receipts=[],batches=[],moves=[],suppliers={},lastCount=null,lastRound=null,undo=[],me=null,isAdmin=false,channel=null,hasV2=false,view='home';
const picked=new Set();
let stockIds=[],sumIds=[],priceIds=[];
const money=v=>{const x=parseFloat(String(v??'').replace(/\s/g,'').replace(',','.'));return v==null||String(v).trim()===''||!isFinite(x)?null:x};
const fmtM=v=>{const n=money(v);return n==null?'':n.toLocaleString(lang==='he'?'he-IL':'ru-RU',{minimumFractionDigits:2,maximumFractionDigits:2})};
const fmtP=v=>{const n=money(v);return n==null?'':n.toLocaleString(lang==='he'?'he-IL':'ru-RU',{minimumFractionDigits:n%1?2:0,maximumFractionDigits:2})};
const FLEA='Блохи и клещи';
const FLEA_RE=/simparica|סימפר[י]?קה|nex\s*-?gard|נקסג[א]?רד|seresto|סרסטו|bravecto|ברב[ו]?קטו|ברווקטו|stronghold|סטרונג\s*הולד|advocate|אד[ו]?וו?קאט|אדבוקט|адвокат|сим?парик|нексгард|сересто|бравекто|стронгхолд/i;
const isFlea=it=>FLEA_RE.test([it.name,it.name_he,it.name_en].filter(Boolean).join(' '));
/* килограммы бывают только у кормов: у остальных (Бравекто 10-20 кг и т.п.) «кг» — это весовая категория животного, а считаются они упаковками */
const KG_RE=/^\s*(кг|kg|ק\s*["״']?\s*ג)\s*\.?\s*$/i;
/* единицы приводятся к одному списку: упаковки, штуки (амп, таб, капс…), мл, граммы/кг (для кормов и фасовки) */
const UNIT_OK=['','шт','уп.','таб','капс','амп','флак.','доз','пипетка','мл','г','кг','л'];
const UNIT_MAP=[[/^(шт\.?|штук[аи]?|יח[׳'"]?|יחיד(ה|ות)|pcs?|units?|unit|piece|ea)$/i,'шт'],[/^(уп\.?|упак(овка|овки)?|пач(ка|ки)|короб(ка|ки)|банк[аи]|אר[׳']?|אריז(ה|ות)|קופס(ה|אות)|קרטון|pack|packs|box|boxes|pkg|can)$/i,'уп.'],
  [/^(таб\.?|табл\.?|таблет(ка|ки|ок)|טב[׳']?|טבלי(ה|ות)|כדור(ים)?|tabs?|tablets?)$/i,'таб'],[/^(капс\.?|капсул[аы]?|כמ[׳']?|כמוס(ה|ות)|caps?|capsules?)$/i,'капс'],
  [/^(амп\.?|ампул[аы]?|אמפ[׳']?|אמפול(ה|ות)|amps?|ampoules?|ampules?)$/i,'амп'],[/^(флак\.?|фл\.?|флакон[ы]?|בקב[׳']?|בקבוק(ים)?|בקבוקון|vials?|bottles?|btl)$/i,'флак.'],
  [/^(доз[аы]?|מנ(ה|ות)|doses?)$/i,'доз'],[/^(пипетк[аи]|פיפט(ה|ות)|pipettes?)$/i,'пипетка'],[/^(мл|מ\s*["״']?\s*ל|ml|cc)$/i,'мл'],
  [/^(г|гр\.?|грамм[ы]?|גר[׳']?|גרם|g|gr|grams?)$/i,'г'],[/^(кг|ק\s*["״']?\s*ג|kg|kilo)$/i,'кг'],[/^(л|литр[ы]?|ליטר|l|liters?)$/i,'л']];
const normUnit=u=>{u=String(u||'').trim();if(UNIT_OK.includes(u))return u;const m=UNIT_MAP.find(([re])=>re.test(u));return m?m[1]:u};
const fixUnit=it=>{let u=normUnit(it.unit);
  /* килограммы/граммы без фасовки у некормовых позиций — это весовая категория животного (Бравекто 10-20 кг), считаем упаковками */
  if((u==='кг'||u==='г')&&(+it.per_pack||1)<=1&&!isFood(it)&&it.grp!=='Корма')u='уп.';
  return u!==(it.unit||'')?{unit:u,_unitFix:true}:{}};
const fix=it=>({...it,...fixUnit(it),...(it.grp!=='Корма'&&it.species!=='-'&&isFood(it)?{grp:'Корма',_grpFix:true}:isFlea(it)&&it.grp!==FLEA?{grp:FLEA,_grpFix:true}:{}),qty:+it.qty||0,per_pack:+it.per_pack||1,min_packs:+it.min_packs||0,buy_price:money(it.buy_price),sell_price:money(it.sell_price),...('sell_unit' in it?{sell_unit:money(it.sell_unit)}:{}),barcode:it.barcode||'',supplier:it.supplier||'',order_qty:it.order_qty==null?null:+it.order_qty});
/* поколение данных: кэши сопоставления и дублей сбрасываются, когда меняются позиции */
let GEN=0;const bumpGen=()=>{GEN++};
let loadBusy=false,loadAgain=false;
async function loadAll(){
  if(loadBusy){loadAgain=true;return}loadBusy=true;try{await loadAll0()}finally{loadBusy=false;if(loadAgain){loadAgain=false;setTimeout(loadAll,50)}}
}
async function loadAll0(){
  const [a,b]=await Promise.all([sb.from('items').select('*'),sb.from('receipts').select('*').order('date',{ascending:false}).order('created_at',{ascending:false}).limit(300)]);
  if(a.error){$('invBody').innerHTML=`<div class="empty err">${esc(t('Ошибка загрузки'))}: ${esc(a.error.message)}</div>`;return}
  items={};for(const it of a.data)items[it.id]=fix(it);bumpGen();
  const gfix={};Object.values(items).filter(it=>it._grpFix).forEach(it=>(gfix[it.grp]=gfix[it.grp]||[]).push(it.id));
  const ufix={};Object.values(items).filter(it=>it._unitFix).forEach(it=>(ufix[it.unit]=ufix[it.unit]||[]).push(it.id));
  Object.entries(ufix).forEach(([u,ids])=>sb.from('items').update({unit:u}).in('id',ids).then(({error})=>{if(!error)ids.forEach(id=>{if(items[id])delete items[id]._unitFix})}));
  Object.entries(gfix).forEach(([g,ids])=>sb.from('items').update({grp:g}).in('id',ids).then(({error})=>{if(!error)ids.forEach(id=>{if(items[id])delete items[id]._grpFix})}));
  receipts=b.data||[];
  const [bt,mv,sp,lc,lr]=await Promise.all([
    sb.from('batches').select('*').gt('qty',0),
    sb.from('movements').select('*').order('id',{ascending:false}).limit(300),
    sb.from('suppliers').select('*'),
    sb.from('movements').select('at').eq('kind','count').order('id',{ascending:false}).limit(1),
    sb.from('count_rounds').select('title,kind,done_at').eq('status','done').order('done_at',{ascending:false}).limit(1)
  ]);
  hasV2=!bt.error;
  batches=hasV2?bt.data||[]:[];moves=hasV2&&!mv.error?mv.data||[]:[];
  suppliers={};if(hasV2&&!sp.error)(sp.data||[]).forEach(s=>suppliers[s.name]=s);
  lastCount=hasV2&&lc.data&&lc.data[0]?lc.data[0].at:null;
  lastRound=lr&&!lr.error&&lr.data&&lr.data[0]?lr.data[0]:null;
  if(hasV2)normSuppliers();
  $('v2note').hidden=hasV2||!isAdmin;
  $('v2err').textContent=bt.error?'('+(bt.error.code?bt.error.code+': ':'')+bt.error.message+')':'';
  if(typeof loadBinds==='function')await loadBinds();
  /* разовые переносы по просьбе: выполняются один раз и помечаются в базе */
  if(isAdmin&&typeof metaSave==='function'&&!BINDS.__mig_tests){
    try{const re=/\btests?\b|test ?strip|\bsnap\b|\bfiv\b|felv|\bfip\b|\bfcv\b|\bfhv\b|parvo|giardi|probnp|\bbnp\b|3dx|4dx|בדיק|ערכת בדיקה|тест/i;const tl=Object.values(items).filter(it=>it.grp!=='Тесты'&&it.grp!=='Вакцины'&&re.test([it.name,it.name_he,it.name_en].join(' '))&&!/vacc|nobivac|purevax|felocell|versican|eurican|חיסון|вакцин/i.test([it.name,it.name_he,it.name_en].join(' ')));
      for(const it of tl){const {error}=await sb.from('items').update({grp:'Тесты'}).eq('id',it.id);if(error)throw error;it.grp='Тесты'}
      await metaSave({__mig_tests:new Date().toISOString()});if(tl.length)setTimeout(()=>toast(t('Тесты: {n} поз. перенесены в категорию «Тесты»',{n:tl.length})),1200)}catch(e){console.warn(e)}}
  /* один препарат на складе (флакон), а цены по дозе/весу — строки «только мехирон» */
  const tierGroup=async(flag,re,vialRe,vial0,rowKey)=>{if(!isAdmin||typeof metaSave!=='function'||BINDS[flag])return;
    try{const all=Object.values(items).filter(it=>re.test([it.name,it.name_he,it.name_en].join(' ')));
      const tierLike=it=>!(+it.qty>0)&&/((up to|עד|до)\s*\d+(?:[.,]\d+)?|\d+(?:[.,]\d+)?\s*[-–]\s*\d+(?:[.,]\d+)?)\s*(kg|ק"ג|кг|ml|מ"ל|мл)/i.test([it.name_en,it.name_he].join(' '));
      /* флакон: уже существующая складская позиция (из накладной, с остатком или «vial»), иначе создаём */
      let vial=all.filter(it=>!tierLike(it)).sort((a,b)=>(+b.qty>0)-(+a.qty>0)||(!!b.last_in)-(!!a.last_in)||vialRe.test(b.name_en||'')-vialRe.test(a.name_en||''))[0];
      if(!vial){const {data,error}=await sb.from('items').insert({...vial0,name:vial0.name_he,per_pack:1,qty:0,min_packs:0,updated_by:me}).select('*');if(error)throw error;vial=fix(data[0]);items[vial.id]=vial}
      const tiers=new Set([...(BINDS.__tiers||[]),...all.filter(it=>it.id!==vial.id&&tierLike(it)).map(it=>it.id)]);
      await metaSave({__tiers:[...tiers],[rowKey]:vial.id,[flag]:new Date().toISOString()});TIERS=tiers;
    }catch(e){console.warn(e)}};
  await tierGroup('__mig_alizin',/alizin|אליזין|ализин/i,/vial|флакон|בקבוקון/i,{name_he:'אליזין זריקה בקבוקון 10 מ"ל',name_en:'Alizin, injection, vial 10 ml',grp:'Инъекции',unit:'флак.'},'אליזין|Alizin');
  await tierGroup('__mig_convenia',/convenia|קונבני|конвени/i,/vial|флакон|בקבוקון/i,{name_he:'קונבניה זריקה בקבוקון',name_en:'Convenia, injection, vial',grp:'Инъекции',unit:'флак.'},'קונבניה|Convenia');
  if(isAdmin&&typeof metaSave==='function'&&!BINDS.__mig_conv_px){
    try{bumpGen();const v=items[BINDS['קונבניה|Convenia']]||Object.values(items).find(x=>!isTier(x)&&/convenia|קונבני/i.test([x.name_en,x.name_he].join(' ')));
      if(v){const ks=tierKids(v),txt=x=>[x.name_en,x.name_he,x.name].join(' ');
        const want=[[/(up to|עד|до)\s*7\b/i,'עד 7 ק"ג',170],[/7\s*[-–]\s*12/,'7–12 ק"ג',250]];
        for(const [re,lbl,pr] of want){const k=ks.find(x=>re.test(txt(x)));
          if(!k)await addTier(v,lbl,pr);else if(noPrice(k)){const {error}=await sb.from('items').update({sell_price:pr}).eq('id',k.id);if(error)throw error;k.sell_price=pr}}}
      await metaSave({__mig_conv_px:new Date().toISOString()});bumpGen()}catch(e){console.warn(e)}}
  /* вакцины из списка «Раз в неделю» — отдельные позиции склада в категории «Вакцины» */
  if(isAdmin&&typeof metaSave==='function'&&typeof bindRow==='function'&&!BINDS.__mig_vacc){
    try{const VAC=/vacc|вакцин|חיסון|rabisin|nobivac|purevax|canigen|feligen|eurican|vanguard|tricat|felocell|כלבת|מרובע|משושה|rabies/i;let made=0,moved=0;
      const rows=[];ROUNDS.forEach(L=>L.secs.forEach(S=>S.rows.forEach(r=>{if(r.grp==='Вакцины'&&!rows.some(x=>x.he===r.he))rows.push(r)})));
      for(const r of rows){bumpGen();const m=rowMatches(r).filter(it=>VAC.test([it.name,it.name_he,it.name_en].join(' ')));
        if(!m.length){const row={name:r.he,name_he:r.he,name_en:r.en,grp:'Вакцины',unit:'шт',per_pack:1,qty:0,min_packs:0,barcode:'',supplier:'',updated_by:me};
          const {data,error}=await sb.from('items').insert(row).select('*');if(error)throw error;const x=fix(data[0]);items[x.id]=x;await bindRow(r,x.id);made++}
        else for(const it of m)if(it.grp!=='Вакцины'){const {error}=await sb.from('items').update({grp:'Вакцины'}).eq('id',it.id);if(error)throw error;it.grp='Вакцины';moved++}}
      await metaSave({__mig_vacc:new Date().toISOString()});bumpGen();if(made||moved)setTimeout(()=>toast(t('Вакцины: добавлено {a}, перенесено в категорию {b}',{a:made,b:moved})),1500)}catch(e){console.warn(e)}}
  /* вакцина от бешенства: одна позиция на складе, цена для кошек 100, для собак 90 */
  if(isAdmin&&typeof metaSave==='function'&&BINDS.__mig_vacc&&!BINDS.__mig_rab_px){
    try{bumpGen();const tx=x=>[x.name,x.name_he,x.name_en].join(' ');
      const c=Object.values(items).filter(x=>!isTier(x)&&/rabies|rabisin|כלבת|бешен|nobivac r\b/i.test(tx(x))&&!/test|בדיק|тест/i.test(tx(x))).sort((a,b)=>(+b.qty>0)-(+a.qty>0));
      const v=c[0];
      if(v){const ks=tierKids(v);
        for(const [re,lbl,pr] of [[/cat|חתול|кош/i,'לחתולים',100],[/dog|כלב(?!ת)|соб/i,'לכלבים',90]]){const k=ks.find(x=>re.test(doseLbl(x,v)));
          if(!k)await addTier(v,lbl,pr);else if(noPrice(k)){const {error}=await sb.from('items').update({sell_price:pr}).eq('id',k.id);if(error)throw error;k.sell_price=pr}}}
      await metaSave({__mig_rab_px:new Date().toISOString()});bumpGen()}catch(e){console.warn(e)}}
  if(isAdmin&&typeof metaSave==='function'&&!BINDS.__mig_advocate){
    const adv=Object.values(items).filter(it=>/advocate|אד[ו]?וו?קאט|אדבוקט|адвокат/i.test([it.name,it.name_he,it.name_en].join(' ')));
    try{for(const it of adv){const p={};if(it.supplier!==VETMARKET)p.supplier=VETMARKET;if(it.grp!==FLEA)p.grp=FLEA;if(Object.keys(p).length){const {error}=await sb.from('items').update(p).eq('id',it.id);if(error)throw error;Object.assign(it,p)}}
      await metaSave({__mig_advocate:new Date().toISOString()});if(adv.length)setTimeout(()=>toast(t('Advocate: {n} поз. → ВетМаркет, «Блохи и клещи»',{n:adv.length})),800)}catch(e){console.warn(e)}}
  if(typeof calcListed==='function')calcListed();
  $('supList').innerHTML=[...new Set([...Object.keys(suppliers),...receipts.map(r=>r.supplier).filter(Boolean)])].map(s=>`<option value="${esc(s)}">`).join('');
  renderView();
  if(drawerId&&!$('drawerWrap').hidden)renderDrawer();
}
/* Поставщики: разные написания одного поставщика сводятся к одному имени.
   Корма: Royal Canin → Royal Canin, Hill's → ВетМаркет. */
const VETMARKET='וטמרקט בע"מ';
const SUP_CANON=[[VETMARKET,/וטמרקט|vet\s*-?\s*market|ветмаркет|^hill['’]?s$/i],['אי.אל. מדי-מרקט בע"מ',/מדי\s*-?\s*מרקט|די\s*-\s*מרקט|medi\s*-?\s*market|меди\s*-?\s*маркет/i]];
const canonSup=s=>{s=String(s||'').trim();if(!s)return'';const c=SUP_CANON.find(([n,re])=>n!==s&&re.test(s));return c?c[0]:s};
const FOOD_SUP={'Royal Canin':'Royal Canin',"Hill's":VETMARKET};
async function normSuppliers(){
  const fix={};
  Object.values(items).forEach(it=>{let want=canonSup(it.supplier);
    if(grpOf(it)==='Корма'&&!want){const b=foodBrand(it);if(FOOD_SUP[b])want=FOOD_SUP[b]}
    if(want!==(it.supplier||''))(fix[want]=fix[want]||[]).push(it.id)});
  for(const [want,ids] of Object.entries(fix)){const {error}=await sb.from('items').update({supplier:want}).in('id',ids);if(!error)ids.forEach(id=>{if(items[id])items[id].supplier=want})}
  /* записи в справочнике поставщиков: перенести контакт на основное имя, лишние убрать */
  const names=Object.keys(suppliers);
  for(const [canon] of SUP_CANON){
    const vars=names.filter(n=>n!==canon&&canonSup(n)===canon);
    const donor=vars.map(n=>suppliers[n]).find(x=>x&&x.contact);
    if(!suppliers[canon]||(!suppliers[canon].contact&&donor)){
      const row={name:canon,channel:(donor||suppliers[canon]||{}).channel||'whatsapp',contact:(donor||suppliers[canon]||{}).contact||'',lang:(donor||suppliers[canon]||{}).lang||'he'};
      const {error}=await sb.from('suppliers').upsert(row,{onConflict:'name'});if(!error)suppliers[canon]=row}
    if(isAdmin&&vars.length){const {error}=await sb.from('suppliers').delete().in('name',vars);if(!error)vars.forEach(n=>delete suppliers[n])}
  }
  for(const n of Object.values(FOOD_SUP))if(!suppliers[n]&&Object.values(items).some(it=>it.supplier===n)){const {error}=await sb.from('suppliers').upsert({name:n},{onConflict:'name',ignoreDuplicates:true});if(!error)suppliers[n]={name:n,channel:'whatsapp',contact:'',lang:'he'}}
  if(Object.keys(fix).length)renderView();
}
let reloadT=null;
const reload=()=>{clearTimeout(reloadT);reloadT=setTimeout(loadAll,700)};
function subscribe(){
  if(channel)return;
  channel=sb.channel('stock');
  ['items','receipts','movements','batches','suppliers'].forEach(tb=>channel.on('postgres_changes',{event:'*',schema:'public',table:tb},reload));
  channel.subscribe();
}
const BASE_FIELDS=['name','name_he','name_en','grp','unit','per_pack','qty','min_packs','expiry','last_in','buy_price','sell_price'];
const V2_FIELDS=['barcode','supplier','order_qty'];
function snapshot(it){
  const row={id:it.id};
  [...BASE_FIELDS,...(hasV2?V2_FIELDS:[]),...('species' in it?['species']:[]),...('sell_unit' in it?['sell_unit']:[])].forEach(k=>{
    let v=it[k];
    if((k==='expiry'||k==='last_in')&&(v===''||v==null))v=null;
    if(k==='buy_price'||k==='sell_price'||k==='sell_unit')v=money(v);
    if(k==='barcode'||k==='supplier'||k==='species')v=v||'';
    row[k]=v;
  });
  return row;
}
async function saveItem(it){
  const row=snapshot(it);delete row.id;
  if(!isAdmin){delete row.sell_price;delete row.sell_unit}
  row.updated_at=new Date().toISOString();row.updated_by=me;
  const {error}=await sb.from('items').update(row).eq('id',it.id);if(error)throw error;
  items[it.id]={...items[it.id],...row,id:it.id};delete items[it.id]._txt;delete items[it.id]._fold;bumpGen();renderView();
}
async function setField(id,patch){
  const {error}=await sb.from('items').update({...patch,updated_at:new Date().toISOString(),updated_by:me}).eq('id',id);
  if(error)throw error;Object.assign(items[id],patch);delete items[id]._txt;delete items[id]._fold;bumpGen();
}
async function move(id,delta,kind,reason,note){
  if(!hasV2){const {error}=await sb.rpc('adjust_qty',{item:id,delta});if(error)throw error;return}
  const {data,error}=await sb.rpc('move_qty',{item:id,delta,kind,reason:reason||'',note:note||''});
  if(error)throw error;
  if(items[id]&&data!=null)items[id].qty=+data;
}
function pushUndo(label,op){const u={label,op};undo.push(u);if(undo.length>20)undo.shift();$('undoBtn').disabled=false;$('undoBtn').title=t('Отменить')+': '+label;return u}
async function doUndo(u){
  if(!u)u=undo.pop();else{const i=undo.indexOf(u);if(i>=0)undo.splice(i,1)}
  if(!u)return;
  try{
    if(u.op.receipt){const {error}=await sb.rpc('revert_receipt',{rid:u.op.receipt});if(error)throw error}
    else if(u.op.move){await move(u.op.move.id,-u.op.move.delta,'undo',t('Отмена'),'')}
    else if(u.op.deleted){const rows=Array.isArray(u.op.deleted)?u.op.deleted:[u.op.deleted];const {error}=await sb.from('items').insert(rows);if(error)throw error}
    else if(u.op.merge){
      const m=u.op.merge;
      const {error:ins}=await sb.from('items').insert(m.drop);if(ins)throw ins;
      await saveItem(m.keep);
      for(const r of m.receipts){const {error}=await sb.from('receipts').update({lines:r.lines}).eq('id',r.id);if(error)throw error}
    }
    else if(u.op.prev){await saveItem(u.op.prev)}
    else if(u.op.many){for(const x of u.op.many.reverse())await move(x.id,-x.delta,'undo',t('Отмена'),'')}
    toast(t('Отменено')+': '+u.label);await loadAll();
  }catch(e){fail('Не удалось отменить',e)}
  $('undoBtn').disabled=!undo.length;
}
$('undoBtn').onclick=()=>doUndo();

/* ================= ПОМОЩНИКИ ================= */
const packsOf=it=>{const w=bagW(it);if(w)return r2(it.qty/w);return it.per_pack>0?it.qty/it.per_pack:it.qty};
const isLow=it=>it.min_packs>0&&packsOf(it)<it.min_packs;
/* единый список: склад, мехирон, сводная и обход показывают все позиции, даже с остатком 0 */
/* «только мехирон»: строки цен (например, цена по дозе) — не складские позиции */
let TIERS=new Set();
const isTier=it=>!!it&&TIERS.has(it.id);
let NOSELL=new Set();
const noSell=it=>!!it&&NOSELL.has(it.id);
const noPrice=it=>!!it&&it.sell_price==null&&it.sell_unit==null;
/* цены по дозе: строки «только мехирон», привязанные к складской позиции */
const brandW=it=>{const m=String((it&&(it.name_en||it.name))||'').toLowerCase().match(/[a-z]{4,}/);return m?m[0]:''};
let _kids={g:-1,m:null};
function tierMap(){if(_kids.g===GEN&&_kids.m)return _kids.m;const m={},of=BINDS.__tierOf||{},byW={};
  Object.values(items).forEach(x=>{if(isTier(x))return;const w=brandW(x);if(!w)return;const p=byW[w];if(!p||(+x.qty>0)>(+p.qty>0))byW[w]=x});
  Object.values(items).forEach(x=>{if(!isTier(x))return;const pid=of[x.id]&&items[of[x.id]]?of[x.id]:(byW[brandW(x)]||{}).id;if(pid)(m[pid]=m[pid]||[]).push(x)});
  const n0=x=>{const p=items[Object.keys(m).find(k=>m[k].includes(x))];const d=doseLbl(x,p).match(/\d+(?:[.,]\d+)?/);const l=doseLbl(x,p);return d?parseFloat(d[0].replace(',','.'))-(/(up to|עד|до|<)\s*\d/i.test(l)?0.5:0):1e9};Object.values(m).forEach(a=>a.sort((x,y)=>n0(x)-n0(y)||byNameU(x,y)));_kids={g:GEN,m};return m}
const tierKids=it=>!it||isTier(it)?[]:(tierMap()[it.id]||[]);
const tierParent=x=>{if(!isTier(x))return null;const m=tierMap();for(const id in m)if(m[id].includes(x))return items[id];return null};
const pxOf=x=>x.sell_price!=null?'₪ '+fmtP(x.sell_price):x.sell_unit!=null?'₪ '+fmtP(x.sell_unit):'—';
const doseLbl=(x,p)=>{const a=heOf(x)||x.name||'',b=p?heOf(p)||p.name||'':'';const r=b&&a.startsWith(b)?a.slice(b.length).trim():a;return r||a};
async function addTier(p,label,price){
  const row={name_he:(heOf(p)+' '+label).trim(),name_en:((enOf(p)||'')+' '+label).trim(),grp:p.grp,unit:p.unit||'',per_pack:1,qty:0,min_packs:0,barcode:'',supplier:p.supplier||'',sell_price:price,updated_by:me};row.name=row.name_he;
  const {data,error}=await sb.from('items').insert(row).select('*');if(error)throw error;const x=fix(data[0]);items[x.id]=x;
  const s=new Set(TIERS);s.add(x.id);await metaSave({__tiers:[...s],__tierOf:{...(BINDS.__tierOf||{}),[x.id]:p.id}});TIERS=s;bumpGen();return x}
async function setNoSell(ids,on){const s=new Set(NOSELL);ids.forEach(id=>on?s.add(id):s.delete(id));await metaSave({__noSell:[...s]});NOSELL=s;if(typeof bumpGen==='function')bumpGen()}
const inStock=it=>!!it&&!isTier(it);
const noOrder=it=>it.order_qty===0;
const bOf=id=>batches.filter(b=>b.item_id===id&&+b.qty>0).sort((a,b)=>(a.expiry||'9999').localeCompare(b.expiry||'9999')||String(a.created_at).localeCompare(String(b.created_at)));
function nearExp(it){const bs=bOf(it.id).filter(b=>b.expiry);return bs.length?bs[0].expiry:(it.qty>0?it.expiry:null)||null}
const soonD=()=>plusDays(60);
/* корм на вес: вес мешка/банки из названия → считаем в упаковках */
const BAG_RE=/(\d+(?:[.,]\d+)?)\s*(kg|кг|ק\s*["״']?\s*ג|g\b|גרם|гр?\b)/i;
function bagW(it){const u=normUnit(it.unit);if((u!=='кг'&&u!=='г')||(+it.per_pack||1)>1)return 0;
  const m=String([it.name_en,it.name_he,it.name].filter(Boolean).join(' ')).match(BAG_RE);if(!m)return 0;
  const w=num(m[1]),wu=/^(kg|кг|ק)/i.test(m[2])?'кг':'г';if(!w)return 0;return wu===u?w:wu==='кг'?w*1000:w/1000}
const PILL_SVG='<svg viewBox="0 0 24 24" width="18" height="18" style="vertical-align:-4px"><circle cx="12" cy="12" r="8.5" fill="currentColor" fill-opacity=".12" stroke="currentColor" stroke-width="1.7"/><path d="M5 12h14" stroke="currentColor" stroke-width="1.7"/></svg>';
const CAPS_SVG='<svg viewBox="0 0 24 24" width="18" height="18" style="vertical-align:-4px"><g transform="rotate(-40 12 12)"><path d="M12 7.5H7.5a4.5 4.5 0 0 0 0 9H12z" fill="currentColor" fill-opacity=".55"/><rect x="3" y="7.5" width="18" height="9" rx="4.5" fill="none" stroke="currentColor" stroke-width="1.7"/></g></svg>';
function unitIc(unit){const n=normUnit(unit),l=uL(unit);
  if(n==='таб')return `<span title="${esc(l)}" aria-label="${esc(l)}">${PILL_SVG}</span>`;
  if(n==='капс')return `<span title="${esc(l)}" aria-label="${esc(l)}">${CAPS_SVG}</span>`;
  return esc(l)}
function qtyTxt(it,html=true){
  const u=uL(it.unit),w=bagW(it);
  if(w){const n=fmtN(r2(it.qty/w));return html?`<b title="${fmtN(it.qty)} ${esc(u)}">${n} ${PK()}</b>`:`${n} ${PK()}`}
  if(it.per_pack>1)return (html?`<b>${fmtN(packsOf(it))} ${PK()}</b>`:`${fmtN(packsOf(it))} ${PK()}`)+` · ${fmtN(it.qty)} ${html?unitIc(it.unit):u}`;
  return html?`<b>${fmtN(it.qty)} ${unitIc(it.unit)}</b>`:`${fmtN(it.qty)} ${u}`;
}
/* «Заказано»: отмечено кнопкой после этого обновления (раньше отметка ставилась автоматически при копировании) */
/* метка ставится с миллисекундами .777 — так отличаем её от старых автоматических отметок */
const ordStamp=()=>{const d=new Date();d.setUTCMilliseconds(777);return d.toISOString()};
const isOrd=it=>!!it.ordered_at&&/\.777/.test(String(it.ordered_at));
const arrived=it=>isOrd(it)&&!!it.last_in&&String(it.last_in).slice(0,10)>String(it.ordered_at).slice(0,10);
const isExpected=it=>isOrd(it)&&!arrived(it);
const inOrder=it=>!isOrd(it)&&(it.order_qty>0||(it.order_qty!==0&&inStock(it)&&isLow(it)));
const suggest=it=>it.order_qty>0?it.order_qty:Math.max(1,Math.ceil(it.min_packs*2-packsOf(it)));
function orderList(){return Object.values(items).filter(inOrder)}
function expiringBatches(){
  const s=soonD(),out=[];
  Object.values(items).forEach(it=>{
    const bs=bOf(it.id);
    if(bs.length)bs.forEach(b=>{if(b.expiry&&b.expiry<=s)out.push({it,b})});
    else if(it.qty>0&&it.expiry&&it.expiry<=s)out.push({it,b:{batch:'',expiry:it.expiry,qty:it.qty}});
  });
  return out.sort((a,b)=>a.b.expiry.localeCompare(b.b.expiry));
}
let PROF={};
const who=e=>{if(!e)return'';{const p=PROF[String(e).toLowerCase()];if(p&&p.name)return p.name}const n=String(e).split('@')[0].replace(/[._-]+/g,' ');return n.charAt(0).toUpperCase()+n.slice(1)};
function timeTxt(ts){
  const d=new Date(ts),now=new Date(),y=new Date();y.setDate(now.getDate()-1);
  const hm=d.toLocaleTimeString(lang==='he'?'he-IL':'ru-RU',{hour:'2-digit',minute:'2-digit'});
  if(ymd(d)===ymd(now))return t('сегодня')+', '+hm;
  if(ymd(d)===ymd(y))return t('вчера')+', '+hm;
  return fmtDs(ymd(d))+', '+hm;
}
const KIND={in:['Приход','c-ok','+'],out:['Списано','c-warn','−'],adjust:['Изменение','c-acc','±'],count:['Инвентаризация','c-acc','='],undo:['Отмена','c-acc','↶'],delete:['Удалено','c-warn','✕'],price:['Цена','c-acc','₪']};
function jRow(m){
  const k=KIND[m.kind]||KIND.adjust,it=items[m.item_id];
  const name=it?nm(it):m.item_name;const u=uL(it?it.unit:m.unit);
  let main;
  if(m.kind==='count'&&!m.item_id)main=`<b>${esc(t('Инвентаризация'))}</b> · ${esc(m.note)}`;
  else if(m.kind==='price')main=`<b>${esc(t('Цена'))}</b> ${esc(name)}: ₪ ${esc(m.note)}`;
  else if(m.kind==='delete')main=`<b>${esc(t('Удалено'))}</b> ${esc(name)}`;
  else main=`<b>${esc(t(k[0]))}</b> ${esc(name)} — <span class="ltr">${+m.delta>0?'+':''}${fmtN(+m.delta)}</span> ${esc(u)}`;
  const sub=[m.reason?t(m.reason):'',m.kind!=='count'||m.item_id?m.note:'',who(m.by_email),timeTxt(m.at)].filter(Boolean).map(esc).join(' · ');
  return `<div class="lrow${it?' clk':''}"${it?` data-open="${esc(it.id)}"`:''}><span class="jic ${k[1]}">${k[2]}</span><div class="nm" style="font-size:15px;line-height:1.4">${main}<div class="muted small">${sub}</div></div></div>`;
}
document.addEventListener('click',e=>{
  const o=e.target.closest('[data-open]');if(o&&!e.target.closest('input,select')){openItem(o.dataset.open);return}
  const g=e.target.closest('[data-go]');if(g){if(g.dataset.low){stockFilter='low'}if(g.dataset.exp){stockFilter='exp'}go(g.dataset.go);return}
  const s=e.target.closest('[data-scan]');if(s){openScan(s.dataset.scan);return}
});

/* ================= НАВИГАЦИЯ ================= */
const IC={
 home:'<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
 stock:'<rect x="3" y="4" width="18" height="6" rx="1.5"/><rect x="3" y="14" width="18" height="6" rx="1.5"/>',
 intake:'<path d="M6 3h9l4 4v14H6z"/><path d="M9 12h7M9 16h5"/>',
 price:'<path d="M20 12l-8 8-9-9V3h8z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
 count:'<path d="M9 4h6v3H9z"/><path d="M7 5H5v16h14V5h-2"/><path d="M9 13l2 2 4-4"/>',
 order:'<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l3 12h11l2-8H6.5"/>',
 journal:'<path d="M4 5h16M4 12h16M4 19h10"/>',
 sum:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 4v16"/>',
 check:'<path d="M12 3l8 3v6c0 4.5-3.4 8.2-8 9-4.6-.8-8-4.5-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
 team:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18.5 14.8c1.6.8 2.6 2.5 3 5.2"/>'
};
const VIEWS=[['home','Главная'],['stock','Склад'],['intake','Приход'],['price','Мехирон'],['count','Инвентаризация'],['order','К заказу'],['journal','Журнал'],['sum','Сводная таблица'],['check','Проверка данных'],['team','Сотрудники']];
const HASH={home:'',stock:'#stock',intake:'#intake',price:'#mekhiron',count:'#count',order:'#order',journal:'#journal',sum:'#summary',check:'#check',team:'#team'};
const ico=k=>`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">${IC[k]}</svg>`;
function buildNav(){
  const oc=orderList().length;
  const cw=isAdmin&&typeof chkCount==='function'?chkCount():0,WARN=`<svg class="warnic" width="18" height="18" viewBox="0 0 24 24" aria-label="${esc(t('Есть что проверить'))}" style="margin-inline-start:auto;flex:none"><path d="M12 2.8 1.6 21h20.8z" fill="#f5b400" stroke="#d99a00" stroke-width="1.2" stroke-linejoin="round"/><path d="M12 9v5.5" stroke="#1d1a2b" stroke-width="2.2" stroke-linecap="round"/><circle cx="12" cy="17.6" r="1.3" fill="#1d1a2b"/></svg>`;
  $('sideNav').innerHTML=VIEWS.filter(v=>v[0]!=='sum').filter(v=>!['team','check'].includes(v[0])||isAdmin).map(([k,l])=>`<button data-go="${k}"${view===k?' aria-current="page"':''}>${ico(k)}<span>${esc(t(l))}</span>${k==='order'&&oc?`<span class="cnt">${oc}</span>`:''}${k==='check'&&cw?`<span title="${esc(t('Есть что проверить'))}: ${cw}" style="margin-inline-start:auto;display:flex">${WARN}</span>`:''}</button>`).join('');
  $('moreList').innerHTML=VIEWS.filter(v=>v[0]!=='sum').filter(v=>!['home','stock','price'].includes(v[0])&&(!['team','check'].includes(v[0])||isAdmin)).map(([k,l])=>`<button class="opt" data-go="${k}">${ico(k)}<span>${esc(t(l))}</span>${k==='order'&&oc?`<span class="chip c-warn" style="margin-inline-start:auto">${oc}</span>`:''}${k==='check'&&cw?WARN:''}</button>`).join('');
  document.querySelectorAll('.bnav [data-go]').forEach(b=>{const k=b.dataset.go;const cur=k===view||(k==='more'&&!['home','stock','price'].includes(view));cur?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current')});
  $('dotMore').hidden=!oc&&!cw;
}
function go(v){
  if(v==='more'){$('moreMe').textContent=me||'';$('moreW').hidden=false;return}
  if((v==='team'||v==='check')&&!isAdmin)v='home';
  $('moreW').hidden=true;
  view=v;
  document.querySelectorAll('[data-view]').forEach(s=>s.hidden=s.dataset.view!==v);
  try{history.replaceState(null,'',HASH[v]||location.pathname)}catch(_){}
  buildNav();renderView();window.scrollTo(0,0);
}
$('moreW').onclick=e=>{if(e.target.id==='moreW')$('moreW').hidden=true};
function renderView(){
  buildNav();
  ({home:renderHome,stock:renderStock,intake:renderHist,price:renderPrice,count:renderCount,order:renderOrder,journal:renderJournal,sum:renderSum,check:renderCheck,team:loadTeam}[view]||renderHome)();
}
function viewFromHash(){const h=location.hash;const f=Object.entries(HASH).find(([k,v])=>v&&v===h);return h==='#summary'?'stock':f&&f[0]!=='sum'?f[0]:'home'}

/* ================= ВХОД ================= */
let mode='in';
function showOnly(id){['auth','newpass','pending','app'].forEach(x=>$(x).hidden=x!==id)}
$('authSeg').onclick=e=>{const b=e.target.closest('button');if(!b)return;mode=b.dataset.m;
  $('authSeg').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));
  $('aSubmit').textContent=t(mode==='in'?'Войти':'Зарегистрироваться');
  $('aPass').autocomplete=mode==='in'?'current-password':'new-password';$('authMsg').textContent=''};
$('authForm').onsubmit=async e=>{
  e.preventDefault();const email=$('aEmail').value.trim(),password=$('aPass').value;
  $('aSubmit').disabled=true;$('authMsg').className='';$('authMsg').textContent='…';
  const res=mode==='in'?await sb.auth.signInWithPassword({email,password}):await sb.auth.signUp({email,password,options:{emailRedirectTo:location.origin}});
  $('aSubmit').disabled=false;
  if(res.error){$('authMsg').className='err';$('authMsg').textContent=authErr(res.error.message);return}
  if(mode==='up'&&!res.data.session){$('authMsg').textContent=t('Готово. Мы отправили письмо для подтверждения почты — откройте ссылку из него, затем войдите.');return}
  $('authMsg').textContent='';
};
function authErr(m){if(/Invalid login/i.test(m))return t('Неверная почта или пароль');if(/not confirmed/i.test(m))return t('Почта не подтверждена — откройте письмо со ссылкой');if(/already registered/i.test(m))return t('Эта почта уже зарегистрирована — войдите');if(/at least/i.test(m))return t('Пароль слишком короткий (минимум 6 символов)');return m}
$('aForgot').onclick=async()=>{const email=$('aEmail').value.trim();if(!email){$('authMsg').textContent=t('Введите почту, затем нажмите «Забыли пароль?»');$('aEmail').focus();return}
  const {error}=await sb.auth.resetPasswordForEmail(email,{redirectTo:location.origin});
  $('authMsg').className=error?'err':'';$('authMsg').textContent=error?error.message:t('Ссылка для смены пароля отправлена на почту')};
let recovering=false;
$('npForm').onsubmit=async e=>{e.preventDefault();const {error}=await sb.auth.updateUser({password:$('npPass').value});
  if(error){$('npMsg').textContent=error.message;return}$('npMsg').textContent=t('Пароль изменён');recovering=false;try{history.replaceState(null,'',location.pathname)}catch(_){}setTimeout(()=>start(),600)};
$('logout').onclick=$('logout2').onclick=$('pendOut').onclick=async()=>{await sb.auth.signOut();location.hash='';$('moreW').hidden=true;showOnly('auth')};
$('pendRetry').onclick=()=>start();
sb.auth.onAuthStateChange((ev)=>{
  if(ev==='PASSWORD_RECOVERY'){recovering=true;showOnly('newpass');return}
  if(ev==='SIGNED_IN'&&!recovering&&$('app').hidden)start();
  if(ev==='SIGNED_OUT')showOnly('auth');
});
let starting=false;
async function start(){
  if(starting)return;starting=true;
  try{
    if(/type=recovery/.test(location.hash)||recovering){showOnly('newpass');return}
    const {data:{session}}=await sb.auth.getSession();
    if(!session){showOnly('auth');return}
    me=session.user.email;
    const {data:ok}=await sb.rpc('is_member');
    if(!ok){$('pendEmail').textContent=me;showOnly('pending');return}
    const {data:adm}=await sb.rpc('is_admin');isAdmin=!!adm;
    $('app').classList.toggle('noadm',!isAdmin);
    $('meName').textContent=who(me);$('meRole').textContent=t(isAdmin?'Администратор':'Сотрудник');
    $('meAva').textContent=$('meAva2').textContent=(who(me)[0]||'·').toUpperCase();
    loadMyProfile();
    view=viewFromHash();
    showOnly('app');
    document.querySelectorAll('[data-view]').forEach(s=>s.hidden=s.dataset.view!==view);
    await loadAll();subscribe();
  }finally{starting=false}
}
