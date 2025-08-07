@echo off
REM Hotel Management API Setup Script for Windows

echo 🏨 Setting up Hotel Management API...

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed. Please install Node.js v14 or higher.
    pause
    exit /b 1
)

echo ✅ Node.js is installed.

REM Install dependencies
echo 📦 Installing dependencies...
npm install

REM Copy environment file
if not exist .env (
    echo 📝 Creating environment file...
    copy .env.example .env
    echo ⚠️  Please update the .env file with your database and RazorPay credentials.
) else (
    echo ✅ Environment file already exists.
)

echo 🎉 Setup complete!
echo.
echo 📋 Next steps:
echo 1. Update your .env file with correct database credentials
echo 2. Set up your RazorPay account and add keys to .env
echo 3. Run 'npm run dev' to start the development server
echo 4. Visit http://localhost:3000/api/health to verify the API is running
echo.
echo 📚 Documentation: Check README.md for detailed API documentation
echo 🧪 Testing: Import Hotel_Management_API.postman_collection.json into Postman
pause
