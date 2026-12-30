import {useEffect,useRef,useState} from 'react';
import {loadCatalog,getItemImages} from './db';
import {GROUPS,catSlug} from './categories';
import {PHONE,NAME} from './shop-config';
import {getOfferInfo} from './price';

const WA_ICON=<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 11.5a8.5 8.5 0 0 1-12.5 7.5L3 20.5l1.5-5.3A8.5 8.5 0 1 1 21 11.5z"/><path d="M9.3 9.2c.2-.4.4-.4.7-.4h.5c.2 0 .4.1.5.4l.7 1.6c.1.2 0 .5-.1.6l-.5.6c-.1.1-.1.3 0 .5.4.7 1 1.3 1.7 1.7.2.1.4.1.5 0l.6-.5c.1-.1.4-.2.6-.1l1.6.7c.3.1.4.3.4.5v.5c0 .3 0 .5-.4.7-.6.3-1.4.4-2.4.1-1.9-.6-3.7-2.4-4.3-4.3-.3-1-.2-1.8.1-2.4z"/></svg>;
const SHARE_ICON=<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>;
const CARD_ARROW=<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>;
const CHEV_DOWN=<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>;
const SVC_ICONS={
  chat:<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 11.5a8.5 8.5 0 0 1-12.5 7.5L3 20.5l1.5-5.3A8.5 8.5 0 1 1 21 11.5z"/></svg>,
  ruler:<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z"/><path d="m14.5 12.5 2-2"/><path d="m11.5 9.5 2-2"/><path d="m8.5 6.5 2-2"/><path d="m17.5 15.5 2-2"/></svg>,
  store:<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 9l2-5h14l2 5"/><path d="M4 9v10a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V9"/><path d="M9 20v-6h6v6"/></svg>,
};

function pluralCat(cat){
  const s=String(cat||'').trim();
  if(!s)return 'Styles';
  if(/(?:s|ch|sh|x|z)$/i.test(s))return s.endsWith('s')||s.endsWith('S')?s:s+'es';
  if(/[^aeiou]y$/i.test(s))return s.slice(0,-1)+'ies';
  return s+'s';
}

export default function Product({id}){
  const [item,setItem]=useState(null);
  const [related,setRelated]=useState([]);
  const [loading,setLoading]=useState(true);
  const [err,setErr]=useState(false);
  const [activeIdx,setActiveIdx]=useState(0);
  const [selectedSize,setSelectedSize]=useState('');
  const [guideOpen,setGuideOpen]=useState(false);
  const [openAcc,setOpenAcc]=useState('order');
  const [canShareFiles,setCanShareFiles]=useState(false);
  const [sharing,setSharing]=useState(false);
  const trackRef=useRef(null);

  useEffect(()=>{
    window.scrollTo(0,0);
    setLoading(true);
    setErr(false);
    setActiveIdx(0);
    setSelectedSize('');
    setGuideOpen(false);
    setOpenAcc('order');
    const decoded=decodeURIComponent(id||'');
    loadCatalog()
      .then(list=>{
        const found=list.find(p=>String(p.id)===decoded)||null;
        setItem(found);
        if(found&&found.category){
          const targetSlug=catSlug(found.category);
          setRelated(
            list
              .filter(p=>String(p.id)!==String(found.id)&&catSlug(p.category||'')===targetSlug)
              .slice(0,10)
          );
        }else{
          setRelated([]);
        }
        setLoading(false);
      })
      .catch(()=>{setErr(true);setLoading(false)});
  },[id]);

  useEffect(()=>{
    try{
      if(typeof navigator!=='undefined'&&navigator.share&&navigator.canShare){
        const test=new File([new Uint8Array(1)],'photo.jpg',{type:'image/jpeg'});
        setCanShareFiles(Boolean(navigator.canShare({files:[test]})));
      }
    }catch{setCanShareFiles(false)}
  },[]);

  useEffect(()=>{
    if(!guideOpen)return;
    const onKey=e=>{if(e.key==='Escape')setGuideOpen(false)};
    addEventListener('keydown',onKey);
    return()=>removeEventListener('keydown',onKey);
  },[guideOpen]);

  if(loading)return <section className="page catalog-page pd-page"><p className="pd-state">Loading…</p></section>;
  if(err)return <section className="page catalog-page pd-page"><p className="pd-state">Could not load product. Please refresh.</p></section>;
  if(!item)return <section className="page catalog-page pd-page">
    <div className="pd-state">
      <h2>Product not found</h2>
      <p><a className="inline-link" href="#/collections">Browse all collections</a></p>
    </div>
  </section>;

  const photos=getItemImages(item);
  const mainPhoto=photos[0]||'';
  const curPhoto=photos[activeIdx]||mainPhoto;
  const offer=getOfferInfo(item.price,item.original_price);
  const chart=Array.isArray(item.size_chart)?item.size_chart.filter(r=>r?.size):[];
  const hasMeasurements=chart.some(r=>r.bust||r.waist||r.hip||r.length);
  const group=GROUPS.find(g=>g.cats.some(c=>catSlug(c)===catSlug(item.category||'')))||null;
  const title=item.category||item.name||'Collection';

  const specs=[
    ['Colour',item.colour],
    ['Fabric',item.fabric],
    ['Sleeve',item.sleeve],
    ['Neck',item.neck],
    ['Occasion',item.occasion],
    ['Item code',item.item_code]
  ].filter(([,v])=>v!=null&&String(v).trim()!=='');

  const priceLine=offer.hasOffer
    ?`Price: ${offer.sellingStr} (MRP ${offer.origStr}, ${offer.pctOff}% off)`
    :offer.sellingStr?`Price: ${offer.sellingStr}`:'';

  const waText=[
    mainPhoto,
    item.category?`Category: ${item.category}`:`Product: ${title}`,
    priceLine,
    selectedSize?`Size: ${selectedSize}`:'',
    location.href
  ].filter(Boolean).join('\n');
  const waUrl=`https://wa.me/${PHONE}?text=${encodeURIComponent(waText)}`;

  function onMobileScroll(){
    const el=trackRef.current;
    if(!el||!el.clientWidth)return;
    const idx=Math.round(el.scrollLeft/el.clientWidth);
    if(idx!==activeIdx&&idx>=0&&idx<photos.length)setActiveIdx(idx);
  }

  function jumpTo(idx){
    setActiveIdx(idx);
    const el=trackRef.current;
    if(el)el.scrollTo({left:idx*el.clientWidth,behavior:'smooth'});
  }

  async function sharePhoto(){
    if(!mainPhoto||sharing)return;
    setSharing(true);
    try{
      const res=await fetch(mainPhoto);
      const blob=await res.blob();
      const ext=blob.type.includes('png')?'png':blob.type.includes('webp')?'webp':'jpg';
      const file=new File([blob],`${catSlug(title)||'womens-park'}.${ext}`,{type:blob.type||'image/jpeg'});
      if(navigator.canShare&&navigator.canShare({files:[file]})){
        await navigator.share({files:[file],text:waText});
      }
    }catch{}
    setSharing(false);
  }

  return <section className="page catalog-page pd-page">
    <div className="pdp-wrap">
    <nav className="pd-crumb" aria-label="Breadcrumb">
      <a href="#/">Home</a>
      {group&&<><span aria-hidden="true">›</span><a href={`#/collections/${group.slug}`}>{group.name}</a></>}
      {item.category&&<><span aria-hidden="true">›</span><a href={`#/category/${catSlug(item.category)}`}>{item.category}</a></>}
    </nav>

    <div className={`pd-layout pdp${photos.length<=1?' is-single':''}`}>
      {photos.length>1&&<div className="pd-thumbs" aria-label="Product thumbnails">
        {photos.map((url,i)=><button
          key={url+i}
          type="button"
          className={`pd-thumb${i===activeIdx?' on':''}`}
          aria-label={`View photo ${i+1}`}
          onClick={()=>setActiveIdx(i)}
        >
          <img src={url} alt="" loading="lazy"/>
        </button>)}
      </div>}

      <div className="pd-gallery">
        <div className="pd-main">
          {curPhoto
            ?<img className="main-photo" src={curPhoto} alt={title} loading="eager"/>
            :<img src="/logo.png" alt={NAME} className="is-logo"/>}
          {item.sold_out&&<span className="pd-sold-badge">Sold out</span>}
        </div>

        <div className="pd-mobile-wrap">
          <div className="pd-track" ref={trackRef} onScroll={onMobileScroll}>
            {photos.length>0
              ?photos.map((url,i)=><div className="pd-slide" key={url+i}>
                <img src={url} alt={`${title} photo ${i+1}`}/>
              </div>)
              :<div className="pd-slide pd-slide-empty"><img src="/logo.png" alt={NAME} className="is-logo"/></div>}
          </div>
          {item.sold_out&&<span className="pd-sold-badge">Sold out</span>}
          {photos.length>1&&<div className="pd-dots" role="tablist" aria-label="Photo indicator">
            {photos.map((_,i)=><button
              key={i}
              type="button"
              role="tab"
              aria-selected={i===activeIdx}
              aria-label={`Photo ${i+1}`}
              className={`pd-dot${i===activeIdx?' on':''}`}
              onClick={()=>jumpTo(i)}
            />)}
          </div>}
        </div>
      </div>

      <div className="pd-info details">
        <div className="pd-eyebrow">
          {item.category&&<span className="pd-cat">{item.category}</span>}
          {item.item_code&&String(item.item_code).trim()&&<span className="pd-code">Code: {String(item.item_code).trim()}</span>}
        </div>
        <h1 className="pd-title">{item.name&&item.name!==item.category?item.name:title}</h1>

        <div className="pd-meta-bar">
          {offer.sellingStr&&<div className="pd-price-row">
            <span className="pd-price">{offer.sellingStr}</span>
            {offer.hasOffer&&<del className="pd-mrp">{offer.origStr}</del>}
            {offer.hasOffer&&offer.pctOff>0&&<span className="pd-off">{offer.pctOff}% off</span>}
          </div>}
          <span className={`pd-avail-pill${item.sold_out?' is-sold':''}`}>
            <span className="pd-avail-dot" aria-hidden="true"/>
            {item.sold_out?'Sold out':'Available'}
          </span>
        </div>

        {item.note&&String(item.note).trim()&&<p className="pd-desc">{item.note}</p>}

        {chart.length>0&&<div className="pd-sizes">
          <div className="pd-sizes-head">
            <span className="pd-lbl">Select Size</span>
            {hasMeasurements&&<button type="button" className="pd-guide-btn" onClick={()=>setGuideOpen(true)}>Size Guide</button>}
          </div>
          <div className="pd-size-chips">
            {chart.map(row=>{
              const on=selectedSize===row.size;
              return <button
                key={row.size}
                type="button"
                className={`pd-size-chip${on?' on':''}`}
                aria-pressed={on}
                onClick={()=>setSelectedSize(cur=>cur===row.size?'':row.size)}
              >{row.size}</button>;
            })}
          </div>
        </div>}

        <div className="pd-actions">
          <a className="pd-wa wa-btn" href={waUrl} target="_blank" rel="noreferrer">
            {WA_ICON}
            <span>{item.sold_out?'Ask About Restock':'Enquire on WhatsApp'}</span>
          </a>
          {canShareFiles&&mainPhoto&&<button type="button" className="pd-share share-btn" onClick={sharePhoto} disabled={sharing}>
            {SHARE_ICON}
            <span>{sharing?'Preparing…':'Share photo'}</span>
          </button>}
        </div>

        <div className="pd-service-strip">
          <div className="pd-svc">{SVC_ICONS.chat}<span>Direct WhatsApp Help</span></div>
          <div className="pd-svc">{SVC_ICONS.ruler}<span>Size Assistance</span></div>
          <div className="pd-svc">{SVC_ICONS.store}<span>Real Store Collection</span></div>
        </div>

        {specs.length>0&&<div className="pd-specs-card">
          <h3 className="pd-specs-title">Product Details</h3>
          <dl className="pd-specs">
            {specs.map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
          </dl>
        </div>}

        <div className="pd-accordions">
          <div className={`pd-acc${openAcc==='order'?' is-open':''}`}>
            <button type="button" className="pd-acc-head" aria-expanded={openAcc==='order'} onClick={()=>setOpenAcc(cur=>cur==='order'?null:'order')}>
              <span>How to Order on WhatsApp</span>
              {CHEV_DOWN}
            </button>
            <div className="pd-acc-body">
              <div className="pd-acc-inner">
                <ol className="pd-steps">
                  <li>Select your preferred size (or ask us for help).</li>
                  <li>Tap &ldquo;Enquire on WhatsApp&rdquo; to send this outfit&rsquo;s details directly to our team.</li>
                  <li>Confirm availability, sizing, and delivery directly over chat.</li>
                </ol>
              </div>
            </div>
          </div>

          <div className={`pd-acc${openAcc==='size'?' is-open':''}`}>
            <button type="button" className="pd-acc-head" aria-expanded={openAcc==='size'} onClick={()=>setOpenAcc(cur=>cur==='size'?null:'size')}>
              <span>Size Guide</span>
              {CHEV_DOWN}
            </button>
            <div className="pd-acc-body">
              <div className="pd-acc-inner">
                {hasMeasurements
                  ?<div className="size-table-wrap">
                    <table className="size-table">
                      <thead>
                        <tr><th>Size</th><th>Bust</th><th>Waist</th><th>Hip</th><th>Length</th></tr>
                      </thead>
                      <tbody>
                        {chart.map(r=><tr key={r.size}>
                          <td><strong>{r.size}</strong></td>
                          <td>{r.bust||'—'}</td>
                          <td>{r.waist||'—'}</td>
                          <td>{r.hip||'—'}</td>
                          <td>{r.length||'—'}</td>
                        </tr>)}
                      </tbody>
                    </table>
                  </div>
                  :<p className="pd-acc-note">Message us on WhatsApp with your usual size or bust/length measurement and we&rsquo;ll help you pick the best fit.</p>}
              </div>
            </div>
          </div>

          <div className={`pd-acc${openAcc==='care'?' is-open':''}`}>
            <button type="button" className="pd-acc-head" aria-expanded={openAcc==='care'} onClick={()=>setOpenAcc(cur=>cur==='care'?null:'care')}>
              <span>Care &amp; Fabric Note</span>
              {CHEV_DOWN}
            </button>
            <div className="pd-acc-body">
              <div className="pd-acc-inner">
                <p className="pd-acc-note">Gentle hand wash or mild wash recommended. Dry in shade to preserve colour and fabric finish. Slight colour variation may occur due to studio lighting and screen settings.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    </div>

    {related.length>0&&<section className="related">
      <h2>More {pluralCat(item.category||title)}</h2>
      <div className="pgrid">
        {related.map(c=>{
          const rTitle=c.category||c.name||'Collection';
          const rDesc=c.note&&String(c.note).trim()?String(c.note).trim():'';
          const rOffer=getOfferInfo(c.price,c.original_price);
          const rImg=getItemImages(c)[0];
          return <a key={c.id} href={`#/product/${encodeURIComponent(c.id)}`} className="pcard" onClick={()=>window.scrollTo({top:0,behavior:'smooth'})}>
            <div className="pphoto" style={{background:c.color||'#f3e3d3'}}>
              {rImg
                ?<img src={rImg} alt={c.name||rTitle} loading="lazy"/>
                :<img src="/logo.png" alt={rTitle} className="is-logo" loading="lazy"/>}
              {c.sold_out&&<span className="pcard-sold">Sold out</span>}
            </div>
            <div className="pinfo">
              <strong>{rTitle}</strong>
              <p>{rDesc}</p>
              <div className="pinfo-foot">
                {rOffer.sellingStr
                  ?<div className="price">
                    <span>{rOffer.sellingStr}</span>
                    {rOffer.hasOffer&&<del>{rOffer.origStr}</del>}
                    {rOffer.hasOffer&&rOffer.pctOff>0&&<span className="off">{rOffer.pctOff}% off</span>}
                  </div>
                  :<span/>}
                <span className="pcard-arr" aria-hidden="true">{CARD_ARROW}</span>
              </div>
            </div>
          </a>;
        })}
      </div>
    </section>}

    {guideOpen&&hasMeasurements&&<div className="amodal-shade" onClick={()=>setGuideOpen(false)}>
      <div className="amodal pd-guide-modal" role="dialog" aria-modal="true" aria-label="Size Guide" onClick={e=>e.stopPropagation()}>
        <div className="amodal-head">
          <h3>Size Guide (inches)</h3>
          <button type="button" className="amodal-x" aria-label="Close" onClick={()=>setGuideOpen(false)}>✕</button>
        </div>
        <div className="amodal-body">
          <div className="size-table-wrap">
            <table className="size-table">
              <thead>
                <tr><th>Size</th><th>Bust</th><th>Waist</th><th>Hip</th><th>Length</th></tr>
              </thead>
              <tbody>
                {chart.map(r=><tr key={r.size}>
                  <td><strong>{r.size}</strong></td>
                  <td>{r.bust||'—'}</td>
                  <td>{r.waist||'—'}</td>
                  <td>{r.hip||'—'}</td>
                  <td>{r.length||'—'}</td>
                </tr>)}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>}
  </section>;
}
