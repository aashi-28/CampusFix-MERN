const router = require('express').Router();
const { body } = require('express-validator');
const c = require('../controllers/complaintController');
const { protect, adminOnly } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { CATEGORIES, PRIORITIES, STATUSES } = require('../models/Complaint');

const createRules = [
  body('title').trim().isLength({ min: 5, max: 100 }).withMessage('Title must be 5-100 characters'),
  body('description').trim().isLength({ min: 10, max: 1000 }).withMessage('Description must be 10-1000 characters'),
  body('category').isIn(CATEGORIES).withMessage('Invalid category'),
  body('priority').optional().isIn(PRIORITIES).withMessage('Invalid priority'),
];

router.use(protect);

router.route('/').post(createRules, validate, c.createComplaint).get(c.getComplaints);
router.get('/stats', adminOnly, c.getStats); // must stay above '/:id'

router
  .route('/:id')
  .get(c.getComplaint)
  .put(createRules, validate, c.updateComplaint)
  .delete(c.deleteComplaint);

router.patch(
  '/:id/status',
  adminOnly,
  [
    body('status').isIn(STATUSES).withMessage('Invalid status'),
    body('adminRemark').optional().isLength({ max: 500 }).withMessage('Remark too long'),
  ],
  validate,
  c.updateStatus
);

module.exports = router;
