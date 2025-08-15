import React, { useState, useEffect } from 'react';
import { useQuery } from 'react-query';
import { toast } from 'react-hot-toast';
import { FiSearch, FiFilter, FiHeart, FiShoppingCart } from 'react-icons/fi';
import { useCart } from '../contexts/CartContext';
import FoodCard from '../components/UI/FoodCard';
import CategoryCard from '../components/UI/CategoryCard';
import LoadingSkeleton from '../components/UI/LoadingSkeleton';
import SearchBar from '../components/UI/SearchBar';

const MenuPage = () => {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [showFilters, setShowFilters] = useState(false);
  const { addToCart } = useCart();

  // Fetch menu data
  const { data: menuData, isLoading, error } = useQuery(
    ['menu', selectedCategory, searchQuery, sortBy],
    async () => {
      const response = await fetch(`/api/menu?category=${selectedCategory}&search=${searchQuery}&sort=${sortBy}`);
      if (!response.ok) throw new Error('Failed to fetch menu');
      return response.json();
    },
    {
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000, // 5 minutes
    }
  );

  // Fetch categories
  const { data: categories } = useQuery(
    'categories',
    async () => {
      const response = await fetch('/api/menu/categories');
      if (!response.ok) throw new Error('Failed to fetch categories');
      return response.json();
    },
    {
      refetchOnWindowFocus: false,
      staleTime: 10 * 60 * 1000, // 10 minutes
    }
  );

  const handleAddToCart = (item) => {
    addToCart(item);
    toast.success(`${item.name} added to cart!`);
  };

  const handleCategorySelect = (category) => {
    setSelectedCategory(category);
    setSearchQuery('');
  };

  const handleSearch = (query) => {
    setSearchQuery(query);
    setSelectedCategory('all');
  };

  const handleSort = (sortOption) => {
    setSortBy(sortOption);
  };

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">😞</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Something went wrong</h2>
          <p className="text-gray-600 mb-4">Failed to load the menu</p>
          <button 
            onClick={() => window.location.reload()}
            className="bg-primary text-white px-6 py-2 rounded-lg hover:bg-primary-dark transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-white shadow-sm sticky top-0 z-10">
        <div className="px-4 py-4">
          <h1 className="text-2xl font-bold text-gray-800 mb-4">Menu</h1>
          
          {/* Search Bar */}
          <SearchBar 
            onSearch={handleSearch}
            placeholder="Search for food..."
            className="mb-4"
          />
          
          {/* Filter and Sort Controls */}
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
            >
              <FiFilter className="w-4 h-4" />
              Filters
            </button>
            
            <select
              value={sortBy}
              onChange={(e) => handleSort(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            >
              <option value="name">Sort by Name</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="popularity">Most Popular</option>
              <option value="rating">Highest Rated</option>
            </select>
          </div>
        </div>
      </div>

      {/* Categories */}
      {categories && (
        <div className="px-4 py-4">
          <h2 className="text-lg font-semibold text-gray-800 mb-3">Categories</h2>
          <div className="flex gap-3 overflow-x-auto pb-2">
            <CategoryCard
              name="All"
              icon="🍽️"
              isActive={selectedCategory === 'all'}
              onClick={() => handleCategorySelect('all')}
            />
            {categories.map((category) => (
              <CategoryCard
                key={category._id}
                name={category.name}
                icon={category.icon}
                isActive={selectedCategory === category._id}
                onClick={() => handleCategorySelect(category._id)}
              />
            ))}
          </div>
        </div>
      )}

      {/* Filters Panel */}
      {showFilters && (
        <div className="bg-white border-b border-gray-200 px-4 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Price Range</label>
              <select className="w-full px-3 py-2 border border-gray-300 rounded-lg">
                <option>All Prices</option>
                <option>Under $5</option>
                <option>$5 - $10</option>
                <option>$10 - $15</option>
                <option>Over $15</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Dietary</label>
              <select className="w-full px-3 py-2 border border-gray-300 rounded-lg">
                <option>All</option>
                <option>Vegetarian</option>
                <option>Vegan</option>
                <option>Gluten-Free</option>
                <option>Halal</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Menu Items */}
      <div className="px-4 py-4">
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, index) => (
              <LoadingSkeleton key={index} />
            ))}
          </div>
        ) : menuData && menuData.length > 0 ? (
          <>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-800">
                {selectedCategory === 'all' ? 'All Items' : 
                  categories?.find(c => c._id === selectedCategory)?.name || 'Items'}
              </h2>
              <span className="text-sm text-gray-500">
                {menuData.length} item{menuData.length !== 1 ? 's' : ''}
              </span>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {menuData.map((item) => (
                <FoodCard
                  key={item._id}
                  item={item}
                  onAddToCart={() => handleAddToCart(item)}
                  showAddButton={true}
                />
              ))}
            </div>
          </>
        ) : (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🍽️</div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">No items found</h3>
            <p className="text-gray-600 mb-4">
              {searchQuery 
                ? `No items match "${searchQuery}"`
                : 'No items in this category'
              }
            </p>
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="text-primary hover:text-primary-dark font-medium"
              >
                Clear search
              </button>
            )}
          </div>
        )}
      </div>

      {/* Quick Add to Cart FAB */}
      <div className="fixed bottom-20 right-4 z-20">
        <button
          onClick={() => window.location.href = '/cart'}
          className="bg-primary text-white p-4 rounded-full shadow-lg hover:bg-primary-dark transition-colors"
        >
          <FiShoppingCart className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
};

export default MenuPage;
