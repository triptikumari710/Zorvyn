const {
  getSummary,
  getCategoryBreakdown,
  getMonthlyTrends,
  getRecentActivity,
} = require('../services/dashboardService');

/**
 * Feature: Dashboard Summary (Analyst + Admin)
 * GET /api/dashboard/summary
 * Returns total income, total expenses, and net balance.
 * Supports optional date range filtering via startDate and endDate query params.
 */
const summary = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const filter = {};

    // Build date range filter if provided
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(endDate);
    }

    const data = await getSummary(filter);
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * Feature: Category Breakdown (Analyst + Admin)
 * GET /api/dashboard/categories
 * Returns total amounts grouped by category and type (income/expense).
 * Supports optional filtering by type via query param.
 */
const categories = async (req, res) => {
  try {
    const { type } = req.query;
    const filter = {};

    // Optionally filter to only income or only expense categories
    if (type) filter.type = type;

    const data = await getCategoryBreakdown(filter);
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * Feature: Monthly Trends (Analyst + Admin)
 * GET /api/dashboard/trends?months=12
 * Returns monthly income and expense totals for the last N months.
 * Defaults to 12 months, capped at 24 to prevent heavy aggregations.
 */
const trends = async (req, res) => {
  try {
    // Cap months at 24 to avoid overly large aggregations
    const months = Math.min(parseInt(req.query.months) || 12, 24);
    const data = await getMonthlyTrends(months);
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * Feature: Recent Activity Feed (Analyst + Admin)
 * GET /api/dashboard/recent?limit=10
 * Returns the most recent financial records sorted by date descending.
 * Defaults to 10 records, capped at 50.
 */
const recent = async (req, res) => {
  try {
    // Cap limit at 50 to keep response size reasonable
    const limit = Math.min(parseInt(req.query.limit) || 10, 50);
    const data = await getRecentActivity(limit);
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { summary, categories, trends, recent };
