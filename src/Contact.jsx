import {NAME,ADDRESS,HOURS,PHONE,INSTA_URL} from './shop-config';

export default function Contact(){
  return <section className="page">
    <div className="glass loc-card">
      <h2>Contact <em>us</em></h2>
      <p><strong>{NAME}</strong></p>
      <p>{ADDRESS}</p>
      <p>Open: {HOURS}</p>
      <p>Phone: <a className="inline-link" href="tel:+919361503696">+91 93615 03696</a></p>
      <div className="loc-actions">
        <a className="btn" href={`https://wa.me/${PHONE}`} target="_blank" rel="noreferrer">WhatsApp us</a>
        <a className="btn insta" href={INSTA_URL} target="_blank" rel="noreferrer">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>
          <span>Instagram</span>
        </a>
      </div>
    </div>
  </section>;
}
