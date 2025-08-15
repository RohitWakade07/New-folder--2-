import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Search, 
  Clock, 
  Star, 
  Heart, 
  ShoppingCart,
  TrendingUp,
  Users,
  Award
} from 'lucide-react';

// Components
import SearchBar from '../components/UI/SearchBar';
import CategoryCard from '../components/UI/CategoryCard';
import FoodCard from '../components/UI/FoodCard';
import LoadingSkeleton from '../components/UI/LoadingSkeleton';

// Hooks
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';

// Data (in real app, this would come from API)
const categories = [
  { id: 1, name: 'Breakfast', icon: '🌅', color: 'bg-orange-100', textColor: 'text-orange-700' },
  { id: 2, name: 'Lunch', icon: '🍽️', color: 'bg-green-100', textColor: 'text-green-700' },
  { id: 3, name: 'Dinner', icon: '🌙', color: 'bg-blue-100', textColor: 'text-blue-700' },
  { id: 4, name: 'Snacks', icon: '🍿', color: 'bg-yellow-100', textColor: 'text-yellow-700' },
  { id: 5, name: 'Beverages', icon: '🥤', color: 'bg-purple-100', textColor: 'text-purple-700' },
  { id: 6, name: 'Desserts', icon: '🍰', color: 'bg-pink-100', textColor: 'text-pink-700' },
];

const featuredFoods = [
  {
    id: 1,
    name: 'Chicken Biryani',
    description: 'Aromatic rice with tender chicken and spices',
    price: 12.99,
    image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400&h=300&fit=crop',
    rating: 4.8,
    reviews: 124,
    category: 'Lunch',
    isVegetarian: false,
    preparationTime: 20,
    discount: 15
  },
  {
    id: 2,
    name: 'Veggie Burger',
    description: 'Fresh vegetables with special sauce',
    price: 8.99,
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&h=300&fit=crop',
    rating: 4.6,
    reviews: 89,
    category: 'Snacks',
    isVegetarian: true,
    preparationTime: 15,
    discount: 0
  },
  {
    id: 3,
    name: 'Pasta Carbonara',
    description: 'Creamy pasta with bacon and parmesan',
    price: 11.99,
    image: 'https://images.unsplash.com/photo-1621996346565-e3dbc353d2e5?w=400&h=300&fit=crop',
    rating: 4.7,
    reviews: 156,
    category: 'Dinner',
    isVegetarian: false,
    preparationTime: 25,
    discount: 10
  }
];

const HomePage = () => {
  const { user } = useAuth();
  const { cartItems } = useCart();
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [greeting, setGreeting] = useState('');

  useEffect(() => {
    // Set greeting based on time of day
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good Morning');
    else if (hour < 17) setGreeting('Good Afternoon');
    else setGreeting('Good Evening');
  }, []);

  const handleSearch = (query) => {
    setSearchQuery(query);
    // In real app, this would trigger search
  };

  const addToCart = (food) => {
    // This would be handled by the cart context
    console.log('Adding to cart:', food);
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        duration: 0.5
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header Section */}
      <motion.div 
        className="bg-gradient-to-br from-primary-500 to-primary-600 text-white px-6 pt-8 pb-6 safe-area-top"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold font-display">
              {greeting}, {user?.name?.split(' ')[0] || 'Student'}! 👋
            </h1>
            <p className="text-primary-100 text-sm">
              What would you like to eat today?
            </p>
          </div>
          <div className="relative">
            <Link to="/cart" className="relative">
              <ShoppingCart className="w-8 h-8" />
              {cartItems.length > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {cartItems.length}
                </span>
              )}
            </Link>
          </div>
        </div>

        {/* Search Bar */}
        <SearchBar 
          placeholder="Search for food, drinks, desserts..."
          onSearch={handleSearch}
          className="w-full"
        />
      </motion.div>

      {/* Main Content */}
      <div className="px-6 -mt-4">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="space-y-6"
        >
          {/* Quick Stats */}
          <motion.div 
            variants={itemVariants}
            className="grid grid-cols-3 gap-4"
          >
            <div className="bg-white rounded-2xl p-4 text-center shadow-soft">
              <TrendingUp className="w-6 h-6 text-primary-500 mx-auto mb-2" />
              <p className="text-xs text-gray-600">Today's Orders</p>
              <p className="text-lg font-bold text-primary-600">47</p>
            </div>
            <div className="bg-white rounded-2xl p-4 text-center shadow-soft">
              <Users className="w-6 h-6 text-secondary-500 mx-auto mb-2" />
              <p className="text-xs text-gray-600">Active Users</p>
              <p className="text-lg font-bold text-secondary-600">23</p>
            </div>
            <div className="bg-white rounded-2xl p-4 text-center shadow-soft">
              <Award className="w-6 h-6 text-accent-500 mx-auto mb-2" />
              <p className="text-xs text-gray-600">Top Rated</p>
              <p className="text-lg font-bold text-accent-600">4.8</p>
            </div>
          </motion.div>

          {/* Categories */}
          <motion.div variants={itemVariants}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-800">Categories</h2>
              <Link 
                to="/menu" 
                className="text-primary-500 text-sm font-medium hover:text-primary-600"
              >
                View All
              </Link>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {categories.map((category) => (
                <CategoryCard key={category.id} category={category} />
              ))}
            </div>
          </motion.div>

          {/* Featured Foods */}
          <motion.div variants={itemVariants}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-800">Featured Today</h2>
              <Link 
                to="/menu" 
                className="text-primary-500 text-sm font-medium hover:text-primary-600"
              >
                See More
              </Link>
            </div>
            <div className="space-y-4">
              {featuredFoods.map((food) => (
                <FoodCard 
                  key={food.id} 
                  food={food} 
                  onAddToCart={addToCart}
                />
              ))}
            </div>
          </motion.div>

          {/* Special Offers */}
          <motion.div variants={itemVariants}>
            <div className="bg-gradient-to-r from-accent-500 to-accent-600 rounded-2xl p-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold mb-2">🎉 Special Offer!</h3>
                  <p className="text-accent-100 text-sm mb-3">
                    Get 20% off on your first order above $15
                  </p>
                  <button className="bg-white text-accent-600 px-4 py-2 rounded-lg font-medium hover:bg-accent-50 transition-colors">
                    Order Now
                  </button>
                </div>
                <div className="text-right">
                  <p className="text-3xl font-bold">20%</p>
                  <p className="text-accent-100 text-sm">OFF</p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Quick Actions */}
          <motion.div variants={itemVariants}>
            <h2 className="text-xl font-bold text-gray-800 mb-4">Quick Actions</h2>
            <div className="grid grid-cols-2 gap-4">
              <Link 
                to="/orders" 
                className="bg-white rounded-2xl p-4 shadow-soft border border-gray-100 hover:shadow-medium transition-shadow"
              >
                <Clock className="w-8 h-8 text-primary-500 mb-2" />
                <h3 className="font-semibold text-gray-800">Track Orders</h3>
                <p className="text-sm text-gray-600">Check your order status</p>
              </Link>
              <Link 
                to="/profile" 
                className="bg-white rounded-2xl p-4 shadow-soft border border-gray-100 hover:shadow-medium transition-shadow"
              >
                <Heart className="w-8 h-8 text-secondary-500 mb-2" />
                <h3 className="font-semibold text-gray-800">Favorites</h3>
                <p className="text-sm text-gray-600">Your saved items</p>
              </Link>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
};

export default HomePage;
