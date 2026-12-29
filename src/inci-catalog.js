import {ingredients as careIngredients} from './knowledge.js';
import imported from './data/ingredient-import.js';
import updates from './data/inci-updates.js';

export const INCI_VERSION='inci-2026.10.27.1'+(updates.ingredients.length?'+'+updates.version:'');
export const normalizeName=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/[‐‑–—]/g,'-').replace(/[.]/g,'').replace(/\s*\/\s*/g,'/').replace(/\s*-\s*/g,'-').replace(/\s+/g,' ').trim();
export const inciSources={
 workbook:{title:'Предоставленная таблица ингредиентов',path:'docs/'+imported.sourceFile,type:'supplied',retrievedAt:'2026-10-27',reviewedAt:null},
 cosing:{title:'Европейская комиссия: назначение и границы CosIng',url:'https://single-market-economy.ec.europa.eu/sectors/cosmetics/cosmetic-ingredient-database_en',type:'reference-scope',retrievedAt:'2026-10-27',reviewedAt:'2026-10-27'},
 fdaAllergens:{title:'FDA: Allergens in Cosmetics',url:'https://www.fda.gov/cosmetics/cosmetic-ingredients/allergens-cosmetics',type:'allergen-information',retrievedAt:'2026-10-27',reviewedAt:'2026-10-27'},
 aadRetinoids:{title:'AAD: Retinoid or retinol?',url:'https://www.aad.org/public/everyday-care/skin-care-secrets/anti-aging/retinoid-retinol',type:'clinical-guidance',retrievedAt:'2026-10-27',reviewedAt:'2026-10-27'},
 aadPregnancy:{title:'AAD: Pregnancy skin care',url:'https://www.aad.org/public/everyday-care/skin-care-secrets/routine/pregnancy-skin-care',type:'clinical-guidance',retrievedAt:'2026-10-27',reviewedAt:'2026-10-27'},
 cirGlycerin:{title:'CIR: Safety Assessment of Glycerin',url:'https://www.cir-safety.org/supplementaldoc/safety-assessment-glycerin-used-cosmetics-0',type:'review-index',retrievedAt:'2026-10-27',reviewedAt:'2026-10-27'},
 editorial:{title:'Локальная функциональная классификация SkinDesk',type:'editorial',retrievedAt:'2026-10-27',reviewedAt:null}
};
export const functionGroups={
 base:['Основа и растворитель','Помогает распределить и растворить компоненты.'],
 humectant:['Увлажнение','Может удерживать воду в роговом слое.'],
 emollient:['Смягчение','Смягчает поверхность и улучшает распределение средства.'],
 occlusive:['Уменьшение потери влаги','Образует защитную плёнку.'],
 silicone:['Силикон, скольжение и плёнка','Меняет текстуру и распределение; не является автоматическим противопоказанием при акне.'],
 emulsifier:['Стабилизация эмульсии','Помогает соединять водную и масляную части.'],
 surfactant:['Очищение / поверхностно-активная функция','Свойства очищения зависят от всей моющей системы.'],
 preservative:['Консервация','Помогает защищать формулу от микробного загрязнения; наличие не доказывает её микробиологическую безопасность.'],
 booster:['Поддержка консервации','Дополняет систему защиты формулы.'],
 chelator:['Связывание ионов металлов','Может поддерживать стабильность формулы.'],
 thickener:['Вязкость и стабилизация','Задаёт текстуру и устойчивость средства.'],
 film:['Плёнкообразование','Создаёт плёнку на коже или волосах.'],
 ph:['Регулировка pH','Наличие компонента не раскрывает pH готового продукта.'],
 fattyAlcohol:['Жирный спирт','Смягчает и структурирует формулу; свойства отличаются от этанола.'],
 alcohol:['Летучий спирт / растворитель','Может усиливать сухость и жжение; значение зависит от количества и формата.'],
 barrier:['Липидная поддержка','Может дополнять липидную систему кожного барьера.'],
 soothing:['Кондиционирование и комфорт','Может поддерживать комфорт кожи; эффект формулы не установлен по INCI.'],
 antioxidant:['Антиоксидантная функция','Может защищать компоненты или кожу от окисления; клинический эффект формулы неизвестен.'],
 target:['Целевой косметический компонент','Значение зависит от конкретной формы, дозировки и готового средства.'],
 acid:['Отшелушивающая / кондиционирующая функция','Выраженность зависит от концентрации, pH и времени контакта.'],
 retinoid:['Ретиноид','Может применяться для ухода при неровном тоне, рельефе и возрастных изменениях; формы не равноценны.'],
 peptide:['Пептид','Данные одного пептида не переносятся на остальные пептиды или на всю формулу.'],
 protein:['Белок / гидролизат','Кондиционирует поверхность кожи или стержень волоса.'],
 amino:['Аминокислота','Увлажняющая и кондиционирующая функция.'],
 enzyme:['Энзим','Функция и активность зависят от формы и условий готового средства.'],
 botanical:['Растительный / биологический компонент','Экстракты различаются по составу и стандартизации; эффект без этих данных ограниченно предсказуем.'],
 essential:['Эфирное масло','Ароматическое сырьё; натуральное происхождение не исключает чувствительности.'],
 fragrance:['Ароматизация','Ароматический компонент или смесь; не раскрывает полный состав отдушки.'],
 uv:['УФ-фильтр / пигмент','SPF, UVA-защита и фотостабильность определяются испытаниями готовой формулы.'],
 pigment:['Краситель / пигмент','Придаёт цвет или непрозрачность.'],
 absorbent:['Абсорбция / матирование','Может поглощать избыток влаги или себума; частота и формат важны при сухости.'],
 medicine:['Лекарственный компонент','Схему применения определяет врач, INCI не заменяет назначение.']
};
// Exact entries, not suffix guesses. Editorial function labels are explicitly unverified.
const additions={
 humectant:`Sodium PCA|Натрия PCA;PCA|Пирролидонкарбоновая кислота;Sodium Lactate|Лактат натрия;Pentylene Glycol|Пентиленгликоль;Hexylene Glycol|Гексиленгликоль;Hydroxyethyl Urea|Гидроксиэтилмочевина;Trehalose|Трегалоза;Xylitol|Ксилит;Saccharide Isomerate|Сахарид изомерат;Sodium Acetylated Hyaluronate|Ацетилированный гиалуронат натрия;Sodium Hyaluronate Crosspolymer|Сшитый гиалуронат натрия;Polyglutamic Acid|Полиглутаминовая кислота;Biosaccharide Gum-1|Биосахаридная камедь-1;Hydrolyzed Hyaluronic Acid|Гидролизованная гиалуроновая кислота;Inulin|Инулин;Alpha-Glucan Oligosaccharide|Альфа-глюкан олигосахарид`,
 emollient:`C12-15 Alkyl Benzoate|Алкилбензоат C12-15;Dicaprylyl Carbonate|Дикаприлилкарбонат;Coco-Caprylate/Caprate|Коко-каприлат/капрат;Ethylhexyl Stearate|Этилгексилстеарат;Cetyl Palmitate|Цетилпальмитат;Diisopropyl Adipate|Диизопропиладипат;Hydrogenated Polyisobutene|Гидрогенизированный полиизобутен;Helianthus Annuus Seed Oil|Подсолнечное масло;Prunus Amygdalus Dulcis Oil|Миндальное масло;Argania Spinosa Kernel Oil|Аргановое масло;Ricinus Communis Seed Oil|Касторовое масло;Persea Gratissima Oil|Масло авокадо;Vitis Vinifera Seed Oil|Масло виноградной косточки;Squalene|Сквален`,
 occlusive:`Cera Alba|Пчелиный воск;Cera Microcristallina|Микрокристаллический воск;Ozokerite|Озокерит;Paraffin|Парафин`,
 silicone:`Dimethiconol|Диметиконол;Amodimethicone|Амодиметикон;Cyclohexasiloxane|Циклогексасилоксан;Cyclomethicone|Циклометикон;Phenyl Trimethicone|Фенилтриметикон;PEG-12 Dimethicone|ПЭГ-12 диметикон;Bis-Aminopropyl Dimethicone|Бис-аминопропилдиметикон;Trimethylsiloxysilicate|Триметилсилоксисиликат`,
 emulsifier:`Polysorbate 60|Полисорбат-60;Polysorbate 80|Полисорбат-80;Sorbitan Stearate|Сорбитанстеарат;Sorbitan Oleate|Сорбитанолеат;Sucrose Stearate|Сахарозы стеарат;Glyceryl Stearate Citrate|Глицерилстеарат цитрат;Polyglyceryl-3 Methylglucose Distearate|Полиглицерил-3 метилглюкозы дистеарат;Hydrogenated Lecithin|Гидрогенизированный лецитин;Glyceryl Oleate|Глицерилолеат;PEG-40 Hydrogenated Castor Oil|ПЭГ-40 гидрогенизированное касторовое масло;Sodium Stearoyl Glutamate|Стеароилглутамат натрия`,
 surfactant:`Coco-Glucoside|Кокоглюкозид;Lauryl Glucoside|Лаурилглюкозид;Sodium Cocoyl Isethionate|Кокоилизетионат натрия;Sodium Lauroyl Sarcosinate|Лауроилсаркозинат натрия;Sodium Cocoyl Glutamate|Кокоилглутамат натрия;Disodium Cocoyl Glutamate|Динатрия кокоилглутамат;Sodium Methyl Cocoyl Taurate|Метилкокоилтаурат натрия;Disodium Laureth Sulfosuccinate|Лауретсульфосукцинат динатрия;Sodium C14-16 Olefin Sulfonate|Олефинсульфонат C14-16 натрия;Cocamidopropyl Hydroxysultaine|Кокамидопропилгидроксисультаин;Coco-Betaine|Кокобетаин;Sodium Cocoamphoacetate|Кокоамфоацетат натрия;Behentrimonium Chloride|Бегентримония хлорид;Behentrimonium Methosulfate|Бегентримония метосульфат;Cetrimonium Chloride|Цетримония хлорид;Stearamidopropyl Dimethylamine|Стеарамидопропилдиметиламин`,
 preservative:`Propylparaben|Пропилпарабен;Ethylparaben|Этилпарабен;Butylparaben|Бутилпарабен;Dehydroacetic Acid|Дегидроуксусная кислота;Chlorphenesin|Хлорфенезин;Methylisothiazolinone|Метилизотиазолинон;Methylchloroisothiazolinone|Метилхлоризотиазолинон;DMDM Hydantoin|ДМДМ гидантоин;Diazolidinyl Urea|Диазолидинилмочевина;Imidazolidinyl Urea|Имидазолидинилмочевина;Sodium Dehydroacetate|Дегидроацетат натрия`,
 booster:`Caprylyl Glycol|Каприлилгликоль;1,2-Hexanediol|1,2-гександиол;Glyceryl Caprylate|Глицерилкаприлат;Hydroxyacetophenone|Гидроксиацетофенон`,
 chelator:`Tetrasodium EDTA|Тетранатрия ЭДТА;Sodium Phytate|Фитат натрия;Trisodium Ethylenediamine Disuccinate|Этилендиаминдисукцинат тринатрия;Caprylhydroxamic Acid|Каприлгидроксамовая кислота`,
 thickener:`Hydroxyethylcellulose|Гидроксиэтилцеллюлоза;Cellulose Gum|Целлюлозная камедь;Acrylates/C10-30 Alkyl Acrylate Crosspolymer|Акрилатный кроссполимер;Sodium Polyacrylate|Полиакрилат натрия;Ammonium Acryloyldimethyltaurate/VP Copolymer|Акрилоилдиметилтаурат/ВП сополимер;Sclerotium Gum|Склероциевая камедь;Carrageenan|Каррагинан`,
 film:`PVP|Поливинилпирролидон;VP/VA Copolymer|ВП/ВА сополимер;Polyquaternium-7|Поликватерниум-7;Polyquaternium-10|Поликватерниум-10;Pullulan|Пуллулан;Acrylates Copolymer|Акрилатный сополимер`,
 ph:`Potassium Hydroxide|Гидроксид калия;Triethanolamine|Триэтаноламин;Tromethamine|Трометамин;Arginine|Аргинин;Sodium Citrate|Цитрат натрия`,
 fattyAlcohol:`Stearyl Alcohol|Стеариловый спирт;Behenyl Alcohol|Бегениловый спирт;Myristyl Alcohol|Миристиловый спирт;Arachidyl Alcohol|Арахидиловый спирт`,
 alcohol:`Alcohol|Этанол;Isopropyl Alcohol|Изопропиловый спирт`,
 barrier:`Ceramide AP|Церамид AP;Ceramide EOP|Церамид EOP;Ceramide NS|Церамид NS;Ceramide NG|Церамид NG;Phytosphingosine|Фитосфингозин;Sphingosine|Сфингозин;Stearic Acid|Стеариновая кислота;Palmitic Acid|Пальмитиновая кислота;Oleic Acid|Олеиновая кислота;Linolenic Acid|Линоленовая кислота`,
 soothing:`Bisabolol|Бисаболол;Madecassoside|Мадекассосид;Asiaticoside|Азиатикозид;Beta-Glucan|Бета-глюкан;Dipotassium Glycyrrhizate|Глицирризинат калия`,
 antioxidant:`Tocopheryl Acetate|Ацетат токоферола;Ascorbyl Palmitate|Аскорбилпальмитат;Ascorbyl Tetraisopalmitate|Аскорбилтетраизопальмитат;Tetrahexyldecyl Ascorbate|Тетрагексилдецил аскорбат;3-O-Ethyl Ascorbic Acid|3-O-этил аскорбиновая кислота;BHT|Бутилгидрокситолуол;Butylated Hydroxyanisole|Бутилгидроксианизол;Glutathione|Глутатион`,
 peptide:`Acetyl Hexapeptide-8|Ацетилгексапептид-8;Palmitoyl Tetrapeptide-7|Пальмитоилтетрапептид-7;Palmitoyl Pentapeptide-4|Пальмитоилпентапептид-4;Palmitoyl Tripeptide-5|Пальмитоилтрипептид-5;Acetyl Tetrapeptide-5|Ацетилтетрапептид-5;Dipeptide-2|Дипептид-2`,
 protein:`Hydrolyzed Keratin|Гидролизованный кератин;Hydrolyzed Wheat Protein|Гидролизованный пшеничный белок;Hydrolyzed Rice Protein|Гидролизованный рисовый белок;Hydrolyzed Silk|Гидролизованный шёлк;Hydrolyzed Collagen|Гидролизованный коллаген;Keratin|Кератин`,
 amino:`Glycine|Глицин;Serine|Серин;Alanine|Аланин;Proline|Пролин;Lysine|Лизин;Glutamic Acid|Глутаминовая кислота;Threonine|Треонин;Sodium Cocoyl Amino Acids|Кокоильные аминокислоты натрия;Sesame Amino Acids|Аминокислоты кунжута`,
 enzyme:`Papain|Папаин;Bromelain|Бромелайн;Subtilisin|Субтилизин`,
 botanical:`Aloe Barbadensis Leaf Extract|Экстракт алоэ;Glycyrrhiza Glabra Root Extract|Экстракт солодки;Chamomilla Recutita Flower Extract|Экстракт ромашки;Calendula Officinalis Flower Extract|Экстракт календулы;Rosmarinus Officinalis Leaf Extract|Экстракт розмарина;Panax Ginseng Root Extract|Экстракт женьшеня;Oryza Sativa Extract|Экстракт риса;Saccharomyces Ferment Filtrate|Фильтрат фермента сахаромицетов;Galactomyces Ferment Filtrate|Фильтрат фермента галактомицетов;Bifida Ferment Lysate|Лизат фермента бифидобактерий;Lactobacillus Ferment|Фермент лактобацилл;Laminaria Digitata Extract|Экстракт ламинарии;Tremella Fuciformis Sporocarp Extract|Экстракт тремеллы;Rosa Damascena Flower Water|Гидролат дамасской розы;Cucumis Sativus Fruit Extract|Экстракт огурца;Houttuynia Cordata Extract|Экстракт хауттюйнии`,
 essential:`Citrus Aurantium Bergamia Peel Oil|Бергамотовое эфирное масло;Citrus Limon Peel Oil|Лимонное эфирное масло;Mentha Piperita Oil|Эфирное масло мяты;Eucalyptus Globulus Leaf Oil|Эфирное масло эвкалипта;Rosmarinus Officinalis Leaf Oil|Эфирное масло розмарина`,
 fragrance:`Geraniol|Гераниол;Citronellol|Цитронеллол;Eugenol|Эвгенол;Isoeugenol|Изоэвгенол;Coumarin|Кумарин;Hexyl Cinnamal|Гексилциннамаль;Benzyl Salicylate|Бензилсалицилат;Benzyl Benzoate|Бензилбензоат;Alpha-Isomethyl Ionone|Альфа-изометилионон;Hydroxycitronellal|Гидроксицитронеллаль;Menthol|Ментол`,
 uv:`Ethylhexyl Triazone|Этилгексилтриазон;Methylene Bis-Benzotriazolyl Tetramethylbutylphenol|Бисоктризол;Drometrizole Trisiloxane|Дрометризол трисилоксан;Butyl Methoxydibenzoylmethane|Авобензон;Ethylhexyl Methoxycinnamate|Октиноксат;Octocrylene|Октокрилен;Homosalate|Гомосалат;Ethylhexyl Salicylate|Октисалат;Phenylbenzimidazole Sulfonic Acid|Энсулизол;Diethylhexyl Butamido Triazone|Диэтилгексилбутамидотриазон`,
 pigment:`CI 77491|Красный оксид железа;CI 77492|Жёлтый оксид железа;CI 77499|Чёрный оксид железа;CI 77007|Ультрамарин;Mica|Слюда`,
 absorbent:`Bentonite|Бентонит;Talc|Тальк;Zea Mays Starch|Кукурузный крахмал;Aluminum Starch Octenylsuccinate|Октенилсукцинат алюминия крахмала`
};
const categoryMap=[[/Жирный спирт/,'fattyAlcohol'],[/Летучий спирт/,'alcohol'],[/Эфирное масло/,'essential'],[/Силикон/,'silicone'],[/Усилитель консервации/,'booster'],[/Консервант/,'preservative'],[/Хелатор/,'chelator'],[/Регулятор pH/,'ph'],[/ПАВ/,'surfactant'],[/Эмульгатор/,'emulsifier'],[/Загуститель|вязкости/,'thickener'],[/Липид барьера/,'barrier'],[/Окклюзив/,'occlusive'],[/Эмолент|Растительное масло/,'emollient'],[/Увлажнитель|увлажнитель/,'humectant'],[/Успокаивающий/,'soothing'],[/Растительный/,'botanical'],[/Аромат/,'fragrance'],[/Ретиноид/,'retinoid'],[/AHA|BHA|PHA/,'acid'],[/Антиоксидант/,'antioxidant'],[/Абсорбент/,'absorbent'],[/Основа/,'base']];
const separateAliases=new Set(Object.values(additions).flatMap(v=>v.split(';').map(row=>normalizeName(row.split('|')[0]))).concat(['hyaluronic acid','alpha-arbutin','alcohol','ethanol']));
const ambiguous=new Set(['витамин c','витамин e','церамиды','глина','bha','pha']);
const catalogue=new Map();
for(const old of careIngredients){
 const key=normalizeName(old.inci);
 if(catalogue.has(key))continue;
 catalogue.set(key,{...old,aliases:[...new Set([old.name,...old.aliases])].filter(a=>!separateAliases.has(normalizeName(a))&&!ambiguous.has(normalizeName(a))),status:'unverified',reviewedAt:null,sourceIds:['editorial'],sourceClaims:[],evidence:'Локальная запись, независимая проверка не выполнена',ocr:[],version:INCI_VERSION,receivedAt:'2026-10-27'});
}
for(const row of imported.ingredients){
 const key=normalizeName(row.inci),old=catalogue.get(key),group=categoryMap.find(([re])=>re.test(row.category))?.[1]||old?.group||'target';
 catalogue.set(key,{...old,id:old?.id||'inci-'+key.replace(/[^a-z0-9]+/g,'-'),inci:row.inci,name:row.name,aliases:[...new Set([...(old?.aliases||[]),row.name])],group,functions:[row.function],goals:old?.goals||[],restrictions:[row.note],tolerance:row.caution,evidence:'Предварительная запись из таблицы, без независимой экспертной проверки',status:'supplied-unverified',sourceIds:['workbook'],sourceRow:row.sourceRow,sourceClaims:[],reviewedAt:null,ocr:[],version:INCI_VERSION,receivedAt:'2026-10-27'});
}
for(const [group,rows] of Object.entries(additions))for(const row of rows.split(';')){
 const [inci,name]=row.split('|'),key=normalizeName(inci),old=catalogue.get(key);
 if(!old)catalogue.set(key,{id:'inci-'+key.replace(/[^a-z0-9]+/g,'-'),inci,name,aliases:[name],group,functions:[functionGroups[group][0]],goals:[],restrictions:[],status:'editorial-unverified',sourceIds:['editorial'],sourceClaims:[],reviewedAt:null,receivedAt:'2026-10-27',version:INCI_VERSION,ocr:[]});
}
const synonymPairs={'Water':'Aqua','Fragrance':'Parfum','Perfume':'Parfum','Nicotinamide':'Niacinamide','Ethanol':'Alcohol','Retinaldehyde':'Retinal','Retinoic Acid':'Tretinoin','GHK-Cu':'Copper Tripeptide-1','EGCG':'Epigallocatechin Gallate','SLES':'Sodium Laureth Sulfate','SLS':'Sodium Lauryl Sulfate','CI 77891':'Titanium Dioxide','Mineral Oil':'Paraffinum Liquidum','D-Panthenol':'Panthenol'};
for(const [inci,name] of [['Saccharomyces Ferment','Фермент сахаромицетов'],['Saccharomyces Ferment Lysate Filtrate','Фильтрат лизата фермента сахаромицетов']]){const key=normalizeName(inci);catalogue.set(key,{id:'inci-'+key.replace(/[^a-z0-9]+/g,'-'),inci,name,aliases:[name],group:'botanical',functions:['Кондиционирование кожи'],goals:[],restrictions:[],status:'editorial-unverified',sourceIds:['editorial'],sourceClaims:[],reviewedAt:null,receivedAt:'2026-10-27',version:INCI_VERSION,ocr:[]});}
synonymPairs['Hamamelis Virginiana (Witch Hazel) Water']='Hamamelis Virginiana Water';
synonymPairs['Melaleuca Alternifolia (Tea Tree) Leaf Oil']='Melaleuca Alternifolia Leaf Oil';
for(const [alias,inci] of Object.entries(synonymPairs)){const entry=catalogue.get(normalizeName(inci));if(entry&&!entry.aliases.includes(alias))entry.aliases.push(alias);}
// Clear copied wrong synonyms: chemically distinct INCI are never equivalent aliases.
const canonicalRussian=new Map([...catalogue.values()].map(i=>[normalizeName(i.name),i]));
for(const entry of catalogue.values())entry.aliases=entry.aliases.filter(a=>(!catalogue.has(normalizeName(a))||normalizeName(a)===normalizeName(entry.inci))&&(!canonicalRussian.has(normalizeName(a))||canonicalRussian.get(normalizeName(a))===entry));
const ocrPairs={'Niacinarnide':'Niacinamide','Sodiurn Hyaluronate':'Sodium Hyaluronate','Giycerin':'Glycerin','Phenoxyethano1':'Phenoxyethanol','Retino1':'Retinol'};
for(const [alias,inci] of Object.entries(ocrPairs))catalogue.get(normalizeName(inci))?.ocr.push(alias);
// Supplemental records cannot replace existing entries or claim expert approval.
for(const row of updates.ingredients){
 const key=normalizeName(row.inci);if(catalogue.has(key))throw Error('Обновление дублирует INCI: '+row.inci);
 const sourceId='update:'+row.id;inciSources[sourceId]={title:row.sourceTitle,url:row.sourceUrl,type:'supplied-update',retrievedAt:row.receivedAt,reviewedAt:row.reviewedAt};
 catalogue.set(key,{...row,aliases:row.aliases||[],goals:[],restrictions:row.restrictions||[],sourceIds:[sourceId],sourceClaims:[],expertReview:'not-performed',version:updates.version,ocr:[]});
}
export const allergenNames=new Set(['Limonene','Linalool','Citral','Geraniol','Citronellol','Eugenol','Isoeugenol','Coumarin','Hexyl Cinnamal','Benzyl Alcohol','Benzyl Salicylate','Benzyl Benzoate','Alpha-Isomethyl Ionone','Hydroxycitronellal','Methylisothiazolinone','Methylchloroisothiazolinone','DMDM Hydantoin','Diazolidinyl Urea','Imidazolidinyl Urea'].map(normalizeName));
for(const entry of catalogue.values()){
 entry.description=functionGroups[entry.group]?.[1]||'Функция требует уточнения.';
 entry.sensitization=allergenNames.has(normalizeName(entry.inci))?'Известен потенциал контактной сенсибилизации; индивидуальная аллергия из INCI не определяется.':null;
 if(entry.sensitization){entry.sourceIds.push('fdaAllergens');entry.sourceClaims.push({claim:'sensitization',sourceId:'fdaAllergens',checkedAt:'2026-10-27'});}
 if(entry.group==='retinoid'){entry.sourceClaims.push({claim:'pregnancy-and-irritation',sourceId:'aadRetinoids',checkedAt:'2026-10-27'});entry.sourceIds.push('aadRetinoids','aadPregnancy');}
 entry.phototoxicity=entry.inci==='Citrus Aurantium Bergamia Peel Oil'?'Зависит от содержания фурокумаринов и обработки сырья; по названию не установлена.':null;
 entry.concentration=null;entry.pH=null;entry.expertReview='not-performed';
}
export const inciCatalogue=[...catalogue.values()];
export const catalogueStats={ingredients:inciCatalogue.length,synonyms:new Set(inciCatalogue.flatMap(i=>i.aliases.map(normalizeName)).filter(n=>!catalogue.has(n))).size,ocrVariants:Object.keys(ocrPairs).length,importedUnique:imported.ingredients.length,updateVersion:updates.version};
export const ambiguousNames={'bha':['Salicylic Acid','Butylated Hydroxyanisole'],'pha':['Gluconolactone','Lactobionic Acid'],'витамин c':['Ascorbic Acid','Sodium Ascorbyl Phosphate','Ascorbyl Glucoside'],'витамин e':['Tocopherol','Tocopheryl Acetate'],'церамиды':['Ceramide NP','Ceramide AP','Ceramide EOP'],'глина':['Kaolin','Bentonite']};
