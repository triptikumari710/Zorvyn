const FinancialRecord = require('../models/FinancialRecord');

/**
 * Feature: Create Financial Record (Admin Only)
 * POST /api/records
 * Creates a new financial entry (income or expense).
 * Automatically associates the record with the logged-in user via createdBy.
 */
const createRecord = async (req, res) => {
  try {
    const { amount, type, category, date, notes } = req.body;
    const record = await FinancialRecord.create({
      amount,
      type,
      category,
      date,
      notes,
      createdBy: req.user._id, // track which admin created this record
    });
    res.status(201).json(record);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * Feature: List Financial Records with Filtering & Pagination (All Roles)
 * GET /api/records
 * Returns a paginated list of records.
 * Supports filtering by: type, category (partial match), date range, and notes search.
 * Soft-deleted records are automatically excluded by the Mongoose pre-query hook.
 */
const listRecords = async (req, res) => {
  try {
    const { type, category, startDate, endDate, page = 1, limit = 20, search } = req.query;
    const filter = {};

    // Filter by income or expense type
    if (type) filter.type = type;

    // Case-insensitive partial match on category
    if (category) filter.category = new RegExp(category, 'i');

    // Case-insensitive search within notes field
    if (search) filter.notes = new RegExp(search, 'i');

    // Date range filter — supports startDate only, endDate only, or both
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(endDate);
    }

    const records = await FinancialRecord.find(filter)
      .populate('createdBy', 'name email') // join user info
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .sort({ date: -1 }); // newest first

    const total = await FinancialRecord.countDocuments(filter);
    res.json({ total, page: Number(page), limit: Number(limit), records });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * Feature: Get Single Financial Record (All Roles)
 * GET /api/records/:id
 * Returns a single record by its MongoDB ID.
 * Populates the createdBy field with the user's name and email.
 */
const getRecord = async (req, res) => {
  try {
    const record = await FinancialRecord.findById(req.params.id).populate('createdBy', 'name email');
    if (!record) return res.status(404).json({ message: 'Record not found' });
    res.json(record);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * Feature: Update Financial Record (Admin Only)
 * PUT /api/records/:id
 * Replaces all editable fields of an existing record.
 * Runs Mongoose validators on the updated values.
 */
const updateRecord = async (req, res) => {
  try {
    const { amount, type, category, date, notes } = req.body;
    const record = await FinancialRecord.findByIdAndUpdate(
      req.params.id,
      { amount, type, category, date, notes },
      { new: true, runValidators: true } // return updated doc and validate
    );
    if (!record) return res.status(404).json({ message: 'Record not found' });
    res.json(record);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * Feature: Soft Delete Financial Record (Admin Only)
 * DELETE /api/records/:id
 * Marks the record as deleted (isDeleted: true) instead of removing it from the DB.
 * This preserves historical data and audit trails.
 * The Mongoose pre-query hook automatically filters out soft-deleted records on all finds.
 */
const deleteRecord = async (req, res) => {
  try {
    const record = await FinancialRecord.findByIdAndUpdate(
      req.params.id,
      { isDeleted: true }, // soft delete — record stays in DB
      { new: true }
    );
    if (!record) return res.status(404).json({ message: 'Record not found' });
    res.json({ message: 'Record deleted', id: record._id });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { createRecord, listRecords, getRecord, updateRecord, deleteRecord };
