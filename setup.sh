#!/bin/bash

echo "🚀 NOVA Agency Setup Script"
echo "============================"

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    exit 1
fi

echo "✅ Node.js found: $(node -v)"

# Setup Backend
echo ""
echo "📦 Setting up Backend..."
cd backend
npm install
if [ $? -eq 0 ]; then
    echo "✅ Backend dependencies installed"
else
    echo "❌ Failed to install backend dependencies"
    exit 1
fi

# Initialize Database
echo ""
echo "🗄️  Initializing Database..."
npm run init-db
if [ $? -eq 0 ]; then
    echo "✅ Database initialized"
else
    echo "⚠️  Database initialization may have failed. Please check XAMPP is running."
fi

cd ..

# Setup Frontend
echo ""
echo "🎨 Setting up Frontend..."
cd frontend
npm install
if [ $? -eq 0 ]; then
    echo "✅ Frontend dependencies installed"
else
    echo "❌ Failed to install frontend dependencies"
    exit 1
fi

cd ..

echo ""
echo "✨ Setup Complete!"
echo ""
echo "To start the application:"
echo "1. Make sure XAMPP MySQL is running"
echo "2. Start Backend: cd backend && npm start"
echo "3. Start Frontend: cd frontend && npm start"
echo ""
echo "Default Admin Login:"
echo "Email: admin@nova.com"
echo "Password: admin123"
echo ""
