import React,{useEffect,useState} from 'react';import {createRoot} from 'react-dom/client';
import Shop from './Shop';import Admin from './Admin';import Enquiry from './Enquiry';import Contact from './Contact';import About from './About';import Collections from './Collections';import Location from './Location';import Product from './Product';import Intro from './Intro';import {Layout,GROUPS,CATS,catSlug} from './Layout';import './styles.css';

if(location.hash&&location.hash!=='#/'&&location.hash!=='#admin'&&!history.state?.inSite){
 const target=location.hash;
 history.replaceState({inSite:false},'','#/' );
 history.pushState({inSite:true},'',target);
}

function App(){
 const [hash,set]=useState(location.hash);
 useEffect(()=>{
  const f=()=>{
   set(location.hash);
   if(!history.state?.inSite&&location.hash&&location.hash!=='#/'){
    history.replaceState({inSite:true},'',location.hash);
   }
  };
  addEventListener('hashchange',f);
  return()=>removeEventListener('hashchange',f);
 },[]);
 const page=hash||'#/';
 useEffect(()=>{
  if(page==='#/collections/night-and-maternity'||page==='#/collections/night-maternity'){
   location.replace('#/collections');
   return;
  }
  document.body.classList.toggle('is-admin',page==='#admin');
  document.body.classList.toggle('is-home',page==='#/');
  return()=>{
   document.body.classList.remove('is-admin');
   document.body.classList.remove('is-home');
  };
 },[page]);
 if(page==='#admin')return <Admin/>;
 const isCollections=page==='#/collections'||GROUPS.some(g=>page===`#/collections/${g.slug}`)||CATS.some(c=>page===`#/category/${catSlug(c)}`);
 let view=<Shop/>;
 if(page.startsWith('#/product/'))view=<Product key={page} id={page.slice('#/product/'.length)}/>;
 else if(isCollections)view=<Collections key={page} page={page}/>;
 else if(page==='#/about')view=<About/>;
 else if(page==='#/location')view=<Location/>;
 else if(page==='#/contact')view=<Contact/>;
 else if(page==='#/enquiry')view=<Enquiry/>;
 return <><Intro isHome={page==='#/'}/><Layout page={page}><div key={page} className="page-enter">{view}</div></Layout></>;
}
createRoot(document.getElementById('root')).render(<App/>);
