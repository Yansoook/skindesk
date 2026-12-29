import test from 'node:test';
import assert from 'node:assert/strict';
import {calculateProgram} from '../src/engine.js';
import {makeDay} from '../src/calendar.js';
import {renderActivePlan,renderStepList} from '../src/active-view.js';
const answers={age:'30–39',sex:'unspecified',experience:'advanced',zones:'full',concerns:['fine','hair-loss'],behavior:'balanced',reaction:'good',signs:['none'],current:'basic',preference:'detail',budget:'medium',pregnancy:'no',redFlag:'none',hairPattern:'pattern'};
const helpers={esc:s=>String(s??''),icon:()=>'',button:s=>s};
test('Программа показывает продукты и активы, не раскрывая источники в любом режиме',()=>{
 const p=calculateProgram({answers}),day=makeDay(p,'2026-10-26');
 assert.ok(p.routine.sources.length);assert.ok(p.routine.hairStrategy); // Данные алгоритма сохранены.
 for(const professional of [false,true]){
  const html=renderActivePlan(p,helpers)+renderStepList(day,'am',{...helpers,professional})+renderStepList(day,'pm',{...helpers,professional});
  assert.ok(html.includes('Retinol'));assert.ok(html.includes('Adenosine'));assert.ok(html.includes('Как использовать'));
  for(const unwanted of ['Вся база активов','Основание:','pubmed','Сохранить исходный справочник','Что говорит справочник','Почему выбран такой комплекс','метаанализ','Клинические данные','Концентрация и pH','sourceClaims'])assert.ok(!html.includes(unwanted),unwanted);
 }
});
