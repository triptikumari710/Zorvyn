const router = require('express').Router();
const { summary, categories, trends, recent } = require('../controllers/dashboardController');
const { authenticate, authorize } = require('../middleware/auth');

// Dashboard accessible to analyst and admin (not viewer)
router.use(authenticate, authorize('analyst', 'admin'));

router.get('/summary', summary);
router.get('/categories', categories);
router.get('/trends', trends);
router.get('/recent', recent);

module.exports = router;
