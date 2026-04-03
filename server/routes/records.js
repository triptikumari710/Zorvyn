const router = require('express').Router();
const { body, param } = require('express-validator');
const {
  createRecord,
  listRecords,
  getRecord,
  updateRecord,
  deleteRecord,
} = require('../controllers/recordController');
const { authenticate, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');

const recordBodyRules = [
  body('amount').isFloat({ min: 0 }).withMessage('Amount must be a non-negative number'),
  body('type').isIn(['income', 'expense']).withMessage('Type must be income or expense'),
  body('category').notEmpty().withMessage('Category is required'),
  body('date').optional().isISO8601().withMessage('Date must be a valid ISO date'),
];

// All routes require authentication
router.use(authenticate);

// Read: all roles
router.get('/', authorize('viewer', 'analyst', 'admin'), listRecords);
router.get(
  '/:id',
  authorize('viewer', 'analyst', 'admin'),
  [param('id').isMongoId().withMessage('Invalid record ID')],
  validate,
  getRecord
);

// Write: admin only
router.post('/', authorize('admin'), recordBodyRules, validate, createRecord);

router.put(
  '/:id',
  authorize('admin'),
  [param('id').isMongoId().withMessage('Invalid record ID'), ...recordBodyRules],
  validate,
  updateRecord
);

router.delete(
  '/:id',
  authorize('admin'),
  [param('id').isMongoId().withMessage('Invalid record ID')],
  validate,
  deleteRecord
);

module.exports = router;
