import {NAME,ADDRESS,HOURS,PHONE,MAP_URL,INSTA_URL} from './shop-config';

export default function Location(){
  return <section className="page location">
    <div className="glass loc-card">
      <h2>Visit <em>us</em></h2>
      <p><strong>{NAME}</strong></p>
      <p>{ADDRESS}</p>
      <p>Open: {HOURS}</p>
      <div className="loc-actions">
        <a className="btn" href={MAP_URL} target="_blank" rel="noreferrer">Navigate to shop</a>
        <a className="btn alt" href={`https://wa.me/${PHONE}`} target="_blank" rel="noreferrer">WhatsApp us</a>
        <a className="btn alt" href={INSTA_URL} target="_blank" rel="noreferrer">Instagram</a>
      </div>
    </div>
  </section>;
}
