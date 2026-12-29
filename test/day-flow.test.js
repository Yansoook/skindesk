import test from 'node:test';
import assert from 'node:assert/strict';
import {eligibleForVibe,rewardDay,vibeCount} from '../src/day-flow.js';
import {emptyState,exportState,importState} from '../src/storage.js';
const today='2026-10-26';
const day=(extra={})=>({date:today,steps:[{id:'am',title:'Очищение',period:'am',advisory:false},{id:'pm',title:'Крем',period:'pm',advisory:false}],completed:{am:true,pm:true},...extra});
test('Вайб начисляется за выполненные утро и вечер, а не за один из них',()=>{
 assert.ok(eligibleForVibe(day(),today));assert.ok(!eligibleForVibe(day({completed:{am:true,pm:false}}),today));assert.ok(!eligibleForVibe(day({completed:{am:false,pm:true}}),today));
});
test('Просмотр будущего дня и пустой план не приносят награду',()=>{
 assert.equal(rewardDay({},day({date:'2026-10-27'}),today).gained,false);assert.equal(rewardDay({},day({steps:[]}),today).gained,false);assert.equal(rewardDay({},null,today).gained,false);
});
test('Один день приносит один вайб независимо от повторных переходов и смены программы',()=>{
 const first=rewardDay({},day(),today);assert.equal(first.total,1);assert.equal(first.gained,true);
 const repeat=rewardDay(first.settings,day(),today);assert.equal(repeat.total,1);assert.equal(repeat.gained,false);
 const changed=rewardDay(first.settings,day({planId:'new-plan'}),today);assert.equal(changed.gained,false);
 assert.deepEqual(rewardDay(first.settings,day({completed:{am:false,pm:true}}),today).settings,first.settings);
});
test('Необязательные ещё не начатые средства не требуют фиктивного выполнения ради награды',()=>{
 const d=day();d.steps.push({id:'new-active',advisory:true});assert.ok(eligibleForVibe(d,today));
 const only=day({steps:[{id:'planned',advisory:true}],archived:[{id:'old',completed:true}]});assert.ok(!eligibleForVibe(only,today));
});
test('Награды и фактические отметки переживают экспорт и импорт',()=>{
 const state=emptyState();state.days[today]=day();state.settings=rewardDay(state.settings,state.days[today],today).settings;
 const restored=importState(exportState(state));assert.equal(vibeCount(restored.settings,today),1);assert.equal(rewardDay(restored.settings,restored.days[today],today).gained,false);
});
test('Дубликаты или некорректные даты наград отклоняются при импорте',()=>{
 const s=emptyState();s.settings.vibeDays=[today,today];assert.throws(()=>importState(JSON.stringify(s)));s.settings.vibeDays=['2026-02-30'];assert.throws(()=>importState(JSON.stringify(s)));
});
test('Будущие даты наград из внешних данных не увеличивают сегодняшний счёт',()=>{
 assert.equal(vibeCount({vibeDays:[today,'2026-10-27']},today),1);
});
