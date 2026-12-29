import {buildCourse,COURSE_VERSION} from './course.js';
import {validateAnswers,scopedAnswers} from './questions.js';
import {deriveProfile} from './profile.js';
import {ingredients,KNOWLEDGE_VERSION,scoringWeights} from './knowledge.js';
import {RULES_VERSION,explanations} from './rules.js';
import {analyzeINCI,allergyMatches,checkCompatibility,allergyTokens,normalize} from './compatibility.js';
import {selectActives,activeProduct} from './actives.js';
import {buildActiveSteps} from './active-steps.js';
import {ACTIVE_POLICY_VERSION} from './active-policies.js';
import {designRoutine} from './routine.js';
import {ROUTINE_KNOWLEDGE_VERSION} from './routine-knowledge.js';
export function canonical(value){if(Array.isArray(value))return '['+value.map(canonical).join(',')+']';if(value&&typeof value==='object')return '{'+Object.keys(value).sort().map(k=>JSON.stringify(k)+':'+canonical(value[k])).join(',')+'}';return JSON.stringify(value);}
export function fingerprint(value){const s=canonical(value);let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return (h>>>0).toString(16).padStart(8,'0');}
export function scorePersonalProduct(p,a,profile,analysis){
 // Только личные средства; цена и популярность не участвуют.
 const goal=analysis.known.some(i=>i.goals.some(g=>a.concerns.includes(g)))?1:0;
 const parts={goal:goal*scoringWeights.goal,tolerance:(p.tolerance==='good'?1:0)*scoringWeights.tolerance,data:(analysis.reviewed?1:0)*scoringWeights.data,compatibility:0,preference:(a.preference==='minimal'&&['moisturizer','cleanser','spf'].includes(p.category)?1:0)*scoringWeights.preference};
 return {score:Object.values(parts).reduce((x,y)=>x+y,0),parts};
}
function calculateBaseProgram({answers:a,products=[],observations=[],db=ingredients,rulesVersion=RULES_VERSION,knowledgeVersion=KNOWLEDGE_VERSION}){
 const missing=validateAnswers(a||{});if(missing.length)return {status:'incomplete',missing};
 const profile=deriveProfile(a,observations);const exclusions=[],eligible=[];
 const allergy=allergyTokens(a.allergies);const unresolvedAllergy=allergy.some(t=>!db.some(i=>[i.id,i.name,i.inci,...i.aliases].some(x=>normalize(x)===t)));
 for(const p of products){
  const analysis=analyzeINCI(p.inci,db), reasons=[];
  if(allergyMatches(p,a.allergies,db).length)reasons.push('ALLERGY_RESTRICTION');
  if(p.tolerance==='bad')reasons.push('INTOLERANCE');
  if(!analysis.complete||unresolvedAllergy)reasons.push('UNKNOWN_INGREDIENT_DATA');
  if(p.tolerance!=='good')reasons.push('TOLERANCE_UNKNOWN');
  if(!p.zones?.includes('face'))reasons.push('WRONG_ZONE');
  if(p.category==='medicine'||analysis.known.some(i=>i.medical))reasons.push('MEDICAL_REVIEW_REQUIRED');
  if(!['cleanser','moisturizer','spf'].includes(p.category)||analysis.known.some(i=>['acid','retinoid'].includes(i.group)||i.risk!=='low'||profile.blockedGroups.includes(i.group)))reasons.push('ACTIVE_POLICY');
  if(p.frequency!=='daily')reasons.push('FREQUENCY_UNKNOWN');
  if(p.category==='spf'&&(!p.labelSPF||!p.labelUVA))reasons.push('PROTECTION_UNKNOWN');
  if(reasons.length)exclusions.push({productId:p.id,name:p.name,codes:[...new Set(reasons)]});
  else eligible.push({product:p,analysis,...scorePersonalProduct(p,a,profile,analysis)});
 }
 eligible.sort((x,y)=>y.score-x.score||x.product.id.localeCompare(y.product.id));
 const selected=new Map();for(const e of eligible){if(!selected.has(e.product.category))selected.set(e.product.category,e);else exclusions.push({productId:e.product.id,name:e.product.name,codes:['DUPLICATE_FUNCTION']});}
 const directions=db.filter(i=>!i.medical&&!profile.blockedGroups.includes(i.group)&&i.risk==='low'&&['humectant','barrier'].includes(i.group)&&!allergy.some(t=>[i.id,i.name,i.inci,...i.aliases].some(x=>normalize(x)===t))).slice(0,profile.cautious?3:5).map(i=>({id:i.id,name:i.name,status:i.status}));
 const make=(id,period,category,title,instruction,reason)=>{
  const own=selected.get(category);return {id,period,category,title,order:0,productId:own?.product.id||null,productName:own?.product.name||null,productRevision:own?fingerprint({inci:own.product.inci,category:own.product.category}):null,instruction,frequency:'Ежедневно, с учётом инструкции и переносимости',days:[0,1,2,3,4,5,6],reason,codes:['MINIMAL_BASE',...(own?['USER_REPORTED_TOLERANCE']:[])],basis:own?'Средство из вашего списка: вы указали ежедневное применение и хорошую переносимость. Это не подтверждение безопасности всей формулы.':'Функция ухода; конкретное средство не выбрано.',texture:category==='moisturizer'?(profile.states.some(x=>x.startsWith('Склонность'))?'Комфортная лёгкая основа; без ощущения стянутости':'Комфортная смягчающая основа'):'По назначению и инструкции средства',directions:category==='moisturizer'?directions:[],warning:'При жжении, сыпи или ухудшении прекратите применение подозреваемого нового средства. Не меняйте лечение врача.'};
 };
 const steps=[];
 if(a.zones!=='scalp'&&a.zones!=='unknown'){
  if(['oily','combination','oily-tight'].includes(a.behavior))steps.push(make('am-cleanser','am','cleanser','Мягкое очищение','Мягко очистите кожу без трения. Если утреннее очищение усиливает сухость, пересмотрите его необходимость.','Учитываем отмеченный жирный блеск и сохраняем мягкое очищение.'));
  steps.push(make('am-moisturizer','am','moisturizer','Увлажнение и комфорт','Нанесите привычное переносимое увлажняющее средство по его инструкции.','Поддержка комфорта кожи без добавления нескольких сывороток.'));
  steps.push(make('am-spf','am','spf','Дневная фотозащита','При дневном воздействии солнца используйте средство с заявленными на упаковке SPF и UVA-защитой. Нанесение и обновление — по инструкции.','Фотозащита — самостоятельная функция; SPF не вычисляется по составу.'));
  steps.push(make('pm-cleanser','pm','cleanser','Бережное очищение','Удалите загрязнения и дневные средства привычным мягким очищением. Не добавляйте второй этап без необходимости.','Минимальная вечерняя последовательность без агрессивного очищения.'));
  steps.push(make('pm-moisturizer','pm','moisturizer','Поддержка защитного барьера','Нанесите переносимое увлажняющее средство по инструкции. Не наслаивайте новые активы.','Комфорт и поддержка барьера важнее усложнения программы.'));
 }
 for(const period of ['am','pm'])steps.filter(s=>s.period===period).forEach((s,i)=>s.order=i+1);
 const warnings=[...profile.rules.map(id=>({code:id,text:({ 'SAF-REACTION':'Выбран осторожный режим с приоритетом комфорта.','SAF-AGE':'Сохраняем базовый уход с учётом возраста.','SAF-PREGNANCY':'Ретиноиды исключены из направлений ухода.','SAF-MEDICAL':'Обсудите выраженные симптомы или назначенное лечение с врачом.','SAF-UNKNOWN':'Часть данных неизвестна — выводы предварительные.'})[id]})),{code:'UNREVIEWED_KNOWLEDGE',text:'Локальная база ингредиентов ещё не прошла экспертную проверку. Новые целевые активы и точные схемы их введения не назначаются.'}];
 if(profile.observationCaution)warnings.unshift({code:'OBSERVATION_CAUTION',text:explanations.OBSERVATION_CAUTION});
 if(profile.contradiction)warnings.push({code:'CONTRADICTORY_ANSWERS',text:'Наблюдения о жирности и сухости расходятся. Тип кожи не определён; уточните вопросы 5, 6 и 8.'});
 if(profile.medical&&!warnings.some(w=>w.code==='SAF-MEDICAL'))warnings.unshift({code:'MEDICAL_REVIEW_REQUIRED',text:'При выраженном или нарастающем выпадении волос нужна очная оценка причин.'});
 if(unresolvedAllergy)warnings.push({code:'ALLERGY_UNRESOLVED',text:'Не все названия аллергенов распознаны. Автоматическое включение ваших средств приостановлено; уточните INCI с врачом или по своим документам.'});
 if(['eyes','full','all'].includes(a.zones))warnings.push({code:'EYE_ZONE',text:'Не переносите средства для лица на веки автоматически. Отдельная программа для глаз требует инструкции о допустимой зоне нанесения.'});
 if(['scalp','full','all','unknown'].includes(a.zones))warnings.push({code:'ZONE_DATA_MISSING',text:'Для кожи головы, волос и других дополнительных зон недостаточно проверенных локальных правил. Автоматическая схема для них не создаётся.'});
 const result={status:steps.length?'ready':'limited',profile,steps,warnings,exclusions,ranking:eligible.map(e=>({productId:e.product.id,score:e.score,parts:e.parts})),compatibility:checkCompatibility([...selected.values()].map(e=>e.product),a.allergies,db),rulesVersion,knowledgeVersion,profileFingerprint:fingerprint(a),inputFingerprint:fingerprint({a,products,observations,db,rulesVersion,knowledgeVersion}),reasonCodes:[...profile.rules,'MINIMAL_BASE','ACTIVE_POLICY'],introduction:'Сначала используйте уже переносимую базу. Новые средства вводите по одному, по инструкции. Проверенной схемы введения новых активов в текущей базе нет.',followUp:'Отмечайте комфорт, сухость и реакции. Приложение не обещает срок результата; при раздражении оценка нужна раньше, без ожидания контрольной даты.'};
 return {...result,id:'plan-'+fingerprint(result)};
}
export function calculateProgram(input){
 input={...input,answers:scopedAnswers(input.answers||{})};
 const base=calculateBaseProgram(input);
 if(base.status==='incomplete')return base;
 const {answers:a,products=[],observations=[],db=ingredients,choices={},schedules={},rulesVersion=RULES_VERSION,knowledgeVersion=KNOWLEDGE_VERSION}=input;
 const activePlan=selectActives({answers:a,profile:base.profile,products,db,choices,separateCourse:!!input.courseStart});
 const steps=base.steps.map(s=>({...s,zone:'face',directions:(s.directions||[]).slice(0,2).map(i=>({...i,inci:db.find(d=>d.id===i.id)?.inci||''})),sortOrder:s.category==='cleanser'?10:s.category==='spf'?40:30}));
 for(const step of steps.filter(s=>s.id==='pm-moisturizer'))step.instruction='Нанесите переносимое увлажняющее средство по инструкции. Новые активы вводите по одному, не усиливая уход при раздражении.';
 const comfort=activePlan.recommendations.find(r=>r.zone==='face'&&r.goal==='comfort'&&r.primary);
 if(comfort){
  const own=activeProduct(comfort,products,a,base.profile,db);
  for(const step of steps.filter(s=>s.category==='moisturizer')){
   step.directions=comfort.primary.ingredients;
   step.reason=comfort.reason;
   if(own){step.productId=own.id;step.productName=own.name;step.productRevision=fingerprint({inci:own.inci,category:own.category});}
   if(!step.productId)step.title='Увлажняющий крем: '+comfort.primary.label;
   step.basis=step.productId?'Ваш переносимый крем сохраняется. Указанные активы — ориентир при выборе, а не утверждение, что все они уже есть в вашем средстве.':'При выборе крема обратите внимание на указанные конкретные увлажняющие и барьерные компоненты.';
  }
 }
 const targetedSteps=buildActiveSteps({activePlan,answers:a,profile:base.profile,products,db,schedules,revision:fingerprint});
 for(const target of targetedSteps){
  const own=products.find(p=>p.id===target.productId);
  if(own?.category==='moisturizer'&&!input.courseStart){
   const shared=steps.filter(s=>s.productId===own.id);
   const integrated=shared.find(s=>s.period===target.period&&!target.advisory&&target.days.length===7);
   for(const step of shared.filter(s=>s!==integrated)){step.productId=null;step.productName=null;step.productRevision=null;step.basis='На этот этап выберите переносимое базовое средство. Частота средства с целевым активом учитывается отдельно, без повторного нанесения.';}
   if(integrated){integrated.title='Увлажнение + '+activePlan.recommendations.find(r=>r.key===target.activeKey).primary.label;integrated.directions=target.directions;integrated.reason='Ваше средство объединяет увлажнение и выбранное направление: повторное нанесение отдельным этапом не требуется. '+target.reason;integrated.codes.push('SPECIFIC_ACTIVE_SELECTION','DUPLICATE_FUNCTION_AVOIDED');continue;}
  }
  steps.push(target);
 }
 const routine=designRoutine({answers:a,profile:base.profile,steps,activePlan,products,db,schedules});
 steps.splice(0,steps.length,...routine.steps);
 steps.sort((x,y)=>(x.period==='am'?0:1)-(y.period==='am'?0:1)||x.sortOrder-y.sortOrder||x.id.localeCompare(y.id));
 for(const period of ['am','pm'])steps.filter(s=>s.period===period).forEach((s,i)=>s.order=i+1);
 const used=new Set(steps.map(s=>s.productId).filter(Boolean));
 for(const r of activePlan.recommendations)if(r.goal==='hair-loss'){
  const strategy=routine.hairStrategy;
  r.medicalOptions=(routine.medicalHair?.options||[]).map(i=>({id:i.id,name:i.name,inci:i.inci,limitations:[i.note]}));
  r.additional=strategy?.optionalAllowed?r.additional.filter(c=>strategy.relevantIds.includes(c.id)).sort((x,y)=>(x.id===strategy.preferredSerum?-1:0)-(y.id===strategy.preferredSerum?-1:0)):[];
 }
 const warnings=base.warnings.filter(w=>!['UNREVIEWED_KNOWLEDGE','ZONE_DATA_MISSING','EYE_ZONE'].includes(w.code));
 warnings.push({code:'SUPPLIED_REFERENCE',text:'Конкретные активы выбраны по предоставленному справочнику. Он сохранён локально; его оценки не являются независимой клинической проверкой. Состав, концентрация и инструкция готового средства остаются важны.'});
 if(activePlan.recommendations.some(r=>r.zone==='eyes'))warnings.push({code:'EYE_ZONE',text:'Для области глаз выбирайте только предназначенную для неё формулу. Средства для лица не переносятся на веки автоматически.'});
 if(steps.some(s=>s.advisory))warnings.push({code:'ACTIVE_SCHEDULE_REQUIRED',text:'Активы уже подобраны и видны в программе. Пока дни по инструкции не заданы, новые целевые этапы не считаются обязательными ежедневными процедурами.'});
 const {id:baseId,...rest}=base;
 const result={...rest,status:steps.length?'ready':'limited',steps,activePlan,routine:{version:routine.version,decisions:routine.decisions,spf:routine.spf,medicalHair:routine.medicalHair,hairStrategy:routine.hairStrategy,sources:routine.sources},warnings,exclusions:base.exclusions.filter(e=>!used.has(e.productId)),compatibility:checkCompatibility(products.filter(p=>used.has(p.id)),a.allergies,db),rulesVersion,knowledgeVersion,activePolicyVersion:ACTIVE_POLICY_VERSION,inputFingerprint:fingerprint({a,products,observations,db,choices,schedules,rulesVersion,knowledgeVersion,activePolicyVersion:ACTIVE_POLICY_VERSION,routineVersion:ROUTINE_KNOWLEDGE_VERSION,courseVersion:COURSE_VERSION,courseStart:input.courseStart||null,courseControls:input.courseControls||{}}),reasonCodes:[...base.profile.rules,'MINIMAL_BASE','SPECIFIC_ACTIVE_SELECTION'],introduction:'Начните с приоритетного актива для вашей задачи. Альтернативы заменяют основной вариант, а дополнительные компоненты не требуют отдельной сыворотки каждый. Новые средства вводите по одному. Дни применения задавайте по инструкции выбранной формулы, не по позиции ингредиента в INCI.',followUp:'Отмечайте комфорт, сухость и реакции. При раздражении приостановите новый актив и пересмотрите переносимость. Хорошая динамика не требует увеличения числа активов. Точные сроки результата без сведений о формуле не обещаются.'};
 if(input.courseStart)result.course=buildCourse({steps,activePlan,answers:a,profile:base.profile,start:input.courseStart,controls:input.courseControls,asOf:input.asOf||input.courseStart,schedules,products,db});
 return {...result,id:'plan-'+fingerprint(result)};
}
export function describeCode(code){return explanations[code]||({TOLERANCE_UNKNOWN:'Вы ещё не подтвердили хорошую переносимость.',FREQUENCY_UNKNOWN:'Частота не определена для ежедневной схемы.',PROTECTION_UNKNOWN:'Не указаны заявленные SPF и UVA-защита.',USER_REPORTED_TOLERANCE:'Использование основано на ваших сведениях о переносимости.'})[code]||code;}
export function programDiff(oldPlan,newPlan){if(!oldPlan)return ['Создана первая программа по ответам анкеты.'];const changes=[];if(oldPlan.profile.skinType!==newPlan.profile.skinType)changes.push('Обновлена предварительная оценка типа кожи.');if(canonical(oldPlan.profile.goals)!==canonical(newPlan.profile.goals))changes.push('Пересчитаны приоритетные задачи.');if(oldPlan.profile.cautious!==newPlan.profile.cautious)changes.push(newPlan.profile.cautious?'Включён осторожный режим.':'Пересмотрен осторожный режим.');if(canonical(oldPlan.steps)!==canonical(newPlan.steps))changes.push('Обновлены шаги или привязка личных средств.');if(canonical(oldPlan.warnings)!==canonical(newPlan.warnings))changes.push('Обновлены ограничения и предупреждения.');if(oldPlan.activePolicyVersion!==newPlan.activePolicyVersion)changes.push('Обновлены правила выбора конкретных активов.');if(oldPlan.rulesVersion!==newPlan.rulesVersion||oldPlan.knowledgeVersion!==newPlan.knowledgeVersion)changes.push('Обновлена версия правил или базы.');return changes.length?changes:['Базовая последовательность остаётся подходящей; лишние этапы не добавлены.'];}
