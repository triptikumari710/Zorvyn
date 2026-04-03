const FinancialRecord = require('../models/FinancialRecord');

/**
 * Returns total income, total expenses, and net balance
 */
const getSummary = async (filter = {}) => {
  const result = await FinancialRecord.aggregate([
    { $match: { isDeleted: false, ...filter } },
    {
      $group: {
        _id: '$type',
        total: { $sum: '$amount' },
      },
    },
  ]);

  const totals = { income: 0, expense: 0 };
  result.forEach(({ _id, total }) => { totals[_id] = total; });

  return {
    totalIncome: totals.income,
    totalExpenses: totals.expense,
    netBalance: totals.income - totals.expense,
  };
};

/**
 * Returns totals grouped by category
 */
const getCategoryBreakdown = async (filter = {}) => {
  return FinancialRecord.aggregate([
    { $match: { isDeleted: false, ...filter } },
    {
      $group: {
        _id: { category: '$category', type: '$type' },
        total: { $sum: '$amount' },
        count: { $sum: 1 },
      },
    },
    { $sort: { total: -1 } },
    {
      $project: {
        _id: 0,
        category: '$_id.category',
        type: '$_id.type',
        total: 1,
        count: 1,
      },
    },
  ]);
};

/**
 * Returns monthly totals for income and expenses (last N months)
 */
const getMonthlyTrends = async (months = 12) => {
  const since = new Date();
  since.setMonth(since.getMonth() - months);

  return FinancialRecord.aggregate([
    { $match: { isDeleted: false, date: { $gte: since } } },
    {
      $group: {
        _id: {
          year: { $year: '$date' },
          month: { $month: '$date' },
          type: '$type',
        },
        total: { $sum: '$amount' },
      },
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } },
    {
      $project: {
        _id: 0,
        year: '$_id.year',
        month: '$_id.month',
        type: '$_id.type',
        total: 1,
      },
    },
  ]);
};

/**
 * Returns the N most recent records
 */
const getRecentActivity = async (limit = 10) => {
  return FinancialRecord.find()
    .populate('createdBy', 'name')
    .sort({ date: -1 })
    .limit(limit)
    .select('amount type category date notes createdBy');
};

module.exports = { getSummary, getCategoryBreakdown, getMonthlyTrends, getRecentActivity };
