const { Op } = require('sequelize');

/**
 * Calculate number of nights between two dates
 * @param {String} checkIn - Check-in date (YYYY-MM-DD)
 * @param {String} checkOut - Check-out date (YYYY-MM-DD)
 * @returns {Number} Number of nights
 */
const calculateNights = (checkIn, checkOut) => {
  const startDate = new Date(checkIn);
  const endDate = new Date(checkOut);
  const timeDiff = endDate.getTime() - startDate.getTime();
  return Math.ceil(timeDiff / (1000 * 3600 * 24));
};

/**
 * Check if room is available for given dates
 * @param {String} roomId - Room ID
 * @param {String} checkIn - Check-in date
 * @param {String} checkOut - Check-out date
 * @param {String} excludeBookingId - Booking ID to exclude from check
 * @returns {Boolean} True if available
 */
const checkRoomAvailability = async (roomId, checkIn, checkOut, excludeBookingId = null) => {
  const { Booking } = require('../models');
  
  const whereClause = {
    roomId,
    status: {
      [Op.in]: ['confirmed', 'checked-in']
    },
    [Op.or]: [
      {
        checkIn: {
          [Op.between]: [checkIn, checkOut]
        }
      },
      {
        checkOut: {
          [Op.between]: [checkIn, checkOut]
        }
      },
      {
        [Op.and]: [
          {
            checkIn: {
              [Op.lte]: checkIn
            }
          },
          {
            checkOut: {
              [Op.gte]: checkOut
            }
          }
        ]
      }
    ]
  };

  if (excludeBookingId) {
    whereClause.id = {
      [Op.ne]: excludeBookingId
    };
  }

  const conflictingBookings = await Booking.count({
    where: whereClause
  });

  return conflictingBookings === 0;
};

/**
 * Calculate total booking amount
 * @param {Number} roomPrice - Room price per night
 * @param {String} checkIn - Check-in date
 * @param {String} checkOut - Check-out date
 * @param {Number} taxRate - Tax rate (default 18% GST)
 * @returns {Object} Booking amount breakdown
 */
const calculateBookingAmount = (roomPrice, checkIn, checkOut, taxRate = 0.18) => {
  const nights = calculateNights(checkIn, checkOut);
  const subtotal = roomPrice * nights;
  const tax = subtotal * taxRate;
  const total = subtotal + tax;

  return {
    nights,
    roomPrice: parseFloat(roomPrice),
    subtotal: parseFloat(subtotal.toFixed(2)),
    tax: parseFloat(tax.toFixed(2)),
    total: parseFloat(total.toFixed(2))
  };
};

/**
 * Format date to YYYY-MM-DD
 * @param {Date|String} date - Date to format
 * @returns {String} Formatted date
 */
const formatDate = (date) => {
  const d = new Date(date);
  return d.toISOString().split('T')[0];
};

/**
 * Validate date range
 * @param {String} checkIn - Check-in date
 * @param {String} checkOut - Check-out date
 * @returns {Object} Validation result
 */
const validateDateRange = (checkIn, checkOut) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const checkInDate = new Date(checkIn);
  const checkOutDate = new Date(checkOut);

  if (checkInDate < today) {
    return {
      isValid: false,
      message: 'Check-in date cannot be in the past'
    };
  }

  if (checkOutDate <= checkInDate) {
    return {
      isValid: false,
      message: 'Check-out date must be after check-in date'
    };
  }

  const maxAdvanceBooking = new Date();
  maxAdvanceBooking.setFullYear(maxAdvanceBooking.getFullYear() + 1);

  if (checkInDate > maxAdvanceBooking) {
    return {
      isValid: false,
      message: 'Cannot book more than 1 year in advance'
    };
  }

  return {
    isValid: true,
    message: 'Valid date range'
  };
};

module.exports = {
  calculateNights,
  checkRoomAvailability,
  calculateBookingAmount,
  formatDate,
  validateDateRange
};
