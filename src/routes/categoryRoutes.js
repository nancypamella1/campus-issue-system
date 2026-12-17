const router = require('express').Router();
const asyncHandler = require('../utils/asyncHandler');
const controller = require('../controllers/categoryController');
const { authenticate, authorize } = require('../middleware/auth');
const { validate } = require('../middleware/validation');
const validators = require('../validators/validators');

router.get('/', authenticate, asyncHandler(controller.list));
router.get('/:id', authenticate, validators.id, validate, asyncHandler(controller.getById));
router.post('/', authenticate, authorize('admin'), validators.category, validate, asyncHandler(controller.create));
router.put('/:id', authenticate, authorize('admin'), validators.categoryUpdate, validate, asyncHandler(controller.update));
router.delete('/:id', authenticate, authorize('admin'), validators.id, validate, asyncHandler(controller.remove));

module.exports = router;
