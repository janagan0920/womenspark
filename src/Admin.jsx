import {useEffect,useRef,useState} from 'react';
import {db,load,getItemImages} from './db';
import {GROUPS,CATS} from './categories';
import {COLOURS} from './colours';
import {SLEEVES,SIZES,NECKS,FABRICS,OCCASIONS,hasSleeveAndNeck} from './filters';
import {NAME} from './shop-config';
import {parsePrice,getOfferInfo} from './price';

const EMPTY_MEAS={bust:'',waist:'',hip:'',length:''};
const MAX_PHOTOS=5;

const TRASH_ICON=(
 <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
  <polyline points="3 6 5 6 21 6"/>
  <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
  <path d="M10 11v6"/><path d="M14 11v6"/>
  <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
 </svg>
);

function storageNameFromUrl(url){
 if(!url||typeof url!=='string')return null;
 const parts=url.split('/storage/v1/object/public/photos/');
 if(parts.length===2)return parts[1].split('?')[0];
 const fallback=url.split('/').pop()?.split('?')[0];
 return fallback||null;
}

async function deleteStorageUrls(urls){
 const names=[...new Set(urls.map(storageNameFromUrl).filter(Boolean))];
 if(names.length&&db)await db.storage.from('photos').remove(names);
}

async function resizePhoto(file){
 const bmp=await createImageBitmap(file);
 const scale=bmp.width>1200?1200/bmp.width:1;
 const w=Math.round(bmp.width*scale),h=Math.round(bmp.height*scale);
 const canvas=document.createElement('canvas');
 canvas.width=w;canvas.height=h;
 canvas.getContext('2d').drawImage(bmp,0,0,w,h);
 bmp.close();
 for(const q of [.84,.72,.6,.5]){
  const blob=await new Promise(r=>canvas.toBlob(r,'image/jpeg',q));
  if(blob&&(blob.size<=300*1024||q===.5))return blob;
 }
}

function validatePriceAndDesc(rawPrice,rawOrig,rawNote){
 const note=String(rawNote||'').trim();
 if(!note)return {error:'Please enter a description.'};
 const price=parsePrice(rawPrice);
 const originalPrice=parsePrice(rawOrig);
 if(price===null)return {error:'Please enter a selling Price ₹.'};
 if(Number.isNaN(price)||price<=0)return {error:'Price ₹ must be a positive number.'};
 if(Number.isNaN(originalPrice)||(originalPrice!==null&&originalPrice<=0))return {error:'Original Price / MRP ₹ must be a positive number.'};
 if(originalPrice!==null&&originalPrice<=price)return {error:'Original Price / MRP must be higher than selling Price ₹.'};
 return {note,price,originalPrice,error:''};
}

function PhotoStrip({photos,onAdd,onRemove,onSetMain,inputId,fileRef}){
 return <div className="adm-photos">
  <input ref={fileRef} id={inputId} type="file" accept="image/*" multiple onChange={onAdd} className="adm-file-hidden"/>
  <div className="adm-photo-grid">
   {photos.map((p,i)=><div key={p.key} className={`adm-photo-tile${i===0?' is-main':''}`}>
    <img src={p.url} alt={`Photo ${i+1}`}/>
    {i===0
     ?<span className="adm-main-tag">Main</span>
     :<button type="button" className="adm-set-main" onClick={()=>onSetMain(i)}>Set as main</button>}
    <button type="button" className="adm-photo-del" aria-label={`Remove photo ${i+1}`} onClick={()=>onRemove(i)}>✕</button>
   </div>)}
   {photos.length<MAX_PHOTOS&&<label htmlFor={inputId} className="adm-upload-tile">
    <strong>+ Add photo{photos.length>0?'s':''}</strong>
    <span>{photos.length}/{MAX_PHOTOS} · 3:4 portrait</span>
   </label>}
  </div>
  <small className="adm-hint">Up to 5 photos, auto-compressed under 300 KB. First photo is the main image.</small>
 </div>;
}

export default function Admin(){
 const [user,setUser]=useState(null);
 const [items,setItems]=useState([]);
 const [notice,setNotice]=useState(null);
 const [busy,setBusy]=useState(false);
 const [savingEdit,setSavingEdit]=useState(false);
 const [addPhotos,setAddPhotos]=useState([]); // {key, url, file}
 const [soldOut,setSoldOut]=useState(false);
 const [sizeData,setSizeData]=useState({});
 const [formCat,setFormCat]=useState('');
 const [formErr,setFormErr]=useState('');
 const [editingItem,setEditingItem]=useState(null);
 const [editState,setEditState]=useState(null);
 const fileRef=useRef(null);
 const editFileRef=useRef(null);
 const showFormSN=hasSleeveAndNeck({category:formCat});

 const showErr=text=>setNotice(text?{type:'error',text}:null);
 const showOk=text=>setNotice(text?{type:'ok',text}:null);
 const refresh=()=>load().then(setItems).catch(e=>showErr(e.message));

 useEffect(()=>{
  if(!db)return;
  db.auth.getSession().then(({data})=>{
   const u=data?.session?.user||null;
   setUser(u);
   if(u)refresh();
  });
  const {data}=db.auth.onAuthStateChange((_,s)=>{setUser(s?.user||null);if(s)setTimeout(refresh)});
  return()=>data.subscription.unsubscribe();
 },[]);

 useEffect(()=>{
  if(!editingItem)return;
  const prev=document.body.style.overflow;
  document.body.style.overflow='hidden';
  const onKey=e=>{if(e.key==='Escape')closeEdit()};
  addEventListener('keydown',onKey);
  return()=>{
   document.body.style.overflow=prev;
   removeEventListener('keydown',onKey);
  };
 },[editingItem]);

 function addFilesTo(setter,list,inputEl){
  const files=Array.from(list||[]);
  if(!files.length)return;
  setter(prev=>{
   const room=MAX_PHOTOS-prev.length;
   const chosen=files.slice(0,Math.max(0,room));
   const added=chosen.map(file=>({key:crypto.randomUUID(),url:URL.createObjectURL(file),file,isNew:true}));
   return [...prev,...added];
  });
  if(inputEl)inputEl.value='';
 }

 function removePhotoAt(setter,index){
  setter(prev=>{
   const target=prev[index];
   if(target?.isNew)URL.revokeObjectURL(target.url);
   return prev.filter((_,i)=>i!==index);
  });
 }

 function setMainAt(setter,index){
  setter(prev=>{
   if(index<=0||index>=prev.length)return prev;
   const next=[...prev];
   const [picked]=next.splice(index,1);
   next.unshift(picked);
   return next;
  });
 }

 function toggleSize(size){
  setSizeData(prev=>{
   if(prev[size]){
    const next={...prev};
    delete next[size];
    return next;
   }
   return {...prev,[size]:{...EMPTY_MEAS}};
  });
 }

 function setMeas(size,field,val){
  setSizeData(prev=>({...prev,[size]:{...prev[size],[field]:val}}));
 }

 function startEdit(c){
  const existingSizes=Array.isArray(c.size_chart)?c.size_chart:[];
  const existingImgs=getItemImages(c).map(url=>({key:url+':'+Math.random(),url,file:null,isNew:false}));
  setEditingItem(c);
  setEditState({
   photos:existingImgs,
   origUrls:getItemImages(c),
   category:c.category||'',
   price:c.price!=null&&c.price!==''?String(c.price):'',
   original_price:c.original_price!=null&&c.original_price!==''?String(c.original_price):'',
   note:c.note||'',
   sizes:existingSizes.map(r=>r?.size).filter(Boolean),
   sizeMap:Object.fromEntries(existingSizes.filter(r=>r?.size).map(r=>[r.size,r])),
   colour:c.colour||'',
   fabric:c.fabric||'',
   sleeve:c.sleeve||'',
   neck:c.neck||'',
   occasion:c.occasion||'',
   error:''
  });
 }

 function closeEdit(){
  if(editState?.photos){
   editState.photos.forEach(p=>{if(p.isNew)URL.revokeObjectURL(p.url)});
  }
  setEditingItem(null);
  setEditState(null);
 }

 function toggleEditSize(sz){
  setEditState(prev=>{
   const has=prev.sizes.includes(sz);
   const sizes=has?prev.sizes.filter(x=>x!==sz):[...prev.sizes,sz];
   return {...prev,sizes,error:''};
  });
 }

 if(!db)return <main className="adm-shell admin-login">
  <div className="adm-card login-card">
   <img src="/logo.png" alt={NAME} className="adm-logo-tint"/>
   <h2>Connect Supabase</h2>
   <p>Add your keys to the .env file, then restart.</p>
   <a className="adm-btn" href="#/">View shop</a>
  </div>
 </main>;

 async function login(e){
  e.preventDefault();
  setNotice(null);
  const f=new FormData(e.target);
  const {error}=await db.auth.signInWithPassword({email:f.get('email'),password:f.get('password')});
  if(error)showErr(error.message);
 }

 async function uploadPhotoList(photoEntries){
  const urls=[];
  for(const p of photoEntries){
   if(p.isNew&&p.file){
    const blob=await resizePhoto(p.file);
    const path=crypto.randomUUID()+'.jpg';
    const up=await db.storage.from('photos').upload(path,blob,{contentType:'image/jpeg'});
    if(up.error)throw up.error;
    urls.push(db.storage.from('photos').getPublicUrl(path).data.publicUrl);
   }else{
    urls.push(p.url);
   }
  }
  return urls;
 }

 async function add(e){
  e.preventDefault();
  const form=e.target,f=new FormData(form);
  setFormErr('');
  if(!addPhotos.length){
   const msg='Please upload at least one product photo.';
   setFormErr(msg);showErr(msg);return;
  }
  const v=validatePriceAndDesc(f.get('price'),f.get('original_price'),f.get('note'));
  if(v.error){
   setFormErr(v.error);showErr(v.error);return;
  }
  setBusy(true);setNotice(null);
  try{
   const urls=await uploadPhotoList(addPhotos);
   const size_chart=SIZES
    .filter(s=>sizeData[s])
    .map(s=>({
     size:s,
     bust:sizeData[s].bust.trim(),
     waist:sizeData[s].waist.trim(),
     hip:sizeData[s].hip.trim(),
     length:sizeData[s].length.trim()
    }));
   const payload={
    name:null,
    note:v.note,
    price:v.price,
    original_price:v.originalPrice,
    category:f.get('category'),
    image:urls[0]||null,
    images:urls,
    fabric:String(f.get('fabric')||'').trim()||null,
    colour:String(f.get('colour')||'').trim()||null,
    sleeve:showFormSN?(String(f.get('sleeve')||'').trim()||null):null,
    neck:showFormSN?(String(f.get('neck')||'').trim()||null):null,
    occasion:String(f.get('occasion')||'').trim()||null,
    item_code:String(f.get('item_code')||'').trim()||null,
    size_chart:size_chart.length?size_chart:null,
    sold_out:soldOut
   };
   const {error}=await db.from('collections').insert(payload);
   if(error)throw error;
   form.reset();
   addPhotos.forEach(p=>{if(p.isNew)URL.revokeObjectURL(p.url)});
   setAddPhotos([]);
   setSoldOut(false);
   setSizeData({});
   setFormCat('');
   setFormErr('');
   if(fileRef.current)fileRef.current.value='';
   await refresh();
   showOk('Collection added successfully.');
  }catch(x){showErr(x.message)}
  setBusy(false);
 }

 async function saveEdit(e){
  e.preventDefault();
  if(!editingItem||!editState)return;
  if(!editState.photos.length){
   setEditState(s=>({...s,error:'Please keep at least one product photo.'}));
   return;
  }
  if(!editState.category){
   setEditState(s=>({...s,error:'Please select a category.'}));
   return;
  }
  const v=validatePriceAndDesc(editState.price,editState.original_price,editState.note);
  if(v.error){
   setEditState(s=>({...s,error:v.error}));
   return;
  }
  setSavingEdit(true);
  try{
   const urls=await uploadPhotoList(editState.photos);
   const removedUrls=editState.origUrls.filter(u=>!urls.includes(u));
   const showSN=hasSleeveAndNeck({category:editState.category});
   const orderedSizes=SIZES.filter(sz=>editState.sizes.includes(sz));
   const extraSizes=editState.sizes.filter(sz=>!SIZES.includes(sz));
   const size_chart=[...orderedSizes,...extraSizes].map(sz=>{
    const prev=editState.sizeMap[sz];
    return prev?{size:sz,bust:prev.bust||'',waist:prev.waist||'',hip:prev.hip||'',length:prev.length||''}:{size:sz,bust:'',waist:'',hip:'',length:''};
   });
   const {error}=await db.from('collections').update({
    image:urls[0]||null,
    images:urls,
    category:editState.category,
    price:v.price,
    original_price:v.originalPrice,
    note:v.note,
    size_chart:size_chart.length?size_chart:null,
    colour:editState.colour||null,
    fabric:editState.fabric||null,
    sleeve:showSN?(editState.sleeve||null):null,
    neck:showSN?(editState.neck||null):null,
    occasion:editState.occasion||null
   }).eq('id',editingItem.id);
   if(error)throw error;
   if(removedUrls.length)await deleteStorageUrls(removedUrls);
   editState.photos.forEach(p=>{if(p.isNew)URL.revokeObjectURL(p.url)});
   setEditingItem(null);
   setEditState(null);
   await refresh();
   showOk('Collection updated.');
  }catch(x){
   setEditState(s=>({...s,error:x.message}));
  }
  setSavingEdit(false);
 }

 async function toggleSoldOut(c){
  setNotice(null);
  const next=!c.sold_out;
  const label=c.name||c.category||'Item';
  const {error}=await db.from('collections').update({sold_out:next}).eq('id',c.id);
  if(error)return showErr(error.message);
  await refresh();
  showOk(`"${label}" marked as ${next?'Sold out':'Available'}.`);
 }

 async function remove(c){
  const label=c.name||c.category||'this item';
  if(!confirm('Remove '+label+'?'))return;
  setNotice(null);
  const {error}=await db.from('collections').delete().eq('id',c.id);
  if(error)return showErr(error.message);
  const urls=getItemImages(c);
  if(urls.length)await deleteStorageUrls(urls);
  await refresh();
  showOk(`Removed "${label}".`);
 }

 if(!user)return <main className="adm-shell admin-login">
  <div className="adm-card login-card">
   <img src="/logo.png" alt={NAME} className="adm-logo-tint"/>
   <h2>{NAME} Admin</h2>
   <p className="adm-sub">Sign in to manage your collections.</p>
   {notice&&<div className={`adm-msg ${notice.type}`} role="alert">{notice.text}</div>}
   <form className="adm-form-one" onSubmit={login}>
    <label>Email<input name="email" type="email" placeholder="Enter your email" required/></label>
    <label>Password<input name="password" type="password" placeholder="••••••••" required/></label>
    <button className="adm-btn" type="submit">Sign in</button>
   </form>
   <a className="adm-link" href="#/">← View shop</a>
  </div>
 </main>;

 const editShowSN=editState?hasSleeveAndNeck({category:editState.category}):false;
 const editIsOldCat=editState?.category&&!CATS.includes(editState.category);
 const editIsOldCol=editState?.colour&&!COLOURS.includes(editState.colour);
 const editIsOldFab=editState?.fabric&&!FABRICS.includes(editState.fabric);
 const editIsOldSlv=editState?.sleeve&&!SLEEVES.includes(editState.sleeve);
 const editIsOldNeck=editState?.neck&&!NECKS.includes(editState.neck);
 const editIsOldOcc=editState?.occasion&&!OCCASIONS.includes(editState.occasion);

 return <main className="adm-shell">
  <header className="adm-bar">
   <div className="adm-brand">
    <img src="/logo.png" alt=""/>
    <span>{NAME} Admin</span>
   </div>
   <div className="adm-actions">
    <a className="adm-btn ghost" href="#/">View shop</a>
    <button className="adm-btn" type="button" onClick={()=>db.auth.signOut()}>Sign out</button>
   </div>
  </header>

  <div className="adm-wrap">
   {notice&&<div className={`adm-msg ${notice.type}`} role="status">{notice.text}</div>}

   <section className="adm-card">
    <h3 className="adm-card-title">Add New Collection</h3>
    <form className="adm-sections" onSubmit={add}>
     <div className="adm-section adm-span">
      <h4>Photos * (up to {MAX_PHOTOS})</h4>
      <PhotoStrip
       photos={addPhotos}
       inputId="adm-photo"
       fileRef={fileRef}
       onAdd={e=>addFilesTo(setAddPhotos,e.target.files,e.target)}
       onRemove={i=>removePhotoAt(setAddPhotos,i)}
       onSetMain={i=>setMainAt(setAddPhotos,i)}
      />
     </div>

     <div className="adm-section adm-span">
      <h4>Details</h4>
      <div className="adm-form">
       <label>Category *
        <select name="category" required value={formCat} onChange={e=>setFormCat(e.target.value)}>
         <option value="" disabled>Select category</option>
         {GROUPS.map(g=><optgroup key={g.slug} label={g.name}>{g.cats.map(c=><option key={c} value={c}>{c}</option>)}</optgroup>)}
        </select>
       </label>
       <label>Price ₹ *<input name="price" type="number" min="1" step="any" placeholder="e.g. 899" required/></label>
       <label>Original Price / MRP ₹ (optional)<input name="original_price" type="number" min="1" step="any" placeholder="e.g. 1299"/><small className="adm-hint">For offers: shown struck through if higher than Price</small></label>
       <label>Item code (optional)<input name="item_code" placeholder="e.g. WP-104"/></label>
       <label>Fabric (optional)
        <select name="fabric" defaultValue="">
         <option value="">Select fabric</option>
         {FABRICS.map(v=><option key={v} value={v}>{v}</option>)}
        </select>
       </label>
       <label>Colour (optional)
        <select name="colour" defaultValue="">
         <option value="">Select colour</option>
         {COLOURS.map(col=><option key={col} value={col}>{col}</option>)}
        </select>
       </label>
       {showFormSN&&<label>Sleeve (optional)
        <select name="sleeve" defaultValue="">
         <option value="">Select sleeve</option>
         {SLEEVES.map(v=><option key={v} value={v}>{v}</option>)}
        </select>
       </label>}
       {showFormSN&&<label>Neck (optional)
        <select name="neck" defaultValue="">
         <option value="">Select neck</option>
         {NECKS.map(v=><option key={v} value={v}>{v}</option>)}
        </select>
       </label>}
       <label>Occasion (optional)
        <select name="occasion" defaultValue="">
         <option value="">Select occasion</option>
         {OCCASIONS.map(v=><option key={v} value={v}>{v}</option>)}
        </select>
       </label>
       <label className="adm-span">Description *<textarea name="note" rows="3" placeholder="Fit, work or occasion details" required/></label>
      </div>
      {formErr&&<p className="adm-field-err" role="alert">{formErr}</p>}
     </div>

     <div className="adm-section adm-span">
      <h4>Size Chart (inches, optional)</h4>
      <div className="adm-size-checks">
       {SIZES.map(size=><label key={size} className={`adm-size-pill${sizeData[size]?' on':''}`}>
        <input type="checkbox" checked={Boolean(sizeData[size])} onChange={()=>toggleSize(size)}/>
        <span>{size}</span>
       </label>)}
      </div>
      {SIZES.filter(s=>sizeData[s]).map(size=><div className="adm-size-row" key={size}>
       <strong>{size}</strong>
       <input type="text" inputMode="decimal" placeholder="Bust (in)" aria-label={`${size} Bust in inches`} value={sizeData[size].bust} onChange={e=>setMeas(size,'bust',e.target.value)}/>
       <input type="text" inputMode="decimal" placeholder="Waist (in)" aria-label={`${size} Waist in inches`} value={sizeData[size].waist} onChange={e=>setMeas(size,'waist',e.target.value)}/>
       <input type="text" inputMode="decimal" placeholder="Hip (in)" aria-label={`${size} Hip in inches`} value={sizeData[size].hip} onChange={e=>setMeas(size,'hip',e.target.value)}/>
       <input type="text" inputMode="decimal" placeholder="Length (in)" aria-label={`${size} Length in inches`} value={sizeData[size].length} onChange={e=>setMeas(size,'length',e.target.value)}/>
      </div>)}
     </div>

     <div className="adm-section adm-span adm-avail">
      <h4>Availability</h4>
      <label className="adm-switch">
       <input type="checkbox" checked={soldOut} onChange={e=>setSoldOut(e.target.checked)}/>
       <span className="adm-switch-track" aria-hidden="true"/>
       <span>{soldOut?'Sold out':'Available'}</span>
      </label>
     </div>

     <button className="adm-btn adm-span" type="submit" disabled={busy}>{busy?'Saving…':'Add collection'}</button>
    </form>
   </section>

   <h2 className="adm-heading">Collections ({items.length})</h2>
   {items.length===0
    ?<p className="adm-empty">No collections yet. Add your first piece above.</p>
    :<div className="agrid">
     {items.map(c=>{
      const label=c.category||c.name||'Uncategorized';
      const imgs=getItemImages(c);
      const offer=getOfferInfo(c.price,c.original_price);
      const sizes=Array.isArray(c.size_chart)?c.size_chart.map(r=>r?.size).filter(Boolean).join(', '):'';
      return <article className="acard" key={c.id}>
       <div className="acard-pic">
        {imgs[0]
         ?<img src={imgs[0]} alt={label} loading="lazy"/>
         :<img src="/logo.png" alt="" className="is-logo"/>}
        <span className={`adm-status${c.sold_out?' is-sold':''}`}>{c.sold_out?'Sold out':'Available'}</span>
       </div>
       <div className="acard-body">
        <strong className="acard-cat">{label}</strong>
        {offer.sellingStr&&<div className="acard-price">
         <span>{offer.sellingStr}</span>
         {offer.hasOffer&&<del>{offer.origStr}</del>}
        </div>}
        {sizes&&<p className="acard-sizes">{sizes}</p>}
        <div className="acard-actions">
         <button type="button" className="acard-btn" onClick={()=>startEdit(c)}>Edit</button>
         <button type="button" className="acard-btn" onClick={()=>toggleSoldOut(c)}>{c.sold_out?'Available':'Sold out'}</button>
         <button type="button" className="acard-btn is-del" aria-label={`Remove ${label}`} title="Remove" onClick={()=>remove(c)}>{TRASH_ICON}</button>
        </div>
       </div>
      </article>;
     })}
    </div>}
  </div>

  {editingItem&&editState&&<div className="amodal-shade" onClick={closeEdit}>
   <form className="amodal" role="dialog" aria-modal="true" aria-label="Edit collection" onClick={e=>e.stopPropagation()} onSubmit={saveEdit}>
    <div className="amodal-head">
     <h3>Edit Collection</h3>
     <button type="button" className="amodal-x" aria-label="Close" onClick={closeEdit}>✕</button>
    </div>
    <div className="amodal-body">
     <div className="amodal-photos">
      <span className="amodal-lbl">Photos * (up to {MAX_PHOTOS})</span>
      <PhotoStrip
       photos={editState.photos}
       inputId="adm-edit-photo"
       fileRef={editFileRef}
       onAdd={e=>addFilesTo(fn=>setEditState(s=>({...s,photos:fn(s.photos),error:''})),e.target.files,e.target)}
       onRemove={i=>removePhotoAt(fn=>setEditState(s=>({...s,photos:fn(s.photos),error:''})),i)}
       onSetMain={i=>setMainAt(fn=>setEditState(s=>({...s,photos:fn(s.photos),error:''})),i)}
      />
     </div>
     <div className="amodal-grid">
      <label>Category *
       <select value={editState.category} onChange={e=>setEditState(s=>({...s,category:e.target.value,error:''}))} required>
        <option value="" disabled>Select category</option>
        {editIsOldCat&&<option value={editState.category}>{editState.category} (old)</option>}
        {GROUPS.map(g=><optgroup key={g.slug} label={g.name}>{g.cats.map(cat=><option key={cat} value={cat}>{cat}</option>)}</optgroup>)}
       </select>
      </label>
      <label>Price ₹ *
       <input type="number" min="1" step="any" value={editState.price} onChange={e=>setEditState(s=>({...s,price:e.target.value,error:''}))} required/>
      </label>
      <label>MRP / Original Price ₹ (optional)
       <input type="number" min="1" step="any" placeholder="Clear to remove offer" value={editState.original_price} onChange={e=>setEditState(s=>({...s,original_price:e.target.value,error:''}))}/>
      </label>
      <label>Colour
       <select value={editState.colour} onChange={e=>setEditState(s=>({...s,colour:e.target.value}))}>
        <option value="">None</option>
        {editIsOldCol&&<option value={editState.colour}>{editState.colour} (old)</option>}
        {COLOURS.map(col=><option key={col} value={col}>{col}</option>)}
       </select>
      </label>
      <label>Fabric
       <select value={editState.fabric} onChange={e=>setEditState(s=>({...s,fabric:e.target.value}))}>
        <option value="">None</option>
        {editIsOldFab&&<option value={editState.fabric}>{editState.fabric} (old)</option>}
        {FABRICS.map(v=><option key={v} value={v}>{v}</option>)}
       </select>
      </label>
      <label>Occasion
       <select value={editState.occasion} onChange={e=>setEditState(s=>({...s,occasion:e.target.value}))}>
        <option value="">None</option>
        {editIsOldOcc&&<option value={editState.occasion}>{editState.occasion} (old)</option>}
        {OCCASIONS.map(v=><option key={v} value={v}>{v}</option>)}
       </select>
      </label>
      {editShowSN&&<label>Sleeve
       <select value={editState.sleeve} onChange={e=>setEditState(s=>({...s,sleeve:e.target.value}))}>
        <option value="">None</option>
        {editIsOldSlv&&<option value={editState.sleeve}>{editState.sleeve} (old)</option>}
        {SLEEVES.map(v=><option key={v} value={v}>{v}</option>)}
       </select>
      </label>}
      {editShowSN&&<label>Neck
       <select value={editState.neck} onChange={e=>setEditState(s=>({...s,neck:e.target.value}))}>
        <option value="">None</option>
        {editIsOldNeck&&<option value={editState.neck}>{editState.neck} (old)</option>}
        {NECKS.map(v=><option key={v} value={v}>{v}</option>)}
       </select>
      </label>}
      <label className="amodal-span">Description *
       <textarea rows="3" value={editState.note} onChange={e=>setEditState(s=>({...s,note:e.target.value,error:''}))} required/>
      </label>
      <div className="amodal-span">
       <span className="amodal-lbl">Sizes</span>
       <div className="adm-size-checks">
        {SIZES.map(sz=><label key={sz} className={`adm-size-pill${editState.sizes.includes(sz)?' on':''}`}>
         <input type="checkbox" checked={editState.sizes.includes(sz)} onChange={()=>toggleEditSize(sz)}/>
         <span>{sz}</span>
        </label>)}
       </div>
      </div>
     </div>
     {editState.error&&<p className="adm-field-err" role="alert">{editState.error}</p>}
    </div>
    <div className="amodal-foot">
     <button type="button" className="amodal-cancel" onClick={closeEdit}>Cancel</button>
     <button type="submit" className="amodal-save" disabled={savingEdit}>{savingEdit?'Saving…':'Save'}</button>
    </div>
   </form>
  </div>}
 </main>;
}
