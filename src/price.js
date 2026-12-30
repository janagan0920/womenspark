export function parsePrice(val) {
  if (val === null || val === undefined || String(val).trim() === '') return null;
  const n = Number(val);
  return Number.isFinite(n) ? n : NaN;
}

export function formatINR(val) {
  const n = parsePrice(val);
  if (n === null || Number.isNaN(n)) return '';
  return '₹' + new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 }).format(n);
}

export function getOfferInfo(price, originalPrice) {
  const selling = parsePrice(price);
  const orig = parsePrice(originalPrice);
  const validSelling = selling !== null && !Number.isNaN(selling) && selling > 0 ? selling : null;
  const validOrig = orig !== null && !Number.isNaN(orig) && orig > 0 ? orig : null;
  const hasOffer = validSelling !== null && validOrig !== null && validOrig > validSelling;
  const pctOff = hasOffer ? Math.round(((validOrig - validSelling) / validOrig) * 100) : 0;
  return {
    selling: validSelling,
    orig: validOrig,
    sellingStr: validSelling !== null ? formatINR(validSelling) : '',
    origStr: validOrig !== null ? formatINR(validOrig) : '',
    hasOffer,
    pctOff,
  };
}
