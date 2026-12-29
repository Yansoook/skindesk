import test from 'node:test';
import assert from 'node:assert/strict';
import {calculateProgram} from '../src/engine.js';
import {hairEvidence,hairSources} from '../src/hair-evidence.js';
import {ingredients} from '../src/knowledge.js';
import {analyzeINCI} from '../src/compatibility.js';
import {routineQuestionExtras} from '../src/routine-forms.js';
import {makeDay} from '../src/calendar.js';
import {renderStepList} from '../src/active-view.js';
const base={age:'30–39',sex:'unspecified',experience:'advanced',zones:'scalp',concerns:['hair-loss'],behavior:'scalp-balanced',reaction:'good',signs:['none'],current:'hair-basic',preference:'balanced',budget:'medium',pregnancy:'no',redFlag:'none'};
const calc=(a={},extra={})=>calculateProgram({answers:{...base,...a},...extra});
const serum=p=>p.steps.find(s=>s.id.startsWith('routine-scalp-adjunct-'));
test('База разделяет клинические, симптоматические и предварительные данные и связывает каждую запись с источником',()=>{
 assert.ok(hairEvidence.length>=30);assert.equal(new Set(hairEvidence.map(i=>i.id)).size,hairEvidence.length);
 for(const i of hairEvidence){assert.ok(i.indication&&i.route&&i.note&&i.sourceIds.length,i.id);assert.ok(i.sourceIds.every(id=>hairSources.some(s=>s.id===id)),i.id);}
 assert.equal(hairEvidence.find(i=>i.id==='minoxidil').level,'clinical');assert.equal(hairEvidence.find(i=>i.id==='adenosine').level,'limited');assert.equal(hairEvidence.find(i=>i.id==='peptide-biotin').level,'preliminary');assert.equal(hairEvidence.find(i=>i.id==='melatonin').level,'research');
});
test('Неуточнённое выпадение, поредение и выбор пептидов дают разные несмываемые активы',()=>{
 assert.equal(serum(calc()).formula.priority[0].inci,'Caffeine');
 const p=calc({hairPattern:'pattern'});assert.equal(serum(p).formula.priority[0].inci,'Adenosine');assert.equal(p.routine.medicalHair.status,'cause-required');
 const peptides=calc({hairEvidencePreference:'peptides'});assert.equal(serum(peptides).formula.priority[0].inci,'Biotinoyl Tripeptide-1');assert.ok(serum(peptides).formula.alternatives.some(i=>i.inci==='Copper Tripeptide-1'));
 assert.ok(!calc().activePlan.recommendations[0].additional.some(c=>c.ingredients.some(i=>i.group==='peptide')));
 assert.equal(calc({hairLossCause:'telogen-confirmed'}).activePlan.recommendations[0].additional.length,0);
});
test('Формат влияет на этапы, а не на объявление вещества доказанным',()=>{
 const wash=calc({hairCareFormat:'wash'});assert.equal(serum(wash),undefined);assert.ok(wash.steps.find(s=>s.id==='routine-scalp-cleanse').formula.priority.some(i=>i.inci==='Caffeine'));
 const leave=calc({hairCareFormat:'leaveon',hairPattern:'pattern'});assert.equal(serum(leave).formula.priority[0].inci,'Adenosine');assert.ok(!leave.steps.find(s=>s.id==='routine-scalp-cleanse').formula.priority.some(i=>i.inci==='Caffeine'));assert.ok(!leave.steps.some(s=>s.id==='routine-scalp-balm-caffeine'));
});
test('Подтверждённая АГА выбирает клиническое направление по контексту, а не только косметику',()=>{
 const male=calc({hairLossCause:'aga-confirmed',sex:'male'}),female=calc({hairLossCause:'aga-confirmed',sex:'female'});
 assert.ok(male.routine.medicalHair.options.some(i=>i.id==='finasteride'));assert.ok(!male.routine.medicalHair.options.some(i=>i.id==='spironolactone'));
 assert.ok(female.routine.medicalHair.options.some(i=>i.id==='spironolactone'));assert.ok(!female.routine.medicalHair.options.some(i=>i.id==='finasteride'));
 assert.equal(serum(male).formula.priority[0].inci,'Adenosine');assert.ok(male.steps.every(s=>s.category!=='medicine'));
 const unknown=calc({sex:'male'});assert.equal(unknown.routine.medicalHair.options.length,0);
});
test('Ограниченная и тяжёлая очаговая алопеция не получают одинаковый комплекс',()=>{
 const small=calc({hairLossCause:'aa-confirmed',hairExtent:'limited',hairPattern:'patches'}),large=calc({hairLossCause:'aa-confirmed',hairExtent:'extensive'});
 assert.deepEqual(small.routine.medicalHair.options.map(i=>i.id),['triamcinolone']);assert.ok(large.routine.medicalHair.options.some(i=>i.id==='baricitinib'));assert.equal(serum(large),undefined);
 assert.equal(calc({hairLossCause:'aa-confirmed'}).routine.medicalHair.options.length,0);
});
test('Телогеновое выпадение, рубцовая алопеция, натяжение и ломкость имеют свои причины пересмотра',()=>{
 for(const cause of ['telogen-confirmed','traction-confirmed','scarring-confirmed']){const p=calc({hairLossCause:cause});assert.equal(serum(p),undefined);assert.ok(!p.routine.medicalHair.options.some(i=>i.id==='minoxidil'));}
 const broken=calc({hairPattern:'breakage'});assert.equal(broken.routine.hairStrategy.branch,'breakage');assert.equal(serum(broken),undefined);
 const trigger=calc({hairTrigger:'postpartum'});assert.equal(trigger.routine.hairStrategy.branch,'unknown');assert.equal(trigger.routine.medicalHair.options.length,0);
});
test('Себорейный дерматит и дефицит дают отдельные целевые клинические направления',()=>{
 const sd=calc({scalpDiagnosis:'seborrheic',concerns:['hair-loss','dandruff']});assert.ok(sd.routine.medicalHair.options.some(i=>i.id==='ciclopirox'));assert.ok(sd.routine.medicalHair.options.some(i=>i.id==='ketoconazole'));
 const deficient=calc({hairDeficiency:'iron',hairLossCause:'telogen-confirmed'});assert.deepEqual(deficient.routine.medicalHair.options.map(i=>i.id),['iron']);assert.equal(calc({hairDeficiency:'none'}).routine.medicalHair.options.length,0);
});
test('Исследовательские активы не выбираются автоматически, в том числе в подробном режиме',()=>{
 for(const preference of ['minimal','balanced','extended','detail']){const p=calc({preference,hairPattern:'pattern'});for(const step of p.steps)assert.ok(!step.formula?.priority.some(i=>['Melatonin','Procyanidin B2'].includes(i.inci)));}
});
test('Репродуктивные ограничения и аллергия не обходятся новым каталогом',()=>{
 for(const pregnancy of ['yes','planning','unknown','breastfeeding']){const p=calc({pregnancy,hairLossCause:'aga-confirmed'});assert.equal(p.routine.medicalHair.options.length,0);assert.equal(serum(p),undefined);assert.deepEqual(p.routine.medicalHair.labelExamples,[]);}
 const allergic=calc({allergies:'Minoxidil',hairLossCause:'aga-confirmed'});assert.ok(!allergic.routine.medicalHair.options.some(i=>i.inci==='Minoxidil'));assert.ok(!allergic.routine.medicalHair.priority.includes('миноксидил'));assert.deepEqual(allergic.routine.medicalHair.labelExamples,[]);
});
test('Новые поля встроены в анкету, а новые ингредиенты распознаются локально',()=>{
 const html=routineQuestionExtras({key:'concerns'},base,{esc:s=>s});for(const field of ['hairPattern','hairTrigger','hairDeficiency','hairCareFormat','hairEvidencePreference'])assert.ok(html.includes('name="'+field+'"'));
 const names=['Melatonin','Procyanidin B2','Ciclopirox','Spironolactone','Baricitinib'];assert.equal(analyzeINCI(names.join(', '),ingredients).known.length,names.length);
});
test('Основания сохраняются внутри снимка, интерфейс показывает выбранное средство',()=>{
 const p=calc({hairPattern:'pattern'}),day=makeDay(p,'2026-10-26');assert.equal(day.routine.hairStrategy.preferredSerum,'adenosine');
 const html=renderStepList(day,'pm',{esc:s=>String(s??''),icon:()=>'',button:s=>s});assert.ok(html.includes('Adenosine'));assert.ok(html.includes('Как использовать'));assert.ok(!html.includes('Вся база активов'));assert.ok(!html.includes('Ограниченные клинические данные'));
});
test('Старые уточнения о волосах не создают программу волос после выбора только лица',()=>{
 const p=calc({zones:'face',concerns:['maintain'],behavior:'balanced',current:'basic',hairPattern:'patches',hairLossCause:'aga-confirmed'});assert.equal(p.routine.medicalHair,null);assert.equal(p.routine.hairStrategy,null);
});
test('Сообщённая плохая переносимость аденозина меняет актив и объяснение, а не только название',()=>{
 const products=[{id:'bad-adeno',name:'Моя сыворотка',inci:'Aqua, Adenosine',zones:['scalp'],category:'serum',frequency:'daily',tolerance:'bad'}];
 const p=calc({hairPattern:'pattern'},{products});assert.equal(serum(p).formula.priority[0].inci,'Caffeine');assert.equal(p.routine.hairStrategy.preferredSerum,'caffeine');assert.ok(!serum(p).formula.explanation.includes('выделен Adenosine'));
});
