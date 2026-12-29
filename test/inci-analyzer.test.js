import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeINCI,tokenizeINCI} from '../src/inci-parser.js';
import {inciCatalogue,catalogueStats,normalizeName} from '../src/inci-catalog.js';
import {analyzeProduct,analysisSnapshot} from '../src/product-analysis.js';
import {formulaRules} from '../src/formula-rules.js';
import {emptyState,validateState,exportState,importState,createStore} from '../src/storage.js';
import {analysisResultView} from '../src/inci-view.js';
import {validateInciUpdate} from '../src/inci-update-validation.js';

const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const answers={behavior:'oily',reaction:'good',concerns:['oil','comedones'],signs:['acne'],pregnancy:'no',allergies:''};
const p=(inci,extra={})=>({id:'test-product',name:'Контрольное средство',inci,category:'serum',format:'leave',zones:['face'],frequency:'daily',...extra});
const analyze=(inci,context={},extra={})=>analyzeProduct(p(inci,extra),{answers,...context});
export const voisINCI='aqua, glycerin, niacinamide, hamamelis virginiana (witch hazel) water, arginine, saccharomyces ferment, salicylic acid, alpha-glucan oligosaccharide, saccharomyces ferment lysate filtrate, acrylates/c10-30 alkyl acrylate crosspolymer, sesame amino acids, zinc pca, ethylhexylglycerin, caprylhydroxamic acid, fragrance, lactobionic acid, glyceryl caprylate, camellia sinensis leaf extract, inulin, melaleuca alternifolia (tea tree) leaf oil';

test('Каталог не содержит контекстные строки и разные формы имеют разные записи',()=>{
 assert.ok(catalogueStats.ingredients>=350);assert.equal(catalogueStats.importedUnique,72);
 assert.equal(new Set(inciCatalogue.map(i=>normalizeName(i.inci))).size,inciCatalogue.length);
 assert.equal(new Set(inciCatalogue.map(i=>i.id)).size,inciCatalogue.length);
 assert.ok(inciCatalogue.every(i=>!/[а-яё]/i.test(i.inci)&&i.expertReview==='not-performed'));
 for(const names of [['Hyaluronic Acid','Sodium Hyaluronate'],['Alcohol','Alcohol Denat.'],['Arbutin','Alpha-Arbutin'],['Ceramide NP','Ceramide AP'],['Tocopherol','Tocopheryl Acetate'],['Saccharomyces Ferment','Saccharomyces Ferment Lysate Filtrate']])assert.equal(analyzeINCI(names.join(', ')).known.length,2,names.join('/'));
});
test('Порядок, повторы и двуязычные синонимы сохраняются',()=>{
 const a=analyzeINCI('INCI: Aqua (Water); glycerin\nNicotinamide, Aqua');
 assert.equal(a.tokens.length,4);assert.equal(a.matches.length,4);assert.equal(a.known.length,3);assert.equal(a.complete,true);assert.deepEqual(a.matches.map(m=>m.status),['synonym','exact','synonym','exact']);
});
test('1,2-Hexanediol не делится на два компонента',()=>assert.deepEqual(tokenizeINCI('Aqua, 1,2-Hexanediol; Glycerin'),['Aqua','1,2-Hexanediol','Glycerin']));
test('BHA не принимается автоматически за салициловую кислоту',()=>{const a=analyzeINCI('BHA');assert.equal(a.known.length,0);assert.equal(a.matches[0].status,'ambiguous');assert.equal(a.matches[0].candidates.length,2);});
test('Опечатки дают только кандидата, не свойства',()=>{for(const input of ['Niacinarnide','Retino1','Giycerin','Niacinamde']){const a=analyzeINCI(input);assert.equal(a.matches[0].status,'probable');assert.equal(a.known.length,0);assert.equal(a.complete,false);}});
test('Похожие вещества не сливаются',()=>{const a=analyzeINCI('Sodium Lauryl Sulfate, Sodium Laureth Sulfate, Cetyl Alcohol, Cetearyl Alcohol');assert.equal(a.known.length,4);assert.equal(a.complete,true);});
test('Неизвестные фрагменты не теряются',()=>{const a=analyzeINCI('Aqua, MagicNewComplex, ???, Glycerin, MagicNewComplex');assert.deepEqual(a.unknown,['MagicNewComplex','???','MagicNewComplex']);assert.equal(a.matches[2].status,'unclassifiable');assert.equal(a.recognition.total,5);assert.equal(a.recognition.resolved,2);});
test('Обрезанный состав и явная неполнота не считаются полным анализом',()=>{assert.equal(analyzeINCI('Aqua, Glycerin…').complete,false);assert.equal(analyzeINCI('Aqua (Water').explicitIncomplete,true);assert.equal(analyze('Aqua, Glycerin',{}, {incomplete:true}).assessment.category,'insufficient');});
test('Пустой и длинный составы обрабатываются без потерь',()=>{assert.equal(analyze('').analysis.complete,false);const a=analyzeINCI(Array(600).fill('Aqua').join(', '));assert.equal(a.matches.length,600);assert.equal(a.recognition.resolved,600);});
test('VOIS: все 20 названий распознаны, ферменты различаются, pH неизвестен',()=>{
 const r=analyze(voisINCI);assert.equal(r.analysis.tokens.length,20);assert.equal(r.analysis.matches.length,20);assert.equal(r.analysis.unknown.length,0);assert.equal(r.analysis.known.length,20);assert.equal(r.analysis.reviewed,false);assert.ok(r.contextMissing.includes('pH готового средства неизвестен.'));assert.ok(r.combinations.some(c=>c.id==='multiple-acids'));assert.ok(!r.combinations.some(c=>c.kind==='incompatible'));
});
const examples=[
 ['увлажняющая сыворотка','Aqua, Glycerin, Sodium Hyaluronate, Pentylene Glycol, Phenoxyethanol'],
 ['ниацинамид','Aqua, Niacinamide, Zinc PCA, Hydroxyethylcellulose'],
 ['витамин C','Aqua, Ascorbic Acid, Tocopherol, Ferulic Acid'],
 ['ретиноид','Aqua, Retinol, Squalane, Cetearyl Alcohol'],
 ['кислоты','Aqua, Glycolic Acid, Salicylic Acid, Arginine'],
 ['крем','Aqua, Glycerin, Ceramide NP, Cholesterol, Cetearyl Alcohol, Dimethicone'],
 ['умывание','Aqua, Sodium Laureth Sulfate, Cocamidopropyl Betaine, Sodium Chloride'],
 ['SPF','Aqua, Ethylhexyl Triazone, Diethylamino Hydroxybenzoyl Hexyl Benzoate, Bis-Ethylhexyloxyphenol Methoxyphenyl Triazine'],
 ['эфирные масла','Aqua, Lavandula Angustifolia Oil, Citrus Aurantium Bergamia Peel Oil'],
 ['отдушки','Aqua, Parfum, Limonene, Linalool, Citral, Geraniol'],
 ['экстракты','Aqua, Centella Asiatica Extract, Panax Ginseng Root Extract, Glycyrrhiza Glabra Root Extract, Tremella Fuciformis Sporocarp Extract']
];
for(const [name,inci] of examples)test('Контрольный состав: '+name,()=>{const r=analyze(inci);assert.equal(r.analysis.complete,true);assert.equal(r.analysis.tokens.length,r.analysis.matches.length);assert.notEqual(r.assessment.title,'Абсолютно безопасен');});
test('Чувствительность, частота, формат и зона влияют на предупреждения',()=>{
 const ctx={answers:{...answers,reaction:'burn',behavior:'dry'}};
 const a=analyze('Aqua, Retinol, Glycolic Acid',ctx),b=analyze('Aqua, Retinol, Glycolic Acid',ctx,{format:'rinse',category:'cleanser'});
 assert.ok(a.findings.some(f=>f.code==='daily-active'));assert.ok(!b.findings.some(f=>f.code==='daily-active'));assert.equal(b.context.rinseOff,true);
 assert.ok(analyze('Aqua, Retinol',ctx,{zones:['eyes']}).findings.some(f=>f.code==='eye-zone'));
});
test('Ниацинамид + C не создаёт запрет, кислоты + ретиноид — лишь условная нагрузка формулы',()=>{
 const r=analyze('Niacinamide, Ascorbic Acid, Retinol, Glycolic Acid');assert.ok(r.combinations.some(c=>c.id==='niacinamide-c'&&c.kind==='context'));assert.ok(r.combinations.some(c=>c.id==='retinoid-acid'&&c.kind==='caution'&&c.scope==='single-formula'));assert.ok(formulaRules.every(r=>r.kind!=='blocked'));
});
test('Спирты, силиконы и консерванты не получают общего запрета',()=>{
 const r=analyze('Aqua, Cetearyl Alcohol, Dimethicone, Methylparaben, Glyceryl Stearate');assert.equal(r.findings.length,0);assert.ok(!r.analysis.known.find(i=>i.inci==='Cetearyl Alcohol').description.includes('этанолом вреден'));
});
test('Аллергия сопоставляется с синонимом и с неизвестным точным фрагментом',()=>{
 assert.ok(analyze('Aqua, Fragrance',{answers:{...answers,allergies:'Parfum'}}).findings.some(f=>f.code==='personal-allergy'));
 assert.ok(analyze('Aqua, SecretAllergen',{answers:{...answers,allergies:'SecretAllergen'}}).findings.some(f=>f.code==='personal-allergy'));
 const r=analyze('Aqua, Parfum, Limonene');assert.ok(r.findings.some(f=>f.code==='fragrance-mixture'));assert.ok(r.findings.some(f=>f.code==='sensitizers'));assert.ok(!r.findings.some(f=>f.code==='personal-allergy'));
});
test('Беременность, личная реакция и отсутствие профиля учитываются отдельно',()=>{
 assert.equal(analyze('Retinol',{answers:{...answers,pregnancy:'yes'}}).assessment.category,'caution');
 assert.equal(analyze('Aqua, Glycerin',{}, {tolerance:'bad'}).assessment.category,'caution');
 assert.ok(analyze('Aqua, Glycerin',{answers:null}).contextMissing.some(s=>s.includes('анкеты')));
});
test('Пересечения с реальным уходом и с планом разделяются',()=>{
 const r=analyze('Aqua, Retinol',{products:[p('Retinol',{id:'other',name:'Другой ретинол'}),p('Glycolic Acid',{id:'acid',name:'Кислота'})],plan:{steps:[{formula:{priority:[{inci:'Retinol'}]}}]}});
 assert.equal(r.duplicates.length,1);assert.ok(r.findings.some(f=>f.scope==='routine'));assert.deepEqual(r.plannedDuplicates,['Retinol']);
});
test('Неизвестные вещества снижают полноту, а 100% названий не подтверждают безопасность',()=>{
 assert.equal(analyze('Aqua, UnknownThing').assessment.category,'insufficient');const r=analyze('Aqua, Glycerin');assert.equal(r.analysis.recognition.percent,100);assert.match(r.dimensions.confidence,/предварительная/);assert.equal(r.analysis.concentrationsKnown,false);
});
test('Контекст не сохраняет ложные вычисленные концентрации и SPF',()=>{const r=analyze('Aqua, Zinc Oxide',{}, {pH:5.5,concentrations:'Zinc Oxide 10%'});assert.ok(r.findings.some(f=>f.code==='declared-ph'));assert.ok(r.findings.some(f=>f.code==='spf-unknown'));assert.equal(r.analysis.concentrationsKnown,false);});
test('Архив анализов проходит экспорт/импорт и не хранит анкету',()=>{
 const r=analyze(voisINCI),snap=analysisSnapshot(r,{id:'snap-1',at:'2026-10-27T10:00:00Z'}),state=emptyState();state.settings.inciAnalyses=[snap];
 assert.deepEqual(importState(exportState(state)).settings.inciAnalyses,[snap]);assert.equal('answers' in snap,false);assert.equal('allergies' in snap,false);
 const map=new Map(),store=createStore({getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)});store.load();assert.equal(store.save(state),true);assert.deepEqual(store.load().settings.inciAnalyses,[snap]);
});
test('Повреждённая история анализов отклоняется без изменения прежней схемы',()=>{const state=emptyState();assert.doesNotThrow(()=>validateState(state));state.settings.inciAnalyses=[{id:'bad'}];assert.throws(()=>validateState(state),/анализ/);});
test('Результат экранирует исходные названия, неизвестные значения и заголовки',()=>{const r=analyze('Aqua, <img src=x onerror=alert(1)>',{}, {name:'<script>alert(1)</script>'});const html=analysisResultView(r,{esc,button:()=>''});assert.ok(!html.includes('<img src=x'));assert.ok(!html.includes('<script>'));assert.ok(html.includes('&lt;img'));assert.ok(html.includes('Не удалось распознать'));});
test('Обновления требуют источник и не перезаписывают существующие записи',()=>{
 const row={id:'new-ingredient-test',inci:'Test Ingredient',name:'Тестовое сырьё',group:'humectant',functions:['Тест'],aliases:[],status:'imported-unverified',sourceTitle:'Источник',sourceUrl:'https://example.org/source',receivedAt:'2026-10-27',reviewedAt:null};
 const batch={schemaVersion:1,version:'test-v1',ingredients:[row]};assert.equal(validateInciUpdate(batch,inciCatalogue),batch);
 assert.throws(()=>validateInciUpdate({...batch,ingredients:[{...row,inci:'Aqua'}]},inciCatalogue),/перезаписать/);
 assert.throws(()=>validateInciUpdate({...batch,ingredients:[{...row,status:'reviewed'}]},inciCatalogue),/Неко/);
 assert.throws(()=>validateInciUpdate({...batch,ingredients:[{...row,sourceUrl:''}]},inciCatalogue),/Неко/);
});
