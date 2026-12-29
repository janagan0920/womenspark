import {useEffect,useRef,useState} from 'react';
import {NAME} from './shop-config';

const KEY='wp_intro_seen';
const calm=()=>typeof matchMedia!=='undefined'&&matchMedia('(prefers-reduced-motion: reduce)').matches;

export default function Intro({isHome}){
  const [show,setShow]=useState(()=>{
    if(!isHome||calm())return false;
    try{return !sessionStorage.getItem(KEY)}catch{return false}
  });
  const canvasRef=useRef(null);

  const dismiss=()=>{
    try{sessionStorage.setItem(KEY,'1')}catch{}
    setShow(false);
  };

  useEffect(()=>{
    if(!show)return;
    try{sessionStorage.setItem(KEY,'1')}catch{}
    const timer=setTimeout(dismiss,3100);
    const c=canvasRef.current;
    if(!c)return()=>clearTimeout(timer);
    const ctx=c.getContext('2d');
    const resize=()=>{c.width=innerWidth;c.height=innerHeight};
    resize();
    addEventListener('resize',resize);

    const start=performance.now();
    const parts=[];
    let burstDone=false;
    let raf=0;

    const frame=now=>{
      const t=now-start;
      ctx.clearRect(0,0,c.width,c.height);
      const cx=c.width/2,cy=c.height/2;

      if(t>=950&&t<2000){
        for(let i=0;i<3;i++){
          const ang=(t*.007)+(i*2.1)+Math.random()*.4;
          const rad=45+Math.sin(t*.005+i)*35+Math.random()*30;
          parts.push({
            x:cx+Math.cos(ang)*rad,
            y:cy+Math.sin(ang)*rad,
            vx:Math.cos(ang+1.3)*1.1,
            vy:Math.sin(ang+1.3)*1.1,
            a:1,
            r:1.5+Math.random()*2.5,
            gold:Math.random()>.4
          });
        }
      }else if(t>=2000&&!burstDone){
        burstDone=true;
        for(let i=0;i<70;i++){
          const ang=Math.random()*Math.PI*2;
          const spd=3+Math.random()*7;
          parts.push({
            x:cx,y:cy,
            vx:Math.cos(ang)*spd,
            vy:Math.sin(ang)*spd,
            a:1,
            r:2+Math.random()*3,
            gold:Math.random()>.35
          });
        }
      }

      for(let i=parts.length-1;i>=0;i--){
        const p=parts[i];
        p.x+=p.vx;
        p.y+=p.vy;
        p.a-=t>=2000?.026:.018;
        if(p.a<=0){parts.splice(i,1);continue}
        ctx.fillStyle=p.gold?`rgba(255,215,122,${p.a})`:`rgba(255,255,255,${p.a})`;
        ctx.beginPath();
        ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
        ctx.fill();
      }

      raf=requestAnimationFrame(frame);
    };
    raf=requestAnimationFrame(frame);

    return()=>{
      clearTimeout(timer);
      cancelAnimationFrame(raf);
      removeEventListener('resize',resize);
    };
  },[show]);

  if(!show)return null;
  return <div className="intro" role="dialog" aria-label="Welcome to Women's Park">
    <canvas ref={canvasRef} className="intro-canvas" aria-hidden="true"/>
    <div className="intro-center">
      <img src="/logo.png" alt={NAME} className="intro-logo" onError={dismiss}/>
      <p className="intro-name">{NAME}</p>
    </div>
    <button type="button" className="intro-skip" onClick={dismiss}>Skip</button>
  </div>;
}
