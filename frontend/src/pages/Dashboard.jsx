import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { getDashboardStats } from '../services/dashboard.service';

const STAT_CARDS = [
  {
    key: 'totalReports',
    label: 'Total Reports',
    description: 'All lost and found submissions',
    accent: 'stat-total',
  },
  {
    key: 'lostItems',
    label: 'Lost Items',
    description: 'Items reported missing on campus',
    accent: 'stat-lost',
  },
  {
    key: 'foundItems',
    label: 'Found Items',
    description: 'Items turned in or discovered',
    accent: 'stat-found',
  },
  {
    key: 'openReports',
    label: 'Open Reports',
    description: 'Awaiting claim or resolution',
    accent: 'stat-open',
  },
  {
    key: 'returnedItems',
    label: 'Returned Items',
    description: 'Successfully reunited with owners',
    accent: 'stat-returned',
  },
];

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadStats = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getDashboardStats();
      setStats(data);
    } catch (err) {
      setError(err.message || 'Unable to load dashboard statistics.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  const total = stats?.totalReports || 0;
  const returnRate = total > 0 ? Math.round((stats.returnedItems / total) * 100) : 0;
  const lostShare = total > 0 ? Math.round((stats.lostItems / total) * 100) : 0;
  const foundShare = total > 0 ? 100 - lostShare : 0;

  return (
    <div className="container page">
      <section className="hero-card">
        <div className="hero-content">
          <p className="eyebrow">Campus Portal</p>
          <h1>Lost something on campus? Let&rsquo;s help it find its way back.</h1>
          <p className="hero-subtitle">
            Report missing belongings, log items you have found, and track recovery status in one centralized student directory.
          </p>
          <div className="hero-actions">
            <Link to="/report" className="btn btn-primary">
              + Report an Item
            </Link>
            <Link to="/browse" className="btn btn-secondary">
              Browse Reports
            </Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section-header">
          <div>
            <h2>Portal Overview</h2>
            <p className="section-subtitle">
              Live statistics aggregated directly from campus reports.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={loadStats}
            disabled={loading}
          >
            {loading ? 'Refreshing...' : 'Refresh Stats'}
          </button>
        </div>

        {error && (
          <div className="alert alert-error" role="alert">
            <span>{error}</span>
            <button type="button" className="btn btn-outline btn-sm" onClick={loadStats}>
              Retry
            </button>
          </div>
        )}

        {loading && !stats ? (
          <div className="stats-grid" aria-busy="true" aria-label="Loading statistics">
            {STAT_CARDS.map((card) => (
              <div key={card.key} className="stat-card skeleton-card">
                <div className="skeleton skeleton-label" />
                <div className="skeleton skeleton-value" />
                <div className="skeleton skeleton-desc" />
              </div>
            ))}
          </div>
        ) : stats ? (
          <>
            <div className="stats-grid">
              {STAT_CARDS.map((card) => (
                <article key={card.key} className={`stat-card ${card.accent}`}>
                  <p className="stat-label">{card.label}</p>
                  <p className="stat-value">{stats[card.key] ?? 0}</p>
                  <p className="stat-description">{card.description}</p>
                </article>
              ))}
            </div>

            {total === 0 ? (
              <div className="empty-state">
                <h3>No reports submitted yet</h3>
                <p>
                  Once students begin reporting lost or found items, portal statistics and recovery trends will appear here.
                </p>
                <Link to="/report" className="btn btn-primary">
                  Submit First Report
                </Link>
              </div>
            ) : (
              <div className="insights-grid">
                <div className="panel">
                  <h3>Lost vs. Found Split</h3>
                  <p className="panel-subtitle">
                    {stats.lostItems} lost ({lostShare}%) &bull; {stats.foundItems} found ({foundShare}%)
                  </p>
                  <div className="progress-track" aria-label="Lost vs Found distribution">
                    <div
                      className="progress-fill progress-lost"
                      style={{ width: `${lostShare}%` }}
                    />
                    <div
                      className="progress-fill progress-found"
                      style={{ width: `${foundShare}%` }}
                    />
                  </div>
                  <div className="legend">
                    <span>
                      <i className="legend-dot dot-lost" /> Lost ({stats.lostItems})
                    </span>
                    <span>
                      <i className="legend-dot dot-found" /> Found ({stats.foundItems})
                    </span>
                  </div>
                </div>

                <div className="panel">
                  <h3>Return Rate</h3>
                  <p className="panel-subtitle">
                    {stats.returnedItems} of {total} total reports marked Returned ({returnRate}%)
                  </p>
                  <div className="progress-track" aria-label="Return rate progress">
                    <div
                      className="progress-fill progress-returned"
                      style={{ width: `${returnRate}%` }}
                    />
                  </div>
                  <p className="panel-footnote">
                    {stats.openReports} report{stats.openReports === 1 ? ' is' : 's are'} currently Open.
                  </p>
                </div>
              </div>
            )}
          </>
        ) : null}
      </section>
    </div>
  );
}
