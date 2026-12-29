// Отметка фиксирует фактическое использование и не подтверждает инструкцию
// средства для будущих дат или повышение частоты применения.
export const canRecordUsage=step=>!!step.coursePlanned&&!step.courseConditional;
export function careStats(day){
 const steps=(day?.steps||[]).filter(s=>!s.advisory),total=steps.length,done=steps.filter(s=>day.completed[s.id]).length;
 return {done,total,percent:total?Math.round(done/total*100):0};
}
