const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
require('dotenv').config();

const authRoutes = require('./src/routes/auth');
const roomRoutes = require('./src/routes/rooms');
const bookingRoutes = require('./src/routes/bookings');
const paymentRoutes = require('./src/routes/payments');
const { sequelize } = require('./src/config/database');
const seedDatabase = require('./src/seeders/seedData');

const app = express();
const PORT = process.env.PORT || 3000;

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      scriptSrcAttr: ["'unsafe-inline'"], // Allow inline event handlers
      imgSrc: ["'self'", "data:", "https:", "blob:"],
      connectSrc: ["'self'"],
      fontSrc: ["'self'"],
      objectSrc: ["'none'"],
      mediaSrc: ["'self'"],
      frameSrc: ["'none'"],
    },
  },
}));
app.use(cors());

// Logging middleware
app.use(morgan('combined'));

// Body parsing middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files from public directory
app.use(express.static('public'));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/rooms', roomRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/payments', paymentRoutes);

// Health check endpoint
app.get('/api/health', async (req, res) => {
  try {
    // Check database connection
    let dbStatus = 'disconnected';
    let dbMessage = 'MySQL database not connected';
    
    try {
      await sequelize.authenticate();
      dbStatus = 'connected';
      dbMessage = 'MySQL database connection is healthy';
    } catch (error) {
      dbMessage = `MySQL database connection failed: ${error.message}`;
    }
    
    res.status(200).json({ 
      status: 'success',
      message: 'Hotel Management API is running',
      timestamp: new Date().toISOString(),
      version: '1.0.0',
      environment: process.env.NODE_ENV || 'development',
      database: {
        status: dbStatus,
        message: dbMessage
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Health check failed',
      error: error.message
    });
  }
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    status: 'error',
    message: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    status: 'error',
    message: 'Route not found'
  });
});

// Database connection and server start
const startServer = async () => {
  try {
    // Test database connection
    const isDbConnected = await sequelize.authenticate()
      .then(() => true)
      .catch(() => false);
    
    if (isDbConnected) {
      console.log('✅ MySQL database connection established successfully.');
      
      // Sync database (in production, use migrations instead)
      if (process.env.NODE_ENV !== 'production') {
        await sequelize.sync({ alter: true });
        console.log('✅ Database synchronized successfully.');
        
        // Seed database with initial data
        await seedDatabase();
      }
    } else {
      console.warn('⚠️  Starting server without database connection.');
      console.warn('📋 Database features will not be available until connection is established.');
      console.warn('🔧 Please check your MySQL installation and configuration.');
    }
    
    app.listen(PORT, () => {
      console.log(`🚀 Hotel Management API server running on port ${PORT}`);
      console.log(`📚 API Health Check: http://localhost:${PORT}/api/health`);
      
      if (!isDbConnected) {
        console.log('');
        console.log('📋 Setup Instructions:');
        console.log('1. Install and start MySQL');
        console.log('2. Create database: CREATE DATABASE hotel_management;');
        console.log('3. Update .env file with correct database credentials');
        console.log('4. Restart the server');
      }
    });
  } catch (error) {
    console.error('Unable to start server:', error);
    process.exit(1);
  }
};

startServer();

module.exports = app;
