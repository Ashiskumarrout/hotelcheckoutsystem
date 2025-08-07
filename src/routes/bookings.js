const express = require('express');
const { body, query } = require('express-validator');
const {
  createBooking,
  getMyBookings,
  getAllBookings,
  getBookingById,
  updateBookingStatus,
  cancelBooking,
  getBookingStats
} = require('../controllers/bookingController');
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const { handleValidationErrors } = require('../middleware/validation');

const router = express.Router();

// Validation rules
const createBookingValidation = [
  body('roomId')
    .notEmpty()
    .withMessage('Room ID is required')
    .isUUID()
    .withMessage('Invalid room ID format'),
  body('checkIn')
    .isDate()
    .withMessage('Check-in date must be a valid date (YYYY-MM-DD)')
    .custom((value) => {
      const checkInDate = new Date(value);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      if (checkInDate < today) {
        throw new Error('Check-in date cannot be in the past');
      }
      return true;
    }),
  body('checkOut')
    .isDate()
    .withMessage('Check-out date must be a valid date (YYYY-MM-DD)')
    .custom((value, { req }) => {
      const checkOutDate = new Date(value);
      const checkInDate = new Date(req.body.checkIn);
      
      if (checkOutDate <= checkInDate) {
        throw new Error('Check-out date must be after check-in date');
      }
      return true;
    }),
  body('guests')
    .isInt({ min: 1, max: 10 })
    .withMessage('Number of guests must be between 1 and 10'),
  body('specialRequests')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Special requests must be at most 500 characters')
];

const updateBookingStatusValidation = [
  body('status')
    .isIn(['pending', 'confirmed', 'checked-in', 'checked-out', 'cancelled'])
    .withMessage('Invalid booking status')
];

const getBookingsValidation = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage('Limit must be between 1 and 50'),
  query('status')
    .optional()
    .isIn(['pending', 'confirmed', 'checked-in', 'checked-out', 'cancelled'])
    .withMessage('Invalid booking status'),
  query('sortBy')
    .optional()
    .isIn(['createdAt', 'checkIn', 'checkOut', 'totalAmount'])
    .withMessage('Invalid sort field'),
  query('sortOrder')
    .optional()
    .isIn(['ASC', 'DESC'])
    .withMessage('Sort order must be ASC or DESC')
];

const getBookingStatsValidation = [
  query('startDate')
    .optional()
    .isDate()
    .withMessage('Start date must be a valid date'),
  query('endDate')
    .optional()
    .isDate()
    .withMessage('End date must be a valid date')
    .custom((value, { req }) => {
      if (req.query.startDate && value) {
        const startDate = new Date(req.query.startDate);
        const endDate = new Date(value);
        if (endDate < startDate) {
          throw new Error('End date must be after start date');
        }
      }
      return true;
    })
];

// Routes

// Public booking creation
router.post('/',
  authenticateToken,
  createBookingValidation,
  handleValidationErrors,
  createBooking
);

// User's own bookings
router.get('/my-bookings',
  authenticateToken,
  getBookingsValidation,
  handleValidationErrors,
  getMyBookings
);

// Admin routes
router.get('/stats',
  authenticateToken,
  requireAdmin,
  getBookingStatsValidation,
  handleValidationErrors,
  getBookingStats
);

router.get('/',
  authenticateToken,
  requireAdmin,
  getBookingsValidation,
  handleValidationErrors,
  getAllBookings
);

// Get specific booking
router.get('/:id',
  authenticateToken,
  getBookingById
);

// Update booking status (Admin only)
router.put('/:id/status',
  authenticateToken,
  requireAdmin,
  updateBookingStatusValidation,
  handleValidationErrors,
  updateBookingStatus
);

// Cancel booking
router.put('/:id/cancel',
  authenticateToken,
  cancelBooking
);

module.exports = router;
