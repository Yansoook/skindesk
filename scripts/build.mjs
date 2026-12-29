import {mkdir,copyFile,cp} from 'node:fs/promises';
const root=new URL('../',import.meta.url), out=new URL('../dist/',import.meta.url);
await mkdir(out,{recursive:true});
for(const file of ['index.html','styles.css','app.js']) await copyFile(new URL(file,root),new URL(file,out));
for(const dir of ['src','assets']) await cp(new URL(dir,root),new URL(dir,out),{recursive:true});
console.log('Готово: dist/. Все ресурсы локальные, зависимости не требуются.');
