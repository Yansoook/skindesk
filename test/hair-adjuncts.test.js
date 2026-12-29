import test from 'node:test';
import assert from 'node:assert/strict';
import {calculateProgram} from '../src/engine.js';
import {makeDay,dayStats,stepsForDay} from '../src/calendar.js';
const base={age:'30–39',sex:'unspecified',experience:'advanced',zones:'scalp',concerns:['hair-loss'],behavior:'scalp-balanced',reaction:'good',signs:['none'],current:'hair-basic',preference:'balanced',budget:'medium',pregnancy:'no',redFlag:'none'};
const calc=(a={},schedules={})=>calculateProgram({answers:{...base,...a},schedules});
test('При выпадении есть косметические варианты кофеина и конкретных пептидов без основ',()=>{
 const p=calc({hairEvidencePreference:'peptides'});const shampoo=p.steps.find(s=>s.id==='routine-scalp-cleanse');assert.equal(shampoo.formula.priority[0].inci,'Caffeine');
 const conditioner=p.steps.find(s=>s.id==='routine-scalp-balm-caffeine');assert.ok(conditioner.instruction.includes('прямо предусмотрено'));assert.equal(conditioner.formula.priority[0].inci,'Caffeine');
 const serum=p.steps.find(s=>s.id.startsWith('routine-scalp-adjunct-'));assert.equal(serum.formula.priority[0].inci,'Biotinoyl Tripeptide-1');assert.ok(serum.formula.alternatives.some(i=>i.inci==='Acetyl Tetrapeptide-3'));
 assert.equal(p.activePlan.recommendations[0].primary,null);assert.equal(p.routine.medicalHair.status,'cause-required');assert.deepEqual(p.routine.medicalHair.labelExamples,[]);
 assert.equal(dayStats(makeDay(p,'2026-10-26')).total,0);
});
test('Перхоть сохраняет свой шампунь вместо обязательного наслаивания кофеина',()=>{
 const p=calc({concerns:['hair-loss','dandruff']});assert.equal(p.steps.filter(s=>s.phase==='cleanse').length,1);assert.equal(p.steps.find(s=>s.phase==='cleanse').formula.priority[0].inci,'Piroctone Olamine');
});
test('Реакция, аллергия, возраст и тревожные признаки ограничивают косметические дополнения',()=>{
 for(const a of [{reaction:'burn'},{age:'under18'},{age:'unknown'},{signs:['hair-patches']},{hairLossDuration:'sudden'}]){const p=calc(a);assert.ok(!p.steps.some(s=>s.id.startsWith('routine-scalp-adjunct-')));assert.ok(!p.steps.some(s=>s.formula?.priority.some(i=>i.inci==='Caffeine')));}
 const p=calc({reaction:'allergy',allergies:'Caffeine'});assert.ok(!p.steps.some(s=>s.formula?.priority.some(i=>i.inci==='Caffeine')));
});
test('Косметическая сыворотка не назначается ежедневно автоматически, график учитывает инструкцию',()=>{
 const id=calc({hairEvidencePreference:'peptides'}).steps.find(s=>s.id.startsWith('routine-scalp-adjunct-')).id;
 const p=calc({hairEvidencePreference:'peptides'}, {[id]:{days:[1,4],instructionConfirmed:true,period:'am'}});const step=p.steps.find(s=>s.id===id);assert.equal(step.period,'am');assert.equal(step.advisory,false);assert.ok(!stepsForDay(p,'2026-10-27').some(s=>s.id===id));
});
test('При отсутствии жалобы выпадения кофеин и пептиды не навязываются всем',()=>{
 const p=calc({concerns:['maintain']});assert.ok(!p.steps.some(s=>s.id.startsWith('routine-scalp-adjunct-')));assert.ok(!p.steps.some(s=>s.formula?.priority.some(i=>i.inci==='Caffeine')));
});
test('Старый график бальзама для длины не переносится на новый бальзам для кожи головы',()=>{
 const p=calc({}, {'routine-hair-condition':{days:[1,2,3],instructionConfirmed:true}});
 const balm=p.steps.find(s=>s.id==='routine-scalp-balm-caffeine');assert.equal(balm.zone,'scalp');assert.equal(balm.advisory,true);assert.deepEqual(balm.days,[]);
});
