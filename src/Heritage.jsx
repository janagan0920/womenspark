import {NAME} from './shop-config';

const Ornament=()=><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
  <path d="M12 3c2 3.5 2 6.5 0 9-2-2.5-2-5.5 0-9zM12 21c-2-3.5-2-6.5 0-9 2 2.5 2 5.5 0 9zM3 12c3.5-2 6.5-2 9 0-2.5 2-5.5 2-9 0zM21 12c-3.5 2-6.5 2-9 0 2.5-2 5.5-2 9 0z"/>
  <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/>
</svg>;

const Frame=({children})=><div className="h-frame">
  <svg className="h-ring" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">
    <path d="M50 6l9 10 13-3 3 13 13 3-3 13 10 9-10 9 3 13-13 3-3 13-13-3-9 10-9-10-13 3-3-13-13-3 3-13-10-9 10-9-3-13 13-3 3-13 13 3z"/>
    <circle cx="50" cy="50" r="33" strokeOpacity=".45"/>
  </svg>
  <div className="h-icon">{children}</div>
</div>;

const items=[
  {
    label:'Timeless Ethnic Style',
    icon:<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M19 4L6 17"/>
      <circle cx="19.5" cy="3.5" r="1.3"/>
      <path d="M6 17c-2.5 2.5-1 5 2 4 3.5-1.2 2-5 6-5.5 3.5-.4 5.5 1.5 4 4"/>
    </svg>
  },
  {
    label:'Care in Every Detail',
    icon:<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="2.2"/>
      <path d="M12 4c1.8 2 1.8 4.2 0 5.8-1.8-1.6-1.8-3.8 0-5.8zM12 20c-1.8-2-1.8-4.2 0-5.8 1.8 1.6 1.8 3.8 0 5.8zM4 12c2-1.8 4.2-1.8 5.8 0-1.6 1.8-3.8 1.8-5.8 0zM20 12c-2 1.8-4.2 1.8-5.8 0 1.6-1.8 3.8-1.8 5.8 0z"/>
      <path d="M6.3 6.3c2.4.2 3.8 1.6 4 4-2.4-.2-3.8-1.6-4-4zM17.7 17.7c-2.4-.2-3.8-1.6-4-4 2.4.2 3.8 1.6 4 4zM17.7 6.3c-.2 2.4-1.6 3.8-4 4 .2-2.4 1.6-3.8 4-4zM6.3 17.7c.2-2.4 1.6-3.8 4-4-.2 2.4-1.6 3.8-4 4z"/>
    </svg>
  },
  {
    label:'Comfort You Can Wear',
    icon:<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 6a2 2 0 1 1 2-2c0 1.1-.9 1.6-2 2.3V8"/>
      <path d="M12 8L3.5 14.5a1.5 1.5 0 0 0 .9 2.7h15.2a1.5 1.5 0 0 0 .9-2.7L12 8z"/>
    </svg>
  },
  {
    label:'Made for Every Celebration',
    icon:<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3c1.6 2 2 3.6 0 5.5-2-1.9-1.6-3.5 0-5.5z"/>
      <path d="M4 13c0 4 3.6 6.5 8 6.5s8-2.5 8-6.5H4z"/>
      <path d="M8 19.5h8"/>
    </svg>
  }
];

export default function Heritage(){
  return <section className="heritage reveal">
    <div className="h-brand">
      <Ornament/><span>{NAME}</span><Ornament/>
    </div>
    <h2>Tradition Meets Everyday Style</h2>
    <div className="h-rule"><span/><Ornament/><span/></div>
    <div className="h-grid">
      {items.map(it=><div className="h-col" key={it.label}>
        <Frame>{it.icon}</Frame>
        <p>{it.label}</p>
      </div>)}
    </div>
    <div className="h-rule"><span/><Ornament/><span/></div>
  </section>;
}
