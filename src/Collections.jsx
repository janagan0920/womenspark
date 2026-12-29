import { useEffect, useMemo, useRef, useState } from 'react';
import { loadCatalog } from './db';
import { GROUPS, CATS, catSlug } from './categories';
import { SLEEVES, SIZES, NECKS, FABRICS, OCCASIONS, hasSleeveAndNeck } from './filters';
import { NAME, PHONE } from './shop-config';
import { useReveal } from './effects';
import MiniSelect from './MiniSelect';

const numPrice = c => c.price != null && c.price !== '' && !Number.isNaN(Number(c.price)) ? Number(c.price) : null;
const EMPTY_FACETS = { sleeve: [], size: [], neck: [], fabric: [], occasion: [], inStock: false };
const countFacets = f => f.sleeve.length + f.size.length + f.neck.length + f.fabric.length + f.occasion.length + (f.inStock ? 1 : 0);
const eqCI = (a, b) => String(a || '').trim().toLowerCase() === String(b || '').trim().toLowerCase();

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest' },
  { value: 'low', label: 'Price: low to high' },
  { value: 'high', label: 'Price: high to low' },
  { value: 'name', label: 'Name' },
];

const CAT_OPTIONS = [
  { value: '#/collections', label: 'All Categories' },
  ...GROUPS.map(g => ({
    group: g.name,
    items: [
      { value: `#/collections/${g.slug}`, label: `All ${g.name}` },
      ...g.cats.map(c => ({ value: `#/category/${catSlug(c)}`, label: c })),
    ],
  })),
];

const F_ICONS = {
  grid: <svg className="f-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/></svg>,
  filter: <svg className="f-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>,
  sort: <svg className="f-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 15l5 5 5-5"/><path d="M7 9l5-5 5 5"/></svg>,
  chev: <svg className="f-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>,
  x: <svg className="f-x" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M18 6L6 18"/><path d="M6 6l12 12"/></svg>,
};

function DragRow({ children }) {
  const ref = useRef(null);
  const st = useRef({ down: false, startX: 0, scrollLeft: 0, moved: false });

  function onPointerDown(e) {
    if (e.pointerType !== 'mouse') return;
    const el = ref.current;
    if (!el) return;
    st.current = { down: true, startX: e.clientX, scrollLeft: el.scrollLeft, moved: false };
    el.classList.add('dragging');
  }
  function onPointerMove(e) {
    if (!st.current.down) return;
    const el = ref.current;
    if (!el) return;
    const dx = e.clientX - st.current.startX;
    if (Math.abs(dx) > 5) st.current.moved = true;
    if (st.current.moved) {
      e.preventDefault();
      el.scrollLeft = st.current.scrollLeft - dx;
    }
  }
  function end() {
    st.current.down = false;
    ref.current?.classList.remove('dragging');
  }
  function onClickCapture(e) {
    if (st.current.moved) {
      e.preventDefault();
      e.stopPropagation();
      st.current.moved = false;
    }
  }

  return <div
    className="line-row"
    ref={ref}
    onPointerDown={onPointerDown}
    onPointerMove={onPointerMove}
    onPointerUp={end}
    onPointerLeave={end}
    onPointerCancel={end}
    onClickCapture={onClickCapture}
  >{children}</div>;
}

export default function Collections({ page }) {
  const [items, setItems] = useState([]);
  const [sort, setSort] = useState('newest');
  const [facets, setFacets] = useState(EMPTY_FACETS);
  const [draft, setDraft] = useState(EMPTY_FACETS);
  const [openMenu, setOpenMenu] = useState(null); // null | 'cat' | 'filter' | 'sort'
  const [expandedGroup, setExpandedGroup] = useState(null);
  const [err, setErr] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isMobile, setIsMobile] = useState(() => matchMedia('(max-width:800px)').matches);
  const fbarRef = useRef(null);

  useEffect(() => {
    const mq = matchMedia('(max-width:800px)');
    const f = e => { setIsMobile(e.matches); setOpenMenu(null); };
    mq.addEventListener('change', f);
    return () => mq.removeEventListener('change', f);
  }, []);

  useEffect(() => {
    loadCatalog()
      .then(d => { setItems(d); setLoading(false); })
      .catch(() => { setErr(true); setLoading(false); });
  }, []);

  useEffect(() => {
    if (!openMenu) return;
    const onKey = e => { if (e.key === 'Escape') setOpenMenu(null); };
    const onDown = e => {
      if (fbarRef.current && !fbarRef.current.contains(e.target)) setOpenMenu(null);
    };
    addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onDown);
    return () => {
      removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onDown);
    };
  }, [openMenu]);

  const groupSlug = page.startsWith('#/collections/') ? page.slice('#/collections/'.length) : '';
  const activeGroup = useMemo(() => GROUPS.find(g => g.slug === groupSlug) || null, [groupSlug]);
  const slug = page.startsWith('#/category/') ? page.slice('#/category/'.length) : '';
  const catName = useMemo(() => CATS.find(c => catSlug(c) === slug) || '', [slug]);
  const heading = activeGroup ? activeGroup.name : catName || 'All Collections';
  const isAll = !slug && !activeGroup;
  const showSN = hasSleeveAndNeck({ category: catName, groupSlug: activeGroup?.slug || '' });

  useEffect(() => {
    if (!showSN && (facets.sleeve.length || facets.neck.length)) {
      setFacets(prev => ({ ...prev, sleeve: [], neck: [] }));
    }
  }, [showSN, facets.sleeve.length, facets.neck.length]);

  const base = useMemo(() => {
    if (activeGroup) {
      const groupSlugs = new Set(activeGroup.cats.map(catSlug));
      return items.filter(c => groupSlugs.has(catSlug(c.category || '')));
    }
    if (slug) return items.filter(c => catSlug(c.category || '') === slug);
    return items;
  }, [items, activeGroup, slug]);

  const filtered = useMemo(() => {
    const hasFilter = (showSN && (facets.sleeve.length || facets.neck.length)) ||
      facets.fabric.length || facets.occasion.length || facets.size.length || facets.inStock;
    if (!hasFilter) return base;
    return base.filter(c => {
      if (showSN && facets.sleeve.length && !facets.sleeve.some(s => eqCI(c.sleeve, s))) return false;
      if (showSN && facets.neck.length && !facets.neck.some(n => eqCI(c.neck, n))) return false;
      if (facets.fabric.length && !facets.fabric.some(f => eqCI(c.fabric, f))) return false;
      if (facets.occasion.length && !facets.occasion.some(o => eqCI(c.occasion, o))) return false;
      if (facets.size.length) {
        const sizes = Array.isArray(c.size_chart) ? c.size_chart.map(r => String(r?.size || '').trim().toLowerCase()) : [];
        if (!facets.size.some(sz => sizes.includes(sz.toLowerCase()))) return false;
      }
      if (facets.inStock && c.sold_out) return false;
      return true;
    });
  }, [base, facets, showSN]);

  const list = useMemo(() => {
    if (sort === 'newest') return filtered;
    return [...filtered].sort((a, b) => {
      if (sort === 'name') return (a.name || a.category || '').localeCompare(b.name || b.category || '');
      const pa = numPrice(a), pb = numPrice(b);
      if (pa === null && pb === null) return 0;
      if (pa === null) return 1;
      if (pb === null) return -1;
      return sort === 'low' ? pa - pb : pb - pa;
    });
  }, [filtered, sort]);

  useReveal(list.length);

  function toggleMenu(name) {
    if (name === 'filter' && openMenu !== 'filter') {
      setDraft(facets);
      setExpandedGroup(null);
    }
    setOpenMenu(cur => cur === name ? null : name);
  }

  function toggleFacet(key, val) {
    const update = prev => {
      const arr = prev[key];
      const next = arr.includes(val) ? arr.filter(x => x !== val) : [...arr, val];
      return { ...prev, [key]: next };
    };
    if (isMobile) setDraft(update);
    else setFacets(update);
  }

  function toggleInStock() {
    if (isMobile) setDraft(prev => ({ ...prev, inStock: !prev.inStock }));
    else setFacets(prev => ({ ...prev, inStock: !prev.inStock }));
  }

  function applyMobile() {
    setFacets(draft);
    setOpenMenu(null);
  }

  function clearPanel() {
    if (isMobile) setDraft(EMPTY_FACETS);
    else setFacets(EMPTY_FACETS);
  }

  function clear() {
    setSort('newest');
    setFacets(EMPTY_FACETS);
    setDraft(EMPTY_FACETS);
    setOpenMenu(null);
    if (page !== '#/collections') location.hash = '#/collections';
  }

  const activeFacets = isMobile ? draft : facets;
  const facetCount = countFacets(facets);
  const currentCatValue = activeGroup ? `#/collections/${activeGroup.slug}` : slug ? `#/category/${slug}` : '#/collections';
  const waEmpty = `https://wa.me/${PHONE}?text=${encodeURIComponent(`Hello ${NAME}, I would like to enquire about ${activeGroup?.name || catName || 'your collections'}.`)}`;
  const isFiltering = sort !== 'newest' || facetCount > 0;
  const hasAnySelection = isFiltering || !isAll;

  const facetGroups = useMemo(() => {
    const groups = [];
    if (showSN) groups.push({ key: 'sleeve', title: 'Sleeve', options: SLEEVES });
    groups.push({ key: 'size', title: 'Size', options: SIZES });
    if (showSN) groups.push({ key: 'neck', title: 'Neck', options: NECKS });
    groups.push({ key: 'fabric', title: 'Fabric', options: FABRICS });
    groups.push({ key: 'occasion', title: 'Occasion', options: OCCASIONS });
    return groups;
  }, [showSN]);

  const renderCheckGroup = (title, key, options) => (
    <div key={key} className="f-group">
      <h4>{title}</h4>
      <div className="f-opts">
        {options.map(opt => (
          <label key={opt} className="f-check">
            <input
              type="checkbox"
              checked={activeFacets[key].includes(opt)}
              onChange={() => toggleFacet(key, opt)}
            />
            <span>{opt}</span>
          </label>
        ))}
      </div>
    </div>
  );

  const renderMobileGroup = (title, key, options) => {
    const isExp = expandedGroup === key;
    const n = activeFacets[key].length;
    return (
      <div key={key} className="mf-acc">
        <button
          type="button"
          className="mf-acc-head"
          aria-expanded={isExp}
          onClick={() => setExpandedGroup(cur => cur === key ? null : key)}
        >
          <span>{title}{n > 0 ? ` (${n})` : ''}</span>
          <span className={`mf-acc-arr${isExp ? ' open' : ''}`} aria-hidden="true">▾</span>
        </button>
        {isExp && (
          <div className="mf-chips">
            {options.map(opt => {
              const on = activeFacets[key].includes(opt);
              return (
                <button
                  key={opt}
                  type="button"
                  className={`mf-chip${on ? ' on' : ''}`}
                  aria-pressed={on}
                  onClick={() => toggleFacet(key, opt)}
                >{opt}</button>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  const renderCatCard = c => {
    const s = catSlug(c);
    const catItems = items.filter(it => catSlug(it.category || '') === s);
    const thumb = catItems.find(it => it.image)?.image;
    return <a key={c} className="line-card" href={`#/category/${s}`}>
      <div className="line-pic">
        <img src={thumb || '/logo.png'} alt={c} loading="lazy" />
      </div>
      <div className="line-name">
        {c}
        {catItems.length > 0 && <small>{catItems.length} {catItems.length === 1 ? 'style' : 'styles'}</small>}
      </div>
    </a>;
  };

  const pageClass = isAll || activeGroup ? 'page-collections' : 'page-category';

  return <section className={`page catalog-page ${pageClass}`}>
    <div className={`catalog-inner${isAll || activeGroup ? ' collections-wrap' : ''}`}>
      <h2>{heading}</h2>
      <div className="fbar mf" ref={fbarRef}>
        <div className="f-ctrl mf-cat">
          {isMobile ? (
            <MiniSelect
              value={currentCatValue}
              options={CAT_OPTIONS}
              onChange={v => { setOpenMenu(null); location.hash = v; }}
              open={openMenu === 'cat'}
              onToggle={() => toggleMenu('cat')}
              icon={F_ICONS.grid}
              chevron={F_ICONS.chev}
              ariaLabel="Filter by category"
            />
          ) : (
            <>
              {F_ICONS.grid}
              <select className="fsel" aria-label="Filter by category" value={currentCatValue} onChange={e => location.hash = e.target.value}>
                <option value="#/collections">All Categories</option>
                {GROUPS.map(g => <optgroup key={g.slug} label={g.name}>
                  <option value={`#/collections/${g.slug}`}>All {g.name}</option>
                  {g.cats.map(c => <option key={c} value={`#/category/${catSlug(c)}`}>{c}</option>)}
                </optgroup>)}
              </select>
              {F_ICONS.chev}
            </>
          )}
        </div>

        <div className="f-ctrl f-pop-wrap mf-filter">
          <button
            type="button"
            className={`fsel f-btn${facetCount ? ' has-n' : ''}`}
            aria-expanded={openMenu === 'filter'}
            aria-haspopup="dialog"
            onClick={() => toggleMenu('filter')}
          >
            {F_ICONS.filter}
            <span>Filter{facetCount > 0 ? ` (${facetCount})` : ''}</span>
            {F_ICONS.chev}
          </button>
          {openMenu === 'filter' && !isMobile && (
            <div className="f-panel" role="dialog" aria-label="More filters">
              <div className="f-panel-body">
                {facetGroups.map(g => renderCheckGroup(g.title, g.key, g.options))}
                <div className="f-group">
                  <h4>Availability</h4>
                  <label className="f-check">
                    <input type="checkbox" checked={activeFacets.inStock} onChange={toggleInStock} />
                    <span>In stock only</span>
                  </label>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="f-ctrl mf-sort">
          {isMobile ? (
            <MiniSelect
              value={sort}
              options={SORT_OPTIONS}
              onChange={v => { setSort(v); setOpenMenu(null); }}
              open={openMenu === 'sort'}
              onToggle={() => toggleMenu('sort')}
              icon={F_ICONS.sort}
              chevron={F_ICONS.chev}
              ariaLabel="Sort products"
              align="right"
            />
          ) : (
            <>
              {F_ICONS.sort}
              <select className="fsel" aria-label="Sort products" value={sort} onChange={e => setSort(e.target.value)}>
                <option value="newest">Newest</option>
                <option value="low">Price: low to high</option>
                <option value="high">Price: high to low</option>
                <option value="name">Name</option>
              </select>
              {F_ICONS.chev}
            </>
          )}
        </div>

        <button type="button" className="fclear mf-clear" disabled={!hasAnySelection} aria-label="Clear filters" onClick={clear}>
          {F_ICONS.x}
          <span>Clear filters</span>
        </button>

        {openMenu === 'filter' && isMobile && (
          <div className="mf-dd" role="dialog" aria-label="Filters">
            <div className="mf-dd-body">
              {facetGroups.map(g => renderMobileGroup(g.title, g.key, g.options))}
              <div className="mf-acc">
                <button
                  type="button"
                  className="mf-acc-head"
                  aria-expanded={expandedGroup === 'avail'}
                  onClick={() => setExpandedGroup(cur => cur === 'avail' ? null : 'avail')}
                >
                  <span>Availability{activeFacets.inStock ? ' (1)' : ''}</span>
                  <span className={`mf-acc-arr${expandedGroup === 'avail' ? ' open' : ''}`} aria-hidden="true">▾</span>
                </button>
                {expandedGroup === 'avail' && (
                  <div className="mf-chips">
                    <button
                      type="button"
                      className={`mf-chip${activeFacets.inStock ? ' on' : ''}`}
                      aria-pressed={activeFacets.inStock}
                      onClick={toggleInStock}
                    >In stock only</button>
                  </div>
                )}
              </div>
            </div>
            <div className="mf-dd-foot">
              <button type="button" className="f-sheet-clear" onClick={clearPanel}>Clear</button>
              <button type="button" className="f-sheet-apply" onClick={applyMobile}>Apply</button>
            </div>
          </div>
        )}
      </div>

      {!isFiltering && isAll && GROUPS.map(g => <div key={g.slug} className="cat-group">
        <h3 className="group-title">{g.name}</h3>
        <DragRow>{g.cats.map(renderCatCard)}</DragRow>
      </div>)}
      {!isFiltering && activeGroup && <DragRow>{activeGroup.cats.map(renderCatCard)}</DragRow>}
      {err && <p>Collections could not load. Please refresh.</p>}
      {!loading && !err && list.length === 0 && Boolean(slug) && !isAll && !activeGroup && !isFiltering && <div className="empty-cat">
        <img src="/logo.png" alt={NAME} loading="lazy" />
        <p>New styles coming soon</p>
        <a className="btn" href={waEmpty} target="_blank" rel="noreferrer">Enquire on WhatsApp</a>
      </div>}
      {!loading && !err && list.length === 0 && isFiltering && <p className="empty">No matching styles</p>}
      {list.length > 0 && <div className="grid">{list.map((c, i) => <a key={c.id} href={`#/product/${encodeURIComponent(c.id)}`} className="card reveal" style={{ transitionDelay: (i % 3) * .12 + 's' }}>
        <div className="pic" style={{ background: c.color || '#b4546a' }}>
          {c.image && <img src={c.image} alt={c.name || c.category || 'Collection'} loading="lazy" />}
          {c.sold_out && <span className="sold-badge">Sold out</span>}
        </div>
        <strong className="card-title">{c.name || c.category || 'Collection'}</strong>
        {c.category && c.name && c.category !== c.name && <p>{c.category}</p>}
        {c.price != null && c.price !== '' && <strong className="card-price">₹{c.price}</strong>}
      </a>)}</div>}
    </div>
  </section>;
}
