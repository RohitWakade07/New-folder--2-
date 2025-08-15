# 🍽️ College Canteen Management System

A modern, mobile-first college canteen management system with an admin panel, featuring a beautiful purple-white theme (#3B38A0).

## ✨ Features

### 🧑‍💼 Admin Panel
- **Dashboard**: Real-time analytics and overview
- **Menu Management**: Add, edit, delete food items
- **Order Management**: Track and manage all orders
- **User Management**: Manage students and staff accounts
- **Inventory Control**: Track stock and ingredients
- **Sales Reports**: Detailed analytics and insights

### 📱 Mobile App (Students/Staff)
- **Browse Menu**: View available food items with photos
- **Place Orders**: Easy ordering with customization options
- **Order Tracking**: Real-time order status updates
- **Payment Integration**: Multiple payment methods
- **Order History**: View past orders and receipts
- **Push Notifications**: Order updates and promotions

## 🏗️ Architecture

```
college-canteen-app/
├── server/          # Backend API (Node.js + Express)
├── client/          # Admin Panel (React)
├── mobile/          # Mobile App (React Native)
├── shared/          # Shared components and utilities
└── docs/            # Documentation
```

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- MongoDB Atlas account (free tier)
- React Native development environment

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd college-canteen-app
   ```

2. **Install dependencies**
   ```bash
   npm run install-all
   ```

3. **Environment Setup**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

4. **Start the application**
   ```bash
   # Start backend
   npm run dev
   
   # Start admin panel (in new terminal)
   npm run client
   
   # Start mobile app (in new terminal)
   npm run mobile
   ```

## 🎨 Theme & Design

The application uses a modern purple-white theme:
- **Primary Color**: #3B38A0 (Deep Purple)
- **Secondary Color**: #6366F1 (Indigo)
- **Accent Color**: #8B5CF6 (Violet)
- **Background**: #FFFFFF (Pure White)
- **Text**: #1F2937 (Dark Gray)

## 🗄️ Database Options (Free)

### Option 1: MongoDB Atlas (Recommended)
- Free tier: 512MB storage
- Easy setup and scaling
- Perfect for development and small production

### Option 2: Supabase
- Free tier: 500MB database
- Built-in authentication
- Real-time subscriptions

### Option 3: Railway
- Free tier available
- Easy deployment
- PostgreSQL support

## 📱 Mobile App Features

- **Cross-platform**: iOS and Android
- **Offline Support**: Basic functionality without internet
- **Push Notifications**: Order updates and promotions
- **Biometric Authentication**: Fingerprint/Face ID support
- **Dark Mode**: Automatic theme switching

## 🔒 Security Features

- JWT authentication
- Role-based access control
- Input validation and sanitization
- Rate limiting
- HTTPS enforcement
- Data encryption

## 🚀 Deployment

### Backend (Railway/Heroku)
```bash
npm run build
# Deploy to your preferred platform
```

### Admin Panel (Vercel/Netlify)
```bash
cd client
npm run build
# Deploy to your preferred platform
```

### Mobile App
- Build APK/IPA files
- Publish to App Store/Play Store

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Contact: your-email@example.com

## 🙏 Acknowledgments

- React Native community
- Express.js framework
- MongoDB Atlas for free database
- All contributors and supporters

---

**Made with ❤️ for better college canteen management**
