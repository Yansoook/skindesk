import {ingredients as careIngredients,compatibilityRules} from './knowledge.js';
import {inciCatalogue as ingredients} from './inci-catalog.js';
import {analyzeINCI,normalize} from './inci-parser.js';
export {analyzeINCI,normalize};
export function allergyTokens(text){return String(text||'').split(/[,;\n]+/).map(normalize).filter(Boolean);}
export function allergyMatches(product,allergies,db=careIngredients){
 const a=analyzeINCI(product.inci,db);const tokens=allergyTokens(allergies);
 return tokens.filter(t=>a.tokens.some(x=>normalize(x)===t)||a.known.some(i=>[i.id,i.inci,i.name,...i.aliases].some(x=>normalize(x)===t)));
}
export function checkCompatibility(products,allergies='',db=ingredients,rules=compatibilityRules){
 const analyses=products.map(p=>({productId:p.id,...analyzeINCI(p.inci,db)}));const findings=[];
 for(let i=0;i<products.length;i++){
  const p=products[i], a=analyses[i];
  if(allergyMatches(p,allergies,db).length)findings.push({code:'ALLERGY_RESTRICTION',status:'blocked',products:[p.id],text:'В составе найден указанный вами аллерген. Средство исключено.'});
  if(p.tolerance==='bad')findings.push({code:'INTOLERANCE',status:'blocked',products:[p.id],text:'Вы отметили нежелательную реакцию на это средство.'});
  if(!a.tokens.length||a.unknown.length)findings.push({code:'UNKNOWN_INGREDIENT_DATA',status:'uncertain',products:[p.id],text:!a.tokens.length?'Состав не указан. Проверка невозможна.':'Часть состава отсутствует в локальной базе. Анализ неполный.'});
  if(a.known.some(x=>x.medical))findings.push({code:'MEDICAL_REVIEW_REQUIRED',status:'medical',products:[p.id],text:'Распознан лекарственный компонент. Не меняйте назначенное лечение через приложение.'});
 }
 for(let i=0;i<analyses.length;i++)for(let j=i+1;j<analyses.length;j++){
  const left=analyses[i],right=analyses[j];
  for(const rule of rules){const matches=(item,index)=>rule.ids?(rule.ids[index].startsWith('@')?item.group===rule.ids[index].slice(1):item.id===rule.ids[index]):item.group===rule.groups[index];if(left.known.some(a=>right.known.some(b=>(matches(a,0)&&matches(b,1))||(matches(b,0)&&matches(a,1)))))findings.push({code:rule.id,status:rule.status,products:[left.productId,right.productId],text:rule.explanation});}
 }
 // Отсутствие найденного конфликта не доказывает совместимость формул.
 return {status:findings.some(f=>f.status==='blocked')?'blocked':findings.some(f=>f.status==='medical')?'medical':findings.some(f=>f.status==='separate')?'separate':'uncertain',findings,analyses,summary:'Проверены только известные локальные ограничения. Концентрации, pH и свойства готовых формул по списку INCI неизвестны; совместимость не подтверждена.'};
}
