const { sequelize } = require('../config/database');
const User = require('./User');
const Room = require('./Room');
const Booking = require('./Booking');
const Payment = require('./Payment');

// Define associations
// User associations
User.hasMany(Booking, { foreignKey: 'userId', as: 'bookings' });
User.hasMany(Payment, { foreignKey: 'userId', as: 'payments' });

// Room associations
Room.hasMany(Booking, { foreignKey: 'roomId', as: 'bookings' });

// Booking associations
Booking.belongsTo(User, { foreignKey: 'userId', as: 'user' });
Booking.belongsTo(Room, { foreignKey: 'roomId', as: 'room' });
Booking.hasMany(Payment, { foreignKey: 'bookingId', as: 'payments' });

// Payment associations
Payment.belongsTo(User, { foreignKey: 'userId', as: 'user' });
Payment.belongsTo(Booking, { foreignKey: 'bookingId', as: 'booking' });

// Export all models and sequelize instance
module.exports = {
  sequelize,
  User,
  Room,
  Booking,
  Payment
};
