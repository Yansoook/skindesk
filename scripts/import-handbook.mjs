import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const source=await readFile(new URL('../src/references/active-handbook.md',import.meta.url),'utf8');
let section='',headers=[],rows=[];
for(const line of source.split(/\r?\n/)){
 if(/^# \d+\./.test(line)){section=line.replace(/^# /,'');headers=[];}
 if(!line.startsWith('|')){headers=[];continue;}
 const cells=line.split('|').slice(1,-1).map(v=>v.replace(/\*\*/g,'').trim());
 if(cells.every(v=>/^[-:\s]+$/.test(v)))continue;
 if(!headers.length){headers=cells;continue;}
 rows.push({section,name:cells[0],details:Object.fromEntries(headers.slice(1).map((key,i)=>[key,cells[i+1]||'']))});
}
const data={id:'user-handbook-2026-10-26',title:'Справочник активных компонентов, предоставленный пользователем',importedAt:'2026-10-26',reviewedAt:null,status:'user-supplied',sha256:createHash('sha256').update(source).digest('hex'),localPath:'/src/references/active-handbook.md',rows};
await writeFile(new URL('../src/references/handbook.json',import.meta.url),JSON.stringify(data,null,2));
await writeFile(new URL('../src/references/handbook.js',import.meta.url),'// Generated locally by scripts/import-handbook.mjs.\nexport const handbook='+JSON.stringify(data,null,2)+';\n');
console.log(`Сохранено ${rows.length} строк справочника. Внешние источники не запрашивались.`);
