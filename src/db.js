import {createClient} from '@supabase/supabase-js';
import {CATS,catSlug,normalizeCat} from './categories';

const {VITE_SUPABASE_URL:url,VITE_SUPABASE_KEY:key}=import.meta.env;
export const db=url&&key?createClient(url,key):null;
export const demo=[['Festive 2 Piece Set','Handpicked festive edit','2499','#7a1522','2 Piece Set'],['Everyday 3 Piece Set','Soft cotton with dupatta','1499','#d9651e','3 Piece Set'],['Bridal Anarkali','Embroidered festive anarkali','4999','#b4546a','Anarkali']]
 .map(([name,note,price,color,category],id)=>({id,name,note,price,color,category}));

const assetFiles=import.meta.glob('./assets/products/*/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}',{eager:true,import:'default'});
export const assetProducts=Object.entries(assetFiles).map(([path,image])=>{
 const slug=path.split('/')[3]||'';
 const category=CATS.find(c=>catSlug(c)===slug)||normalizeCat(slug);
 return {id:`asset:${path}`,name:category,category,note:category,price:null,image};
});

export function getItemImages(item){
 if(!item)return [];
 if(Array.isArray(item.images)&&item.images.length){
  const list=item.images.filter(Boolean);
  if(list.length)return list;
 }
 return item.image?[item.image]:[];
}

export async function load(){
 if(!db)return demo;
 const {data,error}=await db.from('collections').select('*').order('created_at',{ascending:false});
 if(error)throw error;
 return data.map(d=>({...d,category:normalizeCat(d.category)}));
}

export async function loadCatalog(){
 const items=await load();
 return [...items,...assetProducts];
}
