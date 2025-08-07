# Setup Guide for Hotel Management API

## Prerequisites Installation

### 1. Install Node.js
Download and install Node.js (version 14 or higher) from [nodejs.org](https://nodejs.org/)

### 2. Install PostgreSQL

#### Windows:
1. Download PostgreSQL from [postgresql.org](https://www.postgresql.org/download/windows/)
2. Run the installer and follow the setup wizard
3. Remember the password you set for the `postgres` user
4. Add PostgreSQL to your PATH (usually done automatically)

#### macOS:
```bash
# Using Homebrew
brew install postgresql
brew services start postgresql
```

#### Linux (Ubuntu/Debian):
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

### 3. Set up PostgreSQL Database

#### Create Database User and Database:
```bash
# Connect to PostgreSQL as postgres user
psql -U postgres

# Create a new database
CREATE DATABASE hotel_management;

# Create a new user (optional)
CREATE USER hotel_admin WITH ENCRYPTED PASSWORD 'your_password';

# Grant privileges
GRANT ALL PRIVILEGES ON DATABASE hotel_management TO hotel_admin;

# Exit PostgreSQL
\q
```

## Project Setup

### 1. Clone and Install Dependencies
```bash
# Navigate to project directory
cd "sipra project"

# Install dependencies
npm install
```

### 2. Environment Configuration
Copy the example environment file and update it:

#### Windows:
```cmd
copy .env.example .env
```

#### macOS/Linux:
```bash
cp .env.example .env
```

### 3. Update .env File
Open `.env` file and update the following variables:

```env
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=hotel_management
DB_USER=postgres
DB_PASSWORD=your_postgresql_password

# JWT Configuration
JWT_SECRET=your_very_long_and_random_secret_key_here

# RazorPay Configuration (optional for testing)
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_secret
```

### 4. Start the Server
```bash
# Development mode with auto-reload
npm run dev

# Or production mode
npm start
```

## Verification

### 1. Check API Health
Open your browser and visit: `http://localhost:3000/api/health`

You should see a response like:
```json
{
  "status": "success",
  "message": "Hotel Management API is running",
  "timestamp": "2024-08-07T...",
  "version": "1.0.0",
  "environment": "development",
  "database": {
    "status": "connected",
    "message": "Database connection is healthy"
  }
}
```

### 2. Test API Endpoints
Import the Postman collection (`Hotel_Management_API.postman_collection.json`) and test the endpoints.

## Troubleshooting

### Database Connection Issues

#### Error: "connect ECONNREFUSED"
- **Cause**: PostgreSQL is not running
- **Solution**: Start PostgreSQL service
  - Windows: Check services or restart PostgreSQL service
  - macOS: `brew services start postgresql`
  - Linux: `sudo systemctl start postgresql`

#### Error: "password authentication failed"
- **Cause**: Incorrect database credentials
- **Solution**: Update `.env` file with correct credentials

#### Error: "database does not exist"
- **Cause**: Database not created
- **Solution**: Create the database manually:
  ```bash
  psql -U postgres -c "CREATE DATABASE hotel_management;"
  ```

### Common Issues

#### Port Already in Use
If port 3000 is already in use, update the `PORT` variable in `.env`:
```env
PORT=3001
```

#### Missing Dependencies
If you see module not found errors:
```bash
npm install
```

#### RazorPay Integration
For testing payments without RazorPay:
1. Use the simulate payment endpoint: `POST /api/payments/simulate`
2. RazorPay keys are optional for basic functionality

## Default Admin Account

Once the server starts successfully, you can log in with:
- **Email**: `admin@hotel.com`
- **Password**: `admin123`

## Next Steps

1. **Test Authentication**: Register a new user or login with admin account
2. **Explore Rooms**: View available rooms and create new ones (admin)
3. **Make Bookings**: Create bookings for available rooms
4. **Process Payments**: Test payment simulation or integrate RazorPay

## API Documentation

Full API documentation is available in the `README.md` file with detailed endpoint descriptions and examples.

## Support

If you encounter any issues:
1. Check the console output for error messages
2. Verify all prerequisites are installed correctly
3. Ensure PostgreSQL is running and accessible
4. Check the `.env` file configuration
5. Review the API health endpoint for status information
