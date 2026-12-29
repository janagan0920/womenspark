import {useEffect,useRef,useState} from 'react';
import {db,load} from './db';
import {GROUPS,CATS} from './categories';
import {COLOURS} from './colours';
import {SLEEVES,SIZES,NECKS,FABRICS,OCCASIONS,hasSleeveAndNeck} from './filters';
import {NAME} from './shop-config';

const EMPTY_MEAS={bust:'',waist:'',hip:'',length:''};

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

export default function Admin(){
 const [user,setUser]=useState(null);
 const [items,setItems]=useState([]);
 const [notice,setNotice]=useState(null);
 const [busy,setBusy]=useState(false);
 const [preview,setPreview]=useState('');
 const [photoFile,setPhotoFile]=useState(null);
 const [soldOut,setSoldOut]=useState(false);
 const [sizeData,setSizeData]=useState({});
 const [formCat,setFormCat]=useState('');
 const fileRef=useRef(null);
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

 useEffect(()=>()=>{if(preview)URL.revokeObjectURL(preview)},[preview]);

 function onPhoto(e){
  if(preview)URL.revokeObjectURL(preview);
  const file=e.target.files?.[0]||null;
  setPhotoFile(file);
  setPreview(file?URL.createObjectURL(file):'');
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

 async function add(e){
  e.preventDefault();
  const form=e.target,f=new FormData(form);
  if(!photoFile||!photoFile.size){showErr('Please upload a product photo.');return}
  setBusy(true);setNotice(null);
  try{
   const blob=await resizePhoto(photoFile);
   const path=crypto.randomUUID()+'.jpg';
   const up=await db.storage.from('photos').upload(path,blob,{contentType:'image/jpeg'});
   if(up.error)throw up.error;
   const image=db.storage.from('photos').getPublicUrl(path).data.publicUrl;
   const rawPrice=f.get('price');
   const price=rawPrice!==null&&String(rawPrice).trim()!==''?Number(rawPrice):null;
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
    note:f.get('note')||null,
    price,
    category:f.get('category'),
    image,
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
   if(preview){URL.revokeObjectURL(preview);setPreview('')}
   setPhotoFile(null);
   setSoldOut(false);
   setSizeData({});
   setFormCat('');
   if(fileRef.current)fileRef.current.value='';
   await refresh();
   showOk('Collection added successfully.');
  }catch(x){showErr(x.message)}
  setBusy(false);
 }

 async function updateCategory(id,category){
  setNotice(null);
  const {error}=await db.from('collections').update({category}).eq('id',id);
  if(error)return showErr(error.message);
  await refresh();
  showOk('Category updated.');
 }

 async function updateField(id,field,val,label){
  setNotice(null);
  const {error}=await db.from('collections').update({[field]:val||null}).eq('id',id);
  if(error)return showErr(error.message);
  await refresh();
  showOk(`${label} updated.`);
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
  if(c.image)await db.storage.from('photos').remove([c.image.split('/').pop()]);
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
     <div className="adm-section">
      <h4>Photo *</h4>
      <div className="adm-upload">
       <input ref={fileRef} id="adm-photo" name="photo" type="file" accept="image/*" onChange={onPhoto} className="adm-file-hidden"/>
       {preview
        ?<>
         <img src={preview} alt="Preview" className="adm-preview"/>
         <button type="button" className="adm-btn ghost-dark" onClick={()=>fileRef.current?.click()}>Change photo</button>
        </>
        :<label htmlFor="adm-photo" className="adm-upload-trigger">
         <strong>Upload product photo</strong>
         <span className="adm-upload-hint">3:4 portrait recommended · auto-resized under 300 KB</span>
        </label>}
      </div>
     </div>

     <div className="adm-section">
      <h4>Details</h4>
      <div className="adm-form">
       <label>Category *
        <select name="category" required value={formCat} onChange={e=>setFormCat(e.target.value)}>
         <option value="" disabled>Select category</option>
         {GROUPS.map(g=><optgroup key={g.slug} label={g.name}>{g.cats.map(c=><option key={c} value={c}>{c}</option>)}</optgroup>)}
        </select>
       </label>
       <label>Price ₹ (optional)<input name="price" type="number" min="0" placeholder="Leave blank to hide"/></label>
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
       <label className="adm-span">Description (optional)<textarea name="note" rows="3" placeholder="Fit, work or occasion details"/></label>
      </div>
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
    :<div className="adm-grid">
     {items.map(c=>{
      const label=c.name||c.category||'Collection';
      const isOld=c.category&&!CATS.includes(c.category);
      const isOldCol=c.colour&&!COLOURS.includes(c.colour);
      const isOldFab=c.fabric&&!FABRICS.includes(c.fabric);
      const isOldSlv=c.sleeve&&!SLEEVES.includes(c.sleeve);
      const isOldNeck=c.neck&&!NECKS.includes(c.neck);
      const isOldOcc=c.occasion&&!OCCASIONS.includes(c.occasion);
      const showSN=hasSleeveAndNeck({category:c.category||''});
      const sizes=Array.isArray(c.size_chart)?c.size_chart.map(r=>r.size).join(', '):'';
      return <article className="adm-item" key={c.id}>
       <div className="adm-item-pic">
        {c.image
         ?<img src={c.image} alt={label} loading="lazy"/>
         :<img src="/logo.png" alt="" className="is-logo"/>}
        <span className={`adm-status${c.sold_out?' is-sold':''}`}>{c.sold_out?'Sold out':'Available'}</span>
       </div>
       <div className="adm-item-body">
        <strong>{label}</strong>
        {c.name&&<span className="adm-item-cat">{c.category||'Uncategorized'}</span>}
        {sizes&&<span className="adm-item-sizes">Sizes: {sizes}</span>}
        {c.price!=null&&c.price!==''&&<span className="adm-item-price">₹{c.price}</span>}
        <select aria-label={`Category for ${label}`} value={c.category||''} onChange={e=>updateCategory(c.id,e.target.value)}>
         <option value="">Category</option>
         {isOld&&<option value={c.category}>{c.category} (old)</option>}
         {GROUPS.map(g=><optgroup key={g.slug} label={g.name}>{g.cats.map(cat=><option key={cat} value={cat}>{cat}</option>)}</optgroup>)}
        </select>
        <select aria-label={`Colour for ${label}`} value={c.colour||''} onChange={e=>updateField(c.id,'colour',e.target.value,'Colour')}>
         <option value="">Colour</option>
         {isOldCol&&<option value={c.colour}>{c.colour} (old)</option>}
         {COLOURS.map(col=><option key={col} value={col}>{col}</option>)}
        </select>
        <select aria-label={`Fabric for ${label}`} value={c.fabric||''} onChange={e=>updateField(c.id,'fabric',e.target.value,'Fabric')}>
         <option value="">Fabric</option>
         {isOldFab&&<option value={c.fabric}>{c.fabric} (old)</option>}
         {FABRICS.map(v=><option key={v} value={v}>{v}</option>)}
        </select>
        {showSN&&<select aria-label={`Sleeve for ${label}`} value={c.sleeve||''} onChange={e=>updateField(c.id,'sleeve',e.target.value,'Sleeve')}>
         <option value="">Sleeve</option>
         {isOldSlv&&<option value={c.sleeve}>{c.sleeve} (old)</option>}
         {SLEEVES.map(v=><option key={v} value={v}>{v}</option>)}
        </select>}
        {showSN&&<select aria-label={`Neck for ${label}`} value={c.neck||''} onChange={e=>updateField(c.id,'neck',e.target.value,'Neck')}>
         <option value="">Neck</option>
         {isOldNeck&&<option value={c.neck}>{c.neck} (old)</option>}
         {NECKS.map(v=><option key={v} value={v}>{v}</option>)}
        </select>}
        <select aria-label={`Occasion for ${label}`} value={c.occasion||''} onChange={e=>updateField(c.id,'occasion',e.target.value,'Occasion')}>
         <option value="">Occasion</option>
         {isOldOcc&&<option value={c.occasion}>{c.occasion} (old)</option>}
         {OCCASIONS.map(v=><option key={v} value={v}>{v}</option>)}
        </select>
        <div className="adm-item-actions">
         <button className="adm-toggle" type="button" onClick={()=>toggleSoldOut(c)}>{c.sold_out?'Mark available':'Sold out'}</button>
         <button className="adm-remove" type="button" onClick={()=>remove(c)}>Remove</button>
        </div>
       </div>
      </article>;
     })}
    </div>}
  </div>
 </main>;
}
