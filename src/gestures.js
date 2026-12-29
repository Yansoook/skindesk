// Чистая проверка жеста: не перехватывает вертикальную прокрутку и не меняет DOM.
export function opensDrawer(start,end,width,elapsed){if(!start||!end||width<=0)return false;const dx=start.x-end.x,dy=Math.abs(start.y-end.y);return start.x>width*.65&&dx>85&&dx>dy*2&&elapsed>=0&&elapsed<800;}
