import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import ItemList from '../components/ItemList';
import { CATEGORIES, REPORT_TYPES } from '../components/ItemForm';
import { getItems } from '../services/item.service';

export default function BrowseItems() {
  const [items, setItems] = useState([]);
  const [searchInput, setSearchInput] = useState('');
  const [activeSearch, setActiveSearch] = useState('');
  const [reportType, setReportType] = useState('All');
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Debounce search input so typing queries the backend smoothly
  useEffect(() => {
    const timer = setTimeout(() => {
      setActiveSearch(searchInput);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchItems = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getItems({
        search: activeSearch,
        reportType,
        category,
      });
      setItems(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'Failed to load item reports.');
    } finally {
      setLoading(false);
    }
  }, [activeSearch, reportType, category]);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  const hasFilters =
    Boolean(searchInput.trim()) || reportType !== 'All' || category !== 'All';

  const handleClearFilters = () => {
    setSearchInput('');
    setActiveSearch('');
    setReportType('All');
    setCategory('All');
  };

  return (
    <div className="container page">
      <div className="page-header page-header-row">
        <div>
          <h1>Browse Reports</h1>
          <p className="page-subtitle">
            Search by item name or filter by report type and category.
          </p>
        </div>
        <Link to="/report" className="btn btn-primary">
          + Report Item
        </Link>
      </div>

      <section className="panel filter-bar" aria-label="Filter reports">
        <div className="filter-group filter-search">
          <label htmlFor="search" className="form-label">
            Search by Item Name
          </label>
          <input
            id="search"
            type="search"
            placeholder="Search items (e.g., ID Card, Wallet, Laptop)..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
        </div>

        <div className="filter-group">
          <label htmlFor="reportTypeFilter" className="form-label">
            Report Type
          </label>
          <select
            id="reportTypeFilter"
            value={reportType}
            onChange={(e) => setReportType(e.target.value)}
          >
            <option value="All">All Types</option>
            {REPORT_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label htmlFor="categoryFilter" className="form-label">
            Category
          </label>
          <select
            id="categoryFilter"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="All">All Categories</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        {hasFilters && (
          <div className="filter-actions">
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={handleClearFilters}
            >
              Clear Filters
            </button>
          </div>
        )}
      </section>

      {error && (
        <div className="alert alert-error" role="alert">
          <span>{error}</span>
          <button type="button" className="btn btn-outline btn-sm" onClick={fetchItems}>
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="loading-state" role="status">
          <div className="spinner" aria-hidden="true" />
          <p>Loading reports...</p>
        </div>
      ) : items.length === 0 && !error ? (
        <div className="empty-state">
          <h3>{hasFilters ? 'No matching reports found' : 'No reports yet'}</h3>
          <p>
            {hasFilters
              ? 'Try adjusting your search keywords or clearing your active filters.'
              : 'Be the first to report a lost or found item on campus.'}
          </p>
          {hasFilters ? (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleClearFilters}
            >
              Clear Filters
            </button>
          ) : (
            <Link to="/report" className="btn btn-primary">
              Report an Item
            </Link>
          )}
        </div>
      ) : (
        <>
          <p className="results-count">
            Showing <strong>{items.length}</strong> report{items.length === 1 ? '' : 's'}
          </p>
          <ItemList items={items} />
        </>
      )}
    </div>
  );
}
