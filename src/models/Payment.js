const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Payment = sequelize.define('Payment', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  bookingId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'bookings',
      key: 'id'
    }
  },
  amount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    validate: {
      min: 0,
      isDecimal: true
    }
  },
  currency: {
    type: DataTypes.STRING(3),
    defaultValue: 'INR'
  },
  paymentMethod: {
    type: DataTypes.ENUM('razorpay', 'card', 'upi', 'netbanking', 'wallet'),
    defaultValue: 'razorpay'
  },
  status: {
    type: DataTypes.ENUM('pending', 'processing', 'completed', 'failed', 'cancelled', 'refunded'),
    defaultValue: 'pending'
  },
  transactionId: {
    type: DataTypes.STRING(100),
    allowNull: true,
    unique: true
  },
  razorpayOrderId: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  razorpayPaymentId: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  razorpaySignature: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  paymentGatewayResponse: {
    type: DataTypes.JSON,
    allowNull: true
  },
  failureReason: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  refundId: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  refundAmount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true,
    validate: {
      min: 0,
      isDecimal: true
    }
  }
}, {
  tableName: 'payments',
  indexes: [
    {
      fields: ['userId']
    },
    {
      fields: ['bookingId']
    },
    {
      fields: ['status']
    },
    {
      fields: ['transactionId']
    },
    {
      fields: ['razorpayOrderId']
    }
  ]
});

module.exports = Payment;
