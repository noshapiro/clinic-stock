/* ================= MATCH ================= */
const ALIAS=[
  ['royalcanin','royal canin','רויאל קנין'],
  ['hills','הילס'],
  ['gastro lowfat','gastrointestinal low fat','גסטרו דל שומן'],
  ['gastro fibre','gastrointestinal fibre','gastrointestinal fiber','גסטרו פייבר'],
  ['lowfat','low fat','דל שומן'],
  ['gastro','gastrointestinal','גסטרו'],
  ['urinary','urinary so','יורינרי','אורינרי'],
  ['hypo','hypoallergenic','היפואלרגני','היפואלרגניק'],
  ['anallergenic','אנאלרגניק','אנאלרגיק'],
  ['sensitivity','sensitivity control','סנסטיביטי קונטרול','סנסטיב קונטרול'],
  ['earlyrenal','early renal','ארלי רנל'],
  ['renalselect','renal select','רנל סלקט'],
  ['satietybalance','neutered satiety balance','ניוטרד סטאיטי באלאנס'],
  ['satiety','סטאיטי','סטייטי'],
  ['mobility','מוביליטי'],
  ['hepatic','הפטיק'],
  ['diabetic','דיאבטיק'],
  ['cardiac','קרדיאק'],
  ['recovery','רקוורי'],
  ['puppy','פפי'],
  ['kitten','קיטן'],
  ['babycatmilk','בבי קט מילק'],
  ['milkreplacer','תחליף חלב'],
  ['can','פחית','שימורים'],
  ['pouch','פאוץ'],
  ['stew','תבשיל'],
  ['enrofloxacin','אנרופלוקסצין','baytril','בייטריל'],
  ['amoxicillin','אמוקסיצילין','אמוקסי'],
  ['doxycycline','דוקסילין','דוקסיציקלין'],
  ['cephalexin','צפלקסין'],
  ['synulox','סינולוקס'],
  ['augmentin','אוגמנטין'],
  ['apoquel','אפוקוול'],
  ['cytopoint','ציטופוינט','סייטופוינט'],
  ['librela','ליברלה'],
  ['solensia','סולנסיה'],
  ['onsior','אונסיאור','אונסיור'],
  ['previcox','פרוויקוקס','פרוויקן'],
  ['rimadyl','רימדיל'],
  ['cerenia','סרניה'],
  ['convenia','קונבניה'],
  ['alizin','אליזין'],
  ['advocate','אדווקאט'],
  ['bravecto','ברווקטו'],
  ['nexgard','נקסגרד','נקסגארד'],
  ['spectra','ספקטרה'],
  ['stronghold','סטרונחולד','סטרונגהולד'],
  ['simparica','סימפריקה'],
  ['seresto','סרסטו'],
  ['frontline','פרונטליין'],
  ['credelio','קרדליו'],
  ['revolution','רוולושן'],
  ['feliway','פליווי','פליוויי'],
  ['meloxicam','מלוקסיקם'],
  ['marbofloxacin','מרבופלוקסצין'],
  ['metronidazole','מטרונידזול'],
  ['tylosin','טילוזין'],
  ['prednisolone','פרדניזולון'],
  ['dexamethasone','דקסמטזון'],
  ['pimobendan','פימובנדן'],
  ['gabapentin','גבפנטין'],
  ['furosemide','פוסיד'],
  ['metoclopramide','פרמין'],
  ['phenobarbital','פנוברביטל'],
  ['cyclosporine','ציקלוספורין'],
  ['clindamycin','קלינדמיצין'],
  ['azithromycin','אזיטרומיצין'],
  ['itraconazole','איטרקונזול','איטרקונאזול'],
  ['fenbendazole','פנבנדזול'],
  ['pyrantel','פירנטל'],
  ['mirtazapine','מירטזפין'],
  ['draxxin','דרקסין'],
  ['denamarin','דנמרין'],
  ['omeprazole','אומפרזול'],
  ['famotidine','פמוטידין'],
  ['apomorphine','אפומורפין'],
  ['butorphanol','בוטורפנול'],
  ['gentamicin','גנטמיצין','ג׳נטמיצין'],
  ['dipyrone','דיפירון'],
  ['norodine','נורודין'],
  ['toltrazuril','טולטרזוריל'],
  ['torsemide','טורסמיד'],
  ['ivermectin','איברמקטין'],
  ['propalin','פרופלין'],
  ['miconazole','מיקונזול'],
  ['hydrocortisone','הידרוקורטיזון']
];
const ALIAS_PAIRS=ALIAS.flatMap(([to,...froms])=>froms.map(f=>[f,to])).sort((a,b)=>b[0].length-a[0].length);
const STOP=new Set('prescription diet food for the and with of dog dogs cat cats canine feline собака собаки кошка кошки כלב כלבים חתול חתולים ו של את עבור עם מזון tablet tablets tabs tab capsule capsules cap injection inj syrup ointment cream drops spray shampoo flush כדור כדורים טבליה קפסולה זריקה זריקת זריקות סירופ משחה טיפות ספריי תרסיס שמפו שטיפה амп таб таблетка таблетки капсула инъекция сироп мазь капли спрей шампунь up to over עד מעל mg ml kg g l pct from шт pcs piece pieces'.split(' '));
function foldName(s){
  let t=String(s||'').toLowerCase().replace(/[׳״'"`]/g,'');
  t=t.replace(/\b([a-z])\s*\/\s*([a-z])\b/g,'$1$2');
  t=t.replace(/גרם/g,' g ').replace(/ליטר/g,' l ').replace(/мг/g,' mg ').replace(/мл/g,' ml ').replace(/кг/g,' kg ');
  t=t.replace(/[–—−]/g,'-');
  t=t.replace(/[^a-z0-9\u0400-\u04ff\u0590-\u05ff.\-]+/g,' ');
  t=t.replace(/(^|\s)מג(?=\s|$)/g,'$1mg').replace(/(\d)מג(?=\s|$)/g,'$1 mg');
  t=t.replace(/(^|\s)מל(?=\s|$)/g,'$1ml').replace(/(\d)מל(?=\s|$)/g,'$1 ml');
  t=t.replace(/(^|\s)קג(?=\s|$)/g,'$1kg').replace(/(\d)קג(?=\s|$)/g,'$1 kg');
  return t.replace(/\s+/g,' ').trim();
}
function applyAlias(s){for(const [from,to] of ALIAS_PAIRS) s=s.split(from).join(to);return s}
function numKey(x){const n=parseFloat(x);return Number.isFinite(n)?String(n):x}
function strengthOf(s){
  const keys=[];
  const re=/(\d+(?:\.\d+)?)(?:\s*-\s*(\d+(?:\.\d+)?))?\s*(mg\/ml|mg|ml|kg|g|l|pct)/g;
  let m;while((m=re.exec(s))) keys.push(m[2]?numKey(m[1])+'-'+numKey(m[2])+m[3]:numKey(m[1])+m[3]);
  if(keys.length) return 'u:'+keys.sort().join('+');
  const bare=[...s.matchAll(/(?:^|\s)(\d+(?:\.\d+)?)(?=\s|$)/g)].map(x=>numKey(x[1]));
  return bare.length?'n:'+bare.sort().join('+'):'';
}
function strengthEqual(a,b){
  if(a===b) return true;
  if(!a||!b) return false;
  const nums=s=>s.replace(/^[un]:/,'').split('+').map(x=>x.replace(/[a-z/]+/g,'')).filter(Boolean).sort().join('+');
  return nums(a)===nums(b);
}
function formOf(s){
  const found=[];
  if(/זריק|inject|инъек|\binj\b|אמפול/.test(s)) found.push('inj');
  if(/קפסול|capsule|\bcaps?\b|капсул/.test(s)) found.push('cap');
  if(/כדור(?!י)|טבלי|tablet|\btabs?\b|таблет/.test(s)) found.push('tab');
  if(/סירופ|syrup|сироп/.test(s)) found.push('syr');
  if(/משח|ointment|\bcream\b|мазь|קרם/.test(s)) found.push('oint');
  if(/טיפ(?!ו)|drops|капли/.test(s)) found.push('drop');
  if(/ספרי|תרסיס|spray|спрей/.test(s)) found.push('spray');
  if(/שמפו|shampoo|шампун/.test(s)) found.push('sham');
  return found.sort().join('+');
}
function speciesOf(s){
  const dog=/(^|\s)(dog|dogs|canine|собака|собаки|כלב|כלבים)(?=\s|$)/.test(s);
  const cat=/(^|\s)(cat|cats|feline|кошка|кошки|חתול|חתולים)(?=\s|$)/.test(s);
  if(dog&&cat) return 'both';
  return dog?'dog':cat?'cat':'';
}
function tokenSet(s){
  let t=applyAlias(s).replace(/\b([a-z])\s*\/\s*([a-z])\b/g,'$1$2');
  const set=new Set(t.split(' ').filter(w=>w&&!STOP.has(w)&&!/^\d+(?:\.\d+)?$/.test(w)&&!/^\d+(?:\.\d+)?-\d+(?:\.\d+)?$/.test(w)&&!/^\d+(?:\.\d+)?(?:-\d+(?:\.\d+)?)?(?:mg\/ml|mg|ml|kg|g|l|pct)$/.test(w)));
  if(set.has('hills')&&set.has('biome')){set.add('id');set.delete('gi');set.delete('gastro')}
  if(set.has('urinary')) set.delete('so');
  return set;
}
function identity(obj){
  const blob=foldName([obj.name,obj.name_he,obj.name_en].filter(Boolean).join(' '));
  return {strength:strengthOf(blob),form:formOf(blob),species:speciesOf(blob),tokens:tokenSet(blob)};
}
function sameId(a,b){
  if(!strengthEqual(a.strength,b.strength)) return false;
  if(a.form&&b.form&&a.form!==b.form) return false;
  if(a.species&&b.species&&a.species!=='both'&&b.species!=='both'&&a.species!==b.species) return false;
  if(!a.tokens.size||!b.tokens.size||a.tokens.size!==b.tokens.size) return false;
  for(const t of a.tokens) if(!b.tokens.has(t)&&!nearTok(t,b.tokens)) return false;
  return true;
}
function lev(a,b){if(Math.abs(a.length-b.length)>2)return 9;const m=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){let p=m[0];m[0]=i;for(let j=1;j<=b.length;j++){const q=m[j];m[j]=Math.min(m[j]+1,m[j-1]+1,p+(a[i-1]===b[j-1]?0:1));p=q}}return m[b.length]}
function nearTok(t,set){if(t.length<6)return false;for(const u of set)if(u.length>=6&&lev(t,u)<=1)return true;return false}
function compatibleId(a,b){
  if(!strengthEqual(a.strength,b.strength)) return false;
  if(a.form&&b.form&&a.form!==b.form) return false;
  if(a.species&&b.species&&a.species!=='both'&&b.species!=='both'&&a.species!==b.species) return false;
  let inter=0; for(const t of a.tokens) if(b.tokens.has(t)) inter++;
  const small=Math.min(a.tokens.size,b.tokens.size);
  return small>0&&inter/small>=0.6;
}
function findItem(line){
  const key=identity(line);
  let hits=Object.values(items).filter(it=>sameId(key,identity(it)));
  if(!key.form){
    const forms=new Set(hits.map(it=>identity(it).form).filter(Boolean));
    if(forms.size>1) return '';
  }
  if(!key.species){
    const species=new Set(hits.map(it=>identity(it).species).filter(s=>s&&s!=='both'));
    if(species.size>1) return '';
  }
  if(!hits.length) return '';
  hits.sort((a,b)=>{
    const rank=it=>(inStock(it)?2:0)+(it.sell_price!=null?1:0);
    return rank(b)-rank(a)||String(a.created_at||'').localeCompare(String(b.created_at||''));
  });
  return hits[0].id;
}
function chooseMatch(line,modelId){
  const found=findItem(line);
  if(found) return found;
  if(modelId&&items[modelId]&&compatibleId(identity(line),identity(items[modelId]))) return modelId;
  return '';
}
