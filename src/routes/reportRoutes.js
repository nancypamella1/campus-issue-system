const router = require('express').Router();
const asyncHandler = require('../utils/asyncHandler');
const report = require('../controllers/reportController');
const status = require('../controllers/statusController');
const { authenticate, authorize } = require('../middleware/auth');
const { validate } = require('../middleware/validation');
const validators = require('../validators/validators');

router.use(authenticate);
/**
 * @swagger
 * /api/reports:
 *   post:
 *     summary: Create a campus issue report
 *     description: Requires an authenticated student, staff member, or administrator. The reporter is taken from the authenticated token.
 *     tags: [Reports]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ReportCreateRequest'
 *           example:
 *             category_id: 1
 *             title: Broken projector in lecture room
 *             description: The projector in lecture room B204 powers on but does not display an image.
 *             location: Lecture Room B204
 *             priority: high
 *     responses:
 *       201:
 *         description: Report created
 *       400:
 *         description: Validation failed
 *       401:
 *         description: Authentication required or token invalid
 *       403:
 *         description: Role is not allowed to create reports
 *       404:
 *         description: Category not found
 *       500:
 *         description: Internal server error
 */
router.post('/', authorize('student','staff','admin'), validators.reportCreate, validate, asyncHandler(report.create));
router.get('/', validators.reportList, validate, asyncHandler(report.list));
router.get('/:id', validators.id, validate, asyncHandler(report.getById));
router.put('/:id', validators.reportUpdate, validate, asyncHandler(report.update));
router.delete('/:id', validators.id, validate, asyncHandler(report.remove));
router.post('/:id/status', authorize('technician','admin'), validators.status, validate, asyncHandler(status.update));
router.get('/:id/history', validators.id, validate, asyncHandler(status.history));

module.exports = router;
