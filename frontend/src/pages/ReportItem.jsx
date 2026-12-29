import { useState } from 'react';
import { Link } from 'react-router-dom';
import ItemForm from '../components/ItemForm';
import { createItem } from '../services/item.service';

export default function ReportItem() {
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [serverErrors, setServerErrors] = useState(null);
  const [createdItem, setCreatedItem] = useState(null);

  const handleCreate = async (payload) => {
    setSubmitting(true);
    setErrorMessage('');
    setServerErrors(null);
    setCreatedItem(null);

    try {
      const created = await createItem(payload);
      setCreatedItem(created);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return true;
    } catch (err) {
      setErrorMessage(err.message || 'Failed to submit report. Please check your input.');
      if (err.errors) {
        setServerErrors(err.errors);
      }
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container page page-narrow">
      <div className="page-header">
        <h1>Report a Lost or Found Item</h1>
        <p className="page-subtitle">
          Complete all required fields below so fellow students can quickly identify and reach you.
        </p>
      </div>

      {createdItem && (
        <div className="alert alert-success" role="status">
          <div>
            <strong>Report submitted successfully!</strong>
            <p className="alert-text">
              &ldquo;{createdItem.itemName}&rdquo; has been saved with status <strong>{createdItem.status}</strong>.
            </p>
          </div>
          <div className="alert-actions">
            <Link to={`/items/${createdItem._id}`} className="btn btn-primary btn-sm">
              View Report
            </Link>
            <Link to="/browse" className="btn btn-secondary btn-sm">
              Browse All
            </Link>
          </div>
        </div>
      )}

      {errorMessage && (
        <div className="alert alert-error" role="alert">
          <span>{errorMessage}</span>
        </div>
      )}

      <div className="panel form-panel">
        <ItemForm
          onSubmit={handleCreate}
          submitLabel="Submit Report"
          submitting={submitting}
          serverErrors={serverErrors}
        />
      </div>
    </div>
  );
}
