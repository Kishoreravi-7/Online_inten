import React, { useContext } from 'react';
import { CartContext } from '../context/CartContext.jsx';
import { AuthContext } from '../context/AuthContext.jsx';

export const Cart = ({ isOpen, onClose, setActiveTab, showToast }) => {
  const { cartItems, updateQuantity, removeFromCart, cartTotal } = useContext(CartContext);
  const { user } = useContext(AuthContext);

  if (!isOpen) return null;

  const handleCheckoutClick = () => {
    onClose();
    if (!user) {
      showToast('Please sign in to complete your checkout.', 'error');
      setActiveTab('login');
    } else {
      setActiveTab('checkout');
    }
  };

  return (
    <div 
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        zIndex: 9999,
        display: 'flex',
        justifyContent: 'flex-end',
        background: 'rgba(5, 8, 17, 0.6)',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
        animation: 'fadeIn 0.3s ease'
      }}
      onClick={onClose}
    >
      {/* Drawer Canvas */}
      <div 
        style={{
          width: '100%',
          maxWidth: '480px',
          height: '100%',
          background: 'rgba(10, 15, 30, 0.95)',
          borderLeft: '1px solid rgba(255,255,255,0.08)',
          boxShadow: '-10px 0 40px rgba(0, 0, 0, 0.5)',
          padding: '40px 30px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          animation: 'slideInUp 0.4s cubic-bezier(0.16, 1, 0.3, 1)'
        }}
        onClick={(e) => e.stopPropagation()} // Prevent close on drawer click
      >
        
        {/* Header segment */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
            <h2 style={{ fontSize: '24px', fontFamily: 'var(--font-display)' }} className="glow-text">
              Shopping Cart
            </h2>
            <button 
              onClick={onClose}
              style={{
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(255,255,255,0.06)',
                borderRadius: '50%',
                width: '36px',
                height: '36px',
                color: '#fff',
                fontSize: '14px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
              className="glass-panel-hover"
            >
              ✕
            </button>
          </div>

          {/* List of Cart Items */}
          <div 
            style={{ 
              maxHeight: 'calc(100vh - 350px)', 
              overflowY: 'auto',
              paddingRight: '10px'
            }}
          >
            {cartItems.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '60px 0' }}>
                <span style={{ fontSize: '32px' }}>🛒</span>
                <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginTop: '16px' }}>
                  Your shopping cart is currently empty.
                </p>
                <button
                  onClick={() => {
                    onClose();
                    setActiveTab('store');
                  }}
                  className="glow-btn"
                  style={{ marginTop: '20px', padding: '10px 20px', fontSize: '13px' }}
                >
                  Start Shopping
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {cartItems.map((item) => (
                  <div 
                    key={item.product.id}
                    style={{
                      display: 'flex',
                      gap: '16px',
                      padding: '16px',
                      background: 'rgba(255, 255, 255, 0.02)',
                      border: '1px solid rgba(255,255,255,0.05)',
                      borderRadius: '12px',
                    }}
                  >
                    {/* Item Thumbnail */}
                    <img 
                      src={item.product.image} 
                      alt={item.product.name} 
                      style={{
                        width: '70px',
                        height: '70px',
                        objectFit: 'cover',
                        borderRadius: '8px'
                      }}
                    />

                    {/* Meta data and controls */}
                    <div style={{ flexGrow: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <h4 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-main)' }}>
                          {item.product.name}
                        </h4>
                        <button
                          onClick={() => removeFromCart(item.product.id)}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: '#ef4444',
                            cursor: 'pointer',
                            fontSize: '11px',
                            fontWeight: 600
                          }}
                        >
                          Remove
                        </button>
                      </div>

                      <div 
                        style={{ 
                          display: 'flex', 
                          justifyContent: 'space-between', 
                          alignItems: 'center',
                          marginTop: '8px' 
                        }}
                      >
                        {/* Selector Controls */}
                        <div 
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            background: 'rgba(255,255,255,0.02)',
                            border: '1px solid rgba(255,255,255,0.06)',
                            borderRadius: '4px',
                            overflow: 'hidden'
                          }}
                        >
                          <button
                            onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                            style={{
                              background: 'none',
                              border: 'none',
                              color: '#fff',
                              padding: '4px 10px',
                              cursor: 'pointer'
                            }}
                          >
                            -
                          </button>
                          <span style={{ width: '24px', textAlign: 'center', fontSize: '12px', fontWeight: 700 }}>
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                            style={{
                              background: 'none',
                              border: 'none',
                              color: '#fff',
                              padding: '4px 10px',
                              cursor: 'pointer'
                            }}
                          >
                            +
                          </button>
                        </div>

                        {/* Price */}
                        <span style={{ fontSize: '14px', fontWeight: 800, fontFamily: 'var(--font-display)' }}>
                          ₹{(Number(item.product.price) * item.quantity).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer Subtotals segment */}
        {cartItems.length > 0 && (
          <div 
            style={{ 
              borderTop: '1px solid rgba(255,255,255,0.06)', 
              paddingTop: '24px',
              marginTop: '20px' 
            }}
          >
            {/* Totals description */}
            <div 
              style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                marginBottom: '24px' 
              }}
            >
              <span style={{ color: 'var(--text-muted)', fontSize: '14px', fontWeight: 600 }}>
                Total (Excluding Tax)
              </span>
              <span 
                style={{ 
                  fontSize: '24px', 
                  fontWeight: 800, 
                  fontFamily: 'var(--font-display)',
                  color: '#fff' 
                }}
              >
                ${cartTotal.toFixed(2)}
              </span>
            </div>

            {/* Checkouts call */}
            <button
              onClick={handleCheckoutClick}
              className="glow-btn"
              style={{
                width: '100%',
                padding: '16px',
                fontSize: '15px'
              }}
            >
              Proceed to Secure Checkout
            </button>

            <p style={{ color: 'var(--text-dim)', fontSize: '11px', textAlign: 'center', marginTop: '12px' }}>
              🔒 256-Bit SSL Encrypted Connection
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
export default Cart;
