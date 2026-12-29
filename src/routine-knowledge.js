// Проверено вручную при разработке 2026-10-26. Это локальные заметки, не внешние запросы приложения.
export const ROUTINE_KNOWLEDGE_VERSION='routine-5.3';
export const routineSources=[
 {id:'caffeine-shampoo-trial',url:'https://pubmed.ncbi.nlm.nih.gov/40820949/',title:'Исследование шампуня DMG-Na + Caffeine, 2025',checkedAt:'2026-10-26',scope:'Исследована конкретная комбинированная формула у мужчин с АГА. Результат не доказывает одинаковую эффективность любого кофеинового шампуня или бальзама.'},
 {id:'aad-hair-symptoms',url:'https://www.aad.org/public/diseases/hair-loss/insider/begin',title:'AAD: Hair loss signs and symptoms',checkedAt:'2026-10-26',scope:'Внезапное и очаговое выпадение, болезненность и воспаление требуют выяснения причины, не диагноза по анкете.'},
 {id:'cir-glucosides',url:'https://journals.sagepub.com/doi/10.1177/1091581813497764',title:'CIR: Alkyl glucosides',checkedAt:'2026-10-26',scope:'Функция ПАВ; безопасность зависит от нераздражающей формулы, не от одного названия.'},
 {id:'cir-isethionates',url:'https://www.cir-safety.org/sites/default/files/iseth092013final.pdf',title:'CIR: Isethionate salts',checkedAt:'2026-10-26',scope:'ПАВ в смываемых формулах; раздражение зависит от всей системы и условий применения.'},
 {id:'aad-cleansing',url:'https://www.aad.org/public/everyday-care/skin-care-basics/care/face-washing-101',title:'AAD: Face washing 101',checkedAt:'2026-10-26',scope:'Щадящее очищение утром и вечером; переносимость и отсутствие трения.'},
 {id:'aad-spf',url:'https://www.aad.org/public/everyday-care/sun-protection/shade-clothing-sunscreen/choosing-right-sunscreen',title:'AAD: Choosing sunscreen',checkedAt:'2026-10-26',scope:'Широкий спектр UVA/UVB, SPF не ниже 30, водостойкость; тон при пигментации.'},
 {id:'aad-acne',url:'https://www.aad.org/public/diseases/acne/derm-treat/treat/',title:'AAD: Acne treatment',checkedAt:'2026-10-26',scope:'Лекарственные ретиноиды при акне, различие лекарств и косметики, вечернее применение.'},
 {id:'cir-sls',url:'https://journals.sagepub.com/doi/10.3109/10915818309142005',title:'CIR: Sodium Lauryl Sulfate safety assessment',checkedAt:'2026-10-26',scope:'Раздражение зависит от формулы, концентрации, экспозиции и смывания. Не универсальный запрет SLS.'},
 {id:'cir-glycerin',url:'https://cir-safety.org/sites/default/files/glycer_122014_FR.pdf',title:'CIR: Glycerin',checkedAt:'2026-10-26',scope:'Глицерин — функциональный увлажнитель, а не обязательный самостоятельный целевой этап.'},
 {id:'minoxidil-women-foam',url:'https://dailymed.nlm.nih.gov/dailymed/lookup.cfm?setid=dbda95f2-11a8-4b2f-af45-b791342fff70&version=4',title:'DailyMed: women’s minoxidil foam 5%',checkedAt:'2026-10-26',scope:'Пример инструкции США: 5% пена для женщин один раз в день. Не универсальная персональная схема.'},
 {id:'minoxidil-women-options',url:'https://medlineplus.gov/ency/article/001173.htm',title:'MedlinePlus: Female pattern baldness',checkedAt:'2026-10-26',scope:'Варианты включают 2% раствор и 5% пену. Форма, показания и местная инструкция имеют значение.'},
 {id:'ferment-lotion-study',url:'https://pubmed.ncbi.nlm.nih.gov/37803101/',title:'Исследование конкретного лосьона с ферментными лизатами, 2023',checkedAt:'2026-10-26',scope:'Данные отдельной формулы не переносятся на любой фермент или обещание восстановления микробиома.'},
 {id:'lysate-pilot',url:'https://pubmed.ncbi.nlm.nih.gov/41709889/',title:'Пилотное исследование лизата Lactobacillus lactis, 2026',checkedAt:'2026-10-26',scope:'В пилотном исследовании атопического дерматита эффективность не подтверждена. Не выдавать лизаты за лечение.'}
];
export const component=(name,inci,role)=>({name,inci,role});
export const washingBase=[component('Коко-глюкозид','Coco-Glucoside','Пример очищающего ПАВ, не лечебный актив'),component('Децилглюкозид','Decyl Glucoside','Другой вариант моющей основы'),component('Кокоилизетионат натрия','Sodium Cocoyl Isethionate','Вариант ПАВ в смываемой формуле')];
export const lipidBase=[component('Церамиды NP / AP / EOP','Ceramide NP / Ceramide AP / Ceramide EOP','Поддержка барьерных липидов'),component('Холестерин','Cholesterol','Липидный компонент барьерной формулы'),component('Линолевая кислота','Linoleic Acid','Жирная кислота в составе липидной системы')];
export const comfortBase=[component('Пантенол','Panthenol','Поддержка комфорта и увлажнения'),component('Эктоин','Ectoin','Дополнительная поддержка переносимости')];
export const waterSupport=[component('Глицерин','Glycerin','Вспомогательный увлажнитель'),component('Гиалуронат натрия','Sodium Hyaluronate','Дополнительное удержание влаги')];
export const microbiomeOptions=[component('Инулин','Inulin','Маркируется как пребиотический компонент; эффект конкретной формулы требует данных'),component('Альфа-глюкан олигосахарид','Alpha-Glucan Oligosaccharide','Необязательный компонент; не доказательство восстановления микробиома'),component('Лизат фермента лактобактерий','Lactobacillus Ferment Lysate','Не живой пробиотик; исследования отдельных формул нельзя переносить на любой лизат')];
// Дополнительное распознавание INCI, без присвоения лечебной эффективности.
export const routineIngredientSpecs=[
 ['coco-glucoside','Коко-глюкозид','Coco-Glucoside',[],'surfactant',['Очищающий ПАВ'],['cir-glucosides']],
 ['decyl-glucoside','Децилглюкозид','Decyl Glucoside',[],'surfactant',['Очищающий ПАВ'],['cir-glucosides']],
 ['sodium-cocoyl-isethionate','Кокоилизетионат натрия','Sodium Cocoyl Isethionate',[],'surfactant',['Очищающий ПАВ'],['cir-isethionates']],
 ['sls','Лаурилсульфат натрия','Sodium Lauryl Sulfate',['SLS'],'surfactant',['Очищающий ПАВ; переносимость зависит от формулы'],['cir-sls']],
 ['inulin','Инулин','Inulin',[],'microbiome-context',['Пребиотическое позиционирование не доказывает эффект конкретной формулы'],[]],
 ['alpha-glucan-oligosaccharide','Альфа-глюкан олигосахарид','Alpha-Glucan Oligosaccharide',[],'microbiome-context',['Данных для обещания восстановления микробиома недостаточно'],[]],
 ['lactobacillus-ferment-lysate','Лизат фермента лактобактерий','Lactobacillus Ferment Lysate',[],'microbiome-context',['Сведения об отдельных формулах не переносятся на все лизаты'],['ferment-lotion-study','lysate-pilot']]
];

