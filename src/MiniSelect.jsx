export default function MiniSelect({
  value,
  options,
  onChange,
  open,
  onToggle,
  icon,
  chevron,
  ariaLabel,
  align = 'left',
}) {
  let selectedLabel = '';
  for (const item of options) {
    if (item.items) {
      const hit = item.items.find(o => o.value === value);
      if (hit) { selectedLabel = hit.label; break; }
    } else if (item.value === value) {
      selectedLabel = item.label;
      break;
    }
  }

  return (
    <div className="ms-wrap">
      <button
        type="button"
        className="fsel ms-btn"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={onToggle}
      >
        {icon}
        <span className="ms-label">{selectedLabel}</span>
        {chevron}
      </button>
      {open && (
        <div
          className={`ms-list${align === 'right' ? ' is-right' : ''}`}
          role="listbox"
          aria-label={ariaLabel}
        >
          {options.map(item =>
            item.items ? (
              <div key={item.group} className="ms-group">
                <div className="ms-group-head">{item.group}</div>
                {item.items.map(opt => {
                  const sel = opt.value === value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      role="option"
                      aria-selected={sel}
                      className={`ms-opt${sel ? ' is-sel' : ''}`}
                      onClick={() => onChange(opt.value)}
                    >
                      <span>{opt.label}</span>
                      {sel && <span className="ms-tick" aria-hidden="true">✓</span>}
                    </button>
                  );
                })}
              </div>
            ) : (
              <button
                key={item.value}
                type="button"
                role="option"
                aria-selected={item.value === value}
                className={`ms-opt${item.value === value ? ' is-sel' : ''}`}
                onClick={() => onChange(item.value)}
              >
                <span>{item.label}</span>
                {item.value === value && <span className="ms-tick" aria-hidden="true">✓</span>}
              </button>
            )
          )}
        </div>
      )}
    </div>
  );
}
