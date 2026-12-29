import test from 'node:test';
import assert from 'node:assert/strict';
import {questions,questionFor,validateAnswers,scopedAnswers} from '../src/questions.js';
import {calculateProgram} from '../src/engine.js';
import {analyzeINCI} from '../src/compatibility.js';
import {ingredients} from '../src/knowledge.js';
import {concerns} from '../src/questions.js';
const a={age:'30–39',sex:'unspecified',experience:'advanced',zones:'scalp',concerns:['maintain'],behavior:'scalp-balanced',reaction:'good',signs:['none'],current:'hair-basic',preference:'balanced',budget:'medium',pregnancy:'no',redFlag:'none'};
const calc=changes=>calculateProgram({answers:{...a,...changes}});
test('Только волосы: три вопроса заменяются, реакция на косметику сохраняется',()=>{
 const q=questions.map(q=>questionFor(q,a));
 assert.equal(q.length,10);assert.ok(q[5].title.includes('кожа головы'));assert.ok(q[7].title.includes('волосах'));assert.ok(q[8].title.includes('волос'));
 assert.equal(q[6].title,'Как кожа реагирует на косметику?');
 assert.ok(!q[5].options.some(o=>o.label.includes('лба')));assert.ok(!q[7].options.some(o=>o.value==='acne'));assert.ok(!q[8].options.some(o=>o.label.includes('морщин')));
 assert.deepEqual(validateAnswers(a),[]);
 const face=questions.map(q=>questionFor(q,{zones:'face'}));assert.ok(face[7].options.some(o=>o.value==='acne'));
});
test('Ответы о коже головы меняют программу, сохраняя отдельность от лица',()=>{
 const p=calc({signs:['scalp-flakes'],behavior:'scalp-fast-oil'});
 assert.equal(p.status,'ready');assert.ok(p.steps.every(s=>['hair','scalp'].includes(s.zone)));
 assert.ok(p.activePlan.recommendations.some(r=>r.goal==='dandruff'&&r.primary?.id==='piroctone'));
 assert.equal(p.profile.skinType,'Кожа головы и волосы');assert.ok(!p.profile.goals.some(g=>g.id==='comfort'));
});
test('Старая лицевая анкета в режиме волос не определяет тип лица и его задачи',()=>{
 const p=calc({behavior:'combination',signs:['acne','comedones'],current:'spf'});
 assert.equal(p.profile.skinType,'Кожа головы и волосы');assert.ok(!p.profile.goals.some(g=>['acne','comedones'].includes(g.id)));
 assert.equal(scopedAnswers({...a,behavior:'dry'}).behavior,'unknown');
});
test('Ломкость не приравнивается к выпадению; очаги требуют оценки причины',()=>{
 const broken=calc({signs:['hair-breaking'],hairDamage:'color'});
 assert.ok(broken.activePlan.recommendations.some(r=>r.goal==='hair-damage'));assert.equal(broken.routine.medicalHair,null);
 const patches=calc({signs:['hair-patches']});assert.equal(patches.routine.medicalHair.status,'assessment-required');
 const sudden=calc({concerns:['hair-loss'],hairLossDuration:'sudden'});assert.equal(sudden.routine.medicalHair.status,'assessment-required');
});
test('Все зоны: основа, увлажнители, силиконы и масла исключены из всех вариантов',()=>{
 const banned=new Set(['water','glycerin','hyaluronate','betaine','panthenol','ectoin','ceramide','cholesterol','fatty-acid','squalane','dimethicone','petrolatum','shea','lecithin','phospholipids','silica','amino-acids','urea']);
 for(const c of Object.values(concerns).flat()){
  const p=calc({zones:'full',behavior:'balanced',current:'basic',concerns:[c.value],signs:['none']});
  for(const r of p.activePlan.recommendations)for(const choice of [r.primary,...r.alternatives,...r.additional].filter(Boolean))for(const i of choice.ingredients){assert.ok(!banned.has(i.id),i.id);assert.ok(!['base','humectant','surfactant','essential-oil','hair-conditioning'].includes(i.group),i.id);}
  for(const s of p.steps)for(const i of [...(s.formula?.priority||[]),...(s.formula?.support||[])]){
   if(i.inci==='SPF / UVA / UVB')continue;
   const known=analyzeINCI(i.inci,ingredients).known;assert.ok(known.length,i.inci);assert.ok(known.every(i=>!banned.has(i.id)),i.inci);
  }
 }
});
test('Запрет рекомендаций не удаляет ингредиенты из анализа личного состава',()=>{
 const result=analyzeINCI('Aqua, Dimethicone, Glycerin, Squalane');assert.equal(result.known.length,4);assert.equal(result.unknown.length,0);
});
