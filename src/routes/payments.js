const express = require('express');
const { body, query } = require('express-validator');
const {
  createPaymentOrder,
  verifyPayment,
  handlePaymentFailure,
  getMyPayments,
  getAllPayments,
  simulatePayment
} = require('../controllers/paymentController');
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const { handleValidationErrors } = require('../middleware/validation');

const router = express.Router();

// Validation rules
const createPaymentOrderValidation = [
  body('bookingId')
    .notEmpty()
    .withMessage('Booking ID is required')
    .isUUID()
    .withMessage('Invalid booking ID format')
];

const verifyPaymentValidation = [
  body('razorpay_order_id')
    .notEmpty()
    .withMessage('Razorpay order ID is required'),
  body('razorpay_payment_id')
    .notEmpty()
    .withMessage('Razorpay payment ID is required'),
  body('razorpay_signature')
    .notEmpty()
    .withMessage('Razorpay signature is required'),
  body('paymentId')
    .notEmpty()
    .withMessage('Payment ID is required')
    .isUUID()
    .withMessage('Invalid payment ID format')
];

const handlePaymentFailureValidation = [
  body('paymentId')
    .notEmpty()
    .withMessage('Payment ID is required')
    .isUUID()
    .withMessage('Invalid payment ID format'),
  body('reason')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Reason must be at most 500 characters')
];

const simulatePaymentValidation = [
  body('bookingId')
    .notEmpty()
    .withMessage('Booking ID is required')
    .isUUID()
    .withMessage('Invalid booking ID format'),
  body('cardNumber')
    .optional()
    .isLength({ min: 16, max: 19 })
    .withMessage('Card number must be between 16 and 19 digits')
    .matches(/^\d+$/)
    .withMessage('Card number must contain only digits')
];

const getPaymentsValidation = [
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
    .isIn(['pending', 'processing', 'completed', 'failed', 'cancelled', 'refunded'])
    .withMessage('Invalid payment status'),
  query('sortBy')
    .optional()
    .isIn(['createdAt', 'amount', 'status'])
    .withMessage('Invalid sort field'),
  query('sortOrder')
    .optional()
    .isIn(['ASC', 'DESC'])
    .withMessage('Sort order must be ASC or DESC')
];

// Routes

// Create payment order
router.post('/create-order',
  authenticateToken,
  createPaymentOrderValidation,
  handleValidationErrors,
  createPaymentOrder
);

// Verify payment
router.post('/verify',
  authenticateToken,
  verifyPaymentValidation,
  handleValidationErrors,
  verifyPayment
);

// Handle payment failure
router.post('/failure',
  authenticateToken,
  handlePaymentFailureValidation,
  handleValidationErrors,
  handlePaymentFailure
);

// Simulate payment (for testing)
router.post('/simulate',
  authenticateToken,
  simulatePaymentValidation,
  handleValidationErrors,
  simulatePayment
);

// Get user's payment history
router.get('/my-payments',
  authenticateToken,
  getPaymentsValidation,
  handleValidationErrors,
  getMyPayments
);

// Get all payments (Admin only)
router.get('/',
  authenticateToken,
  requireAdmin,
  getPaymentsValidation,
  handleValidationErrors,
  getAllPayments
);

module.exports = router;
