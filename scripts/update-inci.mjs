import {readFile,writeFile,copyFile} from 'node:fs/promises';
import {inciCatalogue} from '../src/inci-catalog.js';
import previous from '../src/data/inci-updates.js';
import {validateInciUpdate} from '../src/inci-update-validation.js';
const args=process.argv.slice(2),file=args.find(x=>!x.startsWith('--'));
if(!file){console.error('Usage: node scripts/update-inci.mjs candidates.json [--apply]');process.exitCode=1;}
else try{
 const raw=await readFile(file,'utf8');if(raw.length>2_000_000)throw Error('Файл превышает 2 МБ');
 const batch=validateInciUpdate(JSON.parse(raw),inciCatalogue);
 console.log('Проверено новых записей: '+batch.ingredients.length+'. Статус: imported-unverified.');
 if(args.includes('--apply')){
  const path=new URL('../src/data/inci-updates.js',import.meta.url);
  await copyFile(path,new URL('../src/data/inci-updates.backup.txt',import.meta.url));
  const entries=batch.ingredients.map(r=>Object.fromEntries(['id','inci','name','group','functions','aliases','status','sourceTitle','sourceUrl','receivedAt','reviewedAt'].map(k=>[k,r[k]])));
  await writeFile(path,'export default '+JSON.stringify({version:batch.version,ingredients:[...previous.ingredients,...entries]},null,2)+';\n','utf8');
  console.log('Дополнение сохранено. Выполните тесты и сборку. Предыдущий файл сохранён в inci-updates.backup.txt.');
 }else console.log('Пробная проверка: файлы не изменены. Для применения добавьте --apply.');
}catch(e){console.error('Обновление отклонено: '+e.message);process.exitCode=1;}
