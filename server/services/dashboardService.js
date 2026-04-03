const FinancialRecord = require('../models/FinancialRecord');

// Calculates total income, total expenses, and net balance.
// Accepts an optional filter object (e.g. a date range) to scope the results.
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
  result.forEach(({ _id, total }) => {
    totals[_id] = total;
  });

  return {
    totalIncome: totals.income,
    totalExpenses: totals.expense,
    netBalance: totals.income - totals.expense,
  };
};

// Groups records by category and type, sorted by total descending.
// Useful for the pie chart on the dashboard.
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

// Returns monthly income and expense totals for the last N months.
// Results are sorted chronologically so the bar chart renders correctly.
const getMonthlyTrends = async (months = 12) => {
  const since = new Date();
  since.setMonth(since.getMonth() - months);

  return FinancialRecord.aggregate([
    { $match: { isDeleted: false, date: { $gte: since } } },
    {
      $group: {
        _id: {
          year:  { $year: '$date' },
          month: { $month: '$date' },
          type:  '$type',
        },
        total: { $sum: '$amount' },
      },
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } },
    {
      $project: {
        _id: 0,
        year:  '$_id.year',
        month: '$_id.month',
        type:  '$_id.type',
        total: 1,
      },
    },
  ]);
};

// Fetches the most recent N records for the activity feed on the dashboard.
const getRecentActivity = async (limit = 10) => {
  return FinancialRecord.find()
    .populate('createdBy', 'name')
    .sort({ date: -1 })
    .limit(limit)
    .select('amount type category date notes createdBy');
};

module.exports = { getSummary, getCategoryBreakdown, getMonthlyTrends, getRecentActivity };
