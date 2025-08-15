import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { toast } from 'react-hot-toast';
import { FiClock, FiCheckCircle, FiXCircle, FiTruck, FiPackage, FiRefreshCw } from 'react-icons/fi';
import { useAuth } from '../contexts/AuthContext';

const OrderPage = () => {
  const [activeTab, setActiveTab] = useState('current');
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Fetch orders
  const { data: orders, isLoading, error } = useQuery(
    ['orders', user?.id],
    async () => {
      const response = await fetch('/api/orders', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      if (!response.ok) throw new Error('Failed to fetch orders');
      return response.json();
    },
    {
      refetchOnWindowFocus: false,
      staleTime: 2 * 60 * 1000, // 2 minutes
    }
  );

  // Cancel order mutation
  const cancelOrderMutation = useMutation(
    async (orderId) => {
      const response = await fetch(`/api/orders/${orderId}/cancel`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      if (!response.ok) throw new Error('Failed to cancel order');
      return response.json();
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['orders']);
        toast.success('Order cancelled successfully');
      },
      onError: (error) => {
        toast.error(error.message || 'Failed to cancel order');
      }
    }
  );

  // Reorder mutation
  const reorderMutation = useMutation(
    async (order) => {
      const response = await fetch('/api/orders/reorder', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ orderId: order._id })
      });
      if (!response.ok) throw new Error('Failed to reorder');
      return response.json();
    },
    {
      onSuccess: () => {
        toast.success('Items added to cart for reorder!');
        queryClient.invalidateQueries(['orders']);
      },
      onError: (error) => {
        toast.error(error.message || 'Failed to reorder');
      }
    }
  );

  const handleCancelOrder = (orderId) => {
    if (window.confirm('Are you sure you want to cancel this order?')) {
      cancelOrderMutation.mutate(orderId);
    }
  };

  const handleReorder = (order) => {
    reorderMutation.mutate(order);
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending':
        return <FiClock className="w-5 h-5 text-yellow-500" />;
      case 'confirmed':
        return <FiCheckCircle className="w-5 h-5 text-blue-500" />;
      case 'preparing':
        return <FiPackage className="w-5 h-5 text-orange-500" />;
      case 'ready':
        return <FiTruck className="w-5 h-5 text-green-500" />;
      case 'delivered':
        return <FiCheckCircle className="w-5 h-5 text-green-600" />;
      case 'cancelled':
        return <FiXCircle className="w-5 h-5 text-red-500" />;
      default:
        return <FiClock className="w-5 h-5 text-gray-500" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'confirmed':
        return 'bg-blue-100 text-blue-800';
      case 'preparing':
        return 'bg-orange-100 text-orange-800';
      case 'ready':
        return 'bg-green-100 text-green-800';
      case 'delivered':
        return 'bg-green-100 text-green-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'pending':
        return 'Pending';
      case 'confirmed':
        return 'Confirmed';
      case 'preparing':
        return 'Preparing';
      case 'ready':
        return 'Ready for Pickup';
      case 'delivered':
        return 'Delivered';
      case 'cancelled':
        return 'Cancelled';
      default:
        return status;
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const currentOrders = orders?.filter(order => 
    ['pending', 'confirmed', 'preparing', 'ready'].includes(order.status)
  ) || [];

  const pastOrders = orders?.filter(order => 
    ['delivered', 'cancelled'].includes(order.status)
  ) || [];

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">😞</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Something went wrong</h2>
          <p className="text-gray-600 mb-4">Failed to load your orders</p>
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
          <h1 className="text-2xl font-bold text-gray-800 mb-4">My Orders</h1>
          
          {/* Tab Navigation */}
          <div className="flex bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setActiveTab('current')}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                activeTab === 'current'
                  ? 'bg-white text-primary shadow-sm'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              Current ({currentOrders.length})
            </button>
            <button
              onClick={() => setActiveTab('past')}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                activeTab === 'past'
                  ? 'bg-white text-primary shadow-sm'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              Past ({pastOrders.length})
            </button>
          </div>
        </div>
      </div>

      {/* Orders Content */}
      <div className="px-4 py-4">
        {isLoading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, index) => (
              <div key={index} className="bg-white rounded-lg p-4 animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2 mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-1/4"></div>
              </div>
            ))}
          </div>
        ) : activeTab === 'current' ? (
          currentOrders.length > 0 ? (
            <div className="space-y-4">
              {currentOrders.map((order) => (
                <OrderCard
                  key={order._id}
                  order={order}
                  onCancel={handleCancelOrder}
                  onReorder={handleReorder}
                  getStatusIcon={getStatusIcon}
                  getStatusColor={getStatusColor}
                  getStatusText={getStatusText}
                  formatDate={formatDate}
                  isCurrent={true}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              icon="📋"
              title="No Current Orders"
              description="You don't have any active orders right now."
              actionText="Browse Menu"
              onAction={() => window.location.href = '/menu'}
            />
          )
        ) : (
          pastOrders.length > 0 ? (
            <div className="space-y-4">
              {pastOrders.map((order) => (
                <OrderCard
                  key={order._id}
                  order={order}
                  onCancel={handleCancelOrder}
                  onReorder={handleReorder}
                  getStatusIcon={getStatusIcon}
                  getStatusColor={getStatusColor}
                  getStatusText={getStatusText}
                  formatDate={formatDate}
                  isCurrent={false}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              icon="📚"
              title="No Past Orders"
              description="You haven't placed any orders yet."
              actionText="Start Ordering"
              onAction={() => window.location.href = '/menu'}
            />
          )
        )}
      </div>
    </div>
  );
};

// Order Card Component
const OrderCard = ({ order, onCancel, onReorder, getStatusIcon, getStatusColor, getStatusText, formatDate, isCurrent }) => {
  const totalItems = order.items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = order.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
      {/* Order Header */}
      <div className="p-4 border-b border-gray-100">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            {getStatusIcon(order.status)}
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
              {getStatusText(order.status)}
            </span>
          </div>
          <span className="text-sm text-gray-500">#{order.orderNumber}</span>
        </div>
        
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-600">
            {formatDate(order.createdAt)}
          </span>
          <span className="text-sm font-medium text-gray-800">
            ${totalPrice.toFixed(2)}
          </span>
        </div>
      </div>

      {/* Order Items */}
      <div className="p-4">
        <div className="space-y-2 mb-3">
          {order.items.slice(0, 3).map((item, index) => (
            <div key={index} className="flex items-center justify-between text-sm">
              <span className="text-gray-700">
                {item.quantity}x {item.name}
              </span>
              <span className="text-gray-600">${(item.price * item.quantity).toFixed(2)}</span>
            </div>
          ))}
          {order.items.length > 3 && (
            <div className="text-sm text-gray-500 text-center py-1">
              +{order.items.length - 3} more items
            </div>
          )}
        </div>

        <div className="flex items-center justify-between text-sm text-gray-600 mb-3">
          <span>Total Items: {totalItems}</span>
          <span>Total: ${totalPrice.toFixed(2)}</span>
        </div>

        {/* Order Actions */}
        <div className="flex gap-2">
          {isCurrent && order.status === 'pending' && (
            <button
              onClick={() => onCancel(order._id)}
              className="flex-1 py-2 px-4 border border-red-300 text-red-600 rounded-lg hover:bg-red-50 transition-colors text-sm font-medium"
            >
              Cancel Order
            </button>
          )}
          
          {!isCurrent && order.status === 'delivered' && (
            <button
              onClick={() => onReorder(order)}
              className="flex-1 py-2 px-4 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors text-sm font-medium"
            >
              Reorder
            </button>
          )}

          <button
            onClick={() => window.location.href = `/orders/${order._id}`}
            className="flex-1 py-2 px-4 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
          >
            View Details
          </button>
        </div>
      </div>
    </div>
  );
};

// Empty State Component
const EmptyState = ({ icon, title, description, actionText, onAction }) => (
  <div className="text-center py-12">
    <div className="text-6xl mb-4">{icon}</div>
    <h3 className="text-xl font-semibold text-gray-800 mb-2">{title}</h3>
    <p className="text-gray-600 mb-6">{description}</p>
    <button
      onClick={onAction}
      className="bg-primary text-white px-6 py-3 rounded-lg hover:bg-primary-dark transition-colors font-medium"
    >
      {actionText}
    </button>
  </div>
);

export default OrderPage;
