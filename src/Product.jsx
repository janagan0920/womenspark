import {useEffect,useState} from 'react';
import {loadCatalog} from './db';
import {PHONE,NAME} from './shop-config';

export default function Product({id}){
  const [item,setItem]=useState(null),[loading,setLoading]=useState(true),[err,setErr]=useState(false);

  useEffect(()=>{
    setLoading(true);
    setErr(false);
    const decoded=decodeURIComponent(id||'');
    loadCatalog()
      .then(list=>{setItem(list.find(p=>String(p.id)===decoded)||null);setLoading(false)})
      .catch(()=>{setErr(true);setLoading(false)});
  },[id]);

  if(loading)return <section className="page catalog-page"><p>Loading…</p></section>;
  if(err)return <section className="page catalog-page"><p>Could not load product. Please refresh.</p></section>;
  if(!item)return <section className="page catalog-page">
    <h2>Product not found</h2>
    <p><a className="inline-link" href="#/collections">Browse all collections</a></p>
  </section>;

  const hasPrice=item.price!=null&&item.price!=='';
  const chart=Array.isArray(item.size_chart)?item.size_chart:[];
  const hasMeasurements=chart.some(r=>r.bust||r.waist||r.hip||r.length);
  const details=[
    ['Fabric',item.fabric],
    ['Colour',item.colour],
    ['Item code',item.item_code]
  ].filter(([,v])=>v!=null&&String(v).trim()!=='');

  const title=item.name||item.category||'Collection';
  const msg=[
    `Hello ${NAME}, I would like to enquire about this piece:`,
    `Product: ${title}`,
    item.category&&`Category: ${item.category}`,
    item.item_code&&`Item code: ${item.item_code}`,
    `Link: ${location.href}`
  ].filter(Boolean).join('\n');
  const waUrl=`https://wa.me/${PHONE}?text=${encodeURIComponent(msg)}`;

  return <section className="page catalog-page product-page">
    <div className="product-wrap">
      <div className="product-media" style={{background:item.color||'#b4546a'}}>
        {item.image&&<img src={item.image} alt={title} loading="lazy"/>}
        {item.sold_out&&<span className="sold-badge">Sold out</span>}
      </div>
      <div className="product-info">
        {item.category&&<p className="product-cat">{item.category}</p>}
        <h2>{title}</h2>
        {item.sold_out&&<p className="product-sold">Sold out</p>}
        {item.note&&<p className="product-desc">{item.note}</p>}
        {hasPrice&&<p className="product-price">₹{item.price}</p>}

        {details.length>0&&<dl className="product-meta">
          {details.map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
        </dl>}

        {chart.length>0&&<div className="size-chart-block">
          <h3>Size Chart{hasMeasurements?' (inches)':''}</h3>
          <div className="size-table-wrap">
            <table className="size-table">
              <thead>
                <tr>
                  <th>Size</th>
                  {hasMeasurements&&<><th>Bust</th><th>Waist</th><th>Hip</th><th>Length</th></>}
                </tr>
              </thead>
              <tbody>
                {chart.map(row=><tr key={row.size}>
                  <td><strong>{row.size}</strong></td>
                  {hasMeasurements&&<>
                    <td>{row.bust||'—'}</td>
                    <td>{row.waist||'—'}</td>
                    <td>{row.hip||'—'}</td>
                    <td>{row.length||'—'}</td>
                  </>}
                </tr>)}
              </tbody>
            </table>
          </div>
        </div>}

        <a className="btn" href={waUrl} target="_blank" rel="noreferrer">Enquire on WhatsApp</a>
      </div>
    </div>
  </section>;
}
