const VARIANT_CLASSES = {
  Lost: 'badge-lost',
  Found: 'badge-found',
  Open: 'badge-open',
  Claimed: 'badge-claimed',
  Returned: 'badge-returned',
};

export default function StatusBadge({ value, variant = 'status' }) {
  const cls = VARIANT_CLASSES[value] || 'badge-neutral';
  return (
    <span className={`badge badge-${variant} ${cls}`}>
      <span className="badge-dot" aria-hidden="true" />
      {value}
    </span>
  );
}
