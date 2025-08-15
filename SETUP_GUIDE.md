# 🚀 College Canteen Mobile App - Setup Guide

This guide will help you set up and run the College Canteen mobile app on your local machine.

## 📋 Prerequisites

Before you begin, make sure you have the following installed:

- **Node.js** (v16 or higher) - [Download here](https://nodejs.org/)
- **npm** (comes with Node.js)
- **Git** - [Download here](https://git-scm.com/)
- **MongoDB** (local installation or MongoDB Atlas account)

## 🗄️ Database Setup

### Option 1: MongoDB Atlas (Recommended - Free Tier)

1. Go to [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a free account
3. Create a new cluster (free tier: M0)
4. Set up database access (username/password)
5. Set up network access (allow from anywhere: 0.0.0.0/0)
6. Get your connection string

### Option 2: Local MongoDB

1. Install MongoDB Community Server
2. Start MongoDB service
3. Create database: `college-canteen`

## 🛠️ Installation Steps

### 1. Clone the Repository

```bash
git clone <your-repository-url>
cd college-canteen-app
```

### 2. Install Dependencies

```bash
# Install backend dependencies
npm install

# Install frontend dependencies
cd client
npm install

# Install mobile app dependencies (if using React Native)
cd ../mobile
npm install

# Go back to root
cd ..
```

### 3. Environment Configuration

```bash
# Copy environment file
cp env.example .env

# Edit .env file with your configuration
nano .env  # or use your preferred editor
```

**Required Environment Variables:**

```env
# Server
NODE_ENV=development
PORT=5000

# Database
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/college-canteen

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# Client
REACT_APP_API_URL=http://localhost:5000/api
```

### 4. Database Setup

```bash
# Start MongoDB (if using local installation)
mongod

# Or use MongoDB Atlas connection string in .env file
```

### 5. Start the Application

#### Terminal 1 - Backend Server
```bash
# From root directory
npm run dev
```

#### Terminal 2 - Frontend (Mobile App)
```bash
# From root directory
npm run client
```

#### Terminal 3 - Mobile App (if using React Native)
```bash
# From root directory
npm run mobile
```

## 🌐 Access URLs

- **Backend API**: http://localhost:5000
- **Mobile App**: http://localhost:3000
- **API Health Check**: http://localhost:5000/api/health

## 📱 Mobile App Features

### Progressive Web App (PWA)
- Install on home screen
- Offline functionality
- Push notifications
- Mobile-first design

### Key Features
- **Home**: Dashboard with categories and featured items
- **Menu**: Browse all food items by category
- **Cart**: Add/remove items, customize orders
- **Orders**: Track order status and history
- **Profile**: User settings and preferences

## 🎨 Theme & Design

The app uses a modern purple-white theme:
- **Primary Color**: #3B38A0 (Deep Purple)
- **Secondary Color**: #6366F1 (Indigo)
- **Accent Color**: #8B5CF6 (Violet)
- **Background**: #FFFFFF (Pure White)

## 🔧 Development Commands

```bash
# Install all dependencies
npm run install-all

# Start backend in development mode
npm run dev

# Start frontend
npm run client

# Build frontend for production
npm run build

# Run tests
npm test

# Lint code
npm run lint
```

## 📁 Project Structure

```
college-canteen-app/
├── server/                 # Backend API
│   ├── models/            # Database models
│   ├── routes/            # API routes
│   ├── middleware/        # Custom middleware
│   └── index.js           # Server entry point
├── client/                # React mobile app
│   ├── src/
│   │   ├── components/    # Reusable components
│   │   ├── pages/         # Page components
│   │   ├── contexts/      # React contexts
│   │   ├── hooks/         # Custom hooks
│   │   └── utils/         # Utility functions
│   ├── public/            # Static assets
│   └── package.json
├── shared/                # Shared utilities
├── docs/                  # Documentation
└── README.md
```

## 🚀 Deployment Options

### Backend Deployment

#### Option 1: Railway (Recommended)
1. Connect your GitHub repository
2. Set environment variables
3. Deploy automatically

#### Option 2: Heroku
1. Create Heroku app
2. Connect repository
3. Set environment variables
4. Deploy

#### Option 3: Vercel
1. Import repository
2. Configure build settings
3. Deploy

### Frontend Deployment

#### Option 1: Vercel (Recommended)
```bash
cd client
npm run build
# Deploy to Vercel
```

#### Option 2: Netlify
```bash
cd client
npm run build
# Deploy to Netlify
```

## 🔒 Security Features

- JWT authentication
- Role-based access control
- Input validation
- Rate limiting
- HTTPS enforcement
- CORS protection

## 📊 Database Models

### User
- Authentication details
- Role (student, staff, admin)
- Preferences and settings

### MenuItem
- Food item information
- Pricing and availability
- Nutritional information
- Allergen warnings

### Order
- Order details and status
- Payment information
- Delivery/pickup details

## 🧪 Testing

```bash
# Run backend tests
cd server
npm test

# Run frontend tests
cd client
npm test

# Run all tests
npm run test:all
```

## 📝 API Documentation

### Authentication Endpoints
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get user profile

### Menu Endpoints
- `GET /api/menu` - Get all menu items
- `GET /api/menu/:id` - Get specific menu item
- `POST /api/menu` - Create menu item (admin only)

### Order Endpoints
- `POST /api/orders` - Create new order
- `GET /api/orders` - Get user orders
- `PUT /api/orders/:id` - Update order status

## 🐛 Troubleshooting

### Common Issues

#### 1. MongoDB Connection Error
```bash
# Check if MongoDB is running
mongod --version

# Check connection string in .env
# Ensure network access is configured (for Atlas)
```

#### 2. Port Already in Use
```bash
# Kill process using port 5000
lsof -ti:5000 | xargs kill -9

# Or change port in .env
PORT=5001
```

#### 3. Dependencies Installation Issues
```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

#### 4. Build Errors
```bash
# Check Node.js version
node --version

# Ensure all dependencies are installed
npm run install-all
```

## 📱 PWA Installation

### Chrome/Edge
1. Open the app in browser
2. Click "Install" button in address bar
3. Or use menu → "Install College Canteen"

### Safari (iOS)
1. Open the app in Safari
2. Tap share button
3. Select "Add to Home Screen"

### Android Chrome
1. Open the app in Chrome
2. Tap menu → "Add to Home screen"
3. Follow prompts

## 🔄 Updates & Maintenance

### Regular Updates
```bash
# Update dependencies
npm update

# Check for security vulnerabilities
npm audit

# Fix vulnerabilities
npm audit fix
```

### Database Backups
```bash
# MongoDB backup
mongodump --db college-canteen --out ./backups

# Restore backup
mongorestore --db college-canteen ./backups/college-canteen
```

## 📞 Support

If you encounter any issues:

1. Check the troubleshooting section above
2. Review error logs in console
3. Check MongoDB connection
4. Verify environment variables
5. Create an issue in the repository

## 🎯 Next Steps

After successful setup:

1. **Customize the app**:
   - Update branding and colors
   - Add your college logo
   - Customize menu categories

2. **Add features**:
   - Payment integration
   - Push notifications
   - Analytics dashboard

3. **Deploy to production**:
   - Set up production database
   - Configure domain and SSL
   - Set up monitoring

4. **User management**:
   - Create admin accounts
   - Add initial menu items
   - Configure user roles

---

**Happy coding! 🎉**

Your College Canteen mobile app is now ready to serve delicious food to students and staff!
