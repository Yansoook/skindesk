import {analyzeINCI,normalize} from './inci-parser.js';
import {INCI_VERSION,inciCatalogue} from './inci-catalog.js';
import {analyzeFormula} from './formula-rules.js';

const goalGroups={dry:['humectant','barrier','emollient','occlusive'],tight:['humectant','barrier'],oil:['absorbent'],red:['soothing','barrier'],fine:['retinoid','peptide','antioxidant'],wrinkles:['retinoid','peptide'],texture:['acid','retinoid'],pigment:['antioxidant','retinoid'],brownmarks:['antioxidant'],comedones:['acid','retinoid'],acne:['retinoid'],dull:['antioxidant']};
const specialGoals={Niacinamide:['oil','brownmarks','pigment','dry'],'Salicylic Acid':['comedones','oil'],'Azelaic Acid':['acne','brownmarks','red'],Retinol:['fine','texture','comedones'],Retinal:['fine','texture'],Adenosine:['fine']};
const isActive=i=>['acid','retinoid','target','peptide','medicine'].includes(i.group);
const attentionGroups=new Set(['acid','retinoid','essential','alcohol','enzyme']);
function allergyNames(answers){return String(answers?.allergies||'').split(/[,;\n]+/).map(normalize).filter(Boolean);}
export function analyzeProduct(product,{answers=null,products=[],plan=null,db=inciCatalogue}={}){
 const analysis=analyzeINCI(product.inci,db),known=analysis.known,findings=[];
 if(product.incomplete){analysis.complete=false;analysis.explicitIncomplete=true;}
 const rinseOff=product.format==='rinse'?true:product.format==='leave'?false:['cleanser','shampoo','conditioner'].includes(product.category)?true:null;
 const concerns=[...new Set([...(answers?.concerns||[]),...(answers?.signs||[])])],sensitive=['burn','red','many','allergy'].includes(answers?.reaction)||concerns.some(g=>['red','scalp-red','scalp-itch'].includes(g)),dry=['dry','tight','oily-tight','scalp-dry','scalp-variable'].includes(answers?.behavior)||concerns.some(g=>['dry','tight'].includes(g));
 const add=(code,title,text,conditions,scope='context',sourceIds=['editorial'],confidence='conditional',affected=[])=>findings.push({code,title,text,conditions,scope,sourceIds,confidence,affected});
 const allergens=allergyNames(answers);
 const matchedAllergies=analysis.matches.filter(m=>m.ingredient&&allergens.some(a=>[m.original,m.ingredient.inci,m.ingredient.name,...m.ingredient.aliases].some(n=>normalize(n)===a)));
 // An unknown exact fragment matching a user-reported allergen still matters.
 const unknownAllergies=analysis.matches.filter(m=>!m.ingredient&&allergens.includes(normalize(m.original)));
 if(matchedAllergies.length||unknownAllergies.length)add('personal-allergy','Совпадение с указанной аллергией','В составе указан компонент из вашего списка аллергий. Не включайте средство в уход до уточнения.','Указанная пользователем аллергия; это сопоставление названий, а не диагностика.','personal',['fdaAllergens'],'name-match',[...matchedAllergies,...unknownAllergies].map(m=>m.original));
 if(product.tolerance==='bad')add('intolerance','Вы отметили нежелательную реакцию','Это важнее теоретических преимуществ состава. При повторной реакции применение прекращают.','Относится к этому конкретному средству.','personal',['editorial'],'user-reported');
 if(answers?.allergies&&!matchedAllergies.length&&!unknownAllergies.length&&analysis.unknown.length)add('allergy-incomplete','Проверка личных аллергенов ограничена','Среди распознанных названий точного совпадения нет, но неизвестные фрагменты не позволяют завершить проверку.','Уточните INCI. Отсутствие совпадения не подтверждает отсутствие аллергена.','personal',['fdaAllergens']);
 const sensitizers=known.filter(i=>i.sensitization);
 if(sensitizers.length)add('sensitizers','Компоненты с потенциалом сенсибилизации','Найдены '+sensitizers.map(i=>i.inci).join(', ')+'. Это не означает аллергию у каждого человека.','Особенно значимо при известной контактной аллергии и прошлых реакциях; индивидуальный риск по INCI неизвестен.','ingredient',['fdaAllergens'],'source-linked',sensitizers.map(i=>i.inci));
 if(known.some(i=>i.group==='fragrance'||i.group==='essential')&&sensitive)add('sensitive-fragrance','Ароматические компоненты при чувствительности','С учётом ваших реакций стоит оценивать переносимость ароматизированной формулы осторожнее.','Концентрация и полный состав Parfum неизвестны; отсутствие отдельных аллергенов в списке не раскрывает всю смесь.','personal',['fdaAllergens']);
 if(known.some(i=>i.inci==='Parfum'))add('fragrance-mixture','Состав отдушки раскрыт не полностью','Parfum обозначает смесь; конкретные вещества внутри неё не определены.','Не приписываем смеси неуказанные аллергены.','ingredient',['fdaAllergens'],'source-linked');
 if(known.some(i=>i.group==='essential'))add('essential-context','Эфирное масло требует оценки сырья','Обнаружено эфирное масло. Оно может выполнять ароматическую функцию; его наличие не подтверждает лечебный эффект.','Важны точный состав сырья, концентрация и индивидуальная переносимость; натуральность не гарантирует пригодность.','ingredient');
 const irritating=known.filter(i=>attentionGroups.has(i.group));
 if(known.some(i=>i.group==='acid'||i.group==='retinoid')&&rinseOff!==true&&product.frequency==='daily'&&sensitive)add('daily-active','Ежедневный актив при чувствительности','Несмываемый актив и ежедневная частота могут повышать нагрузку на чувствительную кожу.','Переносимость и инструкцию конкретного средства оценивают отдельно; частота не назначается этим анализом.','personal',known.some(i=>i.group==='retinoid')?['aadRetinoids']:['editorial']);
 if(product.zones?.includes('eyes')&&irritating.length)add('eye-zone','Применение вокруг глаз требует отдельной инструкции','Обнаружены компоненты, которые могут раздражать область глаз.','Название ингредиента не подтверждает пригодность продукта для век; учитывайте назначение и инструкцию.','personal');
 if(product.zones?.includes('hair')&&known.some(i=>isActive(i)))add('hair-shaft','Длина волос и кожа головы — разные зоны','Средство для длины не оценивается как лечение фолликулов.','Учитывайте, куда наносится готовая формула.','context');
 if(irritating.length&&(sensitive||dry))add('irritation-load','Возможное раздражение с учётом профиля','В составе есть '+irritating.map(i=>i.inci).join(', ')+'. При сухости, жжении и повреждённом барьере переносимость может быть хуже.','Сила эффекта зависит от концентрации, частоты и '+(rinseOff?'короткого времени контакта в смываемом средстве.':'времени контакта. Дозировка и pH не определены.'),'personal',known.some(i=>i.group==='retinoid')?['aadRetinoids']:['editorial']);
 if(known.some(i=>i.inci==='Urea')&&(sensitive||dry))add('urea-stinging','Мочевина может щипать','На раздражённой коже возможно жжение; низкие и высокие концентрации выполняют разные задачи.','Концентрация не указана; наличие мочевины не означает сильное отшелушивание.','personal');
 if(known.some(i=>i.group==='retinoid')&&['yes','planning','breastfeeding','unknown'].includes(answers?.pregnancy))add('retinoid-pregnancy','Ретиноид: требуется уточнить ограничения','При беременности и планировании ретиноиды не вводят. При кормлении или неизвестном статусе согласуйте применение со специалистом.','Вывод относится к ретиноиду, а не к произвольному компоненту со словом vitamin.','personal',['aadPregnancy'],'source-linked');
 if(known.some(i=>i.medical||i.group==='medicine'))add('medicine','Обнаружен лекарственный компонент','Не меняйте назначенную схему лечения по результатам анализа INCI.','Форма, дозировка и показания из списка не устанавливаются.','medical');
 if(known.some(i=>i.group==='uv'))add('spf-unknown','Защита от солнца не вычисляется по составу','Наличие фильтров не определяет SPF, UVA-защиту или водостойкость.','Ориентируйтесь на маркировку и испытания готового продукта.','formula');
 if(known.some(i=>i.phototoxicity))add('phototoxicity-unknown','Особенности ароматического сырья','Для бергамотового масла важны обработка и содержание фурокумаринов.','Эти данные по названию INCI неизвестны; фототоксичность готового средства не установлена.','ingredient');
 const duplicates=[];
 for(const other of products.filter(p=>p.id!==product.id&&p.tolerance!=='bad')){
  const a=analyzeINCI(other.inci,db),shared=known.filter(i=>isActive(i)&&a.known.some(k=>k.id===i.id));
  if(shared.length)duplicates.push({productId:other.id,name:other.name,ingredients:shared.map(i=>i.inci)});
  if((known.some(i=>i.group==='retinoid')&&a.known.some(i=>i.group==='acid'))||(known.some(i=>i.group==='acid')&&a.known.some(i=>i.group==='retinoid')))add('routine-retinoid-acid:'+other.id,'Нагрузка в текущем уходе','При наслаивании с «'+other.name+'» ретиноид и отшелушивающий компонент могут суммировать раздражение.','Это разные средства, а не химическая несовместимость внутри одной формулы. Разнесите введение и учитывайте ваш курс.','routine',['aadRetinoids']);
 }
 const useful=known.filter(i=>!['essential','fragrance'].includes(i.group)&&concerns.some(g=>(i.goals||[]).includes(g)||(specialGoals[i.inci]||[]).includes(g)||goalGroups[g]?.includes(i.group)));
 // The current plan is only a potential overlap, not proof of actual use.
 const plannedDuplicates=known.filter(i=>isActive(i)&&(plan?.steps||[]).some(s=>(s.formula?.priority||[]).some(a=>normalize(a.inci)===normalize(i.inci)))).map(i=>i.inci);
 const contextMissing=[];
 if(!answers)contextMissing.push('Нет анкеты для персональной оценки.');
 if(!product.category||product.category==='other')contextMissing.push('Не уточнён тип средства.');
 if(!product.zones?.length)contextMissing.push('Не указана зона нанесения.');
 if(!product.frequency||product.frequency==='unknown')contextMissing.push('Не указана частота применения.');
 if(rinseOff===null)contextMissing.push('Не уточнён смываемый или несмываемый формат.');
 if(product.pH===null||product.pH===undefined)contextMissing.push('pH готового средства неизвестен.');
 if(!product.concentrations?.trim())contextMissing.push('Концентрации не указаны.');
 if(product.pH!==null&&product.pH!==undefined)add('declared-ph','pH указан пользователем','Заявленный pH: '+product.pH+'.','Значение не измерено приложением и не раскрывает стабильность формулы.','declared',[],'user-reported');
 const combinations=analyzeFormula(analysis,{rinseOff}),personalRestriction=findings.some(f=>['personal-allergy','intolerance','retinoid-pregnancy'].includes(f.code));
 const cautious=personalRestriction||findings.some(f=>['irritation-load','sensitive-fragrance','medicine'].includes(f.code));
 const category=!analysis.tokens.length||!analysis.complete?'insufficient':cautious?'caution':combinations.some(c=>c.kind==='caution')||known.some(i=>i.group==='essential')?'nuances':useful.length&&answers?'aligned':'nuances';
 const title={insufficient:'Недостаточно данных для уверенной оценки',caution:'Требует осторожности',aligned:'Может соответствовать вашим задачам',nuances:'Может подойти, но есть нюансы'}[category];
 const dimensions={
  skin:!answers?'Нет данных анкеты':sensitive?'Учтена чувствительность':dry?'Учтены сухость и стянутость':'Учтены наблюдения из анкеты',
  goals:useful.length?'Есть компоненты для ваших задач':'Соответствие целям не подтверждено',
  hydration:known.some(i=>i.group==='humectant')?'Есть компоненты, удерживающие влагу':'Не установлена по распознанной части',
  barrier:known.some(i=>i.group==='barrier'||i.group==='occlusive')?'Есть липидная или плёнкообразующая поддержка':'Не установлена по распознанной части',
  irritation:irritating.length?sensitive||dry?'Требует внимания с учётом профиля':'Зависит от дозировки и переносимости':'По распознанной части явные факторы не выделены',
  allergies:matchedAllergies.length||unknownAllergies.length?'Совпадение с вашей аллергией':allergens.length?'Точных совпадений нет; неизвестные компоненты и смеси ограничивают вывод':'Ваши аллергены не указаны',
  duplication:duplicates.length?'Есть повторяющиеся активы в личных средствах':plannedDuplicates.length?'Есть совпадение с планом ухода':'Среди указанных средств повтор не найден',
  recognition:`${analysis.recognition.resolved} из ${analysis.recognition.total} фрагментов распознано`,
  confidence:!analysis.complete?'Оценка предварительная: состав распознан не полностью':'Оценка предварительная: свойства формулы не испытаны'
 };
 return {version:INCI_VERSION,original:product.inci,productId:product.id||null,name:product.name||'Средство без названия',category:product.category||'other',analysis,assessment:{category,title,summary:personalRestriction?'Сначала учтите персональные ограничения.':!analysis.complete?'Неизвестные или неоднозначные фрагменты ограничивают выводы.':'Оценены функции компонентов; концентрации, стабильность и переносимость формулы не подтверждены.'},dimensions,useful:useful.map(i=>i.inci),findings,combinations,duplicates,plannedDuplicates,contextMissing,context:{rinseOff,profileAvailable:!!answers},limitations:['Порядок INCI не позволяет вычислить концентрации или pH.','Распознавание названий не равно оценке безопасности готовой формулы.']};
}
export function analysisSnapshot(result,{id,at}={}){
 return {id:id||crypto.randomUUID(),createdAt:at||new Date().toISOString(),productId:result.productId,name:result.name,inci:result.original,category:result.category,knowledgeVersion:result.version,recognized:result.analysis.matches.map(m=>({original:m.original,status:m.status,inci:m.ingredient?.inci||null,candidates:m.candidates})),unknown:result.analysis.unknown,assessment:result.assessment,warnings:result.findings.map(f=>({code:f.code,title:f.title,text:f.text})),confidence:result.dimensions.confidence,recognition:result.analysis.recognition};
}
