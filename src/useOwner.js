import {useEffect,useState} from 'react';
import {db} from './db';

const OWNER_EMAIL='nowrishwomenspark@gmail.com';
const isOwnerSession=s=>(s?.user?.email||'').toLowerCase()===OWNER_EMAIL;

export function useOwner(){
  const [owner,setOwner]=useState(false);

  useEffect(()=>{
    if(!db){setOwner(false);return}
    let alive=true;
    db.auth.getSession().then(({data})=>{
      if(alive)setOwner(isOwnerSession(data?.session));
    });
    const {data}=db.auth.onAuthStateChange((_,s)=>{
      if(alive)setOwner(isOwnerSession(s));
    });
    return()=>{
      alive=false;
      data.subscription.unsubscribe();
    };
  },[]);

  return owner;
}
