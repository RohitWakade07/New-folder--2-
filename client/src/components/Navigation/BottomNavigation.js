import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  Home, 
  Menu, 
  ShoppingCart, 
  Clock, 
  User 
} from 'lucide-react';
import { motion } from 'framer-motion';

const BottomNavigation = () => {
  const location = useLocation();

  const navItems = [
    {
      path: '/',
      label: 'Home',
      icon: Home,
      active: location.pathname === '/'
    },
    {
      path: '/menu',
      label: 'Menu',
      icon: Menu,
      active: location.pathname === '/menu'
    },
    {
      path: '/cart',
      label: 'Cart',
      icon: ShoppingCart,
      active: location.pathname === '/cart'
    },
    {
      path: '/orders',
      label: 'Orders',
      icon: Clock,
      active: location.pathname === '/orders'
    },
    {
      path: '/profile',
      label: 'Profile',
      icon: User,
      active: location.pathname === '/profile'
    }
  ];

  return (
    <motion.nav 
      className="bottom-nav safe-area-bottom"
      initial={{ y: 100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
    >
      <div className="flex items-center justify-around">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`bottom-nav-item touch-target ${
                item.active ? 'active' : ''
              }`}
            >
              {item.active && (
                <motion.div
                  className="absolute inset-0 bg-primary-100 rounded-xl -z-10"
                  layoutId="activeTab"
                  initial={false}
                  transition={{ type: "spring", stiffness: 500, damping: 30 }}
                />
              )}
              <Icon 
                className={`w-6 h-6 mb-1 transition-colors ${
                  item.active ? 'text-primary-500' : 'text-gray-400'
                }`} 
              />
              <span 
                className={`text-xs font-medium transition-colors ${
                  item.active ? 'text-primary-500' : 'text-gray-500'
                }`}
              >
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </motion.nav>
  );
};

export default BottomNavigation;
