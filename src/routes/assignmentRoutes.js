const router = require('express').Router();
const asyncHandler = require('../utils/asyncHandler');
const controller = require('../controllers/assignmentController');
const { authenticate, authorize } = require('../middleware/auth');
const { validate } = require('../middleware/validation');
const validators = require('../validators/validators');

router.use(authenticate);
router.post('/', authorize('admin'), validators.assignment, validate, asyncHandler(controller.create));
router.get('/', authorize('admin','technician'), asyncHandler(controller.list));
router.get('/:id', authorize('admin','technician'), validators.id, validate, asyncHandler(controller.getById));

module.exports = router;
