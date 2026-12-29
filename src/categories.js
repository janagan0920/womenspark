export const slugify=s=>s.toLowerCase().replace(/&/g,'and').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');

export const GROUPS=[
  {name:'Kurtis & Sets',cats:['Kurti','2 Piece Set','3 Piece Set','Co-ord Set','Anarkali']},
  {name:'Tops & Dresses',cats:['Crop Top','Western Top','T-Shirt','Maxi Dress']},
  {name:'Bottom Wear',cats:['Jeggings','Palazzo','Ankle Fit Leggings','Straight Pant','Baggy Jeans','Track Pant']},
  {name:'Nighty',cats:['Nighty','Night Suit','Night Dress']},
  {name:'Maternity Wear',cats:['Feeding Dress','Non-Feeding Dress']},
  {name:'Shawls',cats:['Designer Shawl']}
].map(g=>({...g,slug:slugify(g.name)}));

export const CATS=GROUPS.flatMap(g=>g.cats);

const ALIASES={
  'two piece kurti':'2 Piece Set',
  'three piece kurti':'3 Piece Set'
};

export const normalizeCat=c=>ALIASES[(c||'').trim().toLowerCase()]||c||'';
export const catSlug=c=>slugify(normalizeCat(c));
