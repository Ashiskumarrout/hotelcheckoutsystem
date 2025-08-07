const Razorpay = require('razorpay');
const crypto = require('crypto');
const { Payment, Booking, User } = require('../models');
const { asyncHandler } = require('../middleware/validation');

// Initialize Razorpay
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET
});

/**
 * Create payment order
 * POST /api/payments/create-order
 */
const createPaymentOrder = asyncHandler(async (req, res) => {
  const { bookingId } = req.body;
  const userId = req.user.id;

  // Find the booking
  const booking = await Booking.findOne({
    where: {
      id: bookingId,
      userId,
      status: 'pending',
      paymentStatus: 'pending'
    }
  });

  if (!booking) {
    return res.status(404).json({
      status: 'error',
      message: 'Booking not found or already paid'
    });
  }

  // Create Razorpay order
  const orderOptions = {
    amount: Math.round(booking.totalAmount * 100), // Amount in paise
    currency: 'INR',
    receipt: `booking_${booking.id}`,
    notes: {
      bookingId: booking.id,
      userId: userId,
      bookingReference: booking.bookingReference
    }
  };

  try {
    const razorpayOrder = await razorpay.orders.create(orderOptions);

    // Create payment record
    const payment = await Payment.create({
      userId,
      bookingId: booking.id,
      amount: booking.totalAmount,
      currency: 'INR',
      paymentMethod: 'razorpay',
      status: 'pending',
      razorpayOrderId: razorpayOrder.id
    });

    res.status(200).json({
      status: 'success',
      message: 'Payment order created successfully',
      data: {
        orderId: razorpayOrder.id,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        paymentId: payment.id,
        key: process.env.RAZORPAY_KEY_ID,
        booking: {
          id: booking.id,
          reference: booking.bookingReference,
          checkIn: booking.checkIn,
          checkOut: booking.checkOut
        }
      }
    });
  } catch (error) {
    console.error('Razorpay order creation error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Failed to create payment order'
    });
  }
});

/**
 * Verify payment and update booking
 * POST /api/payments/verify
 */
const verifyPayment = asyncHandler(async (req, res) => {
  const {
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
    paymentId
  } = req.body;

  const userId = req.user.id;

  // Find the payment record
  const payment = await Payment.findOne({
    where: {
      id: paymentId,
      userId,
      razorpayOrderId: razorpay_order_id,
      status: 'pending'
    }
  });

  if (!payment) {
    return res.status(404).json({
      status: 'error',
      message: 'Payment record not found'
    });
  }

  // Verify signature
  const expectedSignature = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest('hex');

  if (expectedSignature !== razorpay_signature) {
    // Update payment as failed
    await payment.update({
      status: 'failed',
      failureReason: 'Invalid signature verification'
    });

    return res.status(400).json({
      status: 'error',
      message: 'Payment verification failed'
    });
  }

  try {
    // Fetch payment details from Razorpay
    const razorpayPayment = await razorpay.payments.fetch(razorpay_payment_id);

    // Update payment record
    await payment.update({
      status: 'completed',
      razorpayPaymentId: razorpay_payment_id,
      razorpaySignature: razorpay_signature,
      paymentGatewayResponse: razorpayPayment,
      transactionId: razorpay_payment_id
    });

    // Update booking status
    const booking = await Booking.findByPk(payment.bookingId);
    if (booking) {
      await booking.update({
        status: 'confirmed',
        paymentStatus: 'paid'
      });
    }

    res.status(200).json({
      status: 'success',
      message: 'Payment verified and booking confirmed',
      data: {
        payment: {
          id: payment.id,
          status: payment.status,
          transactionId: payment.transactionId,
          amount: payment.amount
        },
        booking: {
          id: booking.id,
          status: booking.status,
          reference: booking.bookingReference
        }
      }
    });
  } catch (error) {
    console.error('Payment verification error:', error);
    
    await payment.update({
      status: 'failed',
      failureReason: error.message
    });

    return res.status(500).json({
      status: 'error',
      message: 'Payment verification failed'
    });
  }
});

/**
 * Handle payment failure
 * POST /api/payments/failure
 */
const handlePaymentFailure = asyncHandler(async (req, res) => {
  const { paymentId, reason } = req.body;
  const userId = req.user.id;

  const payment = await Payment.findOne({
    where: {
      id: paymentId,
      userId,
      status: 'pending'
    }
  });

  if (!payment) {
    return res.status(404).json({
      status: 'error',
      message: 'Payment record not found'
    });
  }

  await payment.update({
    status: 'failed',
    failureReason: reason || 'Payment failed'
  });

  res.status(200).json({
    status: 'success',
    message: 'Payment failure recorded'
  });
});

/**
 * Get payment history for user
 * GET /api/payments/my-payments
 */
const getMyPayments = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const {
    page = 1,
    limit = 10,
    status,
    sortBy = 'createdAt',
    sortOrder = 'DESC'
  } = req.query;

  const whereClause = { userId };
  if (status) {
    whereClause.status = status;
  }

  const offset = (parseInt(page) - 1) * parseInt(limit);

  const { count, rows: payments } = await Payment.findAndCountAll({
    where: whereClause,
    include: [
      {
        model: Booking,
        as: 'booking',
        attributes: ['bookingReference', 'checkIn', 'checkOut', 'status']
      }
    ],
    limit: parseInt(limit),
    offset,
    order: [[sortBy, sortOrder.toUpperCase()]],
    attributes: { exclude: ['paymentGatewayResponse'] }
  });

  const totalPages = Math.ceil(count / parseInt(limit));

  res.status(200).json({
    status: 'success',
    data: {
      payments,
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        totalCount: count,
        limit: parseInt(limit),
        hasNext: parseInt(page) < totalPages,
        hasPrev: parseInt(page) > 1
      }
    }
  });
});

/**
 * Get all payments (Admin only)
 * GET /api/payments
 */
const getAllPayments = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 10,
    status,
    userId,
    sortBy = 'createdAt',
    sortOrder = 'DESC'
  } = req.query;

  const whereClause = {};
  if (status) whereClause.status = status;
  if (userId) whereClause.userId = userId;

  const offset = (parseInt(page) - 1) * parseInt(limit);

  const { count, rows: payments } = await Payment.findAndCountAll({
    where: whereClause,
    include: [
      {
        model: Booking,
        as: 'booking',
        attributes: ['bookingReference', 'checkIn', 'checkOut', 'status']
      },
      {
        model: User,
        as: 'user',
        attributes: ['name', 'email']
      }
    ],
    limit: parseInt(limit),
    offset,
    order: [[sortBy, sortOrder.toUpperCase()]]
  });

  const totalPages = Math.ceil(count / parseInt(limit));

  res.status(200).json({
    status: 'success',
    data: {
      payments,
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        totalCount: count,
        limit: parseInt(limit),
        hasNext: parseInt(page) < totalPages,
        hasPrev: parseInt(page) > 1
      }
    }
  });
});

/**
 * Simulate payment (for testing)
 * POST /api/payments/simulate
 */
const simulatePayment = asyncHandler(async (req, res) => {
  const { bookingId, cardNumber } = req.body;
  const userId = req.user.id;

  // Find the booking
  const booking = await Booking.findOne({
    where: {
      id: bookingId,
      userId,
      status: 'pending',
      paymentStatus: 'pending'
    }
  });

  if (!booking) {
    return res.status(404).json({
      status: 'error',
      message: 'Booking not found or already paid'
    });
  }

  // Simulate payment based on card number
  const isSuccess = !cardNumber || cardNumber !== '4000000000000002'; // Fail for specific test card
  const transactionId = `sim_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  const payment = await Payment.create({
    userId,
    bookingId: booking.id,
    amount: booking.totalAmount,
    currency: 'INR',
    paymentMethod: 'card',
    status: isSuccess ? 'completed' : 'failed',
    transactionId: isSuccess ? transactionId : null,
    failureReason: isSuccess ? null : 'Simulated card failure'
  });

  if (isSuccess) {
    await booking.update({
      status: 'confirmed',
      paymentStatus: 'paid'
    });
  }

  res.status(200).json({
    status: 'success',
    message: isSuccess ? 'Payment successful' : 'Payment failed',
    data: {
      payment: {
        id: payment.id,
        status: payment.status,
        transactionId: payment.transactionId,
        amount: payment.amount
      },
      booking: {
        id: booking.id,
        status: booking.status,
        reference: booking.bookingReference
      }
    }
  });
});

module.exports = {
  createPaymentOrder,
  verifyPayment,
  handlePaymentFailure,
  getMyPayments,
  getAllPayments,
  simulatePayment
};
