# 🏨 Hotel Management System API Documentation

## Base URL
```
http://localhost:3001
```

## 📋 API Endpoints Overview

### 🔐 Authentication Routes (`/api/auth`)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/auth/register` | Register a new user | ❌ |
| POST | `/api/auth/login` | User login | ❌ |
| GET | `/api/auth/profile` | Get user profile | ✅ |
| PUT | `/api/auth/profile` | Update user profile | ✅ |
| PUT | `/api/auth/change-password` | Change user password | ✅ |

### 🏠 Room Management Routes (`/api/rooms`)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/rooms` | Get all rooms (with filters) | ❌ |
| GET | `/api/rooms/types` | Get available room types | ❌ |
| GET | `/api/rooms/:id` | Get room by ID | ❌ |
| POST | `/api/rooms` | Create new room | ✅ (Admin) |
| PUT | `/api/rooms/:id` | Update room | ✅ (Admin) |
| DELETE | `/api/rooms/:id` | Delete room | ✅ (Admin) |

### 📅 Booking Management Routes (`/api/bookings`)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/bookings` | Create new booking | ✅ |
| GET | `/api/bookings/my-bookings` | Get user's bookings | ✅ |
| GET | `/api/bookings/stats` | Get booking statistics | ✅ (Admin) |
| GET | `/api/bookings` | Get all bookings | ✅ (Admin) |
| GET | `/api/bookings/:id` | Get booking by ID | ✅ |
| PUT | `/api/bookings/:id/status` | Update booking status | ✅ (Admin) |
| PUT | `/api/bookings/:id/cancel` | Cancel booking | ✅ |

### 💳 Payment Routes (`/api/payments`)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/payments/create-order` | Create RazorPay order | ✅ |
| POST | `/api/payments/verify` | Verify payment | ✅ |
| POST | `/api/payments/failure` | Handle payment failure | ✅ |
| POST | `/api/payments/simulate` | Simulate payment (dev) | ✅ |
| GET | `/api/payments/my-payments` | Get user's payments | ✅ |
| GET | `/api/payments` | Get all payments | ✅ (Admin) |

### 🏥 System Health

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/health` | System health check | ❌ |

---

## 📚 Detailed API Documentation

### 🔐 Authentication APIs

#### 1. Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "Password123",
  "phone": "+1234567890"
}
```

**Response:**
```json
{
  "status": "success",
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "uuid",
      "name": "John Doe",
      "email": "john@example.com",
      "phone": "+1234567890",
      "isAdmin": false
    },
    "token": "jwt_token"
  }
}
```

#### 2. Login User
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "Password123"
}
```

**Response:**
```json
{
  "status": "success",
  "message": "Login successful",
  "data": {
    "user": {
      "id": "uuid",
      "name": "John Doe",
      "email": "john@example.com",
      "isAdmin": false
    },
    "token": "jwt_token"
  }
}
```

#### 3. Get Profile
```http
GET /api/auth/profile
Authorization: Bearer jwt_token
```

#### 4. Update Profile
```http
PUT /api/auth/profile
Authorization: Bearer jwt_token
Content-Type: application/json

{
  "name": "John Smith",
  "phone": "+1234567891"
}
```

#### 5. Change Password
```http
PUT /api/auth/change-password
Authorization: Bearer jwt_token
Content-Type: application/json

{
  "currentPassword": "Password123",
  "newPassword": "NewPassword123"
}
```

### 🏠 Room Management APIs

#### 1. Get All Rooms
```http
GET /api/rooms?type=single&available=true&minPrice=1000&maxPrice=5000&sort=price&order=asc&page=1&limit=10
```

**Query Parameters:**
- `type`: Filter by room type (single, double, suite, deluxe, presidential)
- `available`: Filter by availability (true/false)
- `minPrice`: Minimum price filter
- `maxPrice`: Maximum price filter
- `sort`: Sort by (price, type, capacity)
- `order`: Sort order (asc, desc)
- `page`: Page number for pagination
- `limit`: Number of results per page

**Response:**
```json
{
  "status": "success",
  "data": {
    "rooms": [
      {
        "id": "uuid",
        "number": "101",
        "type": "single",
        "price": 1500.00,
        "capacity": 1,
        "amenities": ["WiFi", "AC", "TV"],
        "description": "Comfortable single room",
        "images": ["url1", "url2"],
        "isAvailable": true,
        "floor": 1,
        "size": 200
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 50,
      "pages": 5
    }
  }
}
```

#### 2. Get Room Types
```http
GET /api/rooms/types
```

#### 3. Get Room by ID
```http
GET /api/rooms/:id
```

#### 4. Create Room (Admin Only)
```http
POST /api/rooms
Authorization: Bearer admin_jwt_token
Content-Type: application/json

{
  "number": "501",
  "type": "suite",
  "price": 4500.00,
  "capacity": 4,
  "amenities": ["WiFi", "AC", "TV", "Mini Bar", "Balcony"],
  "description": "Luxury suite with sea view",
  "images": ["image1.jpg", "image2.jpg"],
  "floor": 5,
  "size": 500
}
```

#### 5. Update Room (Admin Only)
```http
PUT /api/rooms/:id
Authorization: Bearer admin_jwt_token
Content-Type: application/json

{
  "price": 5000.00,
  "isAvailable": false
}
```

#### 6. Delete Room (Admin Only)
```http
DELETE /api/rooms/:id
Authorization: Bearer admin_jwt_token
```

### 📅 Booking Management APIs

#### 1. Create Booking
```http
POST /api/bookings
Authorization: Bearer jwt_token
Content-Type: application/json

{
  "roomId": "room_uuid",
  "checkIn": "2025-08-15",
  "checkOut": "2025-08-20",
  "guests": 2,
  "specialRequests": "Late check-in please"
}
```

**Response:**
```json
{
  "status": "success",
  "message": "Booking created successfully",
  "data": {
    "booking": {
      "id": "uuid",
      "bookingReference": "BK-12345678",
      "userId": "user_uuid",
      "roomId": "room_uuid",
      "checkIn": "2025-08-15",
      "checkOut": "2025-08-20",
      "guests": 2,
      "totalAmount": 12500.00,
      "status": "pending",
      "paymentStatus": "pending"
    }
  }
}
```

#### 2. Get My Bookings
```http
GET /api/bookings/my-bookings?status=confirmed&page=1&limit=10
Authorization: Bearer jwt_token
```

#### 3. Get Booking Statistics (Admin Only)
```http
GET /api/bookings/stats
Authorization: Bearer admin_jwt_token
```

#### 4. Get All Bookings (Admin Only)
```http
GET /api/bookings?status=pending&page=1&limit=10
Authorization: Bearer admin_jwt_token
```

#### 5. Get Booking by ID
```http
GET /api/bookings/:id
Authorization: Bearer jwt_token
```

#### 6. Update Booking Status (Admin Only)
```http
PUT /api/bookings/:id/status
Authorization: Bearer admin_jwt_token
Content-Type: application/json

{
  "status": "confirmed"
}
```

#### 7. Cancel Booking
```http
PUT /api/bookings/:id/cancel
Authorization: Bearer jwt_token
```

### 💳 Payment APIs

#### 1. Create RazorPay Order
```http
POST /api/payments/create-order
Authorization: Bearer jwt_token
Content-Type: application/json

{
  "bookingId": "booking_uuid",
  "amount": 12500.00
}
```

**Response:**
```json
{
  "status": "success",
  "data": {
    "orderId": "order_razorpay_id",
    "amount": 1250000,
    "currency": "INR",
    "key": "razorpay_key"
  }
}
```

#### 2. Verify Payment
```http
POST /api/payments/verify
Authorization: Bearer jwt_token
Content-Type: application/json

{
  "razorpay_order_id": "order_id",
  "razorpay_payment_id": "payment_id",
  "razorpay_signature": "signature",
  "bookingId": "booking_uuid"
}
```

#### 3. Handle Payment Failure
```http
POST /api/payments/failure
Authorization: Bearer jwt_token
Content-Type: application/json

{
  "bookingId": "booking_uuid",
  "error": "Payment failed due to insufficient funds"
}
```

#### 4. Simulate Payment (Development)
```http
POST /api/payments/simulate
Authorization: Bearer jwt_token
Content-Type: application/json

{
  "bookingId": "booking_uuid",
  "status": "completed"
}
```

#### 5. Get My Payments
```http
GET /api/payments/my-payments?status=completed&page=1&limit=10
Authorization: Bearer jwt_token
```

#### 6. Get All Payments (Admin Only)
```http
GET /api/payments?status=completed&page=1&limit=10
Authorization: Bearer admin_jwt_token
```

### 🏥 Health Check

#### System Health
```http
GET /api/health
```

**Response:**
```json
{
  "status": "success",
  "message": "Hotel Management API is running",
  "timestamp": "2025-08-07T10:30:00.000Z",
  "version": "1.0.0",
  "environment": "development",
  "database": {
    "status": "connected",
    "message": "MySQL database connection is healthy"
  }
}
```

---

## 🔑 Authentication

Most endpoints require JWT authentication. Include the token in the Authorization header:

```http
Authorization: Bearer your_jwt_token
```

## 🚨 Error Responses

All endpoints return standardized error responses:

```json
{
  "status": "error",
  "message": "Error description",
  "errors": [
    {
      "field": "email",
      "message": "Email is required"
    }
  ]
}
```

## 📊 Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `422` - Validation Error
- `429` - Too Many Requests
- `500` - Internal Server Error

## 🔒 Rate Limiting

- Authentication endpoints: 5 requests per 15 minutes
- Login endpoint: 3 requests per 15 minutes
- Other endpoints: Standard rate limiting applied

## 📱 Frontend Dashboard

Access the web dashboard at:
```
http://localhost:3001
```

---

## 🛠️ Sample Data

The system comes pre-loaded with:
- 1 Admin user: `admin@hotel.com`
- 8 Sample rooms (various types)
- 5 Sample users
- 5 Sample bookings

**Admin Credentials:**
- Email: `admin@hotel.com`
- Password: `Admin123`

---

*Last updated: August 7, 2025*
