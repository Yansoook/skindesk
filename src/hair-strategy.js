import {hairEvidence,HAIR_EVIDENCE_VERSION} from './hair-evidence.js';
import {allergyMatches} from './compatibility.js';
export function hairStrategy(a){
 const enabled=['scalp','full','all'].includes(a.zones);
 const loss=enabled&&a.concerns.some(g=>['hair-loss','hair-thin'].includes(g));
 const cause=a.hairLossCause||'unknown';
 const alarm=enabled&&(a.signs?.includes('scalp-sores')||cause!=='aa-confirmed'&&(a.signs?.includes('hair-patches')||a.hairPattern==='patches')||a.hairLossDuration==='sudden');
 const restricted=['yes','planning','breastfeeding','unknown'].includes(a.pregnancy)||['under18','unknown'].includes(a.age);
 const reactive=['burn','red','many','dry','unknown','disease'].includes(a.reaction)||a.signs?.includes('scalp-red');
 const reasons=[];let branch='unknown',medicalIds=[];
 if(alarm){branch='assessment';reasons.push('Очаги, внезапное усиление или болезненные воспалительные признаки: сначала оценка причины.');}
 else if(cause==='aga-confirmed'){
  branch='aga';medicalIds=['minoxidil','minoxidil-oral',...(a.sex==='male'?['finasteride','dutasteride']:a.sex==='female'?['spironolactone']:[])];
  reasons.push('Вы сообщили установленную АГА: приоритет — лечение миниатюризации фолликулов, косметика остаётся дополнением.');
 }else if(cause==='aa-confirmed'){
  branch='aa';medicalIds=a.hairExtent==='limited'?['triamcinolone']:a.hairExtent==='extensive'?['baricitinib','ritlecitinib','deuruxolitinib','dpcp']:[];reasons.push('Вы сообщили очаговую алопецию: выбор лечения зависит от тяжести и активности процесса; кофеиновый уход не подменяет его.');
  if(!medicalIds.length)reasons.push('Распространённость не уточнена врачом: препараты для тяжёлой формы не предлагаются по одному названию диагноза.');
 }else if(cause==='telogen-confirmed'){
  branch='telogen';reasons.push('Вы сообщили телогеновое выпадение: сначала работа с установленной причиной и наблюдение; стимулятор не назначается всем.');
 }else if(cause==='scarring-confirmed'){
  branch='scarring';reasons.push('При сообщённой рубцовой алопеции важен контроль воспаления у специалиста; стандартный комплекс от АГА не подбирается.');
 }else if(cause==='traction-confirmed'||a.hairTrigger==='traction'){
  branch='traction';reasons.push('Указано натяжение волос: сначала исключите травмирующее натяжение и уточните состояние фолликулов.');
 }else if(a.hairPattern==='breakage'){
  branch='breakage';reasons.push('Отмечена преимущественно ломкость: активы для роста из фолликула не решают повреждение длины.');
 }else{
  reasons.push('Причина не установлена. Вид поредения и предшествующие события помогают выбрать направление оценки, но не доказывают АГА или телогеновое выпадение.');
  if(['illness','postpartum','diet'].includes(a.hairTrigger))reasons.push('Указан предшествующий фактор: обсудите его связь с выпадением, не начинайте антиандрогенное лечение по этому ответу.');
 }
 const dandruff=a.concerns.includes('dandruff')||a.signs?.includes('scalp-flakes');
 if(a.scalpDiagnosis==='seborrheic'){medicalIds.push('ketoconazole','ciclopirox','selenium-sulfide','roflumilast');reasons.push('Сообщён себорейный дерматит: отдельная задача — контроль воспаления и чешуек, а не универсальная стимуляция роста.');}
 const deficit={iron:'iron',zinc:'zinc-deficiency',biotin:'biotin-deficiency'}[a.hairDeficiency];
 if(deficit){medicalIds.push(deficit);reasons.push('Вы сообщили подтверждённый дефицит: его коррекция обсуждается отдельно от наружной косметики.');}
 if(restricted){medicalIds=[];reasons.push('Возраст или репродуктивный статус требуют индивидуальной оценки: лекарственные варианты и новые стимуляторы автоматически не предлагаются.');}
 const clinicalReasons=[...reasons];
 const optionalAllowed=loss&&!restricted&&!reactive&&!['assessment','aa','scarring','traction','breakage','telogen'].includes(branch)&&a.current!=='medical'&&!['psoriasis','other'].includes(a.scalpDiagnosis);
 const format=['wash','leaveon','combined'].includes(a.hairCareFormat)?a.hairCareFormat:'combined';
 const peptidePreference=a.hairEvidencePreference==='peptides';
 const density=cause==='aga-confirmed'||a.hairPattern==='pattern'||a.concerns.includes('hair-thin')||a.hairLossDuration==='persistent';
 const preferredSerum=peptidePreference?'peptide-biotin':density?'adenosine':'caffeine';
 if(optionalAllowed&&format!=='wash')reasons.push(peptidePreference?'Вы хотите рассмотреть пептиды: они показаны как предварительные косметические варианты, без повышения уровня доказательств.':density?'При задаче поредения для обсуждения дополнительной несмываемой формулы выделен Adenosine: есть небольшие исследования, но это не равноценная замена лекарству.':'Для дополнительного косметического ухода выделен Caffeine; это ограниченные данные, не доказанное лечение неизвестной причины.');
 if(optionalAllowed&&format==='wash')reasons.push('Дополнительный смываемый вариант — Caffeine: ограниченные данные, не замена лечению причины выпадения.');
 if(optionalAllowed)reasons.push(format==='wash'?'Вы предпочли смываемый формат: отдельная сыворотка не добавляется.':format==='leaveon'?'Вы предпочли несмываемый формат: активный шампунь и бальзам не навязываются.':'Показаны разные формы для выбора; нет требования вводить их все одновременно.');
 const medicalOptions=hairEvidence.filter(i=>medicalIds.includes(i.id)&&!allergyMatches({inci:i.inci},a.allergies||'').length);
 if(medicalOptions.length<medicalIds.length){const note='Из направлений для обсуждения исключён указанный аллерген. Полная оценка противопоказаний выполняется врачом.';reasons.push(note);clinicalReasons.push(note);}
 return {version:HAIR_EVIDENCE_VERSION,loss,branch,alarm,restricted,optionalAllowed,format,dandruff,preferredSerum,peptidePreference,reasons,clinicalReasons,medicalOptions,relevantIds:[...medicalOptions.map(i=>i.id),...(dandruff?['piroctone','salicylic']:[]),...(a.concerns.includes('itch')?['allantoin','dipotassium-glycyrrhizate']:[]),...(optionalAllowed?['caffeine',...(format!=='wash'?['adenosine']:[]),...(peptidePreference&&format!=='wash'?['peptide-biotin','peptide-scalp3','peptide-copper']:[])]:[])]};
}
