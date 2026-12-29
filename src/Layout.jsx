import {useEffect,useRef,useState} from 'react';
import {NAME,PHONE,ADDRESS,HOURS,INSTA_URL,MAP_URL} from './shop-config';
import {GROUPS,CATS,catSlug} from './categories';
import {useOwner} from './useOwner';
import {Sparkles} from './effects';
import SearchSuggest from './SearchSuggest';

export {GROUPS,CATS,catSlug};
const menu=GROUPS.map(g=>[`#/collections/${g.slug}`,g.name]);

const ICONS={
  insta:<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>,
  wa:<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 11.5a8.5 8.5 0 0 1-12.5 7.5L3 20.5l1.5-5.3A8.5 8.5 0 1 1 21 11.5z"/><path d="M9.3 9.2c.2-.4.4-.4.7-.4h.5c.2 0 .4.1.5.4l.7 1.6c.1.2 0 .5-.1.6l-.5.6c-.1.1-.1.3 0 .5.4.7 1 1.3 1.7 1.7.2.1.4.1.5 0l.6-.5c.1-.1.4-.2.6-.1l1.6.7c.3.1.4.3.4.5v.5c0 .3 0 .5-.4.7-.6.3-1.4.4-2.4.1-1.9-.6-3.7-2.4-4.3-4.3-.3-1-.2-1.8.1-2.4z"/></svg>,
  map:<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 21s-6-5.3-6-11a6 6 0 1 1 12 0c0 5.7-6 11-6 11z"/><circle cx="12" cy="10" r="2.2"/></svg>
};

export default function Nav({navRef,subRef,page,menuOpen,onToggle,isOwner}){
  return <>
    <div className="iconbar" ref={navRef}>
      {page!=='#/'&&<button type="button" className="top-back" aria-label="Go back" title="Go back" onClick={()=>window.history.back()}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>
      </button>}
      <a className="logo" href="#/" aria-label="Women's Park"><img src="/logo.png" alt=""/><span>{NAME}</span></a>
      <nav>
        <a href="#/">Home</a>
        <a href="#/collections">Collections</a>
        <a href="#/about">About Us</a>
        <a href="#/contact">Contact Us</a>
        <a href="#/enquiry">Enquiry</a>
        {isOwner&&<a className="nav-add-btn" href="#admin">Add collection</a>}
      </nav>
      <button type="button" className="burger" aria-label="Menu" aria-expanded={menuOpen} onClick={onToggle}>☰</button>
    </div>
    <header className="subhead" ref={subRef}>
      <SearchBox/>
      <nav className="cats">
        <div className="track">
          <div>
            {[0,1,2].map(rep=>menu.map(([h,t])=>
              <a key={`${rep}-${h}`} href={h} className={page===h?'on':''} aria-hidden={rep>0||undefined} tabIndex={rep>0?-1:undefined}>{t}</a>
            ))}
          </div>
          <div aria-hidden="true">
            {[0,1,2].map(rep=>menu.map(([h,t])=>
              <a key={`b-${rep}-${h}`} href={h} className={page===h?'on':''} tabIndex={-1}>{t}</a>
            ))}
          </div>
        </div>
      </nav>
    </header>
  </>;
}

export function SearchBox(){
  return <SearchSuggest className="searchwrap" showButton/>;
}

export function Footer({isOwner}){
  return <footer className="site-footer">
    <div className="foot-grid">
      <div>
        <a className="f-logo" href="#/"><img src="/logo.png" alt=""/><span className="brand-name">{NAME}</span></a>
        <p>Lets talk about fashion · Curated ethnic &amp; everyday wear in Tiruchengode.</p>
      </div>
      <div>
        <h4>Collections</h4>
        {GROUPS.map(g=><a key={g.slug} href={`#/collections/${g.slug}`}>{g.name}</a>)}
      </div>
      <div>
        <h4>Links</h4>
        <a href="#/about">About Us</a>
        <a href="#/contact">Contact Us</a>
        <a href="#/enquiry">Enquiry</a>
        <a href="#/location">Shop Locator</a>
      </div>
      <div>
        <h4>Visit Us</h4>
        <p>{ADDRESS}</p>
        <p>Open: {HOURS}</p>
        <div className="f-icons">
          <a href={INSTA_URL} target="_blank" rel="noreferrer" aria-label="Instagram" title="Instagram">{ICONS.insta}</a>
          <a href={`https://wa.me/${PHONE}`} target="_blank" rel="noreferrer" aria-label="WhatsApp" title="WhatsApp">{ICONS.wa}</a>
          <a href={MAP_URL} target="_blank" rel="noreferrer" aria-label="Google Maps" title="Google Maps">{ICONS.map}</a>
        </div>
      </div>
    </div>
    <p className="copy">© {new Date().getFullYear()} {NAME}. All rights reserved. · <a className="foot-owner" href="#admin">{isOwner?'Add collection':'Owner login'}</a></p>
  </footer>;
}

export function Layout({page,children}){
  const isHome=page==='#/';
  const glassBg=page==='#/enquiry'||page==='#/location'||page==='#/contact'||page==='#/about';
  const waFloatUrl=`https://wa.me/${PHONE}?text=${encodeURIComponent("Hello Women's Park, I have an enquiry.")}`;
  const navRef=useRef(null);
  const subRef=useRef(null);
  const [menuOpen,setMenuOpen]=useState(false);
  const [colOpen,setColOpen]=useState(false);
  const isOwner=useOwner();

  useEffect(()=>{
    setMenuOpen(false);
    setColOpen(false);
  },[page]);

  useEffect(()=>{
    if(!menuOpen){document.body.style.overflow='';return}
    document.body.style.overflow='hidden';
    const onKey=e=>{if(e.key==='Escape')setMenuOpen(false)};
    const onResize=()=>{if(innerWidth>800)setMenuOpen(false)};
    addEventListener('keydown',onKey);
    addEventListener('resize',onResize);
    return()=>{
      document.body.style.overflow='';
      removeEventListener('keydown',onKey);
      removeEventListener('resize',onResize);
    };
  },[menuOpen]);

  useEffect(()=>{
    const el=navRef.current;
    const sub=subRef.current;
    if(!el)return;
    const sync=()=>{
      const h1=el.offsetHeight;
      const h2=sub?sub.offsetHeight:0;
      document.documentElement.style.setProperty('--hdr',h1+'px');
      document.documentElement.style.setProperty('--bar-h',h1+'px');
      document.documentElement.style.setProperty('--head-h',(h1+h2)+'px');
    };
    sync();
    const ro=new ResizeObserver(sync);
    ro.observe(el);
    if(sub)ro.observe(sub);
    return()=>ro.disconnect();
  },[page]);

  const close=()=>setMenuOpen(false);

  return <>
    <Sparkles/>
    <Nav page={page} navRef={navRef} subRef={subRef} menuOpen={menuOpen} onToggle={()=>setMenuOpen(o=>!o)} isOwner={isOwner}/>
    {menuOpen&&<div className="shade" onClick={close} aria-hidden="true"/>}
    <nav className={`drawer${menuOpen?' open':''}`} aria-label="Mobile menu">
      <a href="#/" onClick={close}>Home</a>
      <button type="button" className="dd-toggle" aria-expanded={colOpen} onClick={()=>setColOpen(v=>!v)}>
        <span>Collections</span>
        <span aria-hidden="true">{colOpen?'▴':'▾'}</span>
      </button>
      {colOpen&&<div className="dd">
        <a href="#/collections" onClick={close}>All Collections</a>
        {GROUPS.map(g=><div key={g.slug}>
          <h4>{g.name}</h4>
          {g.cats.map(c=><a key={c} href={`#/category/${catSlug(c)}`} onClick={close}>{c}</a>)}
        </div>)}
      </div>}
      <a href="#/about" onClick={close}>About Us</a>
      <a href="#/contact" onClick={close}>Contact Us</a>
      <a href="#/enquiry" onClick={close}>Enquiry</a>
      {isOwner&&<a href="#admin" onClick={close}>Add collection</a>}
    </nav>
    {menuOpen&&<button type="button" className="burger is-open" aria-label="Menu" aria-expanded={true} onClick={close}>✕</button>}
    {!isHome&&<button type="button" className="back-fab" aria-label="Go back" title="Go back" onClick={()=>window.history.back()}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>
    </button>}
    {children}
    {isHome?<div className="p4"><Footer isOwner={isOwner}/></div>:<Footer isOwner={isOwner}/>}
    <a className="wa-float" href={waFloatUrl} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp" title="Chat on WhatsApp">{ICONS.wa}</a>
  </>;
}
