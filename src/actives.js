import {isRecommendedActive} from './recommendation-scope.js';
import {ingredients,handbook} from './knowledge.js';
import {goalPolicies,ACTIVE_POLICY_VERSION} from './active-policies.js';
import {allergyMatches,allergyTokens,analyzeINCI,normalize} from './compatibility.js';

export const zoneLabels={face:'Лицо',eyes:'Область вокруг глаз',scalp:'Кожа головы',hair:'Длина волос'};
export const activeReasonText={ALLERGY_RESTRICTION:'Исключён указанный вами аллерген.',ALLERGY_UNRESOLVED:'Название аллергена не распознано: сначала уточните его.',MEDICAL_ONLY:'Лекарственный компонент обсуждается с врачом, не назначается приложением.',ZONE_RESTRICTION:'Нет основания переносить этот актив в выбранную зону.',PREGNANCY_RESTRICTION:'Ретиноид исключён при беременности, планировании или неизвестном статусе.',AGE_RESTRICTION:'Для неизвестного возраста и до 18 лет не выбираем раздражающие активы автоматически.',BARRIER_FIRST:'Сначала комфорт и переносимость; новые раздражающие и целевые активы отложены.',TOLERANCE_CAUTION:'При повышенной чувствительности или неизвестной переносимости выбран более осторожный вариант.',FORMULA_BASE_EXCLUDED:'Компонент основы или увлажнитель не включается в рекомендации активов.',SOURCE_DATA_MISSING:'В предоставленном справочнике нет достаточной оценки этого вещества для выбора.',PREGNANCY_DATA_MISSING:'В справочнике недостаточно данных, чтобы рекомендовать бакучиол как безопасную замену ретиноиду при беременности или планировании.',OTHER_IRRITANT:'В программе уже есть раздражающий целевой актив. Второй не вводится одновременно.',PREVIOUS_REACTION_CONTEXT:'Компонент встречается в вашем средстве с нежелательной реакцией. Это не доказывает аллергию, но требует уточнения.'};
const compare=(a,b)=>a<b?-1:a>b?1:0;
const uniq=items=>[...new Set(items)];
const isIrritant=i=>['acid','retinoid','enzyme'].includes(i.group)||['azelaic','ascorbic','kojic'].includes(i.id);
const faceKeys=new Set(['comfort','oil','comedones','acne','redmarks','brownmarks','pigment','texture','fine','elastic','dull']);
const canonicalGoal=g=>({dry:'comfort',tight:'comfort',red:'comfort',wrinkles:'fine','hair-thin':'hair-loss','hair-look':'hair-damage'})[g]||g;

export function activeContext(a,profile,products,db){
 const allergies=allergyTokens(a.allergies);
 const unresolved=allergies.some(t=>!db.some(i=>[i.id,i.inci,i.name,...i.aliases].some(n=>normalize(n)===t)));
 const barrierFirst=['burn','red','many','dry','unknown','disease'].includes(a.reaction)||profile.observationCaution||a.current==='medical'||a.redFlag==='swelling'||a.redFlag==='persistent-red'||a.signs.some(v=>['scalp-red','scalp-sores','hair-patches'].includes(v));
 const previousReactionIds=uniq(products.filter(p=>p.tolerance==='bad').flatMap(p=>analyzeINCI(p.inci,db).known.filter(i=>i.group!=='base').map(i=>i.id)));
 return {a,profile,db,allergies,unresolved,barrierFirst,previousReactionIds};
}

export function candidateRestrictions(ids,zone,context){
 const {a,profile,db,barrierFirst,previousReactionIds}=context,codes=[];
 if(context.unresolved)codes.push('ALLERGY_UNRESOLVED');
 for(const id of ids){
  const i=db.find(item=>item.id===id);
  if(i&&!isRecommendedActive(i))codes.push('FORMULA_BASE_EXCLUDED');
  if(!i||i.referenceCoverage==='missing'){codes.push('SOURCE_DATA_MISSING');continue;}
  if(i.medical||i.group==='medicine')codes.push('MEDICAL_ONLY');
  if(!i.zones.includes(zone))codes.push('ZONE_RESTRICTION');
  if(allergyMatches({inci:i.inci},a.allergies,db).length)codes.push('ALLERGY_RESTRICTION');
  if(i.group==='retinoid'&&['yes','planning','breastfeeding','unknown'].includes(a.pregnancy))codes.push('PREGNANCY_RESTRICTION');
  if(i.id==='bakuchiol'&&['yes','planning','breastfeeding','unknown'].includes(a.pregnancy))codes.push('PREGNANCY_DATA_MISSING');
  if(['unknown','under18'].includes(a.age)&&isIrritant(i))codes.push('AGE_RESTRICTION');
  if(barrierFirst&&zone!=='hair'&&!['barrier','humectant','base'].includes(i.group)&&!['allantoin','dipotassium-glycyrrhizate'].includes(i.id))codes.push('BARRIER_FIRST');
  if(profile.cautious&&i.risk!=='low')codes.push('TOLERANCE_CAUTION');
  if(previousReactionIds.includes(i.id))codes.push('PREVIOUS_REACTION_CONTEXT');
 }
 return uniq(codes);
}

function candidate(ids,zone,context){
 const items=ids.map(id=>context.db.find(i=>i.id===id)).filter(Boolean);
 return {id:ids.join('+'),ingredientIds:ids,ingredients:items.map(i=>({id:i.id,name:i.name,inci:i.inci,group:i.group,risk:i.risk,status:i.status,evidence:i.evidence,functions:i.functions,limitations:i.restrictions,sourceClaims:i.sourceClaims||[]})),label:items.map(i=>i.name).join(' + '),irritant:items.some(isIrritant),codes:candidateRestrictions(ids,zone,context)};
}
function contextualFunctions(selected,zone,goal){
 const section=zone==='scalp'||zone==='hair'?11:zone==='eyes'?8:({comfort:1,oil:2,comedones:2,acne:2,redmarks:5,brownmarks:4,pigment:4,texture:9,fine:3,elastic:3,dull:6})[goal];
 return uniq(selected.ingredients.flatMap(i=>{const row=i.sourceClaims.find(r=>r.section.startsWith(section+'.'));return row?[Object.values(row.details)[0]]:i.functions;}));
}

function zoneRequests(a,context){
 const groups=[];
 if(!['scalp','unknown'].includes(a.zones))groups.push({zone:'face',raw:[...a.concerns,...a.signs].map(canonicalGoal).filter(k=>faceKeys.has(k))});
 if(['eyes','full','all'].includes(a.zones))groups.push({zone:'eyes',raw:a.concerns.filter(k=>k.startsWith('eye-'))});
 if(['scalp','full','all'].includes(a.zones)){
  groups.push({zone:'scalp',raw:a.concerns.map(canonicalGoal).filter(k=>['hair-loss','dandruff','itch','scalp-oil'].includes(k))});
  groups.push({zone:'hair',raw:a.concerns.map(canonicalGoal).filter(k=>['hair-dry','hair-damage'].includes(k))});
 }
 for(const group of groups){
  group.raw=uniq(group.raw);
  if(group.zone==='face'&&context.barrierFirst)group.raw=['comfort',...group.raw.filter(k=>k!=='comfort')];
  if(group.zone==='eyes'&&context.barrierFirst&&group.raw.length)group.raw=['eye-dry',...group.raw.filter(k=>k!=='eye-dry')];
  // Сухость имеет приоритет перед раздражающими активами, но не подавляет задачи другой зоны.
  if(group.zone==='face'&&group.raw.includes('comfort'))group.raw=['comfort',...group.raw.filter(k=>k!=='comfort')];
 }
 // До трёх основных задач; каждая явно выбранная зона получает место прежде второй задачи лица.
 const first=groups.filter(g=>g.raw.length).map(g=>({zone:g.zone,goal:g.raw[0]}));
 const rest=groups.flatMap(g=>context.barrierFirst&&['face','eyes'].includes(g.zone)?[]:g.raw.slice(1).map(goal=>({zone:g.zone,goal})));
 return {groups,requests:[...first,...rest].slice(0,3)};
}

export function selectActives({answers:a,profile,products=[],db=ingredients,choices={},separateCourse=false}){
 const context=activeContext(a,profile,products,db),{groups,requests}=zoneRequests(a,context);
 const recommendations=[],excluded=[];let irritatingPrimary=null;const selectedIrritants=[];
 for(const {zone,goal} of requests){
  const policy=goalPolicies[goal];if(!policy)continue;
  let primary=policy.primary;
  if(goal==='comfort'&&context.barrierFirst)primary=[['allantoin'],['oat']];
  if(goal==='texture'&&profile.states.some(s=>s.includes('сухости')))primary=[['lactic'],['gluconolactone'],['lactobionic'],['niacinamide']];
  if(goal==='pigment'&&a.concerns.includes('acne'))primary=[['azelaic'],['niacinamide'],['tranexamic']];
  const candidates=uniq([...primary,...(policy.alternatives||[])].map(ids=>ids.join('+'))).map(id=>candidate(id.split('+'),zone,context));
  for(const c of candidates){if(c.irritant&&irritatingPrimary&&(!separateCourse||selectedIrritants.length>=2||c.ingredients.some(i=>selectedIrritants.some(t=>t.ingredients.some(j=>j.group===i.group&&['acid','retinoid'].includes(i.group))))))c.codes.push('OTHER_IRRITANT');if(c.codes.length)excluded.push({zone,goal,candidate:c.label,ingredientIds:c.ingredientIds,codes:uniq(c.codes)});}
  const allowed=candidates.filter(c=>!c.codes.length),key=zone+':'+goal;
  const manual=allowed.find(c=>c.id===choices[key]);
  const existing=allowed.find(c=>activeProduct({primary:c,zone},products,a,profile,db));
  const selected=manual||existing||allowed[0]||null;
  if(selected?.irritant){irritatingPrimary=selected.id;selectedIrritants.push(selected);}
  const extra=(policy.additional||[]).map(ids=>candidate(ids,zone,context)).filter(c=>!c.codes.length&&!c.ingredientIds.some(id=>selected?.ingredientIds.includes(id))).slice(0,goal==='hair-loss'?8:3).map(c=>({...c,purpose:contextualFunctions(c,zone,goal).join('; ')}));
  recommendations.push({key,zone,zoneLabel:zoneLabels[zone],goal,title:policy.title,reason:policy.reason,selectionReason:selected?`${manual?'Вы выбрали этот вариант.':existing?'Сохраняем подходящий актив из вашего переносимого средства.':'Выбрано по задаче и доступным ограничениям.'} По справочнику: ${contextualFunctions(selected,zone,goal).join('; ')}.`:'Недостаточно допустимых вариантов после проверки ограничений.',selectionSource:manual?'user-choice':existing?'personal-product':'rules',primary:selected,alternatives:allowed.filter(c=>c.id!==selected?.id),additional:extra,excluded:candidates.filter(c=>c.codes.length),medicalOptions:(policy.medical||[]).map(id=>db.find(i=>i.id===id)).filter(Boolean).map(i=>({id:i.id,name:i.name,inci:i.inci,limitations:i.restrictions})),sourceId:handbook.id,sourceSections:uniq((selected?.ingredients||[]).flatMap(i=>i.sourceClaims.map(r=>r.section))),status:selected?'selected':'insufficient'});
 }
 return {version:ACTIVE_POLICY_VERSION,source:{id:handbook.id,title:handbook.title,sha256:handbook.sha256,status:handbook.status,localPath:handbook.localPath},recommendations,excluded,zones:groups.map(g=>({zone:g.zone,title:zoneLabels[g.zone],requestedGoals:g.raw,covered:recommendations.some(r=>r.zone===g.zone)})),deferred:groups.flatMap(g=>g.raw.filter(goal=>!recommendations.some(r=>r.zone===g.zone&&r.goal===goal)).map(goal=>({zone:g.zone,goal,title:goalPolicies[goal]?.title||goal,reason:context.barrierFirst?'Сначала поддержка барьера и оценка переносимости.':'Оставлено для следующего пересмотра, чтобы не вводить все направления одновременно.'}))),coverageGaps:[{group:'Отшелушивающие энзимы',names:['Papain (папаин)','Bromelain (бромелайн)'],reason:'В присланном справочнике нет оценки этих отшелушивающих энзимов и схем их применения. Супероксиддисмутаза и каталаза из документа — антиоксидантные ферменты, не замена этому разделу.'}]};
}

export function activeProduct(rec,products,a,profile,db=ingredients){
 if(!rec.primary)return null;
 return products.filter(p=>p.zones?.includes(rec.zone)&&p.tolerance==='good'&&p.category!=='medicine'&&['daily','weekly','sometimes'].includes(p.frequency)).filter(p=>{
  if(['cleanser','shampoo'].includes(p.category)&&rec.primary.ingredients.some(i=>i.group==='retinoid'))return false;
  if(rec.primary.ingredientIds.includes('piroctone')&&p.category!=='shampoo')return false;
  const analysis=analyzeINCI(p.inci,db);
  const context=activeContext(a,profile,products,db);
  const activeIds=analysis.known.filter(i=>!['base','humectant','barrier'].includes(i.group)).map(i=>i.id);
  return analysis.complete&&!allergyMatches(p,a.allergies,db).length&&!analysis.known.some(i=>i.medical)&&!candidateRestrictions(activeIds,rec.zone,context).length&&!analysis.known.some(i=>isIrritant(i)&&!rec.primary.ingredientIds.includes(i.id))&&rec.primary.ingredientIds.every(id=>analysis.known.some(i=>i.id===id));
 }).sort((a,b)=>compare(a.id,b.id))[0]||null;
}
