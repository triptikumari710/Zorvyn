import { useEffect, useState } from 'react';
import { deleteRecord, getRecords } from '../api/records';
import RecordModal from '../components/RecordModal';
import { useAuth } from '../context/AuthContext';

// Helper: formats a number as Indian Rupees
const fmt = (n) => `₹${Number(n).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;

/**
 * Feature: Financial Records Page (All Roles)
 * Displays a paginated, filterable table of financial records.
 * Filters: type (income/expense), category, date range, notes search.
 * Admin users see Edit and Delete action buttons per row.
 * Non-admin users (viewer, analyst) see records in read-only mode.
 * Create/Edit form is handled by the RecordModal component.
 */
const Records = () => {
  const { user } = useAuth();
  // Only admins can create, edit, or delete records
  const isAdmin = user?.role === 'admin';

  const [records, setRecords] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const limit = 15;

  // Filter state — all empty by default (no filters applied)
  const [filters, setFilters] = useState({ type: '', category: '', startDate: '', endDate: '', search: '' });

  // modalRecord: undefined = modal closed, null = new record, object = edit existing
  const [modalRecord, setModalRecord] = useState(undefined);
  const [loading, setLoading] = useState(false);

  /**
   * Fetches records from the API with current filters and pagination.
   * Strips out empty filter values before sending to avoid unnecessary query params.
   */
  const fetchRecords = async () => {
    setLoading(true);
    try {
      const params = { page, limit, ...Object.fromEntries(Object.entries(filters).filter(([, v]) => v)) };
      const res = await getRecords(params);
      setRecords(res.data.records);
      setTotal(res.data.total);
    } finally {
      setLoading(false);
    }
  };

  // Re-fetch whenever page or filters change
  useEffect(() => { fetchRecords(); }, [page, filters]);

  /**
   * Feature: Soft Delete Record
   * Asks for confirmation then calls the delete API.
   * The backend marks the record as isDeleted: true (not removed from DB).
   */
  const handleDelete = async (id) => {
    if (!confirm('Delete this record?')) return;
    await deleteRecord(id);
    fetchRecords();
  };

  /**
   * Feature: Record Filtering
   * Updates the filter state on input change and resets to page 1
   * so the user always sees results from the beginning.
   */
  const handleFilterChange = (e) => {
    setFilters((f) => ({ ...f, [e.target.name]: e.target.value }));
    setPage(1);
  };

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">Financial Records</h1>
        {/* New Record button — visible to admin only */}
        {isAdmin && (
          <button onClick={() => setModalRecord(null)} className="btn-primary">+ New Record</button>
        )}
      </div>

      {/* Filter bar — type, category, date range, notes search */}
      <div className="flex flex-wrap gap-2">
        <select name="type" value={filters.type} onChange={handleFilterChange} className="input w-36">
          <option value="">All types</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>
        <input name="category" placeholder="Category" value={filters.category}
          onChange={handleFilterChange} className="input w-36" />
        <input name="startDate" type="date" value={filters.startDate}
          onChange={handleFilterChange} className="input w-40" />
        <input name="endDate" type="date" value={filters.endDate}
          onChange={handleFilterChange} className="input w-40" />
        <input name="search" placeholder="Search notes..." value={filters.search}
          onChange={handleFilterChange} className="input w-44" />
      </div>

      {/* Records table */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
            <tr>
              <th className="px-4 py-3 text-left">Date</th>
              <th className="px-4 py-3 text-left">Category</th>
              <th className="px-4 py-3 text-left">Type</th>
              <th className="px-4 py-3 text-right">Amount</th>
              <th className="px-4 py-3 text-left">Notes</th>
              {/* Actions column only shown to admins */}
              {isAdmin && <th className="px-4 py-3 text-right">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr><td colSpan={6} className="px-4 py-6 text-center text-gray-400">Loading...</td></tr>
            ) : records.length === 0 ? (
              <tr><td colSpan={6} className="px-4 py-6 text-center text-gray-400">No records found</td></tr>
            ) : records.map((r) => (
              <tr key={r._id} className="hover:bg-gray-50">
                <td className="px-4 py-3">{new Date(r.date).toLocaleDateString()}</td>
                <td className="px-4 py-3">{r.category}</td>
                <td className="px-4 py-3">
                  {/* Color-coded type badge */}
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${r.type === 'income' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
                    {r.type}
                  </span>
                </td>
                {/* Amount: green for income, red for expense */}
                <td className={`px-4 py-3 text-right font-medium ${r.type === 'income' ? 'text-green-600' : 'text-red-500'}`}>
                  {r.type === 'income' ? '+' : '-'}{fmt(r.amount)}
                </td>
                <td className="px-4 py-3 text-gray-400 truncate max-w-xs">{r.notes}</td>
                {/* Edit/Delete actions — admin only */}
                {isAdmin && (
                  <td className="px-4 py-3 text-right space-x-2">
                    <button onClick={() => setModalRecord(r)} className="text-primary hover:underline text-xs">Edit</button>
                    <button onClick={() => handleDelete(r._id)} className="text-red-500 hover:underline text-xs">Delete</button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination controls */}
      {totalPages > 1 && (
        <div className="flex items-center gap-2 justify-end text-sm">
          <button disabled={page === 1} onClick={() => setPage((p) => p - 1)} className="btn-secondary disabled:opacity-40">Prev</button>
          <span className="text-gray-500">{page} / {totalPages}</span>
          <button disabled={page === totalPages} onClick={() => setPage((p) => p + 1)} className="btn-secondary disabled:opacity-40">Next</button>
        </div>
      )}

      {/* Create/Edit modal — only rendered when modalRecord is not undefined */}
      {modalRecord !== undefined && (
        <RecordModal
          record={modalRecord}
          onClose={() => setModalRecord(undefined)}
          onSaved={() => { setModalRecord(undefined); fetchRecords(); }}
        />
      )}
    </div>
  );
};

export default Records;
