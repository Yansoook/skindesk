export const opt = (value,label) => ({value,label});
export const concerns = {
 face:[opt('acne','Прыщи и воспаления'),opt('comedones','Чёрные точки и закупоренные поры'),opt('oil','Жирный блеск'),opt('dry','Сухость и шелушение'),opt('tight','Стянутость и обезвоженность'),opt('red','Покраснение и чувствительность'),opt('redmarks','Красные следы после воспалений'),opt('brownmarks','Коричневые следы после воспалений'),opt('pigment','Пигментные пятна'),opt('texture','Неровная текстура'),opt('fine','Мелкие морщины'),opt('wrinkles','Выраженные морщины'),opt('elastic','Снижение упругости'),opt('dull','Тусклый цвет лица')],
 eyes:[opt('eye-dry','Сухость вокруг глаз'),opt('eye-lines','Мелкие морщины вокруг глаз'),opt('eye-puff','Отёчность'),opt('eye-dark','Тёмные круги'),opt('eye-tone','Неоднородный тон вокруг глаз')],
 scalp:[opt('hair-loss','Выпадение волос'),opt('hair-thin','Уменьшение густоты'),opt('dandruff','Перхоть'),opt('itch','Зуд кожи головы'),opt('scalp-oil','Жирность кожи головы'),opt('hair-dry','Сухость и ломкость волос'),opt('hair-damage','Повреждение волос'),opt('hair-look','Внешний вид волос')]
};
export function concernOptions(zones){return [...(zones!=='scalp'?concerns.face:[]),...(['eyes','full','all'].includes(zones)?concerns.eyes:[]),...(['scalp','full','all'].includes(zones)?concerns.scalp:[]),opt('maintain','Особых проблем нет, хочу поддерживать состояние'),opt('unknown','Не знаю')];}
export const questions = [
 {key:'age',title:'Начнём с вашего возраста',hint:'Возраст помогает учесть ограничения. Он не определяет необходимость активов.',options:[opt('under18','До 18 лет'),...['18–24','25–29','30–39','40–49','50–59','60+'].map(x=>opt(x,x==='60+'?'60 лет и старше':x+' лет')),opt('unknown','Не знаю / не хочу указывать')]},
 {key:'sex',title:'Какой пол указать в профиле?',hint:'Этот ответ сам по себе не влияет на выбор ухода.',options:[opt('male','Мужской'),opt('female','Женский'),opt('unspecified','Предпочитаю не указывать')]},
 {key:'experience',title:'Насколько вы знакомы с уходом?',hint:'Подстроим подробность объяснений под ваш опыт.',options:[opt('new','Новичок — хочу простой уход'),opt('some','Есть опыт — использую разные средства'),opt('advanced','Знаком с активными компонентами'),opt('detail','Хочу подробный разбор составов'),opt('unknown','Не знаю')]},
 {key:'zones',title:'О каких зонах хотите заботиться?',hint:'Для каждой зоны действуют отдельные ограничения.',options:[opt('face','Только лицо'),opt('eyes','Лицо и область вокруг глаз'),opt('full','Лицо, область вокруг глаз, кожа головы и волосы'),opt('scalp','Только кожа головы и волосы'),opt('all','Комплексный уход'),opt('unknown','Пока не знаю')]},
 {key:'concerns',title:'Что беспокоит больше всего?',hint:'Можно выбрать несколько. Сначала отметьте самое важное.',multi:true,options:[]},
 {key:'behavior',title:'Как кожа ведёт себя в течение дня?',hint:'Это наблюдение, а не самостоятельное определение типа кожи.',options:[opt('oily','Быстро появляется жирный блеск'),opt('combination','Жирность в области лба, носа и подбородка'),opt('balanced','Обычно сбалансированная'),opt('dry','Часто сухая'),opt('oily-tight','Одновременно жирная и обезвоженная'),opt('tight','После умывания появляется стянутость'),opt('unknown','Не могу определить')]},
 {key:'reaction',title:'Как кожа реагирует на косметику?',hint:'Ответ помогает сделать программу осторожнее, если это необходимо.',options:[opt('good','Обычно средства переносятся хорошо'),opt('dry','Иногда появляются сухость и шелушение'),opt('burn','Бывает жжение после нанесения'),opt('red','Часто возникает покраснение'),opt('many','Многие средства вызывают раздражение'),opt('allergy','Есть известная аллергия на компоненты'),opt('disease','Есть подтверждённое заболевание кожи'),opt('unknown','Не знаю')]},
 {key:'signs',title:'Какие проявления возникают чаще?',hint:'Эти ответы уточняют предыдущие наблюдения.',multi:true,options:[opt('acne','Воспалительные прыщи'),opt('comedones','Чёрные точки и закрытые комедоны'),opt('redmarks','Красные следы после воспалений'),opt('brownmarks','Коричневые следы после воспалений'),opt('red','Покраснение без прыщей'),opt('dry','Шелушение и сухость'),opt('texture','Неровный рельеф'),opt('oil','Жирность и расширенные поры'),opt('none','Выраженных проявлений нет'),opt('unknown','Затрудняюсь ответить')]},
 {key:'current',title:'Что уже есть в вашем уходе?',hint:'После анкеты вы сможете добавить свои средства. Мы не ищем товары по названию.',options:[opt('none','Ничего не использую'),opt('cleanser','Только очищение'),opt('basic','Очищение и увлажняющий крем'),opt('spf','Очищение, крем и солнцезащитное средство'),opt('actives','Сыворотки и активные компоненты'),opt('acne','Средства от прыщей'),opt('age','Средства против морщин или пигментации'),opt('medical','Лечебные средства по назначению врача'),opt('routine','Есть своя программа, хочу её улучшить'),opt('unknown','Не знаю')]},
 {key:'preference',title:'Какой ритм ухода вам ближе?',hint:'Более сложная программа не всегда полезнее. Безопасность одинакова для всех вариантов.',options:[opt('minimal','Минимальный — только необходимое'),opt('balanced','Сбалансированный — для конкретных задач'),opt('extended','Расширенный — комплексная забота'),opt('detail','Подробный — хочу понимать составы'),opt('unknown','Пока не знаю')]}
];
export function questionFor(q,a={}){
 if(a.zones!=='scalp')return q;
 const variants={
 behavior:{title:'Как ведёт себя кожа головы между мытьём?',hint:'Оцените кожу головы, а не кожу лица.',options:[opt('scalp-fast-oil','Корни быстро становятся жирными'),opt('scalp-balanced','Комфортная, без заметной жирности и стянутости'),opt('scalp-dry','После мытья есть сухость или стянутость'),opt('scalp-variable','Одновременно жирные корни и дискомфорт кожи головы'),opt('unknown','Не могу определить')]},
 signs:{title:'Какие проявления есть на коже головы и волосах?',hint:'Отметьте наблюдаемые признаки. Они не устанавливают диагноз.',options:[opt('scalp-flakes','Чешуйки или перхоть'),opt('scalp-itch','Зуд кожи головы'),opt('scalp-red','Покраснение кожи головы'),opt('scalp-sores','Болезненность, корочки или гнойнички'),opt('hair-shedding','Волосы выпадают с корнем'),opt('hair-breaking','Волосы обламываются по длине'),opt('hair-patches','Появились отдельные очаги поредения'),opt('hair-pattern','Постепенно расширяется пробор или редеют виски/макушка'),opt('none','Выраженных проявлений нет'),opt('unknown','Затрудняюсь ответить')]},
 current:{title:'Что уже используете для кожи головы и волос?',hint:'Укажите текущий уход. Назначенное лечение не меняется по анкете.',options:[opt('none','Ничего не использую'),opt('shampoo','Только шампунь'),opt('hair-basic','Шампунь и кондиционер или маску'),opt('scalp-active','Средство против перхоти или для кожи головы'),opt('hair-serum','Несмываемую сыворотку или спрей'),opt('medical','Лечение по назначению врача'),opt('routine','Есть программа ухода за волосами'),opt('unknown','Не знаю')]},
 experience:{title:'Насколько вы знакомы с уходом за волосами и кожей головы?'},
 preference:{title:'Какой ритм ухода за волосами вам ближе?'}
 };
 return {...q,...variants[q.key]};
}
export function scopedAnswers(a){
 if(a.zones!=='scalp')return a;
 const valid=key=>questionFor(questions.find(q=>q.key===key),a).options.map(o=>o.value);
 const signs=(a.signs||[]).filter(v=>valid('signs').includes(v));
 const observed={'scalp-flakes':'dandruff','scalp-itch':'itch','hair-shedding':'hair-loss','hair-breaking':'hair-damage','hair-patches':'hair-loss','hair-pattern':'hair-thin'};
 const concerns=[...(a.concerns||[]).filter(v=>concernOptions('scalp').some(o=>o.value===v)),...signs.map(v=>observed[v]).filter(Boolean)];
 if(a.hairPattern==='breakage'&&!a.concerns.some(v=>['hair-loss','hair-thin'].includes(v)))concerns.push('hair-damage');
 if(a.behavior==='scalp-fast-oil'||a.behavior==='scalp-variable')concerns.push('scalp-oil');
 const actual=[...new Set(concerns)].filter(v=>!['maintain','unknown'].includes(v));
 return {...a,behavior:valid('behavior').includes(a.behavior)?a.behavior:'unknown',signs:signs.length?signs:['unknown'],current:valid('current').includes(a.current)?a.current:'unknown',concerns:actual.length?actual:[concerns.includes('maintain')?'maintain':'unknown']};
}
export function labelFor(key,value,a={}){const options=key==='concerns'?Object.values(concerns).flat().concat(opt('maintain','Поддерживать состояние'),opt('unknown','Не знаю')):questionFor(questions.find(q=>q.key===key)||{},a).options||[];return options.find(o=>o.value===value)?.label||'Не указано';}
export const budgetOptions=[opt('economy','Экономичный'),opt('medium','Средний'),opt('higher','Выше среднего'),opt('any','Без строгого ограничения'),opt('compare','Хочу понимать эффективность затрат')];
export function validateAnswers(a){
 const missing=questions.map(q=>questionFor(q,a)).filter(q=>q.multi?!Array.isArray(a[q.key])||!a[q.key].length:![...q.options,...(questions.find(x=>x.key===q.key)?.options||[])].some(o=>o.value===a[q.key])).map(q=>q.key);
 if(!budgetOptions.some(o=>o.value===a.budget)) missing.push('budget');
 for(const key of ['concerns','signs']) if(Array.isArray(a[key])){const allowed=key==='concerns'?concernOptions(a.zones):[...questionFor(questions.find(q=>q.key===key),a).options,...questions.find(q=>q.key===key).options];if(a[key].some(v=>!allowed.some(o=>o.value===v)))missing.push(key);if(a[key].length>1&&a[key].some(v=>['none','unknown','maintain'].includes(v)))missing.push(key);}
 if(a.reaction==='allergy'&&!a.allergies?.trim())missing.push('allergies');
 if(a.reaction==='disease'&&!a.disease?.trim())missing.push('disease');
 if(!['no','yes','planning','breastfeeding','unknown','na'].includes(a.pregnancy))missing.push('pregnancy');
 if(!['none','severe-acne','persistent-red','swelling','hair-loss','unknown'].includes(a.redFlag))missing.push('redFlag');
 const optional={hairLossCause:['unknown','aga-confirmed','telogen-confirmed','aa-confirmed','traction-confirmed','scarring-confirmed','other-confirmed'],hairPattern:['unknown','diffuse','pattern','patches','breakage'],hairTrigger:['unknown','none','illness','postpartum','diet','traction'],hairDeficiency:['unknown','none','iron','zinc','biotin'],hairCareFormat:['combined','wash','leaveon'],hairEvidencePreference:['clinical','peptides'],scalpDiagnosis:['unknown','none','seborrheic','psoriasis','other'],hairExtent:['unknown','limited','extensive']};
 for(const [key,allowed] of Object.entries(optional))if(a[key]!==undefined&&!allowed.includes(a[key]))missing.push(key);
 return [...new Set(missing)];
}
