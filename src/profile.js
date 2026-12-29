import {safetyRules} from './rules.js';
export const goalLabels={comfort:'Комфорт и поддержка барьера',maintain:'Поддерживать состояние кожи',oil:'Контроль жирного блеска',acne:'Уход при склонности к воспалениям',comedones:'Уход при закупоренных порах',redmarks:'Уход при красных следах',brownmarks:'Ровный тон: коричневые следы',pigment:'Ровный тон',texture:'Более ровная текстура',fine:'Уход при мелких морщинах',wrinkles:'Поддержка внешнего вида кожи',elastic:'Поддержка комфорта и упругости',dull:'Уход при тусклом тоне','eye-dry':'Комфорт вокруг глаз','eye-lines':'Уход за областью вокруг глаз','eye-puff':'Наблюдение за отёчностью','eye-dark':'Уход за областью вокруг глаз','eye-tone':'Тон вокруг глаз','hair-loss':'Оценить выпадение волос','hair-thin':'Наблюдать за густотой волос',dandruff:'Комфорт кожи головы',itch:'Комфорт кожи головы','scalp-oil':'Уход за кожей головы','hair-dry':'Смягчение волос','hair-damage':'Уход за повреждёнными волосами','hair-look':'Поддерживать внешний вид волос'};
export function deriveProfile(a,observations=[]){
 const activated=safetyRules.filter(r=>r.active&&r.when(a)).sort((x,y)=>y.priority-x.priority||x.id.localeCompare(y.id));
 const obs=observations.at(-1);const reaction=obs?.tags?.some(t=>['irritation','dry','worse'].includes(t));
 const cautious=activated.some(r=>r.result.cautious)||!!reaction;
 if(a.zones==='scalp'){
  const labels={'scalp-fast-oil':'Корни быстро становятся жирными','scalp-balanced':'Кожа головы без отмеченного дискомфорта','scalp-dry':'Сухость или стянутость кожи головы','scalp-variable':'Жирность корней и дискомфорт кожи головы'};
  const goals=a.concerns.filter(v=>!['unknown','maintain'].includes(v)).slice(0,3).map(id=>({id,label:goalLabels[id]||id,score:30}));
  if(!goals.length)goals.push({id:'maintain',label:'Поддерживать состояние волос и кожи головы',score:0});
  const medical=activated.some(r=>r.result.medical)||a.signs.some(v=>['scalp-sores','hair-patches','hair-pattern'].includes(v))||a.hairLossDuration==='sudden'||a.concerns.some(v=>['hair-loss','hair-thin'].includes(v));
  return {skinType:'Кожа головы и волосы',states:[...(labels[a.behavior]?[labels[a.behavior]]:[]),...(cautious?['Осторожный режим']:[])],goals,cautious,medical,contradiction:false,observationCaution:!!reaction,rules:activated.map(r=>r.id),blockedGroups:[...new Set(activated.flatMap(r=>r.result.blockGroups||[]))],confidence:'По вашим ответам, без определения типа кожи лица',diagnosis:a.disease||null};
 }
 const medical=activated.some(r=>r.result.medical)||a.hairLossDuration==='sudden'||a.concerns.some(v=>['hair-loss','hair-thin'].includes(v));
 const dry=['dry','tight','oily-tight'].includes(a.behavior)||[...a.concerns,...a.signs].some(x=>['dry','tight'].includes(x));
 const oily=['oily','oily-tight','combination'].includes(a.behavior)||[...a.concerns,...a.signs].includes('oil');
 const contradiction=(a.behavior==='balanced'&&a.signs.some(x=>['oil','dry'].includes(x)))||(a.concerns.includes('maintain')&&a.signs.some(x=>!['none','unknown'].includes(x)))||(a.behavior==='dry'&&a.signs.includes('oil'));
 const corroborates=(key)=>a.concerns.includes(key)||a.signs.includes(key);
 let skinType='Не определён';
 if(!contradiction){if(a.behavior==='combination'&&corroborates('oil'))skinType='Предположительно комбинированная';else if(['oily','oily-tight'].includes(a.behavior)&&corroborates('oil'))skinType='Предположительно жирная';else if(a.behavior==='dry'&&corroborates('dry'))skinType='Предположительно сухая';else if(a.behavior==='balanced'&&a.signs.includes('none'))skinType='Предположительно сбалансированная';}
 const scores=new Map();const add=(key,n)=>scores.set(key,(scores.get(key)||0)+n);
 a.concerns.forEach((v,i)=>{if(!['unknown','maintain'].includes(v))add(['dry','tight','red'].includes(v)?'comfort':v,30-i*.1);});
 a.signs.forEach(v=>{if(!['unknown','none'].includes(v))add(['dry','red'].includes(v)?'comfort':v,15);});
 if(dry||cautious)add('comfort',100);
 const goals=[...scores].sort((x,y)=>y[1]-x[1]||x[0].localeCompare(y[0])).slice(0,3).map(([id,score])=>({id,label:goalLabels[id]||id,score}));
 if(!goals.length)goals.push({id:'maintain',label:goalLabels.maintain,score:0});
 return {skinType,states:[...(dry?['Признаки сухости / недостатка увлажнения']:[]),...(oily?['Склонность к жирному блеску']:[]),...(cautious?['Осторожный режим']:[])],goals,cautious,medical,contradiction,observationCaution:!!reaction,rules:activated.map(r=>r.id),blockedGroups:[...new Set(activated.flatMap(r=>r.result.blockGroups||[]))],confidence:skinType==='Не определён'?'Недостаточно согласованных данных':'Предварительная оценка',diagnosis:a.disease||null};
}
