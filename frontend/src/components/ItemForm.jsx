import { useState, useEffect } from 'react';

export const REPORT_TYPES = ['Lost', 'Found'];
export const CATEGORIES = [
  'Electronics',
  'ID Card',
  'Books',
  'Bags',
  'Accessories',
  'Other',
];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const getTodayISO = () => {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60000;
  return new Date(now.getTime() - offset).toISOString().split('T')[0];
};

const toDateInputValue = (value) => {
  if (!value) return getTodayISO();
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return getTodayISO();
  return d.toISOString().split('T')[0];
};

const buildInitialValues = (initialData) => ({
  itemName: initialData?.itemName || '',
  description: initialData?.description || '',
  reportType: initialData?.reportType || 'Lost',
  category: initialData?.category || '',
  location: initialData?.location || '',
  reportDate: toDateInputValue(initialData?.reportDate),
  studentName: initialData?.studentName || '',
  rollNumber: initialData?.rollNumber || '',
  contactEmail: initialData?.contactEmail || '',
});

export default function ItemForm({
  initialData = null,
  onSubmit,
  submitLabel = 'Submit Report',
  submitting = false,
  serverErrors = null,
  onCancel = null,
}) {
  const [formData, setFormData] = useState(() => buildInitialValues(initialData));
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setFormData(buildInitialValues(initialData));
  }, [initialData]);

  useEffect(() => {
    if (serverErrors && typeof serverErrors === 'object') {
      setErrors((prev) => ({ ...prev, ...serverErrors }));
    }
  }, [serverErrors]);

  const validate = (values) => {
    const nextErrors = {};

    if (!values.itemName.trim()) {
      nextErrors.itemName = 'Item name is required.';
    } else if (values.itemName.trim().length > 120) {
      nextErrors.itemName = 'Item name cannot exceed 120 characters.';
    }

    if (!values.description.trim()) {
      nextErrors.description = 'Please provide a brief description.';
    } else if (values.description.trim().length > 1000) {
      nextErrors.description = 'Description cannot exceed 1000 characters.';
    }

    if (!REPORT_TYPES.includes(values.reportType)) {
      nextErrors.reportType = 'Please choose Lost or Found.';
    }

    if (!CATEGORIES.includes(values.category)) {
      nextErrors.category = 'Please select a valid category.';
    }

    if (!values.location.trim()) {
      nextErrors.location = 'Location is required.';
    }

    if (!values.reportDate) {
      nextErrors.reportDate = 'Report date is required.';
    }

    if (!values.studentName.trim()) {
      nextErrors.studentName = 'Student name is required.';
    }

    if (!values.rollNumber.trim()) {
      nextErrors.rollNumber = 'Roll number is required.';
    }

    if (!values.contactEmail.trim()) {
      nextErrors.contactEmail = 'Contact email is required.';
    } else if (!EMAIL_REGEX.test(values.contactEmail.trim())) {
      nextErrors.contactEmail = 'Please enter a valid email address.';
    }

    return nextErrors;
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validationErrors = validate(formData);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const payload = {
      itemName: formData.itemName.trim(),
      description: formData.description.trim(),
      reportType: formData.reportType,
      category: formData.category,
      location: formData.location.trim(),
      reportDate: formData.reportDate,
      studentName: formData.studentName.trim(),
      rollNumber: formData.rollNumber.trim(),
      contactEmail: formData.contactEmail.trim().toLowerCase(),
    };

    const success = await onSubmit(payload);
    if (success && !initialData) {
      setFormData(buildInitialValues(null));
      setErrors({});
    }
  };

  return (
    <form className="item-form" onSubmit={handleSubmit} noValidate>
      <div className="form-section">
        <h3 className="form-section-title">Item Information</h3>

        <div className="form-group">
          <span className="form-label">
            Report Type <span className="required">*</span>
          </span>
          <div className="segmented-control" role="radiogroup" aria-label="Report type">
            {REPORT_TYPES.map((type) => (
              <label
                key={type}
                className={`segmented-option ${
                  formData.reportType === type ? `selected-${type.toLowerCase()}` : ''
                }`}
              >
                <input
                  type="radio"
                  name="reportType"
                  value={type}
                  checked={formData.reportType === type}
                  onChange={handleChange}
                />
                <span>{type === 'Lost' ? 'Lost Item' : 'Found Item'}</span>
              </label>
            ))}
          </div>
          {errors.reportType && <p className="field-error">{errors.reportType}</p>}
        </div>

        <div className="form-grid">
          <div className="form-group">
            <label htmlFor="itemName" className="form-label">
              Item Name <span className="required">*</span>
            </label>
            <input
              id="itemName"
              name="itemName"
              type="text"
              placeholder="e.g., Black Wireless Earbuds"
              value={formData.itemName}
              onChange={handleChange}
              className={errors.itemName ? 'input-error' : ''}
            />
            {errors.itemName && <p className="field-error">{errors.itemName}</p>}
          </div>

          <div className="form-group">
            <label htmlFor="category" className="form-label">
              Category <span className="required">*</span>
            </label>
            <select
              id="category"
              name="category"
              value={formData.category}
              onChange={handleChange}
              className={errors.category ? 'input-error' : ''}
            >
              <option value="">Select a category</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            {errors.category && <p className="field-error">{errors.category}</p>}
          </div>
        </div>

        <div className="form-grid">
          <div className="form-group">
            <label htmlFor="location" className="form-label">
              Location <span className="required">*</span>
            </label>
            <input
              id="location"
              name="location"
              type="text"
              placeholder="e.g., Central Library, 2nd Floor"
              value={formData.location}
              onChange={handleChange}
              className={errors.location ? 'input-error' : ''}
            />
            {errors.location && <p className="field-error">{errors.location}</p>}
          </div>

          <div className="form-group">
            <label htmlFor="reportDate" className="form-label">
              Date Lost / Found <span className="required">*</span>
            </label>
            <input
              id="reportDate"
              name="reportDate"
              type="date"
              value={formData.reportDate}
              onChange={handleChange}
              className={errors.reportDate ? 'input-error' : ''}
            />
            {errors.reportDate && <p className="field-error">{errors.reportDate}</p>}
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="description" className="form-label">
            Description <span className="required">*</span>
          </label>
          <textarea
            id="description"
            name="description"
            rows={4}
            placeholder="Include color, brand, distinguishing marks, or any helpful details..."
            value={formData.description}
            onChange={handleChange}
            className={errors.description ? 'input-error' : ''}
          />
          {errors.description && <p className="field-error">{errors.description}</p>}
        </div>
      </div>

      <div className="form-section">
        <h3 className="form-section-title">Student Contact Details</h3>

        <div className="form-grid">
          <div className="form-group">
            <label htmlFor="studentName" className="form-label">
              Student Name <span className="required">*</span>
            </label>
            <input
              id="studentName"
              name="studentName"
              type="text"
              placeholder="Full name"
              value={formData.studentName}
              onChange={handleChange}
              className={errors.studentName ? 'input-error' : ''}
            />
            {errors.studentName && <p className="field-error">{errors.studentName}</p>}
          </div>

          <div className="form-group">
            <label htmlFor="rollNumber" className="form-label">
              Roll Number <span className="required">*</span>
            </label>
            <input
              id="rollNumber"
              name="rollNumber"
              type="text"
              placeholder="e.g., 22CSE104"
              value={formData.rollNumber}
              onChange={handleChange}
              className={errors.rollNumber ? 'input-error' : ''}
            />
            {errors.rollNumber && <p className="field-error">{errors.rollNumber}</p>}
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="contactEmail" className="form-label">
            Contact Email <span className="required">*</span>
          </label>
          <input
            id="contactEmail"
            name="contactEmail"
            type="email"
            placeholder="student@campus.edu"
            value={formData.contactEmail}
            onChange={handleChange}
            className={errors.contactEmail ? 'input-error' : ''}
          />
          {errors.contactEmail && <p className="field-error">{errors.contactEmail}</p>}
        </div>
      </div>

      {!initialData && (
        <p className="form-hint">
          All new reports are automatically assigned status <strong>Open</strong>. You can update the status to <strong>Claimed</strong> or <strong>Returned</strong> later from the item details page.
        </p>
      )}

      <div className="form-actions">
        {onCancel && (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onCancel}
            disabled={submitting}
          >
            Cancel
          </button>
        )}
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  );
}
