const { Booking, Room, User } = require('../models');
const { asyncHandler } = require('../middleware/validation');
const { checkRoomAvailability, calculateBookingAmount, validateDateRange } = require('../utils/booking');
const { Op } = require('sequelize');

/**
 * Create a new booking
 * POST /api/bookings
 */
const createBooking = asyncHandler(async (req, res) => {
  const {
    roomId,
    checkIn,
    checkOut,
    guests,
    specialRequests
  } = req.body;

  const userId = req.user.id;

  // Validate date range
  const dateValidation = validateDateRange(checkIn, checkOut);
  if (!dateValidation.isValid) {
    return res.status(400).json({
      status: 'error',
      message: dateValidation.message
    });
  }

  // Check if room exists
  const room = await Room.findByPk(roomId);
  if (!room) {
    return res.status(404).json({
      status: 'error',
      message: 'Room not found'
    });
  }

  // Check if room is available
  if (!room.isAvailable) {
    return res.status(400).json({
      status: 'error',
      message: 'Room is not available for booking'
    });
  }

  // Check room capacity
  if (guests > room.capacity) {
    return res.status(400).json({
      status: 'error',
      message: `Room capacity is ${room.capacity} guests. You requested ${guests} guests.`
    });
  }

  // Check room availability for the requested dates
  const isAvailable = await checkRoomAvailability(roomId, checkIn, checkOut);
  if (!isAvailable) {
    return res.status(400).json({
      status: 'error',
      message: 'Room is not available for the selected dates'
    });
  }

  // Calculate total amount
  const amountBreakdown = calculateBookingAmount(room.price, checkIn, checkOut);

  // Create booking
  const booking = await Booking.create({
    userId,
    roomId,
    checkIn,
    checkOut,
    guests,
    totalAmount: amountBreakdown.total,
    specialRequests,
    status: 'pending',
    paymentStatus: 'pending'
  });

  // Fetch booking with room details
  const bookingWithDetails = await Booking.findByPk(booking.id, {
    include: [
      {
        model: Room,
        as: 'room',
        attributes: ['number', 'type', 'price']
      }
    ]
  });

  res.status(201).json({
    status: 'success',
    message: 'Booking created successfully',
    data: {
      booking: bookingWithDetails,
      amountBreakdown
    }
  });
});

/**
 * Get user's bookings
 * GET /api/bookings/my-bookings
 */
const getMyBookings = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const {
    page = 1,
    limit = 10,
    status,
    sortBy = 'createdAt',
    sortOrder = 'DESC'
  } = req.query;

  // Build where clause
  const whereClause = { userId };
  if (status) {
    whereClause.status = status;
  }

  // Calculate pagination
  const offset = (parseInt(page) - 1) * parseInt(limit);

  const { count, rows: bookings } = await Booking.findAndCountAll({
    where: whereClause,
    include: [
      {
        model: Room,
        as: 'room',
        attributes: ['number', 'type', 'price', 'amenities']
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
      bookings,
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
 * Get all bookings (Admin only)
 * GET /api/bookings
 */
const getAllBookings = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 10,
    status,
    userId,
    roomId,
    sortBy = 'createdAt',
    sortOrder = 'DESC'
  } = req.query;

  // Build where clause
  const whereClause = {};
  if (status) whereClause.status = status;
  if (userId) whereClause.userId = userId;
  if (roomId) whereClause.roomId = roomId;

  // Calculate pagination
  const offset = (parseInt(page) - 1) * parseInt(limit);

  const { count, rows: bookings } = await Booking.findAndCountAll({
    where: whereClause,
    include: [
      {
        model: Room,
        as: 'room',
        attributes: ['number', 'type', 'price']
      },
      {
        model: User,
        as: 'user',
        attributes: ['name', 'email', 'phone']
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
      bookings,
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
 * Get booking by ID
 * GET /api/bookings/:id
 */
const getBookingById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;
  const isAdmin = req.user.isAdmin;

  const whereClause = { id };
  if (!isAdmin) {
    whereClause.userId = userId;
  }

  const booking = await Booking.findOne({
    where: whereClause,
    include: [
      {
        model: Room,
        as: 'room',
        attributes: ['number', 'type', 'price', 'amenities', 'description']
      },
      {
        model: User,
        as: 'user',
        attributes: ['name', 'email', 'phone']
      }
    ]
  });

  if (!booking) {
    return res.status(404).json({
      status: 'error',
      message: 'Booking not found'
    });
  }

  res.status(200).json({
    status: 'success',
    data: {
      booking
    }
  });
});

/**
 * Update booking status (Admin only)
 * PUT /api/bookings/:id/status
 */
const updateBookingStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  const booking = await Booking.findByPk(id);
  if (!booking) {
    return res.status(404).json({
      status: 'error',
      message: 'Booking not found'
    });
  }

  // Validate status transition
  const validTransitions = {
    'pending': ['confirmed', 'cancelled'],
    'confirmed': ['checked-in', 'cancelled'],
    'checked-in': ['checked-out'],
    'checked-out': [],
    'cancelled': []
  };

  if (!validTransitions[booking.status].includes(status)) {
    return res.status(400).json({
      status: 'error',
      message: `Cannot change booking status from ${booking.status} to ${status}`
    });
  }

  booking.status = status;
  await booking.save();

  res.status(200).json({
    status: 'success',
    message: 'Booking status updated successfully',
    data: {
      booking
    }
  });
});

/**
 * Cancel booking
 * PUT /api/bookings/:id/cancel
 */
const cancelBooking = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;
  const isAdmin = req.user.isAdmin;

  const whereClause = { id };
  if (!isAdmin) {
    whereClause.userId = userId;
  }

  const booking = await Booking.findOne({ where: whereClause });
  if (!booking) {
    return res.status(404).json({
      status: 'error',
      message: 'Booking not found'
    });
  }

  // Check if booking can be cancelled
  if (!['pending', 'confirmed'].includes(booking.status)) {
    return res.status(400).json({
      status: 'error',
      message: 'Booking cannot be cancelled in current status'
    });
  }

  // Check cancellation policy (24 hours before check-in)
  const checkInDate = new Date(booking.checkIn);
  const now = new Date();
  const hoursUntilCheckIn = (checkInDate - now) / (1000 * 60 * 60);

  if (hoursUntilCheckIn < 24 && !isAdmin) {
    return res.status(400).json({
      status: 'error',
      message: 'Booking can only be cancelled 24 hours before check-in'
    });
  }

  booking.status = 'cancelled';
  await booking.save();

  res.status(200).json({
    status: 'success',
    message: 'Booking cancelled successfully',
    data: {
      booking
    }
  });
});

/**
 * Get booking statistics (Admin only)
 * GET /api/bookings/stats
 */
const getBookingStats = asyncHandler(async (req, res) => {
  const { startDate, endDate } = req.query;

  const whereClause = {};
  if (startDate && endDate) {
    whereClause.createdAt = {
      [Op.between]: [new Date(startDate), new Date(endDate)]
    };
  }

  const stats = await Booking.findAll({
    attributes: [
      'status',
      [Booking.sequelize.fn('COUNT', Booking.sequelize.col('status')), 'count'],
      [Booking.sequelize.fn('SUM', Booking.sequelize.col('totalAmount')), 'totalRevenue']
    ],
    where: whereClause,
    group: ['status']
  });

  const totalBookings = await Booking.count({ where: whereClause });
  const totalRevenue = await Booking.sum('totalAmount', { where: whereClause });

  res.status(200).json({
    status: 'success',
    data: {
      stats,
      summary: {
        totalBookings,
        totalRevenue: totalRevenue || 0
      }
    }
  });
});

module.exports = {
  createBooking,
  getMyBookings,
  getAllBookings,
  getBookingById,
  updateBookingStatus,
  cancelBooking,
  getBookingStats
};
