#!/bin/bash

# Hotel Management API Setup Script
echo "🏨 Setting up Hotel Management API..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js v14 or higher."
    exit 1
fi

# Check if PostgreSQL is installed
if ! command -v psql &> /dev/null; then
    echo "❌ PostgreSQL is not installed. Please install PostgreSQL v12 or higher."
    exit 1
fi

echo "✅ Node.js and PostgreSQL are installed."

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Copy environment file
if [ ! -f .env ]; then
    echo "📝 Creating environment file..."
    cp .env.example .env
    echo "⚠️  Please update the .env file with your database and RazorPay credentials."
else
    echo "✅ Environment file already exists."
fi

# Create database (optional)
echo "🗄️  Creating database..."
createdb hotel_management 2>/dev/null || echo "Database may already exist or you may need to create it manually."

echo "🎉 Setup complete!"
echo ""
echo "📋 Next steps:"
echo "1. Update your .env file with correct database credentials"
echo "2. Set up your RazorPay account and add keys to .env"
echo "3. Run 'npm run dev' to start the development server"
echo "4. Visit http://localhost:3000/api/health to verify the API is running"
echo ""
echo "📚 Documentation: Check README.md for detailed API documentation"
echo "🧪 Testing: Import Hotel_Management_API.postman_collection.json into Postman"
