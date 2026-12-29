import {NAME,PHONE} from './shop-config';
import {GROUPS} from './categories';

export default function Enquiry(){
  function send(e){
    e.preventDefault();
    const f=Object.fromEntries(new FormData(e.target));
    const text=[
      `Hello ${NAME}, I have an enquiry.`,
      `Name: ${f.name}`,
      `Mobile: ${f.mobile}`,
      `Interested in: ${f.interest}`,
      f.message && `Message: ${f.message}`
    ].filter(Boolean).join('\n');
    window.open(`https://wa.me/${PHONE}?text=${encodeURIComponent(text)}`,'_blank','noopener');
  }
  return <section className="page">
    <div className="glass enquiry-card">
      <h2>Send an <em>enquiry</em></h2>
      <form className="enquiry" onSubmit={send}>
        <input name="name" placeholder="Your name" aria-label="Your name" required/>
        <input name="mobile" type="tel" placeholder="Mobile number" aria-label="Mobile number"
          pattern="[0-9+ ]{10,15}" title="Enter a valid mobile number" required/>
        <select name="interest" aria-label="Interested in">
          {GROUPS.map(g=><optgroup key={g.slug} label={g.name}>{g.cats.map(c=><option key={c}>{c}</option>)}</optgroup>)}
          <option>Other</option>
        </select>
        <textarea name="message" rows="4" placeholder="Your message" aria-label="Your message"/>
        <button className="btn">Send on WhatsApp</button>
      </form>
    </div>
  </section>;
}
