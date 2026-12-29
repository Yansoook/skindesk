import {canRecordUsage} from './step-logging.js';
import {zoneLabels} from './actives.js';

export function renderMedicalHair(decision,{esc}){
 if(!decision)return '';
 return `<article class="medical-hair-card"><span class="pill warn">Лечение — с дерматологом</span><h4>${esc(decision.title)}</h4>${decision.options?.length?`<p>Обсудите подходящее вам лекарственное средство:</p>${decision.options.map(i=>`<p><strong>${esc(i.name)} (${esc(i.inci)})</strong><br>${esc(i.route)}</p>`).join('')}<p>Препарат и схему применения определяет врач.</p>`:`<p>${esc(decision.priority)}</p>`}</article>`;
}

export function renderRoutineGroups(day,which,{esc,icon,button,editable=true,canConfigure=false,professional=false}){
 const available=day.steps.filter(s=>!which||s.period===which||s.displayPeriods?.includes(which));
 const components=(items,css='')=>`<div class="formula-components ${css}">${(items||[]).map(i=>`<div><strong>${esc(i.name)}</strong><small>${esc(i.inci)}</small></div>`).join('')}</div>`;
 const renderStep=s=>{
  const f=s.formula;
  return `<article class="step recipe-step ${day.completed[s.id]?'completed':''} ${s.advisory?'advisory-step':''}">${s.advisory&&!canRecordUsage(s)?`<div class="step-check advisory-symbol">${icon('leaf')}</div>`:`<button class="step-check" data-action="toggle-step" data-date="${esc(day.date)}" data-id="${esc(s.id)}" aria-label="${day.completed[s.id]?'Снять отметку':'Отметить выполнение'}: ${esc(s.title)}" aria-pressed="${!!day.completed[s.id]}" ${!editable?'disabled':''}>${day.completed[s.id]?icon('check'):''}</button>`}<div class="step-body"><div class="step-meta">${esc(zoneLabels[s.zone]||'Лицо')} · ${s.displayPeriods?.length?(['cleanse','condition'].includes(s.phase)?'В удобное время':'В удобное время по инструкции'):s.period==='am'?'Утро':'Вечер'} · ${esc(s.frequency||'По инструкции')}</div><h4>${esc(s.productName||s.productForm||s.title)}</h4>${s.productName?`<p class="product-function">${esc(s.productForm||s.title)}</p>`:''}${f?`${f.priority?.length?'<div class="formula-label">Ищите в составе</div>':''}${components(f.priority)}${f.emptyReason?`<p class="muted">Отдельный целевой актив для этого этапа не требуется.</p>`:''}${f.alternatives?.length?`<details class="support-formula" ${professional?'open':''}><summary>Можно заменить на</summary>${components(f.alternatives)}</details>`:''}${f.support?.length?`<details class="support-formula" ${professional?'open':''}><summary>Что может дополнять формулу</summary>${components(f.support,'support-components')}</details>`:''}${f.avoid?.length?`<p class="formula-cautions"><strong>При выборе:</strong> ${f.avoid.map(esc).join(' · ')}</p>`:''}`:s.directions?.length?components(s.directions):''}<p class="application-copy"><strong>Как использовать.</strong> ${esc(s.instruction)}</p>${canConfigure&&s.activeKey&&!s.coursePlanned?button(s.advisory?'Задать дни по инструкции':'Изменить дни применения','active-schedule','btn subtle schedule-btn',`data-id="${esc(s.id)}"`):''}${s.advisory?`<p class="advisory-note">${s.courseConditional?'Этот этап — после подтверждения хорошей переносимости.':s.coursePlanned&&s.courseKind==='base'?'Выполните в день мытья.':s.coursePlanned?'Отметьте фактическое использование. Перед применением сверьтесь с инструкцией средства.':'Дни применения задайте по инструкции выбранного средства.'}</p>`:''}<p class="small muted">При жжении или раздражении прекратите применение нового средства.</p></div></article>`;
 };
 const groups=[{id:'face',name:'Лицо',steps:available.filter(s=>!['scalp','hair'].includes(s.zone))},{id:'hair',name:'Волосы и кожа головы',steps:available.filter(s=>['scalp','hair'].includes(s.zone))}];
 let html=day.courseDay?.notes.length?`<div class="course-day-notes">${day.courseDay.notes.map(t=>`<p>${esc(t)}</p>`).join('')}</div>`:'';
 for(const group of groups){
  if(!group.steps.length&&!(group.id==='hair'&&day.routine?.medicalHair))continue;
  const phases=group.id==='face'?[['cleanse','Очищение'],['tone','Тонизация и дополнительное увлажнение'],['care',group.steps.some(s=>s.activeKey&&s.zone==='face')?'Сыворотка и крем':'Увлажнение и крем'],['protect','Защита']]:[['cleanse','Очищение кожи головы'],['condition','Бальзам и кондиционирование'],['scalp-care','Средство для кожи головы']];
  let number=0;
  html+=`<section class="routine-zone"><div class="routine-zone-title">${icon(group.id==='face'?'drop':'leaf')}<h3>${group.name}</h3></div>`;
  for(const [phase,title] of phases){const entries=group.steps.filter(s=>(s.phase||(s.category==='cleanser'?'cleanse':s.category==='spf'?'protect':'care'))===phase);if(!entries.length)continue;number++;html+=`<section class="routine-phase"><h3><span>${number}</span>${title}</h3>${entries.map(renderStep).join('')}</section>`;}
  if(group.id==='face')for(const d of day.routine?.decisions||[])if(!d.included)html+=`<div class="omitted-stage"><strong>${esc(d.title)} — не добавлена</strong><p>${esc(d.reason)}</p></div>`;
  if(group.id==='hair')for(const d of day.routine?.decisions||[])if(d.id==='hair-damage')html+=`<div class="omitted-stage"><strong>${esc(d.title)}</strong><p>${esc(d.reason)}</p></div>`;
  if(group.id==='hair'&&day.routine?.medicalHair)html+=`<section class="routine-phase"><h3><span>${++number}</span>Выпадение волос</h3>${renderMedicalHair(day.routine.medicalHair,{esc,professional})}</section>`;
  html+='</section>';
 }
 return html||'<p class="muted pad">Для этой части дня нет этапов. Средства с недельным графиком показаны в заданные дни.</p>';
}
