import { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import StatusBadge from '../components/StatusBadge';
import ItemForm from '../components/ItemForm';
import { getItemById, updateItem, deleteItem } from '../services/item.service';

const formatDate = (dateValue, includeTime = false) => {
  if (!dateValue) return '—';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return '—';
  return includeTime
    ? date.toLocaleString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : date.toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
};

export default function ItemDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState({ type: '', text: '' });
  const [updatingStatus, setUpdatingStatus] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [savingEdit, setSavingEdit] = useState(false);
  const [editServerErrors, setEditServerErrors] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const loadItem = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getItemById(id);
      setItem(data);
    } catch (err) {
      setError(err.message || 'Unable to load item details.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadItem();
  }, [loadItem]);

  const handleStatusChange = async (newStatus) => {
    if (!item || item.status === newStatus) return;
    setUpdatingStatus(newStatus);
    setFeedback({ type: '', text: '' });

    try {
      const updated = await updateItem(item._id, { status: newStatus });
      setItem(updated);
      setFeedback({
        type: 'success',
        text: `Status updated to "${newStatus}".`,
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.message || 'Failed to update status.',
      });
    } finally {
      setUpdatingStatus('');
    }
  };

  const handleEditSubmit = async (payload) => {
    setSavingEdit(true);
    setEditServerErrors(null);
    setFeedback({ type: '', text: '' });

    try {
      const updated = await updateItem(item._id, payload);
      setItem(updated);
      setIsEditing(false);
      setFeedback({
        type: 'success',
        text: 'Report details updated successfully.',
      });
      return true;
    } catch (err) {
      if (err.errors) {
        setEditServerErrors(err.errors);
      }
      setFeedback({
        type: 'error',
        text: err.message || 'Failed to update report details.',
      });
      return false;
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    setFeedback({ type: '', text: '' });
    try {
      await deleteItem(item._id);
      navigate('/browse', { replace: true });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.message || 'Failed to delete report.',
      });
      setShowDeleteConfirm(false);
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="container page page-narrow">
        <div className="loading-state" role="status">
          <div className="spinner" aria-hidden="true" />
          <p>Loading item details...</p>
        </div>
      </div>
    );
  }

  if (error || !item) {
    return (
      <div className="container page page-narrow">
        <div className="empty-state">
          <h2>Report not available</h2>
          <p>{error || 'The requested item report could not be found.'}</p>
          <div className="empty-actions">
            <Link to="/browse" className="btn btn-primary">
              Back to Browse Items
            </Link>
            <button type="button" className="btn btn-outline" onClick={loadItem}>
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container page page-narrow">
      <div className="breadcrumb">
        <Link to="/browse">&larr; Back to Browse Items</Link>
      </div>

      {feedback.text && (
        <div
          className={`alert ${feedback.type === 'success' ? 'alert-success' : 'alert-error'}`}
          role={feedback.type === 'error' ? 'alert' : 'status'}
        >
          <span>{feedback.text}</span>
        </div>
      )}

      {isEditing ? (
        <div className="panel form-panel">
          <div className="section-header">
            <h2>Edit Report Details</h2>
          </div>
          <ItemForm
            initialData={item}
            onSubmit={handleEditSubmit}
            submitLabel="Save Changes"
            submitting={savingEdit}
            serverErrors={editServerErrors}
            onCancel={() => {
              setIsEditing(false);
              setEditServerErrors(null);
            }}
          />
        </div>
      ) : (
        <article className="panel detail-card">
          <header className="detail-header">
            <div>
              <div className="detail-badges">
                <StatusBadge value={item.reportType} variant="type" />
                <StatusBadge value={item.status} variant="status" />
                <span className="category-chip">{item.category}</span>
              </div>
              <h1 className="detail-title">{item.itemName}</h1>
            </div>
          </header>

          <section className="detail-section">
            <h3>Description</h3>
            <p className="detail-description">{item.description}</p>
          </section>

          <section className="detail-grid">
            <div className="detail-field">
              <span className="detail-label">Report Type</span>
              <span className="detail-value">{item.reportType}</span>
            </div>
            <div className="detail-field">
              <span className="detail-label">Category</span>
              <span className="detail-value">{item.category}</span>
            </div>
            <div className="detail-field">
              <span className="detail-label">Location</span>
              <span className="detail-value">{item.location}</span>
            </div>
            <div className="detail-field">
              <span className="detail-label">Report Date</span>
              <span className="detail-value">{formatDate(item.reportDate)}</span>
            </div>
            <div className="detail-field">
              <span className="detail-label">Student Name</span>
              <span className="detail-value">{item.studentName}</span>
            </div>
            <div className="detail-field">
              <span className="detail-label">Roll Number</span>
              <span className="detail-value">{item.rollNumber}</span>
            </div>
            <div className="detail-field detail-field-full">
              <span className="detail-label">Contact Email</span>
              <span className="detail-value">
                <a href={`mailto:${item.contactEmail}`} className="text-link">
                  {item.contactEmail}
                </a>
              </span>
            </div>
            <div className="detail-field">
              <span className="detail-label">Current Status</span>
              <span className="detail-value">{item.status}</span>
            </div>
            <div className="detail-field">
              <span className="detail-label">Submitted On</span>
              <span className="detail-value">{formatDate(item.createdAt, true)}</span>
            </div>
            <div className="detail-field">
              <span className="detail-label">Last Updated</span>
              <span className="detail-value">{formatDate(item.updatedAt, true)}</span>
            </div>
          </section>

          <section className="detail-actions-box">
            <div>
              <h3>Update Status</h3>
              <p className="panel-subtitle">
                Mark this report as Claimed once verified, or Returned when handed back.
              </p>
            </div>
            <div className="status-buttons">
              <button
                type="button"
                className="btn btn-claimed"
                disabled={item.status === 'Claimed' || Boolean(updatingStatus)}
                onClick={() => handleStatusChange('Claimed')}
              >
                {updatingStatus === 'Claimed' ? 'Updating...' : 'Mark as Claimed'}
              </button>
              <button
                type="button"
                className="btn btn-returned"
                disabled={item.status === 'Returned' || Boolean(updatingStatus)}
                onClick={() => handleStatusChange('Returned')}
              >
                {updatingStatus === 'Returned' ? 'Updating...' : 'Mark as Returned'}
              </button>
              {item.status !== 'Open' && (
                <button
                  type="button"
                  className="btn btn-outline"
                  disabled={Boolean(updatingStatus)}
                  onClick={() => handleStatusChange('Open')}
                >
                  {updatingStatus === 'Open' ? 'Updating...' : 'Reopen'}
                </button>
              )}
            </div>
          </section>

          <footer className="detail-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setIsEditing(true);
                setFeedback({ type: '', text: '' });
              }}
            >
              Edit Details
            </button>
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => setShowDeleteConfirm(true)}
            >
              Delete Report
            </button>
          </footer>
        </article>
      )}

      {showDeleteConfirm && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="delete-modal-title">
          <div className="modal-card">
            <h2 id="delete-modal-title">Delete this report?</h2>
            <p>
              Are you sure you want to permanently delete <strong>{item.itemName}</strong>? This action cannot be undone.
            </p>
            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setShowDeleteConfirm(false)}
                disabled={deleting}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={handleDelete}
                disabled={deleting}
              >
                {deleting ? 'Deleting...' : 'Yes, Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
