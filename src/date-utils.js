export function dateKey(date=new Date()){return [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');}
export function parseDay(s){const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d,12);}
export function shiftDay(s,n){const d=parseDay(s);d.setDate(d.getDate()+n);return dateKey(d);}
