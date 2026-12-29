const isDate=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&!Number.isNaN(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
export function eligibleForVibe(day,today){
 if(!day||!isDate(day.date)||day.date>today)return false;
 const required=day.steps.filter(s=>!s.advisory);
 return required.length>0&&required.every(s=>day.completed[s.id]===true);
}
export function vibeCount(settings,today){return new Set((settings.vibeDays||[]).filter(d=>isDate(d)&&d<=today)).size;}
export function rewardDay(settings,day,today){
 const dates=[...new Set(settings.vibeDays||[])];
 const gained=eligibleForVibe(day,today)&&!dates.includes(day.date);
 return {settings:gained?{...settings,vibeDays:[...dates,day.date].sort()}:settings,gained,total:vibeCount(gained?{vibeDays:[...dates,day.date]}:settings,today)};
}
