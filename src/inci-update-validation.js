import {functionGroups,normalizeName} from './inci-catalog.js';
export function validateInciUpdate(batch,current){
 if(!batch||batch.schemaVersion!==1||typeof batch.version!=='string'||!/^[\w.-]{1,60}$/.test(batch.version)||!Array.isArray(batch.ingredients)||!batch.ingredients.length||batch.ingredients.length>500)throw Error('Неверная структура обновления');
 const names=new Set(current.map(i=>normalizeName(i.inci))),ids=new Set(current.map(i=>i.id)),existingAliases=new Set(current.flatMap(i=>i.aliases||[]).map(normalizeName));
 for(const r of batch.ingredients){
  if(!r||typeof r.id!=='string'||!/^[a-z][a-z0-9-]{2,80}$/.test(r.id)||typeof r.inci!=='string'||r.inci.length>200||!/[a-z]/i.test(r.inci)||/[а-яё<>\n]/i.test(r.inci)||typeof r.name!=='string'||!r.name.trim()||!functionGroups[r.group]||!Array.isArray(r.functions)||!r.functions.length||r.functions.some(f=>typeof f!=='string'||f.length>500)||!Array.isArray(r.aliases)||r.aliases.some(a=>typeof a!=='string'||a.length>200)||r.status!=='imported-unverified'||typeof r.sourceTitle!=='string'||!r.sourceTitle.trim()||typeof r.sourceUrl!=='string'||!/^https:\/\//.test(r.sourceUrl)||typeof r.receivedAt!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(r.receivedAt)||Number.isNaN(Date.parse(r.receivedAt))||r.reviewedAt!==null)throw Error('Некорректная или неподтверждённая запись обновления');
  if(names.has(normalizeName(r.inci))||ids.has(r.id)||existingAliases.has(normalizeName(r.inci)))throw Error('Обновление не может перезаписать существующую запись: '+r.inci);
  for(const alias of r.aliases)if(names.has(normalizeName(alias))||batch.ingredients.some(other=>other!==r&&normalizeName(other.inci)===normalizeName(alias)))throw Error('Синоним совпадает с другим INCI: '+alias);
  names.add(normalizeName(r.inci));ids.add(r.id);
 }
 return batch;
}
