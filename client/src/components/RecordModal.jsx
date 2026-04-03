import { useEffect, useState } from 'react';
import { createRecord, updateRecord } from '../api/records';

// Default empty form state for creating a new record
const empty = { amount: '', type: 'income', category: '', date: '', notes: '' };

/**
 * Feature: Create / Edit Financial Record Modal (Admin Only)
 * Reusable modal form for both creating and editing financial records.
 * Props:
 *  - record: null = create mode, object with _id = edit mode
 *  - onClose: called when the user cancels or closes the modal
 *  - onSaved: called after a successful create or update (triggers list refresh)
 *
 * In edit mode, the form is pre-populated with the existing record's values.
 * Submits to POST /api/records (create) or PUT /api/records/:id (update).
 */
const RecordModal = ({ record, onClose, onSaved }) => {
  const [form, setForm] = useState(empty);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  // Pre-populate form when editing an existing record
  useEffect(() => {
    if (record) {
      setForm({
        amount: record.amount,
        type: record.type,
        category: record.category,
        date: record.date?.slice(0, 10) ?? '', // trim to YYYY-MM-DD for date input
        notes: record.notes ?? '',
      });
    }
  }, [record]);

  // Generic change handler for all form fields
  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  /**
   * Submits the form — calls create or update depending on whether record._id exists.
   * Calls onSaved() on success to close the modal and refresh the records list.
   * Displays API error message on failure.
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      if (record?._id) {
        // Edit mode — update existing record
        await updateRecord(record._id, form);
      } else {
        // Create mode — add new record
        await createRecord(form);
      }
      onSaved(); // notify parent to refresh and close
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong');
    } finally {
      setSaving(false);
    }
  };

  return (
    // Backdrop overlay
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-xl">
        {/* Modal title changes based on create vs edit mode */}
        <h2 className="text-lg font-semibold mb-4">{record?._id ? 'Edit Record' : 'New Record'}</h2>

        {/* Inline error from API */}
        {error && <p className="text-red-500 text-sm mb-3">{error}</p>}

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          {/* Amount — must be non-negative */}
          <input name="amount" type="number" min="0" step="0.01" placeholder="Amount" value={form.amount}
            onChange={handleChange} required className="input" />

          {/* Type — income or expense */}
          <select name="type" value={form.type} onChange={handleChange} className="input">
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>

          {/* Category — free text */}
          <input name="category" placeholder="Category" value={form.category}
            onChange={handleChange} required className="input" />

          {/* Date picker */}
          <input name="date" type="date" value={form.date} onChange={handleChange} required className="input" />

          {/* Optional notes */}
          <textarea name="notes" placeholder="Notes (optional)" value={form.notes}
            onChange={handleChange} rows={2} className="input resize-none" />

          <div className="flex gap-2 justify-end mt-2">
            <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RecordModal;
