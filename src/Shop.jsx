import {useEffect,useState} from 'react';
import {loadCatalog} from './db';
import {Ripple,useReveal} from './effects';
import {NAME} from './shop-config';
import {GROUPS,catSlug} from './categories';
import Heritage from './Heritage';

export default function Shop(){
 const [items,setItems]=useState([]);
 useEffect(()=>{loadCatalog().then(setItems).catch(()=>{})},[]);
 useReveal(items.length);
 const tilt=e=>{const s=e.currentTarget.style;s.setProperty('--x',(e.clientX/innerWidth-.5)*30+'px');s.setProperty('--y',(e.clientY/innerHeight-.5)*20+'px')};
 return <>
  <div className="hero-wrap p1">
   <header className="hero" onPointerMove={tilt}>
    <div className="bloom"/>
    <img src="/logo.png" alt="Women's Park logo" className="watermark"/>
    <div className="hero-center">
     <Ripple text={NAME}/>
     <blockquote className="quote">Every woman blooms in a style of her own.</blockquote>
     <div className="hero-cta">
      <a className="btn" href="#/collections">Explore Collections</a>
      <a className="btn ghost" href="#/location">Visit Our Store</a>
     </div>
    </div>
    <img className="model left" src="/model-left.jpg" alt="Kurta with dupatta"/>
    <img className="model right" src="/model-right.jpg?v=2" alt="Anarkali set"/>
    <p className="side-quote left">Wear your colours with joy.</p>
    <p className="side-quote right" lang="ta">ஒவ்வொரு நாளும் ஒரு புதிய அழகு</p>
   </header>
   <section className="story-line reveal"><p>Chosen by hand from weavers we trust.</p></section>
  </div>
  <div className="p2">
   <section className="wine reveal">
    <h2>We add a piece only when it is <em>perfect.</em></h2>
   </section>
   <section className="home-collections">
    <h2 className="reveal cols-title">Our <em>Collections</em></h2>
    <div className="cat-grid home-cat-grid home-cols">
     {GROUPS.map(g=>{
      const slugs=new Set(g.cats.map(catSlug));
      const match=items.find(it=>it.image&&slugs.has(catSlug(it.category||'')));
      return <a key={g.slug} className="cat-card reveal" href={`#/collections/${g.slug}`}>
       <div className="pic" style={{background:'var(--wine)'}}>
        <img src={match?match.image:'/logo.png'} alt={g.name} className={match?'':'is-logo'} loading="lazy"/>
       </div>
       <strong>{g.name}</strong>
      </a>;
     })}
    </div>
    <a className="btn" href="#/collections">View all collections</a>
   </section>
  </div>
  <div className="p3"><Heritage/></div>
 </>;
}
