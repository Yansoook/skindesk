import {activeProduct} from './actives.js';

const week=['Вс','Пн','Вт','Ср','Чт','Пт','Сб'];
export const activeStepId=rec=>'active-'+rec.zone+'-'+rec.goal+'-'+rec.primary.id;
export function scheduledDays(setting){return setting?.instructionConfirmed===true&&Array.isArray(setting.days)?[...new Set(setting.days.filter(d=>Number.isInteger(d)&&d>=0&&d<=6))].sort((a,b)=>a-b):[];}
export function buildActiveSteps({activePlan,answers,profile,products,db,schedules={},revision}){
 const steps=[];
 for(const rec of activePlan.recommendations){
  if(!rec.primary||rec.zone==='face'&&rec.goal==='comfort')continue;
  const own=activeProduct(rec,products,answers,profile,db),id=activeStepId(rec);
  const setting=schedules[id];
  let days=scheduledDays(setting);
  if(rec.zone==='eyes'&&setting?.zoneConfirmed!==true)days=[];
  // Существующее переносимое ежедневное средство не считается новым введением.
  if(!days.length&&!setting?.paused&&own?.frequency==='daily')days=[0,1,2,3,4,5,6];
  const advisory=days.length===0;
  const ingredientNames=rec.primary.ingredients.map(i=>i.name).join(' + ');
  const first=rec.primary.ingredients[0],isRetinoid=first.group==='retinoid',isAcid=first.group==='acid';
  const isMorning=rec.zone==='eyes'&&['caffeine','niacinamide'].includes(first.id)||rec.zone==='face'&&['niacinamide','antioxidant','absorbent'].includes(first.group)||rec.zone==='face'&&first.id==='niacinamide';
  const period=['scalp','hair'].includes(rec.zone)&&['am','pm'].includes(setting?.period)?setting.period:isMorning?'am':'pm';
  let vehicle='Косметическая сыворотка или эмульсия для лица';
  if(rec.zone==='eyes')vehicle='Готовый крем или гель, прямо предназначенный для области вокруг глаз';
  if(rec.zone==='scalp')vehicle=first.id==='piroctone'?'Шампунь против перхоти для кожи головы':first.id==='salicylic'?'Средство с салициловой кислотой для кожи головы':'Несмываемый лосьон или сыворотка для кожи головы';
  if(rec.zone==='hair')vehicle='Кондиционер или маска для длины волос';
  let instruction=rec.zone==='hair'?'Наносите на длину волос и смывайте либо оставляйте строго по инструкции готового средства. Это уход за стержнем, не лечение выпадения.':rec.zone==='scalp'?'Используйте только на коже головы согласно назначению, времени выдержки и частоте на упаковке. Не переносите сюда схему нанесения средств для лица.':rec.zone==='eyes'?'Наносите только средство с разрешением для области вокруг глаз, без попадания на слизистую. Порядок и количество — по инструкции формулы.':'Используйте одно готовое средство с выбранным активом по его инструкции. Не смешивайте чистые ингредиенты самостоятельно.';
  if(isRetinoid||isAcid)instruction+=' Не вводите одновременно другой ретиноид или отшелушивающее средство. Сначала оцените переносимость; при раздражении приостановите новое средство.';
  if(advisory)instruction+=' Перед отметками в календаре задайте дни по инструкции выбранного средства.';
  steps.push({id,zone:rec.zone,activeKey:rec.key,activeId:rec.primary.id,period,category:rec.zone==='hair'||rec.zone==='scalp'?'hair':'serum',title:(rec.zone==='hair'?'Кондиционер: ':rec.zone==='scalp'&&first.id==='piroctone'?'Шампунь: ':rec.zone==='eyes'?'Для глаз: ':'Целевой уход: ')+ingredientNames,order:0,sortOrder:rec.zone==='scalp'?80:rec.zone==='hair'?90:rec.zone==='eyes'?35:20,productId:own?.id||null,productName:own?.name||null,productRevision:own?revision({inci:own.inci,category:own.category}):null,instruction,frequency:advisory?'Частота по инструкции — дни пока не заданы':days.length===7?'Ежедневно по вашим сведениям об инструкции':days.map(d=>week[d]).join(' · ')+' — по вашей инструкции',days,advisory,reason:rec.reason,codes:['MATCHES_PRIMARY_GOAL','SPECIFIC_ACTIVE_SELECTION'],basis:own?'Средство из вашего списка содержит выбранные активы и отмечено вами как переносимое. Концентрации и свойства формулы не определяются по INCI.':'Направление выбора готового средства, без брендов и покупки.',texture:vehicle,directions:rec.primary.ingredients,warning:[...new Set(rec.primary.ingredients.flatMap(i=>i.limitations))].join(' ')||'Переносимость зависит от всей формулы. При нежелательной реакции прекратите новое средство.',evidence:'Выбор по предоставленному справочнику; не является независимой клинической проверкой.',sourceId:activePlan.source.id});
 }
 // Даже подтверждённые пользователем дни не обходят правило разнесения раздражающих активов.
 return steps;
}
