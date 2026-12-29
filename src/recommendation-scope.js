// Состав средства анализируется полностью. В рекомендациях показываются только
// целевые компоненты, без перечисления основы и увлажняющих/смягчающих добавок.
export const RECOMMENDATION_SCOPE_VERSION='actives-only-1';
const excludedIds=new Set(['water','glycerin','hyaluronate','urea','betaine','panthenol','ectoin','sorbitol','ceramide','cholesterol','fatty-acid','squalane','dimethicone','petrolatum','shea','lecithin','phospholipids','silica','silicone-elastomer','amino-acids','hydroxyethyl-urea','polyglutamic','trehalose']);
export function isRecommendedActive(i){return !!i&&!excludedIds.has(i.id)&&!['base','humectant','surfactant','essential-oil','hair-conditioning'].includes(i.group);}
export function isRecommendedComponent(item,db){
 if(item.inci==='SPF / UVA / UVB')return true;
 const names=item.inci.split(' / ').map(v=>v.toLowerCase());
 const known=db.filter(i=>[i.inci,...(i.aliases||[])].some(n=>names.includes(n.toLowerCase())));
 return known.length>0&&known.every(isRecommendedActive);
}
