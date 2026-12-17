const { body, param, query } = require('express-validator');

const positiveId = field => param(field).isInt({ min: 1 }).toInt();
const pagination = [
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).toInt()
];

module.exports = {
  register: [
    body('full_name').trim().isLength({ min: 2, max: 150 }),
    body('email').trim().isEmail().normalizeEmail(),
    body('password').isLength({ min: 8, max: 72 }),
    body('role').optional().trim().isString()
  ],
  login: [body('email').trim().isEmail().normalizeEmail(), body('password').notEmpty()],
  userUpdate: [
    positiveId('id'),
    body('full_name').optional().trim().isLength({ min: 2, max: 150 }),
    body('email').optional().trim().isEmail().normalizeEmail(),
    body('password').optional().isLength({ min: 8, max: 72 }),
    body('role').optional().isIn(['student','staff','technician','admin'])
  ],
  category: [
    body('name').trim().isLength({ min: 2, max: 100 }),
    body('description').optional({ checkFalsy: true }).trim().isLength({ max: 500 })
  ],
  categoryUpdate: [
    positiveId('id'),
    body('name').trim().isLength({ min: 2, max: 100 }),
    body('description').optional({ checkFalsy: true }).trim().isLength({ max: 500 })
  ],
  reportCreate: [
    body('category_id').isInt({ min: 1 }).toInt(),
    body('title').trim().isLength({ min: 3, max: 180 }),
    body('description').trim().isLength({ min: 10, max: 5000 }),
    body('location').trim().isLength({ min: 2, max: 180 }),
    body('priority').optional().isIn(['low','medium','high','critical'])
  ],
  reportUpdate: [
    positiveId('id'),
    body('category_id').optional().isInt({ min: 1 }).toInt(),
    body('title').optional().trim().isLength({ min: 3, max: 180 }),
    body('description').optional().trim().isLength({ min: 10, max: 5000 }),
    body('location').optional().trim().isLength({ min: 2, max: 180 }),
    body('priority').optional().isIn(['low','medium','high','critical'])
  ],
  reportList: [
    ...pagination,
    query('status').optional().isIn(['pending','assigned','in_progress','resolved','closed','rejected']),
    query('priority').optional().isIn(['low','medium','high','critical']),
    query('category_id').optional().isInt({ min: 1 }).toInt()
  ],
  assignment: [
    body('report_id').isInt({ min: 1 }).toInt(),
    body('technician_id').isInt({ min: 1 }).toInt()
  ],
  status: [
    positiveId('id'),
    body('status').isIn(['assigned','in_progress','resolved','closed','rejected']),
    body('comment').trim().isLength({ min: 3, max: 1000 })
  ],
  id: [positiveId('id')]
};
