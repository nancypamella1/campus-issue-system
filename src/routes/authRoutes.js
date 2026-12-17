const router = require('express').Router();
const asyncHandler = require('../utils/asyncHandler');
const auth = require('../controllers/authController');
const validators = require('../validators/validators');
const { validate } = require('../middleware/validation');
const { authenticate } = require('../middleware/auth');

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: Register a student or staff account
 *     security: []
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RegisterRequest'
 *           example:
 *             full_name: Jane Doe
 *             email: jane.doe@example.com
 *             password: "<choose-a-password>"
 *             role: student
 *     responses:
 *       201:
 *         description: Registered successfully
 *       400:
 *         description: Invalid request fields
 *       403:
 *         description: Role must be student or staff
 *       409:
 *         description: Duplicate email
 */
router.post('/register', validators.register, validate, asyncHandler(auth.register));
/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Log in and receive a JWT
 *     security: []
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/LoginRequest'
 *           example:
 *             email: jane.doe@example.com
 *             password: "<your-password>"
 *     responses:
 *       200:
 *         description: Authenticated successfully
 *       400:
 *         description: Invalid request fields
 *       401:
 *         description: Invalid email or password
 */
router.post('/login', validators.login, validate, asyncHandler(auth.login));
router.get('/profile', authenticate, asyncHandler(auth.profile));

module.exports = router;
