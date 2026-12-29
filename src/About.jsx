import {NAME,ADDRESS,HOURS,MAP_URL,STORY,ABOUT_PHOTOS} from './shop-config';
import {CATS,catSlug} from './categories';

export default function About(){
  return <section className="page">
    <div className="glass about">
      <h2>About <em>{NAME}</em></h2>
      <h3>Our Story</h3>
      <p>{STORY}</p>
      <h3>What We Offer</h3>
      <div className="chips">
        {CATS.map(c=><a key={c} href={`#/category/${catSlug(c)}`}>{c}</a>)}
      </div>
      {ABOUT_PHOTOS.length>0&&<>
        <h3>Inside the Boutique</h3>
        <div className="about-gallery">
          {ABOUT_PHOTOS.map((src,i)=><img key={src} src={`/about/${src}`} alt={`${NAME} ${i+1}`} loading="lazy"/>)}
        </div>
      </>}
      <h3>Visit Us</h3>
      <p>{ADDRESS}</p>
      <p>Open: {HOURS}</p>
      <a className="btn" href={MAP_URL} target="_blank" rel="noreferrer">Navigate to shop</a>
    </div>
  </section>;
}
