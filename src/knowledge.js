// Расширяемая локальная база. Свойства ингредиента не доказывают эффект формулы.
// Проверка медицинским редактором НЕ проводилась: ни одна запись не выдаётся за клинически проверенную.
import {referenceSpecs} from './knowledge-reference.js';
import {handbook} from './references/handbook.js';
import {routineIngredientSpecs,routineSources} from './routine-knowledge.js';
import {hairIngredientSpecs,hairEvidence,hairSources} from './hair-evidence.js';
export {handbook};
export const KNOWLEDGE_VERSION='2026.10-reference.4';
const entry=(id,name,inci,aliases,group,functions,goals,risk='low',extra={})=>({id,name,inci,aliases,group,functions,goals,risk,zones:['face','body'],restrictions:[],reactions:['Возможна индивидуальная реакция'],tolerance:'Переносимость готовой формулы неизвестна',conditions:'Учитывать инструкцию готового средства',evidence:'Справочное описание; клиническая проверка записи не проведена',status:'unreviewed',sources:[],reviewedAt:null,version:1,concentration:null,pH:null,stability:null,solubility:null,...extra});
const baseIngredients=[
 entry('water','Вода','Aqua',['Water','Вода'],'base',['Основа формулы'],[]),
 entry('glycerin','Глицерин','Glycerin',['Глицерин'],'humectant',['Удержание влаги'],['dry','tight','eye-dry']),
 entry('hyaluronate','Гиалуронаты','Sodium Hyaluronate',['Hyaluronic Acid','Hydrolyzed Hyaluronic Acid','Гиалуроновая кислота'],'humectant',['Увлажнение'],['dry','tight']),
 entry('urea','Мочевина','Urea',['Мочевина'],'humectant',['Увлажнение; действие зависит от концентрации'],['dry'],'moderate',{restrictions:['На раздражённой коже возможно жжение; концентрация неизвестна']}),
 entry('betaine','Бетаин','Betaine',['Бетаин'],'humectant',['Увлажнение'],['dry','tight']),
 entry('panthenol','Пантенол','Panthenol',['D-Panthenol','Пантенол'],'barrier',['Поддержка увлажнения'],['dry','tight','red']),
 entry('ectoin','Эктоин','Ectoin',['Эктоин'],'humectant',['Поддержка увлажнения'],['dry','tight']),
 entry('sorbitol','Сорбитол','Sorbitol',['Сорбитол'],'humectant',['Увлажнение'],['dry']),
 entry('ceramide','Церамиды','Ceramide NP',['Ceramide AP','Ceramide EOP','Ceramide NS','Церамиды'],'barrier',['Поддержка защитного барьера'],['dry','tight']),
 entry('cholesterol','Холестерин','Cholesterol',['Холестерин'],'barrier',['Липидный компонент'],['dry']),
 entry('fatty-acid','Жирные кислоты','Linoleic Acid',['Stearic Acid','Palmitic Acid'],'barrier',['Смягчение; функция зависит от формулы'],['dry']),
 entry('squalane','Сквалан','Squalane',['Сквалан'],'barrier',['Смягчение'],['dry','tight']),
 entry('dimethicone','Диметикон','Dimethicone',['Диметикон'],'barrier',['Защитная плёнка; смягчение'],['dry','tight']),
 entry('petrolatum','Петролатум','Petrolatum',['Вазелин','Петролатум'],'barrier',['Окклюзия'],['dry']),
 entry('oat','Коллоидная овсянка','Avena Sativa Kernel Flour',['Colloidal Oatmeal','Коллоидная овсянка'],'barrier',['Поддержка комфорта кожи'],['dry','red']),
 entry('niacinamide','Ниацинамид','Niacinamide',['Nicotinamide','Ниацинамид'],'target',['Поддержка барьера и ровного тона'],['oil','brownmarks','pigment','fine']),
 entry('zinc','Цинк PCA','Zinc PCA',['Цинк PCA'],'target',['Кондиционирование кожи'],['oil']),
 entry('salicylic','Салициловая кислота','Salicylic Acid',['BHA','Салициловая кислота'],'acid',['Отшелушивание'],['comedones','oil'],'high'),
 entry('glycolic','Гликолевая кислота','Glycolic Acid',['Гликолевая кислота'],'acid',['Отшелушивание'],['texture','dull'],'high'),
 entry('lactic','Молочная кислота','Lactic Acid',['Молочная кислота'],'acid',['Функция зависит от концентрации и pH'],['texture','dull'],'high'),
 entry('mandelic','Миндальная кислота','Mandelic Acid',['Миндальная кислота'],'acid',['Отшелушивание'],['texture'],'high'),
 entry('gluconolactone','Глюконолактон','Gluconolactone',['PHA','Глюконолактон'],'acid',['Кондиционирование и отшелушивание'],['texture'],'moderate'),
 entry('lactobionic','Лактобионовая кислота','Lactobionic Acid',['Лактобионовая кислота'],'acid',['Отшелушивание'],['texture'],'moderate'),
 entry('azelaic','Азелаиновая кислота','Azelaic Acid',['Азелаиновая кислота'],'target',['Действие зависит от формы и статуса средства'],['acne','brownmarks'],'moderate',{restrictions:['Лекарственную форму не назначать автоматически']}),
 entry('bpo','Бензоилпероксид','Benzoyl Peroxide',['Бензоилпероксид'],'medicine',['Лекарственный компонент'],['acne'],'high',{medical:true}),
 entry('adapalene','Адапален','Adapalene',['Адапален'],'retinoid',['Лекарственный ретиноид'],['acne'],'high',{medical:true}),
 entry('retinol','Ретинол','Retinol',['Ретинол'],'retinoid',['Действие зависит от формы и концентрации'],['fine','texture','comedones'],'high',{restrictions:['Не вводить при беременности, планировании и неизвестном статусе']}),
 entry('ascorbic','Аскорбиновая кислота (витамин C)','Ascorbic Acid',['Аскорбиновая кислота','Витамин C'],'antioxidant',['Антиоксидант; производные не равноценны'],['pigment','dull'],'moderate'),
 entry('tocopherol','Витамин E','Tocopherol',['Tocopheryl Acetate','Витамин E'],'antioxidant',['Антиоксидантная функция'],['dull']),
 entry('ferulic','Феруловая кислота','Ferulic Acid',['Феруловая кислота'],'antioxidant',['Антиоксидантная функция'],['dull'],'moderate'),
 entry('tranexamic','Транексамовая кислота','Tranexamic Acid',['Транексамовая кислота'],'target',['Направление коррекции неоднородного тона'],['pigment','brownmarks'],'moderate'),
 entry('kojic','Койевая кислота','Kojic Acid',['Койевая кислота'],'target',['Направление коррекции неоднородного тона'],['pigment'],'moderate'),
 entry('arbutin','Арбутин','Arbutin',['Alpha-Arbutin','Арбутин'],'target',['Направление коррекции неоднородного тона'],['pigment'],'moderate'),
 entry('thiamidol','Тиамидол','Isobutylamido Thiazolyl Resorcinol',['Thiamidol','Тиамидол'],'target',['Направление коррекции неоднородного тона'],['pigment'],'moderate'),
 entry('adenosine','Аденозин','Adenosine',['Аденозин'],'target',['Кондиционирование кожи'],['fine']),
 entry('peptide-signal','Пальмитоил трипептид-1','Palmitoyl Tripeptide-1',[],'peptide',['Данные относятся к конкретному пептиду'],['fine']),
 entry('peptide-copper','Медный трипептид-1','Copper Tripeptide-1',['GHK-Cu'],'peptide',['Данные относятся к конкретному пептиду'],['fine'],'moderate'),
 entry('resveratrol','Ресвератрол','Resveratrol',['Ресвератрол'],'antioxidant',['Антиоксидантная функция'],['dull']),
 entry('egcg','EGCG','Epigallocatechin Gallate',['EGCG'],'antioxidant',['Антиоксидантная функция'],['dull']),
 entry('q10','Коэнзим Q10','Ubiquinone',['Coenzyme Q10'],'antioxidant',['Антиоксидантная функция'],['dull']),
 entry('zinc-oxide','Оксид цинка','Zinc Oxide',['Оксид цинка'],'uv',['Минеральный УФ-фильтр'],['photoprotection'], 'low',{restrictions:['SPF и UVA-защита не определяются по INCI']}),
 entry('titanium','Диоксид титана','Titanium Dioxide',['CI 77891'],'uv',['УФ-фильтр или пигмент в зависимости от формулы'],['photoprotection']),
 entry('uv-organic','Диэтиламино гидроксибензоил гексил бензоат','Diethylamino Hydroxybenzoyl Hexyl Benzoate',[],'uv',['Органический УФ-фильтр'],['photoprotection']),
 entry('uv-bemotrizinol','Бемотризинол','Bis-Ethylhexyloxyphenol Methoxyphenyl Triazine',[],'uv',['Органический УФ-фильтр'],['photoprotection']),
 entry('fragrance','Отдушка','Parfum',['Fragrance','Отдушка','Perfume'],'fragrance',['Ароматизация'],[],'moderate'),
 entry('alcohol','Этанол','Alcohol Denat.',['Alcohol','Ethanol','Этанол'],'solvent',['Растворитель'],[],'moderate')
];
const extended=referenceSpecs.map(([id,name,inci,aliases,group,goals,risk,zones,restriction])=>entry(id,name,inci,aliases,group,[],goals,risk,{zones,restrictions:restriction?[restriction]:[],medical:group==='medicine'}));
const zoneOverrides={water:['face','eyes','scalp','hair','body'],glycerin:['face','eyes','scalp','body'],hyaluronate:['face','eyes','scalp'],panthenol:['face','eyes','scalp','hair','body'],niacinamide:['face','eyes','scalp'],betaine:['face','eyes','scalp','hair'],ceramide:['face','eyes','body'],squalane:['face','eyes','hair','body'],dimethicone:['face','hair','body'],tocopherol:['face','eyes'],retinol:['face','eyes'],adenosine:['face','scalp'],salicylic:['face','scalp'],'peptide-signal':['face','eyes'],'peptide-copper':['face','scalp']};
const missingCoverage=new Set(['papain','bromelain','sodium-ascorbyl-phosphate','ascorbyl-glucoside']);
const routineEntries=routineIngredientSpecs.map(([id,name,inci,aliases,group,functions,sourceIds])=>entry(id,name,inci,aliases,group,functions,[],'moderate',{zones:['face','scalp'],contextual:true,sourceIds}));
const hairEntries=hairIngredientSpecs.map(i=>entry(i.id,i.name,i.inci,[],i.group,[],['hair-loss'],'high',{zones:['scalp'],medical:i.medical,hairSource:true,restrictions:[i.note]}));
export const ingredients=[...baseIngredients,...extended,...routineEntries,...hairEntries].map(i=>{
 const hair=hairEvidence.find(h=>h.id===i.id);
 if(hair&&(i.hairSource||['adenosine','caffeine','peptide-biotin','peptide-scalp3','peptide-copper','saw-palmetto'].includes(i.id)))return {...i,zones:zoneOverrides[i.id]||i.zones,status:'editorial-source-check',referenceCoverage:'source-linked',evidence:hair.note,hairEvidenceLevel:hair.level,restrictions:[...new Set([...i.restrictions,hair.note])],sources:hairSources.filter(s=>hair.sourceIds.includes(s.id)),sourceClaims:[],functions:[hair.note],version:3};
 if(i.contextual)return {...i,status:'editorial-context',referenceCoverage:'context-only',evidence:'Функциональное распознавание или ограниченный контекст; переносимость и эффективность формулы не подтверждены.',sources:routineSources.filter(s=>i.sourceIds.includes(s.id)),sourceClaims:[],version:1};
 const names=[i.name,i.inci,...i.aliases].map(s=>s.toLowerCase());
 const rows=handbook.rows.filter(r=>names.some(n=>n.length>3&&r.name.toLowerCase().includes(n)));
 const covered=!missingCoverage.has(i.id)&&(rows.length>0||!['water','fragrance','alcohol'].includes(i.id));
 return {...i,zones:zoneOverrides[i.id]||i.zones,status:covered?'reference-supplied':'unreviewed',referenceCoverage:covered?'supplied':'missing',sources:covered?[{id:handbook.id,title:handbook.title,path:handbook.localPath,sections:[...new Set(rows.map(r=>r.section))]}]:[],sourceClaims:rows,functions:i.functions.length?i.functions:rows.length?Object.values(rows[0].details).slice(0,1):['Данных о действии недостаточно'],evidence:covered?'По предоставленному справочнику; независимая клиническая проверка не проводилась':i.evidence,version:2};
});
export const compatibilityRules=[
 {id:'PAIR-RETINOID-ACID',groups:['retinoid','acid'],status:'separate',explanation:'В локальной осторожной политике ретиноид и отшелушивающий компонент не объединяются в один вечер. Это риск раздражения, а не универсальная химическая несовместимость.'},
 {id:'PAIR-ACID-ACID',groups:['acid','acid'],status:'separate',explanation:'Не наслаивайте отдельные отшелушивающие средства без обоснованной схемы. Готовая формула требует отдельной оценки.'},
 {id:'PAIR-MEDICINE',groups:['medicine','retinoid'],status:'medical',explanation:'Схему с лекарственными компонентами оценивает врач. SkinDesk не меняет лечение.'},
 {id:'PAIR-RETINOID-DUPLICATE',groups:['retinoid','retinoid'],status:'separate',explanation:'Два ретиноида обычно не нужны одновременно. Выберите один, не складывайте их по силе.'},
 {id:'PAIR-COPPER-ACID',ids:['peptide-copper','@acid'],status:'separate',explanation:'Медный пептид и кислота не имеют универсального запрета, но без данных о pH и стабильности их лучше разнести.'},
 {id:'PAIR-COPPER-C',ids:['peptide-copper','ascorbic'],status:'separate',explanation:'Стабильность медного пептида и кислой формы витамина C зависит от формул. При неизвестных данных используйте раздельно.'},
 {id:'PAIR-ACID-AZELAIC',ids:['@acid','azelaic'],status:'separate',explanation:'Дополнительное отшелушивание вместе с азелаиновой кислотой может усилить раздражение. Вводите раздельно.'}
];
export const scoringWeights={goal:35,tolerance:25,data:20,compatibility:15,preference:5};
