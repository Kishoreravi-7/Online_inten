import React, { useState } from 'react';
import Navbar from './components/Navbar.jsx';
import Home from './pages/Home.jsx';
import ProductDetail from './pages/ProductDetail.jsx';
import Cart from './pages/Cart.jsx';
import Checkout from './pages/Checkout.jsx';
import Orders from './pages/Orders.jsx';
import OrderTracking from './pages/OrderTracking.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import Login from './pages/Login.jsx';
import Toast from './components/Toast.jsx';

export const App = () => {
  const [activeTab, setActiveTab] = useState('store');
  const [selectedProductId, setSelectedProductId] = useState(null);
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  
  // Custom Toast State
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState('success');

  const showToast = (message, type = 'success') => {
    setToastMessage(message);
    setToastType(type);
  };

  const handleCloseToast = () => {
    setToastMessage('');
  };

  const renderActivePage = () => {
    switch (activeTab) {
      case 'store':
        return (
          <Home 
            setSelectedProductId={setSelectedProductId} 
            setActiveTab={setActiveTab} 
            showToast={showToast} 
          />
        );
      case 'product-detail':
        return (
          <ProductDetail 
            productId={selectedProductId} 
            setActiveTab={setActiveTab} 
            showToast={showToast} 
          />
        );
      case 'checkout':
        return (
          <Checkout 
            setActiveTab={setActiveTab} 
            setSelectedOrderId={setSelectedOrderId} 
            showToast={showToast} 
          />
        );
      case 'orders':
        return (
          <Orders 
            setSelectedOrderId={setSelectedOrderId} 
            setActiveTab={setActiveTab} 
            showToast={showToast} 
          />
        );
      case 'order-tracking':
        return (
          <OrderTracking 
            orderId={selectedOrderId} 
            setActiveTab={setActiveTab} 
            showToast={showToast} 
          />
        );
      case 'admin':
        return (
          <AdminDashboard 
            showToast={showToast} 
          />
        );
      case 'login':
        return (
          <Login 
            setActiveTab={setActiveTab} 
            showToast={showToast} 
          />
        );
      default:
        return (
          <Home 
            setSelectedProductId={setSelectedProductId} 
            setActiveTab={setActiveTab} 
            showToast={showToast} 
          />
        );
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      
      {/* Top persistent navigation bar */}
      <Navbar 
        onCartClick={() => setIsCartOpen(true)} 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
      />

      {/* Main View Port Container */}
      <main className="container animate-fade-in" style={{ flexGrow: 1, marginTop: '30px', zIndex: 10 }}>
        {renderActivePage()}
      </main>

      {/* Right sliding Shopping Cart Drawer overlay */}
      <Cart 
        isOpen={isCartOpen} 
        onClose={() => setIsCartOpen(false)} 
        setActiveTab={setActiveTab} 
        showToast={showToast} 
      />

      {/* Dynamic Toast feedback panel */}
      {toastMessage && (
        <Toast 
          message={toastMessage} 
          type={toastType} 
          onClose={handleCloseToast} 
        />
      )}

      {/* Modern footer overlay */}
      <footer 
        style={{
          borderTop: '1px solid rgba(255, 255, 255, 0.04)',
          padding: '30px 20px',
          textAlign: 'center',
          color: 'var(--text-dim)',
          fontSize: '12px',
          fontFamily: 'var(--font-display)',
          marginTop: 'auto'
        }}
      >
        <p>© 2026 GLASS•LUX Inc. Engineered with React & Node (MySQL Sync). All rights reserved.</p>
      </footer>

    </div>
  );
};
export default App;
