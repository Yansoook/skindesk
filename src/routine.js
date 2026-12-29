import {hairStrategy} from './hair-strategy.js';
import {hairSources} from './hair-evidence.js';
import {hairAdjuncts,adjunctFormula} from './hair-adjuncts.js';
import {isRecommendedComponent} from './recommendation-scope.js';
import {ROUTINE_KNOWLEDGE_VERSION,routineSources,component,washingBase,lipidBase,comfortBase,waterSupport,microbiomeOptions} from './routine-knowledge.js';
import {allergyMatches} from './compatibility.js';

const weekLabels=['Вс','Пн','Вт','Ср','Чт','Пт','Сб'];
const reactive=a=>['burn','red','many','dry','unknown','disease'].includes(a.reaction);
const dry=a=>['dry','tight','oily-tight'].includes(a.behavior)||a.concerns.some(c=>['dry','tight'].includes(c));
const oily=a=>['oily','combination','oily-tight'].includes(a.behavior)||a.concerns.includes('oil');
const faces=a=>!['scalp','unknown'].includes(a.zones);
const hairZones=a=>['scalp','full','all'].includes(a.zones);

function filterComponents(items,a,db){return items.filter(i=>!i.inci.split(' / ').some(inci=>allergyMatches({inci},a.allergies,db).length));}
function clearOwn(step){step.productId=null;step.productName=null;step.productRevision=null;}
function guideStep(id,zone,category,title,instruction){return {id,zone,category,title,instruction,period:'pm',days:[],advisory:true,activeKey:'routine:'+id,activeId:id,order:0,frequency:'В день мытья, по инструкции средства',productId:null,productName:null,productRevision:null,codes:['FUNCTIONAL_ROUTINE'],basis:'Ориентир выбора готового средства, без брендов и покупки.',reason:'Подобрано по выбранной зоне и задачам ухода.',texture:'По назначению готовой формулы',warning:'Не используйте средство при нежелательной реакции.',directions:[]};}

export function selectSPF(a,activePlan){
 const pigment=a.concerns.some(g=>['pigment','brownmarks','eye-tone'].includes(g));
 const exfoliating=activePlan.recommendations.some(r=>r.primary?.ingredients.some(i=>['retinoid','acid'].includes(i.group)));
 const prolonged=['extended','sport'].includes(a.sunExposure);
 const preferred=pigment||exfoliating||prolonged?50:30;
 return {minimum:30,preferred,reason:pigment?'При задаче пигментации выбран более высокий ориентир защиты.':exfoliating?'В программе есть ретиноид или эксфолиант: выбран консервативный ориентир дневной защиты.':prolonged?'Вы отметили длительное пребывание на улице или спорт.':'Базовый дневной ориентир при отсутствии дополнительных факторов.',uva:'Подтверждённая на упаковке широкая защита UVA/UVB',waterResistance:prolonged?'Водостойкость особенно важна при потоотделении и воде':'Проверяйте заявленную водостойкость и инструкцию обновления',tinted:pigment,unknownExposure:!a.sunExposure||a.sunExposure==='unknown',sourceIds:['aad-spf']};
}

export function medicalHairDecision(a){
 const strategy=hairStrategy(a);if(!strategy.loss&&!strategy.alarm)return null;
 const confirmed=strategy.branch==='aga';
 const titles={assessment:'Нужен осмотр кожи головы',aga:'Андрогенетическая алопеция: обсудить лечение',aa:'Подтверждённая очаговая алопеция',telogen:'Подтверждённое телогеновое выпадение',traction:'Натяжение волос: устранение травмы',scarring:'Рубцовая алопеция: контроль у специалиста',breakage:'Ломкость: уход за длиной',unknown:'Выпадение волос: сначала определить причину'};
 return {status:strategy.alarm?'assessment-required':confirmed?'confirmed-aga-discussion':strategy.branch==='unknown'?'cause-required':strategy.branch+'-discussion',title:titles[strategy.branch],priority:strategy.restricted?'Индивидуальная оценка ограничений':confirmed&&strategy.medicalOptions.some(i=>i.id==='minoxidil')?'Наружный миноксидил — один из основных вариантов для обсуждения с врачом':strategy.branch==='aa'?'Обсуждение противовоспалительного лечения по тяжести заболевания':'Осмотр и уточнение причины выпадения',explanation:strategy.clinicalReasons.join(' '),options:strategy.medicalOptions,labelExamples:confirmed&&a.sex!=='male'&&!strategy.restricted&&strategy.medicalOptions.some(i=>i.id==='minoxidil')?['Для женщин существуют 2% раствор и 5% пена; например, инструкция США для 5% пены предусматривает одно нанесение в день.','Правило «мужчинам 5% и выше, женщинам только 2%» не универсально. Более высокая концентрация не означает лучший результат.']:[],warnings:['Это клинические направления для обсуждения, а не назначение препарата. Регистрация и ограничения зависят от страны и конкретного показания.','Если лечение уже назначено, приложение не меняет его схему.'],sourceIds:[...new Set(strategy.medicalOptions.flatMap(i=>i.sourceIds))]};
}

export function designRoutine({answers:a,profile,steps,activePlan,products=[],db,schedules={}}){
 let result=steps.map(s=>({...s,directions:[...(s.directions||[])]}));
 const cautious=profile.cautious||reactive(a),isDry=dry(a),isOily=oily(a);
 const priorities=(items)=>filterComponents(items,a,db).filter(i=>isRecommendedComponent(i,db));
 const decisions=[],spf=selectSPF(a,activePlan);
 let selectedHairStrategy=hairZones(a)?hairStrategy(a):null;
 if(faces(a)){
  if(!result.some(s=>s.id==='am-cleanser')){
   const pm=result.find(s=>s.id==='pm-cleanser');if(pm)result.push({...pm,id:'am-cleanser',period:'am',order:1});
  }
  for(const step of result.filter(s=>s.zone==='face'&&s.category==='cleanser')){
   step.phase='cleanse';step.sortOrder=10;step.title='Очищение';
   step.productForm=isDry||cautious?'Крем-гель или очищающая эмульсия без скрабирующих частиц':'Мягкий гель для умывания; пенка — если после неё нет стянутости';
   step.texture=step.productForm;
   step.formula={priority:priorities(washingBase),support:priorities([component('Пантенол','Panthenol','Необязательный поддерживающий компонент'),component('Аллантоин','Allantoin','Дополнительный компонент комфорта')]),avoid:['Sodium Lauryl Sulfate (SLS) — предпочтительно выбрать формулу без него в этой щадящей схеме',...(cautious?['Отдушка, скрабирующие частицы и формулы, уже вызывавшие жжение']:[])],explanation:'Отдельный целевой актив в обычном очищении не требуется. Подбирайте готовую переносимую формулу. Отсутствие SLS само по себе не гарантирует переносимость.',evidence:'Для смываемого средства важна вся моющая система и отсутствие стянутости. Смываемые поддерживающие компоненты не приравниваются к несмываемой сыворотке.',sourceIds:['aad-cleansing','cir-sls']};
   step.directions=[];
   step.instruction=step.period==='am'?'Умойтесь тёплой водой с небольшим количеством подходящего очищающего средства, без щёток и трения. Смойте и промокните лицо. При усилении сухости пересмотрите формулу, а не усиливайте обезжиривание.':'Удалите дневные загрязнения и SPF. При стойком макияже или водостойкой формуле может понадобиться отдельное средство для снятия, но двойное очищение не добавляется всем автоматически.';
   step.reason=step.period==='am'?'Утренний этап предусмотрен для всех типов кожи; форма очищения меняется по сухости и переносимости. Состав средства не требует агрессивного смывания.':'Вечернее очищение подбирается с учётом дневных средств и переносимости, а не по принципу максимального обезжиривания.';
  }
  for(const step of result.filter(s=>s.zone==='face'&&s.category==='moisturizer')){
   step.phase='care';step.sortOrder=35;step.title='Увлажняющий и барьерный крем';
   step.productForm=isDry?'Крем или более насыщенный бальзам':isOily?'Лёгкая эмульсия или гель-крем':'Крем-эмульсия комфортной плотности';step.texture=step.productForm;
   const chosenComfort=activePlan.recommendations.find(r=>r.zone==='face'&&r.goal==='comfort')?.primary?.ingredients.filter(i=>i.group!=='humectant').map(i=>component(i.name,i.inci,'Выбранное вами направление поддержки барьера'))||[];
   const main=chosenComfort.length?chosenComfort:cautious?[...comfortBase,...lipidBase.slice(0,1)]:lipidBase;
   const existingActive=step.codes.includes('DUPLICATE_FUNCTION_AVOIDED')?step.directions.map(i=>component(i.name,i.inci,'Уже выбранный актив в вашем креме')):[];
   step.formula={priority:priorities([...existingActive,...main]),support:priorities([...waterSupport,component('Сквалан','Squalane','Смягчение'),...(!cautious?[component('Пантенол','Panthenol','Поддержка комфорта')]:[])]),optionalMicrobiome:['extended','detail'].includes(a.preference)&&isDry?priorities(microbiomeOptions):[],avoid:cautious?['Новые отшелушивающие компоненты на фоне жжения и раздражения']:[],explanation:'В этом блоке перечисляются только допустимые целевые активы. Базовые компоненты не предлагаются как отдельное направление ухода.',evidence:'Косметика не устанавливает состояние микробиома. Пребиотические компоненты и лизаты необязательны; данные отдельных формул не означают универсального «восстановления микробиома».',sourceIds:['ferment-lotion-study','lysate-pilot']};
   step.directions=[];step.instruction='Нанесите комфортное средство по его инструкции. Если крем уже содержит выбранный целевой актив, отдельная сыворотка с тем же компонентом обычно не нужна. При раздражении не увеличивайте число средств.';
  }
  for(const step of result.filter(s=>s.category==='spf')){
   step.phase='protect';step.sortOrder=50;step.title='Дневная фотозащита';step.productForm=(isOily?'Лёгкий флюид или гель-крем':'Крем или эмульсия')+` с SPF ${spf.preferred}+ и UVA/UVB-защитой`;
   step.spf=spf;step.texture=step.productForm;step.directions=[];
   step.formula={priority:[component(`SPF ${spf.preferred}+ предпочтительно; минимум SPF 30`,'SPF / UVA / UVB','Проверяется по маркировке готовой формулы, не вычисляется по фильтрам')],support:[],avoid:[],explanation:spf.reason+(spf.tinted?' При пигментации можно рассмотреть подходящее по тону тонированное средство с защитой от видимого света.':''),evidence:'Нужны заявленные SPF и широкая UVA/UVB-защита. Водостойкость и обновление — по инструкции. Сам по себе минеральный или органический фильтр не доказывает переносимость всей формулы.',sourceIds:spf.sourceIds};
   step.instruction='Нанесите перед дневным выходом на улицу и обновляйте по инструкции, особенно после воды или пота. Защита также включает тень и одежду. '+(step.productName?'Сохранённое средство оценивайте по его маркировке: SPF 30 с широкой защитой соответствует базовому минимуму, даже если здесь выбран предпочтительный ориентир 50+.':'Не выбирайте SPF по одному только списку INCI.');
  }
  const hasHydratingSerum=result.some(s=>s.zone==='face'&&s.activeKey&&s.directions.some(i=>['humectant','barrier'].includes(i.group)));
  const tonerUseful=false; // Увлажняющий тоник не получает самостоятельного целевого актива.
  decisions.push({id:'toner',included:tonerUseful,title:'Тонизация',reason:tonerUseful?'Отмечена сохраняющаяся стянутость при уже имеющемся базовом уходе: допускается дополнительный увлажняющий слой. Это опция, а не обязательная коррекция pH.':'Отдельный тоник не добавлен: увлажнение можно обеспечить кремом или уже выбранной сывороткой. Тоник не является обязательным этапом и не требуется всем для «восстановления pH».'});
  if(tonerUseful){
   const step=guideStep('routine-hydrating-toner','face','toner','Увлажняющий тоник','Нанесите по инструкции до сыворотки или крема. Если он не добавляет комфорта, отдельный этап не нужен.');
   step.period='am';step.sortOrder=20;step.phase='tone';step.productForm='Водный увлажняющий тоник без отшелушивающих кислот';step.texture=step.productForm;step.formula={priority:priorities([component('Пантенол','Panthenol','Поддержка комфорта'),component('Бетаин','Betaine','Дополнительное увлажнение')]),support:priorities(waterSupport),avoid:['Дублирование кислотного эксфолианта'],explanation:decisions.at(-1).reason,evidence:'Только дополнительный слой, без обещания самостоятельного лечения.',sourceIds:[]};
   step.frequency='Дополнительный этап; дни по инструкции ещё не заданы';
   const schedule=schedules[step.id];if(schedule?.instructionConfirmed&&Array.isArray(schedule.days)&&schedule.days.length){step.days=[...new Set(schedule.days.filter(d=>Number.isInteger(d)&&d>=0&&d<=6))];step.advisory=!step.days.length;if(!step.advisory)step.frequency=step.days.map(d=>weekLabels[d]).join(' · ')+' — по вашей инструкции';}
   result.push(step);
  }
 }
 for(const step of result.filter(s=>s.activeKey&&!s.phase)){
  step.phase=step.zone==='hair'?'condition':step.zone==='scalp'&&step.directions.some(i=>i.id==='piroctone')?'cleanse':step.zone==='scalp'?'scalp-care':'care';
  step.productForm=step.texture;
  if(step.zone==='face'){
   const names=step.directions.map(i=>i.name).join(' + '),group=step.directions[0]?.group;
   step.title=group==='acid'?'Лосьон-эксфолиант: '+names:step.activeId==='azelaic'?'Гель или крем: '+names:'Сыворотка: '+names;
   if(['acid','retinoid'].includes(group))step.period='pm';
   const own=products.find(p=>p.id===step.productId);
   if(own?.category==='cleanser'){
    step.phase='cleanse';step.sortOrder=10;step.replacesStepId=step.period==='am'?'am-cleanser':'pm-cleanser';step.title='Очищение с активом: '+names;
    step.productForm='Смываемый гель или пенка с выбранным активом';step.instruction='Используйте как очищающее средство и полностью смойте по инструкции. Это не несмываемый лосьон или сыворотка. Не повторяйте второе очищение автоматически.';
   }else step.sortOrder=25;
  }
  if(step.zone==='eyes')step.title='Крем или гель для глаз: '+step.directions.map(i=>i.name).join(' + ');
  step.formula={priority:step.directions.map(i=>component(i.name,i.inci,'Выбранный актив под вашу задачу')),support:[],avoid:[],explanation:step.reason,evidence:step.evidence||'Оценка по предоставленному справочнику; свойства готовой формулы не гарантируются.',sourceIds:[]};
  step.directions=[];
 }
 if(hairZones(a)){
  decisions.push({id:'hair-damage',included:false,title:'Воздействие на длину',reason:['color','both'].includes(a.hairDamage)?'Указаны окрашивание или осветление: уменьшайте повторное химическое повреждение. Уход за длиной не лечит выпадение.':['heat'].includes(a.hairDamage)?'Указана горячая укладка: уменьшайте тепловую нагрузку. Уход за длиной не лечит выпадение.':'Различайте ломкость по длине и выпадение из фолликула; это разные направления оценки.'});
  let shampoo=result.find(s=>s.zone==='scalp'&&s.phase==='cleanse');
  if(!shampoo){shampoo=guideStep('routine-scalp-cleanse','scalp','shampoo','Очищение кожи головы','Нанесите шампунь на кожу головы, вспеньте и тщательно смойте. Частоту мытья определяйте загрязнением, переносимостью и инструкцией, не схемой для лица.');shampoo.phase='cleanse';shampoo.sortOrder=70;shampoo.productForm=a.behavior==='scalp-fast-oil'||a.behavior==='scalp-variable'?'Шампунь для быстро жирнеющих корней':a.behavior==='scalp-dry'?'Шампунь для чувствительной кожи головы без усиления стянутости':'Переносимый шампунь для кожи головы';shampoo.texture=shampoo.productForm;shampoo.formula={priority:priorities(washingBase),support:priorities([component('Пантенол','Panthenol','Необязательная поддержка комфорта, не стимуляция роста')]),avoid:cautious?['SLS при раздражении и плохой переносимости конкретной формулы']:[],explanation:'Нужна моющая функция. Лекарственный шампунь не выбирается только по факту выпадения волос.',evidence:'При перхоти используется отдельный выбранный актив; при выпадении не обещается рост от шампуня.',sourceIds:[]};result.push(shampoo);}
  let conditioner=result.find(s=>s.zone==='hair'&&s.phase==='condition');
  if(!conditioner){conditioner=guideStep('routine-hair-condition','hair','conditioner','Кондиционирование длины','Наносите кондиционер преимущественно на длину и концы, а не автоматически на кожу головы. Смывайте либо оставляйте только по инструкции готовой формулы.');conditioner.phase='condition';conditioner.sortOrder=80;conditioner.productForm='Кондиционер; маска — при сухой или повреждённой длине';conditioner.texture=conditioner.productForm;conditioner.formula={priority:[],support:[],avoid:[],explanation:'Кондиционирование — уход за стержнем волоса. Оно не подменяет лечение фолликулов.',evidence:'Подбирается по состоянию длины, а не по полу или диагнозу облысения.',sourceIds:[]};result.push(conditioner);}
  const adjunct=hairAdjuncts(activePlan,a);selectedHairStrategy=adjunct.strategy;
  const hairLoss=a.concerns.some(g=>['hair-loss','hair-thin'].includes(g));
  const medical=medicalHairDecision(a);
  const canSuggest=adjunct.strategy.optionalAllowed;
  if(canSuggest&&adjunct.caffeine&&adjunct.strategy.format!=='leaveon'){
   const caffeine=adjunctFormula(adjunct.caffeine,'Дополнительный косметический вариант при выпадении; результат не гарантирован');
   // Если уже выбран шампунь против перхоти, сохраняем его актив и не требуем новый шампунь.
   if(shampoo.id==='routine-scalp-cleanse'){
    shampoo.productForm='Шампунь с кофеином (Caffeine) — дополнительный вариант при выпадении';shampoo.texture=shampoo.productForm;
    shampoo.formula.priority=caffeine;shampoo.formula.explanation='При желании выбрать активный шампунь обратите внимание на Caffeine. Это косметическое дополнение к уходу при выпадении, а не установленное лечение его причины.';
    shampoo.formula.evidence='Есть клинические исследования кофеиновых средств, включая отдельную комбинированную формулу шампуня. Их результат нельзя переносить на любой шампунь; короткий контакт и вся формула имеют значение.';
    shampoo.formula.sourceIds=['caffeine-shampoo-trial'];
   }
   const lengthConditioner=conditioner;
   conditioner={...lengthConditioner,id:'routine-scalp-balm-caffeine',zone:'scalp',formula:{...lengthConditioner.formula},days:[],advisory:true};
   if(!a.concerns.some(g=>['hair-dry','hair-damage','hair-look'].includes(g)))result=result.filter(s=>s!==lengthConditioner);
   result.push(conditioner);
   conditioner.productForm='Бальзам для кожи головы с Caffeine — только при прямом разрешении на упаковке';conditioner.texture=conditioner.productForm;
   conditioner.formula.priority=caffeine;
   conditioner.formula.explanation='Обычный бальзам для длины не воздействует на фолликулы через нанесение на концы. Если нужен активный бальзам в комплексе при выпадении, выбирайте готовую формулу с Caffeine, прямо разрешённую для кожи головы. Это вариант вместо другого косметического средства для кожи головы, а не обязательный дополнительный слой.';
   conditioner.formula.evidence='Свойства кофеина не подтверждают эффективность любого бальзама. Нужны данные именно готовой формулы и разрешённый способ применения; исследование шампуня не доказывает эффект бальзама.';
   conditioner.instruction='Бальзам для длины наносите на длину и концы. На кожу головы наносите только специальный бальзам, если это прямо предусмотрено его инструкцией; выдержку и смывание соблюдайте по упаковке. Не требуется одновременно использовать все кофеиновые средства.';
  }
  if(canSuggest&&adjunct.serum&&adjunct.strategy.format!=='wash'){
   const first=adjunct.serum;
   const serum=guideStep('routine-scalp-adjunct-'+first.id,'scalp','serum','Дополнительная сыворотка для кожи головы','Наносите на кожу головы только по инструкции готовой формулы. Выберите одно косметическое направление; не нужно одновременно вводить кофеин во всех этапах и несколько пептидных сывороток.');
   serum.phase='scalp-care';serum.sortOrder=85;serum.productForm='Несмываемая сыворотка для кожи головы с '+first.ingredients.map(i=>i.inci).join(' + ');serum.texture=serum.productForm;serum.displayPeriods=['am','pm'];serum.frequency='Необязательный косметический этап; дни по инструкции ещё не заданы';
   serum.formula={priority:adjunctFormula(first,'Дополнительный актив с '+(first.id.startsWith('peptide-')?'предварительными косметическими':'ограниченными клиническими')+' данными'),support:[],alternatives:adjunct.serumAlternatives.flatMap(c=>adjunctFormula(c,'Альтернативный актив вместо основного, а не обязательное совместное применение')),avoid:[],explanation:adjunct.strategy.reasons.join(' '),evidence:first.ingredients.map(i=>i.evidence).join(' '),sourceIds:first.id==='adenosine'?['hair-adenosine','hair-adenosine-meta']:first.id==='caffeine'?['hair-caffeine']:['hair-handbook']};
   const setting=schedules[serum.id];if(setting?.instructionConfirmed&&setting.days?.length){serum.days=[...new Set(setting.days.filter(d=>Number.isInteger(d)&&d>=0&&d<=6))];serum.advisory=!serum.days.length;if(!serum.advisory){delete serum.displayPeriods;serum.period=['am','pm'].includes(setting.period)?setting.period:'pm';serum.frequency=serum.days.map(d=>weekLabels[d]).join(' · ')+' — по вашей инструкции';}}
   result.push(serum);
  }
  for(const step of [shampoo,conditioner]){
   if(step.advisory){step.displayPeriods=['am','pm'];const schedule=schedules[step.id];if(schedule?.instructionConfirmed&&Array.isArray(schedule.days)){step.days=[...new Set(schedule.days.filter(d=>Number.isInteger(d)&&d>=0&&d<=6))];step.advisory=!step.days.length;if(!step.advisory){delete step.displayPeriods;if(['am','pm'].includes(schedule.period))step.period=schedule.period;step.frequency=step.days.map(d=>weekLabels[d]).join(' · ')+' — по вашей инструкции';}}}
  }
 }
 for(const step of result){
  if(step.formula){step.formula.priority=priorities(step.formula.priority||[]);step.formula.support=priorities(step.formula.support||[]);step.formula.alternatives=priorities(step.formula.alternatives||[]);step.formula.optionalMicrobiome=priorities(step.formula.optionalMicrobiome||[]);step.formula.emptyReason=step.formula.priority.length?'':'Отдельный целевой актив для этого этапа по вашим ответам не выбран. Состав основы не перечисляется как лечение.';}
  step.phase||=step.category==='cleanser'?'cleanse':step.category==='spf'?'protect':'care';step.productForm||=step.texture;}
 return {steps:result,decisions,spf,medicalHair:medicalHairDecision(a),version:ROUTINE_KNOWLEDGE_VERSION,hairStrategy:selectedHairStrategy,sources:[...routineSources,...hairSources]};
}
