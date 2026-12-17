const router = require('express').Router();
const asyncHandler = require('../utils/asyncHandler');
const controller = require('../controllers/userController');
const { authenticate, authorize } = require('../middleware/auth');
const { validate } = require('../middleware/validation');
const validators = require('../validators/validators');

router.use(authenticate, authorize('admin'));
router.get('/', asyncHandler(controller.list));
router.get('/:id', validators.id, validate, asyncHandler(controller.getById));
router.put('/:id', validators.userUpdate, validate, asyncHandler(controller.update));
router.delete('/:id', validators.id, validate, asyncHandler(controller.remove));

module.exports = router;
