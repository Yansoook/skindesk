import {parseDay,shiftDay} from './date-utils.js';
import {ingredients} from './knowledge.js';
import {checkCompatibility} from './compatibility.js';
export const COURSE_VERSION='course-1.2';
const face=s=>['face','eyes'].includes(s.zone);
function items(s,db){const names=(s.formula?.priority||s.directions||[]).flatMap(i=>(i.inci||'').split(' / '));return db.filter(i=>names.some(n=>[i.inci,...i.aliases].includes(n)));}
export function courseKind(s,db=ingredients){const list=items(s,db);return list.some(i=>i.group==='retinoid')?'retinoid':list.some(i=>i.group==='acid')?'acid':list.some(i=>['azelaic','ascorbic','kojic'].includes(i.id))?'irritating-target':s.activeKey&&list.length?'target':'base';}
const irritating=k=>['retinoid','acid','irritating-target'].includes(k);
export function buildCourse({steps,activePlan,answers:a,profile,start,controls={},schedules={},products=[],db=ingredients,asOf=start}){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(start)||Number.isNaN(Date.parse(start))||new Date(start).toISOString().slice(0,10)!==start)throw Error('Некорректная дата начала курса');
 const days=Array.from({length:30},(_,index)=>({date:shiftDay(start,index),index,entries:[],notes:[]}));
 const rank=new Map(activePlan.recommendations.map((r,i)=>[r.key,i]));
 const sorted=[...steps].sort((x,y)=>(rank.get(x.activeKey)??99)-(rank.get(y.activeKey)??99)||x.order-y.order);
 const intro=new Map(),deferred=[],seen=new Set();let newIntroduction=0,newIrritants=0;
 const known=s=>courseKind(s,db)==='retinoid'?(a.retinoidExperience==='tolerated'||products.some(p=>p.id===s.productId&&p.startDate&&parseDay(start)-parseDay(p.startDate)>=56*86400000)):!!s.productId&&!s.advisory;
 sorted.sort((x,y)=>Number(known(y))-Number(known(x))||(rank.get(x.activeKey)??99)-(rank.get(y.activeKey)??99)||x.order-y.order);
 const pauseDates=Object.entries(controls.reviews||{}).filter(([date,r])=>r.status==='irritation'&&r.recordedOn<=asOf&&date<=asOf).map(([date])=>date);
 const gateReady=date=>controls.reviews?.[date]?.status==='good'&&controls.reviews[date].recordedOn<=asOf&&date<=asOf;
 const pairCache=new Map();
 function conflict(s,t){
  if(!face(s)||!face(t))return false;
  const key=[s.id,t.id].sort().join('|');if(pairCache.has(key))return pairCache.get(key);
  const asProduct=x=>({id:x.id,inci:items(x,db).map(i=>i.inci).join(', '),tolerance:'good'});
  const separate=checkCompatibility([asProduct(s),asProduct(t)],'',db).findings.some(f=>f.status==='separate'||f.status==='medical'||f.status==='blocked');pairCache.set(key,separate);return separate;
 }
 const templates=new Map(steps.map(s=>[s.id,s]));
 function canPlace(s,index){
  const kind=courseKind(s,db);if(days[index].entries.some(e=>e.id===s.id))return false;
  for(let j=Math.max(0,index-1);j<=Math.min(29,index+1);j++)for(const e of days[j].entries){const other=templates.get(e.id);if(!other)continue;
   if(face(s)&&face(other)&&irritating(kind)&&irritating(courseKind(other,db))&&!(s.id===other.id&&known(s)))return false;
   if(j===index&&conflict(s,other))return false;
  }
  return true;
 }
 for(const s of sorted){if(!schedules[s.id]?.paused&&courseKind(s,db)!=='base'&&!known(s)){let first=newIntroduction;newIntroduction+=4;if(irritating(courseKind(s,db))&&face(s)){first=Math.max(first,newIrritants*14);newIrritants++;}intro.set(s.id,first);}else intro.set(s.id,0);}
 for(const s of sorted){
  const kind=courseKind(s,db),key=s.zone+':'+((s.formula?.priority||[]).map(i=>i.inci).sort().join('+')||s.activeId||s.id),isTarget=kind!=='base',isKnown=known(s);
  if(isTarget&&seen.has(key)){deferred.push({id:s.id,reason:'Этот актив уже включён другим этапом.'});continue;}seen.add(key);
  const isNew=isTarget&&!isKnown;
  const explicit=!(irritating(kind)&&isNew)&&schedules[s.id]?.instructionConfirmed===true&&schedules[s.id]?.days?.length;
  const first=intro.get(s.id)||0;
  if(schedules[s.id]?.paused){deferred.push({id:s.id,reason:'Вы приостановили это средство.'});continue;}
  const candidates=[],own=products.find(p=>p.id===s.productId);
  const weekly=own?.frequency==='weekly';
  if(isTarget&&profile.observationCaution){deferred.push({id:s.id,reason:'Пауза после сообщения о раздражении.'});continue;}
  if(explicit){for(const d of days)if(schedules[s.id].days.includes(parseDay(d.date).getDay()))candidates.push({index:d.index});}
  else if(weekly&&!(kind==='retinoid'&&isNew)){for(let index=first;index<30;index+=7)candidates.push({index});}
  else if(kind==='retinoid'&&isNew){
   for(const n of (weekly?[0,7,14,21,28]:[0,7,14,18,21,25,28]))if(first+n<30)candidates.push({index:first+n,gate:n>=14?shiftDay(start,first+14):first>=14?shiftDay(start,first):null});
  }else if(kind==='retinoid'){
   for(const d of days)if(own?.frequency==='daily'||d.index%7===0||d.index%7===4)candidates.push({index:d.index});
  }else if(irritating(kind)){
   for(let index=first;index<30;index+=7)candidates.push({index,gate:first>=14?shiftDay(start,first):null});
  }else if(['shampoo','conditioner'].includes(s.category)||['cleanse','condition'].includes(s.phase)&&['scalp','hair'].includes(s.zone)){
   const wash=a.hairWashFrequency||'variable';
   for(const d of days)if(d.index>=first&&(wash==='daily'||wash==='alternate'&&d.index%2===0||wash==='twice'&&[0,3].includes(d.index%7)||wash==='variable'))candidates.push({index:d.index,asNeeded:wash==='variable'&&!controls.washDates?.includes(d.date)});
  }else if(isTarget){for(let index=first;index<30;index+=1)candidates.push({index});}
  else for(const d of days)if(s.days?.includes(parseDay(d.date).getDay())||s.advisory)candidates.push({index:d.index,asNeeded:s.advisory});
  let placed=0;
  for(const c of candidates){
   let index=c.index;
   if(irritating(kind)&&pauseDates.some(date=>date<=days[index].date))continue;
   // Новый второй раздражающий актив вводится отдельно. После старта нового
   // ретиноида не продолжаем вводить новый эксфолиант в период адаптации.
   if(irritating(kind)&&isNew&&newIrritants>1&&face(s)&&kind!=='retinoid'){
    const ret=sorted.find(t=>face(t)&&courseKind(t,db)==='retinoid'&&!known(t));
    if(ret&&index>=(intro.get(ret.id)??Math.max(14,newIntroduction))){continue;}
   }
   if(!canPlace(s,index)){
    if(explicit||!irritating(kind))continue;
    const possible=[index+1,index+2,index+3].find(i=>i<30&&canPlace(s,i));if(possible===undefined)continue;index=possible;
   }
   const confirmed=kind==='base'&&(!s.advisory||!c.asNeeded)||isKnown||explicit||controls.confirmed?.includes(s.id);
   const conditional=!!c.gate&&!gateReady(c.gate);
   days[index].entries.push({id:s.id,conditional,gate:c.gate||null,asNeeded:!!c.asNeeded,confirmed:!!confirmed,kind});placed++;
  }
  if(!placed&&isTarget)deferred.push({id:s.id,reason:kind==='acid'&&sorted.some(t=>courseKind(t,db)==='retinoid'&&!known(t))?'Отложено на следующий этап: сначала привыкание к новому ретиноиду.':'Отложено: не удалось выделить дни с необходимыми промежутками.'});
 }
 const reviews=[...new Set(days.flatMap(d=>d.entries.map(e=>e.gate).filter(Boolean)))].filter(d=>d<=days[29].date);
 for(const d of days){
  if(reviews.includes(d.date))d.notes.push('Проверка переносимости перед следующим этапом.');
  const active=d.entries.filter(e=>face(templates.get(e.id))&&irritating(e.kind));
  if(!active.length&&steps.some(s=>face(s)&&irritating(courseKind(s,db))))d.notes.push('Восстановление: без кислот и ретиноидов.');
 }
 const inventory=[];
 for(const s of steps){const uses=days.flatMap(d=>d.entries.filter(e=>e.id===s.id).map(e=>({date:d.date,...e})));if(!uses.length)continue;
  const key=s.productId||s.zone+'|'+s.category+'|'+(s.formula?.priority||[]).map(i=>i.inci).join('+');
  const existing=inventory.find(i=>i.key===key);if(existing){existing.stepIds.push(s.id);existing.uses+=uses.length;continue;}
  inventory.push({key,stepIds:[s.id],title:s.productName||((s.productForm||s.title)+((s.formula?.priority||[]).length&&!(s.formula.priority||[]).every(i=>(s.productForm||s.title).includes(i.inci))&&s.category!=='spf'?' с '+s.formula.priority.map(i=>i.inci).join(' + '):'')),zone:s.zone,actives:s.formula?.priority||[],firstDate:uses[0].date,uses:uses.length,conditional:uses.some(e=>e.conditional),asNeeded:uses.every(e=>e.asNeeded),owned:!!s.productId});
 }
 return {version:COURSE_VERSION,start,end:days[29].date,days,inventory,reviews,deferred,retinoidLadder:steps.some(s=>courseKind(s,db)==='retinoid'&&!known(s)),confirmed:controls.confirmed||[]};
}

export function courseStepsForDay(plan,date){
 const day=plan.course?.days.find(d=>d.date===date);if(!day){if(plan.course&&date>plan.course.end)return plan.steps.filter(s=>courseKind(s)==='base');return null;}
 return day.entries.map(e=>{const s=plan.steps.find(s=>s.id===e.id);if(!s)return null;const ready=e.confirmed&&!e.conditional&&!e.asNeeded;
  return {...s,coursePlanned:true,courseConditional:e.conditional,courseAsNeeded:e.asNeeded,reviewDate:e.gate,advisory:!ready,displayPeriods:s.displayPeriods,frequency:e.asNeeded?'По потребности, в день мытья':e.conditional?'После проверки переносимости '+parseDay(e.gate).toLocaleDateString('ru-RU',{day:'numeric',month:'long'}):'По календарю курса',instruction:s.instruction.replace(' Перед отметками в календаре задайте дни по инструкции выбранного средства.',''),courseKind:e.kind};
 }).filter(Boolean);
}
