import React, { useState, useEffect, useContext } from 'react';
import api from '../utils/api.js';
import GlassCard from '../components/GlassCard.jsx';
import { CartContext } from '../context/CartContext.jsx';

export const ProductDetail = ({ productId, setActiveTab, showToast }) => {
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);

  const { addToCart } = useContext(CartContext);

  useEffect(() => {
    const fetchProductDetails = async () => {
      setLoading(true);
      try {
        const data = await api.get(`/products/${productId}`);
        setProduct(data);
      } catch (err) {
        console.error('Error fetching details:', err);
        showToast('Could not fetch product information.', 'error');
        setActiveTab('store');
      } finally {
        setLoading(false);
      }
    };

    if (productId) {
      fetchProductDetails();
    }
  }, [productId]);

  const handleQtyChange = (val) => {
    const nextVal = quantity + val;
    if (nextVal >= 1 && nextVal <= product.stock) {
      setQuantity(nextVal);
    }
  };

  const handleAddToCart = () => {
    try {
      addToCart(product, quantity);
      showToast(`Added ${quantity} x ${product.name} to cart successfully!`, 'success');
    } catch (error) {
      showToast(error.message, 'error');
    }
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '100px 0' }}>
        <div style={{
          display: 'inline-block',
          width: '40px',
          height: '40px',
          border: '3px solid rgba(255,255,255,0.05)',
          borderTopColor: 'var(--accent-indigo)',
          borderRadius: '50%',
          animation: 'scalePop 1s infinite linear'
        }}></div>
      </div>
    );
  }

  if (!product) return null;

  return (
    <div className="animate-slide-up" style={{ paddingBottom: '80px' }}>
      {/* Back to store navigation */}
      <button
        onClick={() => setActiveTab('store')}
        style={{
          background: 'none',
          border: 'none',
          color: 'var(--text-muted)',
          fontSize: '14px',
          fontWeight: 600,
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          marginBottom: '32px'
        }}
      >
        ← Back to Catalog
      </button>

      {/* Two-Column Detail Container */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '40px' }}>
        
        {/* Left Side: Premium Image frame */}
        <GlassCard 
          style={{ 
            padding: '24px', 
            background: 'rgba(12, 18, 38, 0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            height: '480px',
            overflow: 'hidden'
          }}
        >
          <img 
            src={product.image} 
            alt={product.name} 
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              borderRadius: '12px',
              boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
            }}
          />
        </GlassCard>

        {/* Right Side: Product Details Sheet */}
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          {/* Category Badge & Star Ratings */}
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginBottom: '16px' }}>
            <span style={{
              background: 'rgba(99, 102, 241, 0.1)',
              border: '1px solid rgba(99, 102, 241, 0.2)',
              color: '#a5b4fc',
              padding: '6px 12px',
              borderRadius: '30px',
              fontSize: '11px',
              fontWeight: 800,
              textTransform: 'uppercase',
              letterSpacing: '0.05em'
            }}>
              {product.category}
            </span>
            <span style={{ fontSize: '14px', fontWeight: 600, color: '#fbbf24' }}>
              ★ {Number(product.rating).toFixed(1)}
            </span>
          </div>

          <h2 style={{ fontSize: '38px', fontWeight: 800, marginBottom: '16px', lineHeight: '1.1' }} className="glow-text">
            {product.name}
          </h2>

          <span 
            style={{ 
              fontSize: '28px', 
              fontWeight: 800, 
              color: '#fff', 
              fontFamily: 'var(--font-display)',
              marginBottom: '24px',
              display: 'block'
            }}
          >
            ₹{Number(product.price).toFixed(2)}
          </span>

          <p style={{ color: 'var(--text-muted)', fontSize: '15px', lineHeight: '1.6', marginBottom: '32px' }}>
            {product.description}
          </p>

          {/* Stock Availability indicator */}
          <div style={{ marginBottom: '30px' }}>
            {product.stock > 0 ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: product.stock > 5 ? '#10b981' : '#f59e0b', boxShadow: `0 0 8px ${product.stock > 5 ? '#10b981' : '#f59e0b'}` }}></span>
                <span style={{ fontSize: '13px', fontWeight: 700, color: product.stock > 5 ? '#34d399' : '#fbbf24' }}>
                  {product.stock > 5 ? 'In Stock' : `Only ${product.stock} units left in stock!`}
                </span>
              </div>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#ef4444', boxShadow: '0 0 8px #ef4444' }}></span>
                <span style={{ fontSize: '13px', fontWeight: 700, color: '#f87171' }}>
                  Out of Stock
                </span>
              </div>
            )}
          </div>

          {/* Quantity Controls & Add Action */}
          {product.stock > 0 && (
            <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
              {/* Selector */}
              <div 
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid rgba(255,255,255,0.06)',
                  borderRadius: '8px',
                  overflow: 'hidden'
                }}
              >
                <button
                  onClick={() => handleQtyChange(-1)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#fff',
                    padding: '12px 18px',
                    fontSize: '16px',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                  className="glass-panel-hover"
                >
                  -
                </button>
                <span style={{ width: '40px', textAlign: 'center', fontSize: '15px', fontWeight: 700 }}>
                  {quantity}
                </span>
                <button
                  onClick={() => handleQtyChange(1)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#fff',
                    padding: '12px 18px',
                    fontSize: '16px',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                  className="glass-panel-hover"
                >
                  +
                </button>
              </div>

              {/* Action Button */}
              <button
                onClick={handleAddToCart}
                className="glow-btn"
                style={{ padding: '16px 36px', fontSize: '15px', flexGrow: 1 }}
              >
                Add to Shopping Cart
              </button>
            </div>
          )}

          {/* Premium Store Assurances highlights */}
          <div 
            style={{ 
              marginTop: '40px', 
              paddingTop: '24px', 
              borderTop: '1px solid rgba(255,255,255,0.04)',
              display: 'flex',
              gap: '24px'
            }}
          >
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <span style={{ fontSize: '18px' }}>✈️</span>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 600 }}>Free Express Delivery</span>
            </div>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <span style={{ fontSize: '18px' }}>🛡️</span>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 600 }}>2-Year Solid Warranty</span>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
export default ProductDetail;
