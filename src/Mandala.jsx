const angles12=Array.from({length:12},(_,i)=>i*30);
const angles24=Array.from({length:24},(_,i)=>i*15);

export default function Mandala({className='mandala'}){
  return <svg className={className} viewBox="0 0 400 400" fill="none" stroke="#e9bd62" strokeWidth="1.2" aria-hidden="true">
    <circle cx="200" cy="200" r="188" strokeOpacity=".55"/>
    <circle cx="200" cy="200" r="176" strokeDasharray="3 6" strokeOpacity=".7"/>
    <circle cx="200" cy="200" r="142" strokeOpacity=".65"/>
    <circle cx="200" cy="200" r="106" strokeOpacity=".7"/>
    <circle cx="200" cy="200" r="68" strokeOpacity=".75"/>
    <circle cx="200" cy="200" r="34" strokeOpacity=".85"/>
    <circle cx="200" cy="200" r="12"/>
    {angles12.map(a=><g key={`i-${a}`} transform={`rotate(${a} 200 200)`}>
      <path d="M200 132c14 18 14 42 0 56-14-14-14-38 0-56z"/>
      <path d="M200 60c22 24 22 58 0 82-22-24-22-58 0-82z" strokeOpacity=".8"/>
      <circle cx="200" cy="46" r="3.5"/>
    </g>)}
    {angles24.map(a=><g key={`o-${a}`} transform={`rotate(${a} 200 200)`}>
      <path d="M200 16c9 14 9 28 0 40-9-12-9-26 0-40z" strokeOpacity=".75"/>
      <circle cx="200" cy="10" r="2.2" strokeOpacity=".9"/>
    </g>)}
  </svg>;
}
