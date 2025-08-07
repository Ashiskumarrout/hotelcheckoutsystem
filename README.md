# Hotel Management System API

A comprehensive backend API for a hotel management system built with Node.js, Express, MySQL, and RazorPay integration. This API provides complete functionality for user authentication, room management, booking system, and payment processing.

## 🚀 Features

### Authentication & Authorization
- User registration and login with JWT tokens
- Password hashing with bcryptjs
- Role-based access control (Admin/User)
- Profile management and password change
- Rate limiting for security

### Room Management
- Complete CRUD operations for rooms
- Room filtering and pagination
- Room availability checking
- Multiple room types (single, double, suite, deluxe, presidential)
- Image and amenity management

### Booking System
- Create, view, and manage bookings
- Real-time room availability checking
- Booking status management (pending, confirmed, checked-in, checked-out, cancelled)
- Date validation and conflict prevention
- Booking history and statistics

### Payment Processing
- RazorPay integration for secure payments
- Payment order creation and verification
- Payment history and status tracking
- Simulated payment system for testing
- Refund and failure handling

## 🛠️ Tech Stack

- **Backend**: Node.js, Express.js
- **Database**: MySQL with Sequelize ORM
- **Authentication**: JWT (JSON Web Tokens)
- **Payment Gateway**: RazorPay
- **Validation**: express-validator
- **Security**: Helmet, CORS, bcryptjs
- **Logging**: Morgan
- **Environment**: dotenv

## 📋 Prerequisites

Before running this application, make sure you have the following installed:

- Node.js (v14 or higher)
- MySQL (v5.7 or higher)
- npm or yarn
- RazorPay account (for payment integration)

## ⚙️ Installation & Setup

### 1. Clone the repository
```bash
git clone <repository-url>
cd hotel-management-api
```

### 2. Install dependencies
```bash
npm install
```

### 3. Environment Setup
Create a `.env` file in the root directory and configure the following variables:

```env
# Server Configuration
PORT=3000
NODE_ENV=development

# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=hotel_management
DB_USER=your_db_user
DB_PASSWORD=your_db_password

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here_make_it_very_long_and_random
JWT_EXPIRE=24h

# RazorPay Configuration
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret

# Admin Configuration
ADMIN_EMAIL=admin@hotel.com
ADMIN_PASSWORD=admin123
```

### 4. Database Setup
```bash
# Create MySQL database
mysql -u root -p
CREATE DATABASE hotel_management;
exit

# The application will automatically sync the database schema on startup
```

### 5. Start the server
```bash
# Development mode with auto-reload
npm run dev

# Production mode
npm start
```

The API will be available at `http://localhost:3000`

## 📚 API Documentation

### Base URL
```
http://localhost:3000/api
```

### Authentication Endpoints

#### Register User
- **POST** `/auth/register`
- **Body**:
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "Password123",
  "phone": "+1234567890"
}
```

#### Login User
- **POST** `/auth/login`
- **Body**:
```json
{
  "email": "john@example.com",
  "password": "Password123"
}
```

#### Get Profile
- **GET** `/auth/profile`
- **Headers**: `Authorization: Bearer <token>`

#### Update Profile
- **PUT** `/auth/profile`
- **Headers**: `Authorization: Bearer <token>`
- **Body**:
```json
{
  "name": "John Updated",
  "phone": "+1987654321"
}
```

### Room Endpoints

#### Get All Rooms
- **GET** `/rooms?page=1&limit=10&type=single&isAvailable=true`
- **Query Parameters**:
  - `page` (optional): Page number for pagination
  - `limit` (optional): Items per page (max 50)
  - `type` (optional): Room type filter
  - `minPrice` (optional): Minimum price filter
  - `maxPrice` (optional): Maximum price filter
  - `isAvailable` (optional): Availability filter
  - `capacity` (optional): Minimum capacity filter

#### Get Room by ID
- **GET** `/rooms/:id`

#### Create Room (Admin only)
- **POST** `/rooms`
- **Headers**: `Authorization: Bearer <admin_token>`
- **Body**:
```json
{
  "number": "101",
  "type": "single",
  "price": 1500.00,
  "capacity": 2,
  "amenities": ["WiFi", "AC", "TV"],
  "description": "Comfortable single room",
  "floor": 1,
  "size": 250
}
```

#### Update Room (Admin only)
- **PUT** `/rooms/:id`
- **Headers**: `Authorization: Bearer <admin_token>`

#### Delete Room (Admin only)
- **DELETE** `/rooms/:id`
- **Headers**: `Authorization: Bearer <admin_token>`

### Booking Endpoints

#### Create Booking
- **POST** `/bookings`
- **Headers**: `Authorization: Bearer <token>`
- **Body**:
```json
{
  "roomId": "room-uuid",
  "checkIn": "2024-12-25",
  "checkOut": "2024-12-27",
  "guests": 2,
  "specialRequests": "Early check-in if possible"
}
```

#### Get My Bookings
- **GET** `/bookings/my-bookings?page=1&limit=10&status=confirmed`
- **Headers**: `Authorization: Bearer <token>`

#### Get All Bookings (Admin only)
- **GET** `/bookings`
- **Headers**: `Authorization: Bearer <admin_token>`

#### Get Booking by ID
- **GET** `/bookings/:id`
- **Headers**: `Authorization: Bearer <token>`

#### Cancel Booking
- **PUT** `/bookings/:id/cancel`
- **Headers**: `Authorization: Bearer <token>`

### Payment Endpoints

#### Create Payment Order
- **POST** `/payments/create-order`
- **Headers**: `Authorization: Bearer <token>`
- **Body**:
```json
{
  "bookingId": "booking-uuid"
}
```

#### Verify Payment
- **POST** `/payments/verify`
- **Headers**: `Authorization: Bearer <token>`
- **Body**:
```json
{
  "razorpay_order_id": "order_id",
  "razorpay_payment_id": "payment_id",
  "razorpay_signature": "signature",
  "paymentId": "payment-uuid"
}
```

#### Simulate Payment (Testing)
- **POST** `/payments/simulate`
- **Headers**: `Authorization: Bearer <token>`
- **Body**:
```json
{
  "bookingId": "booking-uuid",
  "cardNumber": "4111111111111111"
}
```

#### Get Payment History
- **GET** `/payments/my-payments`
- **Headers**: `Authorization: Bearer <token>`

## 🔒 Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcryptjs for secure password storage
- **Rate Limiting**: Protection against brute force attacks
- **Input Validation**: Comprehensive validation using express-validator
- **CORS**: Cross-Origin Resource Sharing configuration
- **Helmet**: Security headers middleware
- **SQL Injection Protection**: Sequelize ORM with parameterized queries

## 📊 Database Schema

### Users Table
- `id` (UUID, Primary Key)
- `name` (String, Required)
- `email` (String, Unique, Required)
- `password` (String, Hashed, Required)
- `phone` (String, Optional)
- `isAdmin` (Boolean, Default: false)
- `isActive` (Boolean, Default: true)
- `createdAt`, `updatedAt` (Timestamps)

### Rooms Table
- `id` (UUID, Primary Key)
- `number` (String, Unique, Required)
- `type` (Enum: single, double, suite, deluxe, presidential)
- `price` (Decimal, Required)
- `capacity` (Integer, Required)
- `amenities` (JSON Array)
- `description` (Text)
- `images` (JSON Array)
- `isAvailable` (Boolean, Default: true)
- `floor` (Integer)
- `size` (Integer)
- `createdAt`, `updatedAt` (Timestamps)

### Bookings Table
- `id` (UUID, Primary Key)
- `userId` (UUID, Foreign Key)
- `roomId` (UUID, Foreign Key)
- `checkIn` (Date, Required)
- `checkOut` (Date, Required)
- `guests` (Integer, Required)
- `totalAmount` (Decimal, Required)
- `status` (Enum: pending, confirmed, checked-in, checked-out, cancelled)
- `specialRequests` (Text)
- `paymentStatus` (Enum: pending, paid, failed, refunded)
- `bookingReference` (String, Unique)
- `createdAt`, `updatedAt` (Timestamps)

### Payments Table
- `id` (UUID, Primary Key)
- `userId` (UUID, Foreign Key)
- `bookingId` (UUID, Foreign Key)
- `amount` (Decimal, Required)
- `currency` (String, Default: INR)
- `paymentMethod` (Enum: razorpay, card, upi, netbanking, wallet)
- `status` (Enum: pending, processing, completed, failed, cancelled, refunded)
- `transactionId` (String, Unique)
- `razorpayOrderId` (String)
- `razorpayPaymentId` (String)
- `razorpaySignature` (String)
- `paymentGatewayResponse` (JSON)
- `failureReason` (Text)
- `createdAt`, `updatedAt` (Timestamps)

## 🧪 Testing

### Using Postman
1. Import the API endpoints into Postman
2. Set up environment variables for base URL and tokens
3. Test each endpoint with sample data

### Test Data
The application includes sample data creation on startup for development:
- Admin user: `admin@hotel.com` / `admin123`
- Sample rooms in different categories
- Test booking scenarios

## 🚀 Deployment

### Environment Setup
1. Set `NODE_ENV=production`
2. Configure production database
3. Set secure JWT secret
4. Configure RazorPay production keys

### Database Migration
For production, use proper database migrations:
```bash
npm run db:migrate
```

## 📝 Error Handling

The API includes comprehensive error handling:
- **400**: Bad Request (validation errors)
- **401**: Unauthorized (authentication required)
- **403**: Forbidden (insufficient permissions)
- **404**: Not Found (resource not found)
- **409**: Conflict (resource already exists)
- **429**: Too Many Requests (rate limiting)
- **500**: Internal Server Error

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📄 License

This project is licensed under the MIT License.

## 📞 Support

For support and questions, please create an issue in the repository or contact the development team.

---

Built with ❤️ using Node.js and modern web technologies.
