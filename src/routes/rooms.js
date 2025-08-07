const express = require('express');
const { body, query } = require('express-validator');
const {
  getRooms,
  getRoomById,
  createRoom,
  updateRoom,
  deleteRoom,
  getRoomTypes
} = require('../controllers/roomController');
const { authenticateToken, requireAdmin, optionalAuth } = require('../middleware/auth');
const { handleValidationErrors } = require('../middleware/validation');

const router = express.Router();

// Validation rules
const createRoomValidation = [
  body('number')
    .trim()
    .notEmpty()
    .withMessage('Room number is required')
    .isLength({ max: 10 })
    .withMessage('Room number must be at most 10 characters'),
  body('type')
    .isIn(['single', 'double', 'suite', 'deluxe', 'presidential'])
    .withMessage('Invalid room type'),
  body('price')
    .isFloat({ min: 0 })
    .withMessage('Price must be a positive number'),
  body('capacity')
    .isInt({ min: 1, max: 10 })
    .withMessage('Capacity must be between 1 and 10'),
  body('amenities')
    .optional()
    .isArray()
    .withMessage('Amenities must be an array'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Description must be at most 1000 characters'),
  body('images')
    .optional()
    .isArray()
    .withMessage('Images must be an array'),
  body('floor')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Floor must be a positive integer'),
  body('size')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Size must be a positive integer')
];

const updateRoomValidation = [
  body('number')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Room number cannot be empty')
    .isLength({ max: 10 })
    .withMessage('Room number must be at most 10 characters'),
  body('type')
    .optional()
    .isIn(['single', 'double', 'suite', 'deluxe', 'presidential'])
    .withMessage('Invalid room type'),
  body('price')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Price must be a positive number'),
  body('capacity')
    .optional()
    .isInt({ min: 1, max: 10 })
    .withMessage('Capacity must be between 1 and 10'),
  body('amenities')
    .optional()
    .isArray()
    .withMessage('Amenities must be an array'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Description must be at most 1000 characters'),
  body('images')
    .optional()
    .isArray()
    .withMessage('Images must be an array'),
  body('floor')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Floor must be a positive integer'),
  body('size')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Size must be a positive integer'),
  body('isAvailable')
    .optional()
    .isBoolean()
    .withMessage('isAvailable must be a boolean')
];

const getRoomsValidation = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage('Limit must be between 1 and 50'),
  query('type')
    .optional()
    .isIn(['single', 'double', 'suite', 'deluxe', 'presidential'])
    .withMessage('Invalid room type'),
  query('minPrice')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Min price must be a positive number'),
  query('maxPrice')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Max price must be a positive number'),
  query('capacity')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Capacity must be a positive integer'),
  query('isAvailable')
    .optional()
    .isBoolean()
    .withMessage('isAvailable must be a boolean'),
  query('sortBy')
    .optional()
    .isIn(['createdAt', 'price', 'number', 'type'])
    .withMessage('Invalid sort field'),
  query('sortOrder')
    .optional()
    .isIn(['ASC', 'DESC'])
    .withMessage('Sort order must be ASC or DESC')
];

// Routes
router.get('/',
  optionalAuth,
  getRoomsValidation,
  handleValidationErrors,
  getRooms
);

router.get('/types',
  getRoomTypes
);

router.get('/:id',
  optionalAuth,
  getRoomById
);

router.post('/',
  authenticateToken,
  requireAdmin,
  createRoomValidation,
  handleValidationErrors,
  createRoom
);

router.put('/:id',
  authenticateToken,
  requireAdmin,
  updateRoomValidation,
  handleValidationErrors,
  updateRoom
);

router.delete('/:id',
  authenticateToken,
  requireAdmin,
  deleteRoom
);

module.exports = router;
