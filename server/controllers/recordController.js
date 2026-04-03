const FinancialRecord = require('../models/FinancialRecord');

// POST /api/records — admin only
// Creates a new income or expense entry and ties it to the logged-in admin.
const createRecord = async (req, res) => {
  try {
    const { amount, type, category, date, notes } = req.body;
    const record = await FinancialRecord.create({
      amount,
      type,
      category,
      date,
      notes,
      createdBy: req.user._id,
    });
    res.status(201).json(record);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/records — all roles
// Returns a paginated list of records. Supports several filters:
//   type       → income or expense
//   category   → partial, case-insensitive match
//   startDate / endDate → date range
//   search     → searches inside the notes field
// Soft-deleted records are automatically excluded by the Mongoose pre-query hook.
const listRecords = async (req, res) => {
  try {
    const { type, category, startDate, endDate, page = 1, limit = 20, search } = req.query;
    const filter = {};

    if (type) filter.type = type;
    if (category) filter.category = new RegExp(category, 'i');
    if (search) filter.notes = new RegExp(search, 'i');

    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(endDate);
    }

    const records = await FinancialRecord.find(filter)
      .populate('createdBy', 'name email')
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .sort({ date: -1 }); // most recent first

    const total = await FinancialRecord.countDocuments(filter);
    res.json({ total, page: Number(page), limit: Number(limit), records });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/records/:id — all roles
// Fetches a single record by ID and populates who created it.
const getRecord = async (req, res) => {
  try {
    const record = await FinancialRecord.findById(req.params.id)
      .populate('createdBy', 'name email');
    if (!record) return res.status(404).json({ message: 'Record not found' });
    res.json(record);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/records/:id — admin only
// Updates all editable fields on a record. Mongoose validators run on the new values.
const updateRecord = async (req, res) => {
  try {
    const { amount, type, category, date, notes } = req.body;
    const record = await FinancialRecord.findByIdAndUpdate(
      req.params.id,
      { amount, type, category, date, notes },
      { new: true, runValidators: true }
    );
    if (!record) return res.status(404).json({ message: 'Record not found' });
    res.json(record);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE /api/records/:id — admin only
// Soft-deletes the record by setting isDeleted: true.
// The record stays in the database for audit purposes — it just won't show up in queries.
const deleteRecord = async (req, res) => {
  try {
    const record = await FinancialRecord.findByIdAndUpdate(
      req.params.id,
      { isDeleted: true },
      { new: true }
    );
    if (!record) return res.status(404).json({ message: 'Record not found' });
    res.json({ message: 'Record deleted', id: record._id });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { createRecord, listRecords, getRecord, updateRecord, deleteRecord };
