import test from 'node:test';
import assert from 'node:assert/strict';
import {calculateProgram} from '../src/engine.js';
import {courseKind} from '../src/course.js';
import {stepsForDay,makeDay,shiftDay,dayStats,aggregate} from '../src/calendar.js';
import {emptyState,exportState,importState} from '../src/storage.js';
const start='2026-10-26';
const a={age:'30–39',sex:'unspecified',experience:'some',zones:'face',concerns:['maintain'],behavior:'balanced',reaction:'good',signs:['none'],current:'basic',preference:'balanced',budget:'medium',pregnancy:'no',redFlag:'none'};
const calc=(answers={},extra={})=>calculateProgram({answers:{...a,...answers},courseStart:start,...extra});
const kindDates=(p,kind)=>p.course.days.filter(d=>d.entries.some(e=>e.kind===kind)).map(d=>d.index);
test('Любая выбранная зона получает 30 будущих дней, включая границы месяца',()=>{
 for(const zones of ['face','eyes','scalp','full']){const p=calc({zones});assert.equal(p.course.days.length,30);assert.equal(p.course.start,start);assert.equal(p.course.end,'2026-11-24');}
 const p=calc({}, {courseStart:'2028-02-20'});assert.ok(p.course.days.some(d=>d.date==='2028-02-29'));assert.equal(new Set(p.course.days.map(d=>d.date)).size,30);
});
test('Новый ретиноид вводится лестницей частоты, а не ежедневно',()=>{
 const p=calc({concerns:['fine']});assert.deepEqual(kindDates(p,'retinoid'),[0,7,14,18,21,25,28]);assert.ok(p.course.retinoidLadder);assert.ok(p.course.days[14].entries.find(e=>e.kind==='retinoid').conditional);
 assert.ok(!stepsForDay(p,shiftDay(start,1)).some(s=>courseKind(s)==='retinoid'));
});
test('Кислота и ретиноид под разные задачи выбираются для курса и разделены днями восстановления',()=>{
 const p=calc({concerns:['comedones','fine'],signs:['comedones']});assert.deepEqual(p.activePlan.recommendations.map(r=>r.primary.id),['salicylic','retinol']);
 const acids=kindDates(p,'acid'),ret=kindDates(p,'retinoid');assert.ok(acids.length&&ret.length);
 for(const x of acids)for(const y of ret)assert.ok(Math.abs(x-y)>=2);
 assert.ok(Math.min(...ret)>=14);assert.ok(p.course.days[1].notes.some(n=>n.includes('Восстановление')));
});
test('Устойчивая переносимость ретиноида позволяет чередование с кислотой, не их наслоение',()=>{
 const p=calc({concerns:['comedones','fine'],signs:['comedones'],retinoidExperience:'tolerated'});
 for(const d of p.course.days)assert.ok(d.entries.filter(e=>['acid','retinoid','irritating-target'].includes(e.kind)).length<=1);
 const days=p.course.days.flatMap(d=>d.entries.filter(e=>['acid','retinoid'].includes(e.kind)).map(e=>d.index));days.sort((a,b)=>a-b);for(let i=1;i<days.length;i++)assert.ok(days[i]-days[i-1]>=2);
});
test('Повышение частоты не активируется временем или будущей проверкой',()=>{
 let p=calc({concerns:['fine']});const id=p.steps.find(s=>courseKind(s)==='retinoid').id;
 const controls={confirmed:[id],reviews:{[shiftDay(start,14)]:{status:'good',recordedOn:shiftDay(start,14)}}};
 p=calc({concerns:['fine']},{courseControls:controls});assert.equal(stepsForDay(p,shiftDay(start,14)).find(s=>s.id===id).advisory,true);
 p=calc({concerns:['fine']},{courseControls:controls,asOf:shiftDay(start,14)});assert.equal(stepsForDay(p,shiftDay(start,14)).find(s=>s.id===id).advisory,false);
});
test('Отрицательная переносимость приостанавливает раздражающие этапы',()=>{
 const p=calc({concerns:['fine']},{asOf:shiftDay(start,14),courseControls:{reviews:{[shiftDay(start,14)]:{status:'irritation',recordedOn:shiftDay(start,14)}}}});
 assert.ok(!p.course.days.slice(14).some(d=>d.entries.some(e=>e.kind==='retinoid')));
});
test('Инструкция с ежедневным уже переносимым ретиноидом не обрастает новой кислотой',()=>{
 const initial=calc({concerns:['fine'],retinoidExperience:'tolerated'});const id=initial.steps.find(s=>courseKind(s)==='retinoid').id;
 const p=calc({concerns:['comedones','fine'],signs:['comedones'],retinoidExperience:'tolerated'},{schedules:{[id]:{days:[0,1,2,3,4,5,6],instructionConfirmed:true}}});
 assert.equal(kindDates(p,'retinoid').length,30);assert.equal(kindDates(p,'acid').length,0);assert.ok(p.course.deferred.length);
});
test('Подтверждение инструкции не означает уже пройденную ретиноидную адаптацию',()=>{
 const p=calc({concerns:['fine']});const id=p.steps.find(s=>courseKind(s)==='retinoid').id;
 const next=calc({concerns:['fine']},{schedules:{[id]:{days:[0,1,2,3,4,5,6],instructionConfirmed:true}}});assert.deepEqual(kindDates(next,'retinoid'),[0,7,14,18,21,25,28]);
});
test('Заявленная недельная частота личного средства не превращается в ежедневное применение',()=>{
 const product={id:'weekly',name:'Моя сыворотка',category:'serum',zones:['face'],inci:'Aqua, Niacinamide',tolerance:'good',frequency:'weekly'};
 const p=calc({concerns:['oil']},{products:[product]});const id=p.steps.find(s=>s.productId==='weekly').id;assert.equal(p.course.days.filter(d=>d.entries.some(e=>e.id===id)).length,5);
 const ret={...product,inci:'Aqua, Retinol',startDate:'2026-10-26'};const r=calc({concerns:['fine']},{products:[ret]});assert.deepEqual(kindDates(r,'retinoid'),[0,7,14,21,28]);
});
test('Список средств объединяет утро и вечер, но не выдумывает объём покупки',()=>{
 const p=calc({concerns:['fine']});assert.equal(p.course.inventory.filter(i=>i.title.includes('умывания')).length,1);assert.equal(p.course.inventory.find(i=>i.title.includes('умывания')).uses,60);assert.ok(p.course.inventory.some(i=>i.actives.some(a=>a.inci==='Retinol')));assert.ok(p.course.inventory.every(i=>!('milliliters' in i)));
});
test('Будущие дни — план, не фиктивные выполнения; завершённый курс не повторяет раздражающие активы',()=>{
 const p=calc({concerns:['fine']});const d=makeDay(p,shiftDay(start,14));assert.equal(dayStats(d).done,0);assert.equal(aggregate({[d.date]:d},start).markedDays,0);assert.ok(!stepsForDay(p,shiftDay(start,30)).some(s=>courseKind(s)==='retinoid'));
});
test('Дни мытья учитывают ответ пользователя и не копируют ежедневную схему лица',()=>{
 const p=calc({zones:'scalp',hairWashFrequency:'twice'});const washes=p.course.days.filter(d=>d.entries.some(e=>p.steps.find(s=>s.id===e.id).phase==='cleanse'));assert.equal(washes.length,9);assert.ok(p.steps.every(s=>['scalp','hair'].includes(s.zone)));
});
test('В выбранный пользователем день мытья базовые этапы можно отметить, не делая их обязательными каждый день',()=>{
 const p=calc({zones:'scalp'},{courseControls:{washDates:[start]}});const today=stepsForDay(p,start),tomorrow=stepsForDay(p,shiftDay(start,1));assert.ok(today.some(s=>s.phase==='cleanse'&&!s.advisory));assert.ok(tomorrow.filter(s=>s.phase==='cleanse').every(s=>s.advisory));
});
test('Курс и проверки переносимости переживают экспорт, повреждённый курс отклоняется',()=>{
 const p=calc({concerns:['fine']}),s=emptyState();s.answers={...a,concerns:['fine']};s.plans=[{...p,changes:[],createdAt:'2026-10-26T10:00:00Z',effectiveDate:start}];s.settings.courseStart=start;s.settings.courseControls={confirmed:[],reviews:{}};
 assert.deepEqual(importState(exportState(s)),s);const invalid=structuredClone(s);invalid.plans[0].course.days[0].entries[0].id='not-a-step';assert.throws(()=>importState(JSON.stringify(invalid)));
});
test('Пересчёт курса не изменяет сохранённый предыдущий день',()=>{
 const old=calc({concerns:['fine']}),d=makeDay(old,start),snapshot=JSON.stringify(d);const next=calc({concerns:['comedones']});makeDay(next,shiftDay(start,1));assert.equal(JSON.stringify(d),snapshot);
});
test('Лекарственные и исследовательские активы не попадают в автоматический косметический календарь',()=>{
 const p=calc({zones:'scalp',concerns:['hair-loss'],hairLossCause:'aga-confirmed'});assert.ok(p.course.inventory.every(i=>i.actives.every(a=>!['Minoxidil','Melatonin','Finasteride'].includes(a.inci))));
});
test('Разные сочетания задач не создают два раздражающих этапа лица в один день или соседние дни',()=>{
 for(const concerns of [['fine','comedones'],['comedones','fine'],['acne','fine'],['texture','fine'],['fine','pigment'],['dull','comedones']])for(const retinoidExperience of ['new','tolerated']){
  const p=calc({concerns,retinoidExperience});
  const events=p.course.days.flatMap(d=>d.entries.filter(e=>['acid','retinoid','irritating-target'].includes(e.kind)).map(e=>({index:d.index,id:e.id})));
  for(let i=0;i<events.length;i++)for(let j=i+1;j<events.length;j++)assert.ok(Math.abs(events[i].index-events[j].index)>=2,JSON.stringify({concerns,retinoidExperience,events}));
  for(const d of p.course.days)assert.equal(new Set(d.entries.map(e=>e.id)).size,d.entries.length);
 }
});
