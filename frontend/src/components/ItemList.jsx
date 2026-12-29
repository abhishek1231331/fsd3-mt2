import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge';

const formatDate = (dateValue) => {
  if (!dateValue) return '—';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

export default function ItemList({ items }) {
  if (!items || items.length === 0) {
    return null;
  }

  return (
    <div className="items-grid">
      {items.map((item) => (
        <article key={item._id} className="item-card">
          <div className="item-card-top">
            <StatusBadge value={item.reportType} variant="type" />
            <StatusBadge value={item.status} variant="status" />
          </div>

          <h3 className="item-card-title">{item.itemName}</h3>
          <p className="item-card-category">{item.category}</p>
          <p className="item-card-description">{item.description}</p>

          <dl className="item-card-meta">
            <div>
              <dt>Location</dt>
              <dd>{item.location}</dd>
            </div>
            <div>
              <dt>Date</dt>
              <dd>{formatDate(item.reportDate)}</dd>
            </div>
            <div>
              <dt>Reported By</dt>
              <dd>{item.studentName}</dd>
            </div>
          </dl>

          <div className="item-card-footer">
            <Link to={`/items/${item._id}`} className="btn btn-outline btn-sm">
              View Details &rarr;
            </Link>
          </div>
        </article>
      ))}
    </div>
  );
}
