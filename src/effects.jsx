import {useEffect,useRef} from 'react';
const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
export function Sparkles(){
 const ref=useRef();
 useEffect(()=>{
  if(calm())return;
  const c=ref.current,x=c.getContext('2d');let p=[],rings=[],id;
  const size=()=>{c.width=innerWidth;c.height=innerHeight};size();
  const add=(px,py,n=8,gold=false)=>{for(let i=0;i<n;i++)p.push({x:px+(Math.random()-.5)*26,y:py+(Math.random()-.5)*26,vx:(Math.random()-.5)*1.1,vy:(Math.random()-.5)*.9,a:1,r:1+Math.random()*2.2,gold:gold&&Math.random()>.35})};
  const addRing=(px,py)=>rings.push({x:px,y:py,r:4,a:.9});
  const move=e=>add(e.clientX,e.clientY,6,false);
  const down=e=>{add(e.clientX,e.clientY,10,true);if(e.pointerType==='touch')addRing(e.clientX,e.clientY)};
  const tStart=e=>{const t=e.touches?.[0];if(t){add(t.clientX,t.clientY,10,true);addRing(t.clientX,t.clientY)}};
  const tMove=e=>{const t=e.touches?.[0];if(t)add(t.clientX,t.clientY,5,false)};
  let frame=0;
  const draw=()=>{
   x.clearRect(0,0,c.width,c.height);
   frame++;
   // Ambient sparkle effect specifically over the "WOMEN'S PARK" word (.hero .ripple)
   if(frame%6===0){
    const title=document.querySelector('.hero .ripple');
    if(title){
     const r=title.getBoundingClientRect();
     if(r.width>0&&r.bottom>0&&r.top<c.height){
      add(r.left+r.width*(.12+Math.random()*.76),r.top+r.height*(.28+Math.random()*.42),2,true);
     }
    }
   }
   p=p.filter(q=>q.a>0);
   for(const q of p){
    q.x+=q.vx;q.y+=q.vy;q.a-=.024;
    x.fillStyle=q.gold?`rgba(255,215,106,${q.a})`:`rgba(255,240,225,${q.a})`;
    x.fillRect(q.x,q.y,q.r,q.r);
   }
   rings=rings.filter(rg=>rg.a>0);
   for(const rg of rings){
    rg.r+=1.4;rg.a-=.04;
    x.strokeStyle=`rgba(233,189,98,${rg.a})`;
    x.lineWidth=2;
    x.beginPath();
    x.arc(rg.x,rg.y,rg.r,0,Math.PI*2);
    x.stroke();
   }
   id=requestAnimationFrame(draw);
  };draw();
  addEventListener('pointermove',move,{passive:true});
  addEventListener('pointerdown',down,{passive:true});
  addEventListener('touchstart',tStart,{passive:true});
  addEventListener('touchmove',tMove,{passive:true});
  addEventListener('resize',size);
  return()=>{
   cancelAnimationFrame(id);
   removeEventListener('pointermove',move);
   removeEventListener('pointerdown',down);
   removeEventListener('touchstart',tStart);
   removeEventListener('touchmove',tMove);
   removeEventListener('resize',size);
  };
 },[]);
 return <canvas ref={ref} className="sparkles"/>;
}
export function Ripple({text}){
 return <svg className="ripple" viewBox="0 0 1000 170" role="img" aria-label={text}>
  <filter id="w" x="-20%" y="-50%" width="140%" height="200%">
   <feTurbulence type="fractalNoise" baseFrequency=".008 .05" result="n"/>
   <feDisplacementMap in="SourceGraphic" in2="n" scale="0">
    {!calm()&&<animate attributeName="scale" values="90;0" dur="1.1s" fill="freeze"/>}
   </feDisplacementMap>
  </filter>
  <text x="500" y="128" textAnchor="middle" filter="url(#w)">{text}</text>
 </svg>;
}
export function useReveal(dep){
 useEffect(()=>{
  const o=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting&&e.target.classList.add('in')),{threshold:.05});
  document.querySelectorAll('.reveal').forEach(el=>o.observe(el));
  return()=>o.disconnect();
 },[dep]);
}
