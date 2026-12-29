import test from 'node:test';
import assert from 'node:assert/strict';
import {makeDay,toggleCompletion,dayStats} from '../src/calendar.js';
import {canRecordUsage,careStats} from '../src/step-logging.js';
import {eligibleForVibe} from '../src/day-flow.js';
const date='2026-10-26';
const optional={id:'shampoo',title:'Шампунь',period:'pm',zone:'scalp',category:'shampoo',advisory:true,coursePlanned:true,courseConditional:false,days:[],courseAsNeeded:true};
const day=()=>({date,steps:[{...optional}],completed:{shampoo:false},archived:Array.from({length:5},(_,i)=>({id:'old-'+i,completed:true,advisory:false}))});
test('Исторические отметки не создают 100% текущего ухода',()=>{
 const d=day();assert.equal(dayStats(d).percent,100);assert.deepEqual(careStats(d),{done:0,total:0,percent:0});assert.equal(eligibleForVibe(d,date),false);
});
test('Шампунь по потребности можно отметить как фактически использованный',()=>{
 const d=day();assert.ok(canRecordUsage(d.steps[0]));const done=toggleCompletion(d,'shampoo');assert.ok(done.completed.shampoo);assert.deepEqual(careStats(done),{done:1,total:1,percent:100});assert.ok(eligibleForVibe(done,date));assert.equal(d.completed.shampoo,false);
});
test('Отметка использования не подтверждает будущую частоту и не изменяет шаблон',()=>{
 const template={id:'p',steps:[{...optional}]};const done=toggleCompletion(makeDay(template,date),'shampoo');const next=makeDay(template,'2026-10-27');assert.equal(template.steps[0].advisory,true);assert.equal(next.steps[0].advisory,true);assert.ok(done.steps[0].loggedAsUsed);
});
test('Фактическая отметка не пропадает после пересчёта дня',()=>{
 const plan={id:'p',steps:[{...optional}]};const done=toggleCompletion(makeDay(plan,date),'shampoo'),recalculated=makeDay({...plan,id:'new'},date,done);assert.ok(recalculated.completed.shampoo);assert.equal(careStats(recalculated).done,1);assert.equal(recalculated.archived.length,0);
});
test('Отметку фактического использования можно снять',()=>{
 const done=toggleCompletion(day(),'shampoo'),undone=toggleCompletion(done,'shampoo');assert.equal(undone.completed.shampoo,false);assert.equal(undone.steps[0].advisory,true);assert.equal(careStats(undone).done,0);
});
test('Фиксация использования не обходит условие ретиноидной адаптации',()=>{
 const d=day();d.steps[0].courseConditional=true;assert.equal(canRecordUsage(d.steps[0]),false);assert.throws(()=>toggleCompletion(d,'shampoo'));
});
