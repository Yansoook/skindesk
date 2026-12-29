// Косметические дополнения: не подмена установленного лечения выпадения.
import {hairStrategy} from './hair-strategy.js';
export function hairAdjuncts(activePlan,answers){
 const rec=activePlan.recommendations.find(r=>r.zone==='scalp'&&r.goal==='hair-loss');
 const options=(rec?.additional||[]).filter(c=>!c.codes.length);
 const strategy=hairStrategy(answers);
 const serumOptions=options.filter(c=>c.id==='caffeine'||c.id==='adenosine'||strategy.peptidePreference&&c.ingredients.some(i=>i.group==='peptide'));
 const selected=serumOptions.find(c=>c.id===strategy.preferredSerum)||serumOptions.find(c=>c.id==='adenosine')||serumOptions[0];
 if(strategy.optionalAllowed&&selected&&selected.id!==strategy.preferredSerum){strategy.reasons=strategy.reasons.filter(t=>!t.includes('выделен Adenosine')&&!t.includes('выделен Caffeine')&&!t.includes('Вы хотите рассмотреть пептиды'));strategy.reasons.push('После проверки ограничений и сообщённых реакций выбран допустимый альтернативный актив: '+selected.ingredients.map(i=>i.inci).join(' + ')+'.');strategy.preferredSerum=selected.id;}
 strategy.relevantIds=strategy.relevantIds.filter(id=>!['caffeine','adenosine','peptide-biotin','peptide-scalp3','peptide-copper'].includes(id)||options.some(c=>c.id===id));
 return {strategy,caffeine:options.find(c=>c.id==='caffeine'),serum:selected,serumAlternatives:serumOptions.filter(c=>c!==selected),peptides:options.filter(c=>c.ingredients.some(i=>i.group==='peptide'))};
}
export function adjunctFormula(choice,role){return choice?.ingredients.map(i=>({name:i.name,inci:i.inci,role}))||[];}
