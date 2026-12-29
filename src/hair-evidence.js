// Редакторская сверка первичных публикаций и профессиональных руководств.
// Уровень данных относится к конкретному показанию и способу применения.
export const HAIR_EVIDENCE_VERSION='hair-evidence-1.0';
export const hairSources=[
 {id:'hair-oral-minoxidil',title:'BAD: варианты лечения женского типа выпадения',url:'https://www.bad.org.uk/pils/hair-loss-female-pattern-androgenetic-alopecia',checkedAt:'2026-10-26'},
 {id:'hair-aga',title:'AAD: диагностика и лечение выпадения',url:'https://www.aad.org/public/diseases/hair-loss/treatment/diagnosis-treat',checkedAt:'2026-10-26'},
 {id:'hair-fphl',title:'AAD: женский тип выпадения',url:'https://www.aad.org/public/diseases/hair-loss/types/female-pattern',checkedAt:'2026-10-26'},
 {id:'hair-aa',title:'AAD: лечение очаговой алопеции',url:'https://www.aad.org/public/diseases/hair-loss/types/alopecia/treatment',checkedAt:'2026-10-26'},
 {id:'hair-aa-guideline',title:'BAD: руководство по очаговой алопеции',url:'https://academic.oup.com/bjd/article/194/2/e56/8322888',checkedAt:'2026-10-26'},
 {id:'hair-sd',title:'AAD: себорейный дерматит',url:'https://www.aad.org/public/diseases/a-z/seborrheic-dermatitis-treatment',checkedAt:'2026-10-26'},
 {id:'hair-sd-bad',title:'BAD: себорейный дерматит',url:'https://www.bad.org.uk/pils/seborrhoeic-dermatitis',checkedAt:'2026-10-26'},
 {id:'hair-adenosine',title:'Oura et al., аденозин: пилотное РКИ, 30 женщин',url:'https://pubmed.ncbi.nlm.nih.gov/19239555/',checkedAt:'2026-10-26'},
 {id:'hair-adenosine-meta',title:'Систематический обзор и метаанализ аденозина, 2025',url:'https://pubmed.ncbi.nlm.nih.gov/40867538/',checkedAt:'2026-10-26'},
 {id:'hair-melatonin',title:'Fischer et al., мелатонин: пилотное РКИ, 40 женщин',url:'https://pubmed.ncbi.nlm.nih.gov/14996107/',checkedAt:'2026-10-26'},
 {id:'hair-procyanidin',title:'Takahashi et al., процианидин B2: небольшое РКИ',url:'https://pubmed.ncbi.nlm.nih.gov/11406858/',checkedAt:'2026-10-26'},
 {id:'hair-caffeine',title:'Celleno et al., исследование шампуня DMG-Na + кофеин',url:'https://pubmed.ncbi.nlm.nih.gov/40820949/',checkedAt:'2026-10-26'},
 {id:'hair-5ari',title:'Gupta et al., сравнительные данные при мужской АГА',url:'https://pubmed.ncbi.nlm.nih.gov/35107565/',checkedAt:'2026-10-26'},
 {id:'hair-aa-triamcinolone',title:'Профессиональное руководство: инъекционный триамцинолон',url:'https://richtlijnendatabase.nl/richtlijn/alopecia_areata/medicamenteuze_behandeling_bij_volwassenen_2024.html',checkedAt:'2026-10-26'},
 {id:'hair-handbook',title:'Предоставленный справочник: ограниченные косметические данные',path:'/src/references/active-handbook.md',checkedAt:'2026-10-26'}
];
const item=(id,name,inci,level,indication,route,note,sourceIds)=>({id,name,inci,level,indication,route,note,sourceIds});
export const hairEvidence=[
 item('minoxidil','Миноксидил наружный','Minoxidil','clinical','aga','Кожа головы, наружная лекарственная форма','Клинический вариант при АГА. Форма и противопоказания определяются индивидуально.',['hair-aga','hair-fphl']),
 item('minoxidil-oral','Миноксидил внутрь','Minoxidil','medical-offlabel','aga','Системное лечение','Отдельный врачебный вариант вне косметического ухода; не заменять наружное средство таблетками самостоятельно.',['hair-oral-minoxidil']),
 item('finasteride','Финастерид','Finasteride','clinical','aga','Лекарство, способ применения по регистрации','Данные при АГА, прежде всего у мужчин. Репродуктивные ограничения; не добавляется в косметический график.',['hair-5ari','hair-fphl']),
 item('dutasteride','Дутастерид','Dutasteride','medical-offlabel','aga','Лекарственное лечение','Есть клинические данные, но разрешённость показания зависит от страны. Не автоматическая замена финастериду.',['hair-5ari']),
 item('spironolactone','Спиронолактон','Spironolactone','medical-offlabel','aga-female','Системное лечение','Вариант для отдельных пациенток с женским типом выпадения; нужны противопоказания и врачебный контроль.',['hair-fphl']),
 item('triamcinolone','Триамцинолон ацетонид','Triamcinolone Acetonide','clinical','aa','Внутриочаговое введение врачом','Для определённых случаев очаговой алопеции, не для любого выпадения.',['hair-aa-triamcinolone']),
 item('baricitinib','Барицитиниб','Baricitinib','clinical','aa-severe','Системное лечение','Для определённых случаев тяжёлой очаговой алопеции. Нужны обследование и контроль рисков.',['hair-aa']),
 item('ritlecitinib','Ритлецитиниб','Ritlecitinib','clinical','aa-severe','Системное лечение','Тяжёлая очаговая алопеция; возраст и регистрация проверяются врачом.',['hair-aa']),
 item('deuruxolitinib','Деуруксолитиниб','Deuruxolitinib','clinical','aa-severe','Системное лечение','Тяжёлая очаговая алопеция у подходящих пациентов; не косметический актив.',['hair-aa']),
 item('dpcp','Дифенилциклопропенон (DPCP)','Diphenylcyclopropenone','specialist','aa','Контактная иммунотерапия в клинике','Специализированный вариант; не средство для самостоятельного смешивания или нанесения.',['hair-aa-guideline','hair-aa-triamcinolone']),
 item('ketoconazole','Кетоконазол','Ketoconazole','clinical','seborrheic','Лекарственный шампунь/наружная форма','Против себорейного дерматита; не установленный стимулятор роста при АГА.',['hair-sd']),
 item('ciclopirox','Циклопирокс','Ciclopirox','clinical','seborrheic','Лекарственный шампунь','Вариант против себорейного дерматита по показаниям.',['hair-sd']),
 item('selenium-sulfide','Сульфид селена','Selenium Sulfide','clinical','seborrheic','Шампунь по местной инструкции','Против перхоти/себорейного дерматита; не лечение миниатюризации фолликулов.',['hair-sd-bad']),
 item('roflumilast','Рофлумиласт','Roflumilast','clinical','seborrheic','Лекарственная наружная форма','Для себорейного дерматита по регистрации и показаниям; не актив для обычного бальзама.',['hair-sd']),
 item('piroctone','Пироктон оламин','Piroctone Olamine','symptom','dandruff','Шампунь против перхоти','Актив под чешуйки и перхоть, не средство от любого выпадения.',['hair-handbook']),
 item('salicylic','Салициловая кислота','Salicylic Acid','symptom','scales','Смываемая формула для кожи головы','Работает с чешуйками; не заменяет противогрибковый актив и не выбирается при раздражении.',['hair-handbook']),
 item('allantoin','Аллантоин','Allantoin','symptom','itch','Готовая формула для кожи головы','Комфорт при допустимой переносимости; не лечит причину выпадения.',['hair-handbook']),
 item('dipotassium-glycyrrhizate','Дикалий глицирризат','Dipotassium Glycyrrhizate','symptom','itch','Готовая формула для кожи головы','Успокаивающее направление, не доказанный стимулятор роста.',['hair-handbook']),
 item('niacinamide','Ниацинамид','Niacinamide','symptom','oil','Готовая формула для кожи головы','Косметическое направление при жирности; не антиандрогенное лечение.',['hair-handbook']),
 item('caffeine','Кофеин','Caffeine','limited','adjunct','Шампунь или несмываемая формула для кожи головы','Предварительные клинические данные; исследована в том числе комбинация, не любой шампунь.',['hair-caffeine']),
 item('adenosine','Аденозин','Adenosine','limited','adjunct-density','Несмываемый лосьон для кожи головы','Есть положительные небольшие исследования, но объединённые основные показатели в метаанализе не достигли статистической значимости. Не доказана равноценность миноксидилу.',['hair-adenosine','hair-adenosine-meta']),
 item('melatonin','Мелатонин наружный','Melatonin','research','adjunct','Только исследовательский/врачебный контекст','Малое пилотное исследование; гормональная молекула, возможна системная экспозиция. Не выбирается автоматически.',['hair-melatonin']),
 item('procyanidin-b2','Процианидин B2','Procyanidin B2','research','adjunct','Исследованный наружный тоник','Небольшое исследование у мужчин; нельзя приравнивать любой экстракт яблока к изученной молекуле. Не автоматическое назначение.',['hair-procyanidin']),
 item('peptide-biotin','Биотиноил трипептид-1','Biotinoyl Tripeptide-1','preliminary','adjunct','Несмываемая косметика для кожи головы','Самостоятельная клиническая эффективность при выпадении недостаточно установлена.',['hair-handbook']),
 item('peptide-scalp3','Ацетил тетрапептид-3','Acetyl Tetrapeptide-3','preliminary','adjunct','Несмываемая косметика для кожи головы','Предварительный косметический вариант, не подтверждённая замена лекарству.',['hair-handbook']),
 item('peptide-copper','Медный трипептид-1','Copper Tripeptide-1','preliminary','adjunct','Несмываемая косметика для кожи головы','Данные о коже и лабораторных эффектах не доказывают лечение алопеции.',['hair-handbook']),
 item('saw-palmetto','Экстракт сереноа','Serenoa Serrulata Fruit Extract','preliminary','adjunct','Исследования отдельных составов','Недостаточно оснований считать эквивалентом финастерида. Не выбирается автоматически.',['hair-handbook']),
 item('iron','Железо','Iron','deficiency','deficiency','Коррекция подтверждённого дефицита врачом','Не добавка всем и не актив шампуня. Нужны установленный дефицит и подходящая форма.',['hair-aga']),
 item('zinc-deficiency','Цинк при дефиците','Zinc','deficiency','deficiency','Коррекция подтверждённого дефицита врачом','Не смешивать с наружным Zinc PCA; без дефицита не рекомендовать приём.',['hair-aga']),
 item('biotin-deficiency','Биотин при дефиците','Biotin','deficiency','deficiency','Коррекция подтверждённого дефицита врачом','Не средство от любого выпадения; не назначается по одной жалобе.',['hair-aga'])
];
export const hairLevelLabels={clinical:'Клиническое лечение по показанию','medical-offlabel':'Врачебный вариант; регистрация зависит от показания',specialist:'Специализированное лечение',symptom:'Под конкретный симптом кожи головы',limited:'Ограниченные клинические данные',preliminary:'Предварительные косметические данные',research:'Исследовательский вариант, не автоматический выбор',deficiency:'Только при подтверждённом дефиците'};
export const hairIngredientSpecs=hairEvidence.filter(i=>['spironolactone','triamcinolone','baricitinib','ritlecitinib','deuruxolitinib','dpcp','ciclopirox','selenium-sulfide','roflumilast','melatonin','procyanidin-b2','iron','biotin-deficiency'].includes(i.id)).map(i=>({...i,group:['melatonin','procyanidin-b2'].includes(i.id)?'research-active':'medicine',medical:!['melatonin','procyanidin-b2'].includes(i.id)}));
