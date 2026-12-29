// Formula rules describe functional combinations. They never assert that a finished
// product is chemically unstable merely because two INCI names occur together.
export const formulaRules=[
 {id:'hydration-system',kind:'benefit',groups:['humectant','emollient','occlusive'],title:'Дополняющая система увлажнения',text:'Увлажнитель, смягчающий и плёнкообразующий компоненты могут дополнять друг друга. Размер эффекта по INCI не установлен.'},
 {id:'humectant-emollient',kind:'benefit',groups:['humectant','emollient'],title:'Увлажнение и смягчение',text:'Компоненты могут одновременно удерживать воду и смягчать поверхность. Пригодность зависит от готовой формулы.',unless:'hydration-system'},
 {id:'barrier-lipids',kind:'benefit',names:['Ceramide NP','Cholesterol'],title:'Липидная система',text:'Церамид и холестерин могут дополнять липидный уход. Их соотношение и подтверждённое восстановление барьера неизвестны.'},
 {id:'niacinamide-c',kind:'context',names:['Niacinamide','Ascorbic Acid'],title:'Ниацинамид и витамин C',text:'Само сочетание не доказывает несовместимость. Значение имеют pH, стабильность и переносимость готового продукта.'},
 {id:'retinoid-acid',kind:'caution',groups:['retinoid','acid'],title:'Ретиноид и отшелушивающий компонент',text:'Возможно суммирование раздражения, особенно на чувствительной коже. Это не установленная химическая несовместимость внутри готового средства.',sourceIds:['aadRetinoids']},
 {id:'multiple-acids',kind:'caution',countGroup:'acid',count:2,title:'Несколько отшелушивающих компонентов',text:'В несмываемом формате при частом применении нагрузка может быть выше. Концентрация и pH важнее числа названий.'},
 {id:'preservation-system',kind:'context',groups:['preservative','booster'],title:'Система консервации',text:'Консервант и вспомогательный компонент могут работать в одной системе. Эффективность защиты от микробов подтверждается испытаниями, а не перечнем INCI.'},
 {id:'chelation',kind:'context',groups:['chelator','preservative'],title:'Поддержка стабильности формулы',text:'Хелатор связывает ионы металлов и может дополнять формулу. Микробиологическая безопасность и срок годности не вычисляются.'},
 {id:'c-e-antioxidants',kind:'benefit',names:['Ascorbic Acid','Tocopherol'],title:'Несколько антиоксидантных компонентов',text:'Водорастворимый и липидный компоненты могут дополнять антиоксидантную систему. Их стабильность и клинический эффект нужно оценивать у готового средства.'},
 {id:'surfactant-blend',kind:'context',countGroup:'surfactant',count:2,title:'Смесь поверхностно-активных веществ',text:'Очищающую способность и переносимость определяет вся моющая система. Название одного ПАВ не определяет жёсткость шампуня или геля.'}
];
export function analyzeFormula(analysis,context={}){
 const known=analysis.known,matched=[];
 for(const rule of formulaRules){
  const ok=rule.groups?rule.groups.every(g=>known.some(i=>i.group===g)):rule.names?rule.names.every(n=>known.some(i=>i.inci===n)):known.filter(i=>i.group===rule.countGroup).length>=rule.count;
  if(!ok||rule.unless&&matched.some(r=>r.id===rule.unless))continue;
  matched.push({...rule,scope:'single-formula',confidence:'conditional',conditions:context.rinseOff===true?'Смываемый формат: время контакта обычно короче.':'Учитывайте время контакта и частоту; если они не указаны, оценка предварительная.',sourceIds:rule.sourceIds||['editorial']});
 }
 return matched;
}
