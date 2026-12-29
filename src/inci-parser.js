import {inciCatalogue,normalizeName,ambiguousNames} from './inci-catalog.js';
export const normalize=normalizeName;
// Commas inside names (1,2-Hexanediol) and brackets are not list separators.
export function tokenizeINCI(text){
 const raw=String(text??'').replace(/^\s*(ingredients|inci|состав)\s*:\s*/i,'');
 const parts=[];let token='',depth=0;
 for(let i=0;i<raw.length;i++){
  const ch=raw[i];if(ch==='('||ch==='[')depth++;if(ch===')'||ch===']')depth=Math.max(0,depth-1);
  const numberComma=ch===','&&/\d/.test(raw[i-1]||'')&&/^\d+-/.test(raw.slice(i+1));
  if((ch===','&&!depth&&!numberComma)||ch===';'||ch==='\n'||ch==='\r'){if(token.trim())parts.push(token.trim());token='';}else token+=ch;
 }
 if(token.trim())parts.push(token.trim());return parts;
}
function distance(a,b){if(Math.abs(a.length-b.length)>2)return 3;let row=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const next=[i];for(let j=1;j<=b.length;j++)next[j]=Math.min(next[j-1]+1,row[j]+1,row[j-1]+(a[i-1]===b[j-1]?0:1));row=next;}return row[b.length];}
const caches=new WeakMap();
function indices(db){if(caches.has(db))return caches.get(db);const exact=new Map(),aliases=new Map(),ocr=new Map();for(const i of db){exact.set(normalize(i.inci),i);for(const a of [i.name,...i.aliases||[]]){const key=normalize(a);aliases.set(key,[...new Set([...(aliases.get(key)||[]),i])]);}for(const a of i.ocr||[])ocr.set(normalize(a),i);}const value={exact,aliases,ocr};caches.set(db,value);return value;}
export function analyzeINCI(text,db=inciCatalogue){
 const tokens=tokenizeINCI(text),{exact,aliases,ocr}=indices(db),known=[],unknown=[],matches=[];
 for(const [index,original] of tokens.entries()){
  let n=normalize(original),item=exact.get(n),status=item?'exact':null,candidates=[];
  if(!item&&ambiguousNames[n]){status='ambiguous';candidates=ambiguousNames[n];}
  if(!status){const options=aliases.get(n)||[];if(options.length===1){item=options[0];status='synonym';}else if(options.length>1){status='ambiguous';candidates=options.map(i=>i.inci);}}
  if(!status){
   // Common bilingual label syntax: Aqua (Water), not a licence to discard arbitrary parentheses.
   const pair=original.match(/^(.+?)\s*\(([^()]+)\)$/);
   if(pair){const a=exact.get(normalize(pair[1])),right=normalize(pair[2]),b=exact.get(right)||(aliases.get(right)?.length===1?aliases.get(right)[0]:null);if(a&&a===b){item=a;status='synonym';}}
  }
  if(!status&&ocr.has(n)){status='probable';candidates=[ocr.get(n).inci];}
  if(!status&&n.length>=7&&n.length<100){const close=db.filter(i=>distance(n,normalize(i.inci))===1).map(i=>i.inci);if(close.length){status=close.length===1?'probable':'ambiguous';candidates=close.slice(0,4);}}
  status||=/[a-zа-яё]/i.test(original)?'unknown':'unclassifiable';
  const recognized=status==='exact'||status==='synonym';
  if(recognized&&!known.some(i=>i.id===item.id))known.push(item);if(!recognized)unknown.push(original);
  matches.push({index,original,normalized:n,status,ingredient:recognized?item:null,candidates,confidence:recognized?'name-match':status==='probable'?'needs-confirmation':'unknown'});
 }
 const resolved=matches.filter(m=>m.ingredient).length,unclosed=(String(text).match(/\(/g)||[]).length!==(String(text).match(/\)/g)||[]).length;
 const explicitIncomplete=/\.\.\.|…|неполн|часть состава|и другие|etc\b/i.test(String(text))||unclosed;
 return {known,unknown,tokens,matches,complete:tokens.length>0&&!unknown.length&&!explicitIncomplete,explicitIncomplete,recognition:{resolved,total:tokens.length,percent:tokens.length?Math.round(resolved/tokens.length*100):0},reviewed:false,concentrationsKnown:false};
}
