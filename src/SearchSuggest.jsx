import {useEffect,useRef,useState} from 'react';
import {CATS,catSlug} from './categories';
import {loadCatalog} from './db';

const POPULAR=['Kurti','Anarkali','Maxi Dress','Nighty'];
const norm=s=>String(s||'').toLowerCase().trim().replace(/\s+/g,' ');

export default function SearchSuggest({
  value,
  onChange,
  items:extItems,
  placeholder='Search categories or styles…',
  ariaLabel='Search categories or styles',
  className='',
  showButton=false
}){
  const isCtrl=value!==undefined;
  const [innerQ,setInnerQ]=useState('');
  const q=isCtrl?value:innerQ;
  const setQ=v=>isCtrl?onChange?.(v):setInnerQ(v);

  const [open,setOpen]=useState(false);
  const [idx,setIdx]=useState(-1);
  const [loaded,setLoaded]=useState([]);
  const boxRef=useRef(null);
  const items=extItems||loaded;

  useEffect(()=>{
    if(extItems)return;
    loadCatalog().then(setLoaded).catch(()=>setLoaded([]));
  },[extItems]);

  useEffect(()=>{
    const out=e=>{if(boxRef.current&&!boxRef.current.contains(e.target))setOpen(false)};
    document.addEventListener('pointerdown',out);
    return()=>document.removeEventListener('pointerdown',out);
  },[]);

  const query=norm(q);
  let suggestions=[];
  if(!query){
    suggestions=POPULAR
      .filter(c=>CATS.includes(c))
      .map(c=>({key:`pop-${c}`,href:`#/category/${catSlug(c)}`,label:c,sub:'Category',image:null}));
  }else{
    const catMatches=CATS
      .filter(c=>norm(c).includes(query))
      .map(c=>({key:`cat-${c}`,href:`#/category/${catSlug(c)}`,label:c,sub:'Category',image:null}));
    const prodMatches=items
      .filter(p=>norm(p.name).includes(query)||norm(p.category).includes(query)||norm(p.note).includes(query))
      .map(p=>({
        key:`prod-${p.id}`,
        href:`#/product/${encodeURIComponent(p.id)}`,
        label:p.name||p.category||'Collection',
        sub:p.category||'Collection',
        image:p.image||null
      }));
    suggestions=[...catMatches,...prodMatches].slice(0,6);
  }

  function choose(s){
    if(!s)return;
    location.hash=s.href;
    setOpen(false);
    setIdx(-1);
    if(!isCtrl)setInnerQ('');
  }

  function submit(){
    if(suggestions.length)choose(suggestions[idx>=0?idx:0]);
    else setOpen(true);
  }

  function onKey(e){
    if(!open&&(e.key==='ArrowDown'||e.key==='ArrowUp')){setOpen(true);return}
    if(e.key==='Escape'){setOpen(false);setIdx(-1)}
    else if(e.key==='ArrowDown'){e.preventDefault();if(suggestions.length)setIdx(i=>(i+1)%suggestions.length)}
    else if(e.key==='ArrowUp'){e.preventDefault();if(suggestions.length)setIdx(i=>(i-1+suggestions.length)%suggestions.length)}
    else if(e.key==='Enter'){
      if(suggestions.length){
        e.preventDefault();
        submit();
      }
    }
  }

  return <div className={`ss-wrap ${className}`.trim()} ref={boxRef}>
    <input
      type="search"
      value={q}
      onFocus={()=>{setOpen(true);setIdx(-1)}}
      onChange={e=>{setQ(e.target.value);setOpen(true);setIdx(-1)}}
      onKeyDown={onKey}
      placeholder={placeholder}
      aria-label={ariaLabel}
      aria-expanded={open}
      autoComplete="off"
    />
    {showButton&&<button type="button" aria-label="Search" onClick={submit}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>
    </button>}
    {open&&(suggestions.length>0||query)&&<ul className="ss-drop" role="listbox">
      {suggestions.length>0
        ?suggestions.map((s,i)=><li key={s.key}>
          <button type="button" className={`ss-row${i===idx?' on':''}`} onMouseEnter={()=>setIdx(i)} onClick={()=>choose(s)}>
            {s.image&&<img src={s.image} alt="" className="ss-thumb" loading="lazy"/>}
            <span className="ss-label">{s.label}</span>
            <small>{s.sub}</small>
          </button>
        </li>)
        :<li className="ss-empty">No results</li>}
    </ul>}
  </div>;
}
