import React, { useState, useEffect } from 'react';
import api from '../utils/api.js';
import GlassCard from '../components/GlassCard.jsx';

export const OrderTracking = ({ orderId, setActiveTab, showToast }) => {
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrderDetails = async () => {
      setLoading(true);
      try {
        const data = await api.get(`/orders/${orderId}`);
        setOrder(data);
      } catch (err) {
        console.error('Error fetching tracking:', err);
        showToast('Could not fetch tracking parameters.', 'error');
        setActiveTab('orders');
      } finally {
        setLoading(false);
      }
    };

    if (orderId) {
      fetchOrderDetails();
    }
  }, [orderId]);

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '100px 0' }}>
        <div style={{
          display: 'inline-block',
          width: '32px',
          height: '32px',
          border: '3px solid rgba(255,255,255,0.05)',
          borderTopColor: 'var(--accent-indigo)',
          borderRadius: '50%',
          animation: 'scalePop 1s infinite linear'
        }}></div>
      </div>
    );
  }

  if (!order) return null;

  const steps = [
    { name: 'Placed', icon: '🛒', statusVal: 'Placed' },
    { name: 'Processing', icon: '⚙️', statusVal: 'Processing' },
    { name: 'Shipped', icon: '✈️', statusVal: 'Shipped' },
    { name: 'Out for Delivery', icon: '🚚', statusVal: 'Out for Delivery' },
    { name: 'Delivered', icon: '🎁', statusVal: 'Delivered' }
  ];

  // Map active status indices to compute timeline fills
  const statusHierarchy = ['Placed', 'Processing', 'Shipped', 'Out for Delivery', 'Delivered'];
  const currentStepIndex = statusHierarchy.indexOf(order.status);
  
  const isCancelled = order.status === 'Cancelled';

  return (
    <div className="animate-slide-up" style={{ paddingBottom: '80px' }}>
      
      {/* Return Navigation */}
      <button
        onClick={() => setActiveTab('orders')}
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
        ← Return to Purchase History
      </button>

      {/* Main Track Frame */}
      <GlassCard 
        style={{ 
          padding: '40px', 
          background: 'rgba(12, 18, 38, 0.75)',
          boxShadow: '0 20px 50px rgba(0, 0, 0, 0.4), var(--neon-glow)'
        }}
      >
        
        {/* Top Info row */}
        <div 
          style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center', 
            flexWrap: 'wrap', 
            gap: '16px',
            marginBottom: '40px',
            borderBottom: '1px solid rgba(255,255,255,0.06)',
            paddingBottom: '20px'
          }}
        >
          <div>
            <span style={{ fontSize: '11px', color: 'var(--text-dim)', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Real-Time Order Tracking
            </span>
            <h3 style={{ fontSize: '24px', color: '#fff', marginTop: '4px' }}>
              Order #LUX-00{order.id}
            </h3>
          </div>

          <div style={{ textAlign: 'right' }}>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Estimated Delivery</span>
            <h4 style={{ fontSize: '16px', color: 'var(--accent-purple)', marginTop: '4px', fontWeight: 700 }}>
              {isCancelled ? 'ORDER CANCELLED' : '3 - 5 Business Days'}
            </h4>
          </div>
        </div>

        {/* 🚀 Gorgeous Step-by-Step Visual Timeline */}
        {isCancelled ? (
          <div 
            style={{ 
              padding: '24px', 
              background: 'rgba(239, 68, 68, 0.08)', 
              border: '1px dashed rgba(239, 68, 68, 0.25)', 
              borderRadius: '12px', 
              textAlign: 'center',
              marginBottom: '50px' 
            }}
          >
            <span style={{ fontSize: '32px' }}>🚫</span>
            <h4 style={{ fontSize: '18px', color: '#ef4444', marginTop: '12px', fontWeight: 700 }}>Order Cancelled</h4>
            <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginTop: '6px' }}>
              This order was cancelled by the store administrator. Refunds, if applicable, are processed immediately.
            </p>
          </div>
        ) : (
          <div style={{ position: 'relative', margin: '60px 0 80px 0', padding: '0 20px' }}>
            {/* Background Connection Bar */}
            <div 
              style={{
                position: 'absolute',
                top: '25px',
                left: '60px',
                right: '60px',
                height: '4px',
                background: 'rgba(255,255,255,0.06)',
                zIndex: 1,
                borderRadius: '2px'
              }}
            ></div>

            {/* Glowing Active Fill segment */}
            <div 
              style={{
                position: 'absolute',
                top: '25px',
                left: '60px',
                width: currentStepIndex >= 0 
                  ? `calc(${currentStepIndex * 25}% - ${(currentStepIndex === 4 ? 40 : 0)}px)` 
                  : '0%',
                maxHeight: '4px',
                height: '4px',
                background: 'var(--gradient-glow)',
                boxShadow: '0 0 15px #a855f7',
                zIndex: 2,
                borderRadius: '2px',
                transition: 'width 1s cubic-bezier(0.16, 1, 0.3, 1)'
              }}
            ></div>

            {/* Steps Ring Nodes */}
            <div style={{ display: 'flex', justifyContent: 'space-between', position: 'relative', zIndex: 3 }}>
              {steps.map((step, idx) => {
                const isCompleted = idx <= currentStepIndex;
                const isCurrent = idx === currentStepIndex;
                
                return (
                  <div key={step.name} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '80px' }}>
                    
                    {/* Ring Node container */}
                    <div 
                      style={{
                        width: '54px',
                        height: '54px',
                        borderRadius: '50%',
                        background: isCompleted ? 'var(--panel-glass-hover)' : 'rgba(10, 15, 30, 0.9)',
                        border: '2px solid',
                        borderColor: isCurrent ? '#a855f7' : isCompleted ? '#6366f1' : 'rgba(255, 255, 255, 0.08)',
                        boxShadow: isCurrent ? '0 0 20px #a855f7' : isCompleted ? '0 0 10px rgba(99, 102, 241, 0.3)' : 'none',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '22px',
                        cursor: 'default',
                        transform: isCurrent ? 'scale(1.15)' : 'scale(1)',
                        transition: 'all 0.5s ease'
                      }}
                    >
                      {step.icon}
                    </div>

                    {/* Step Name */}
                    <span 
                      style={{
                        marginTop: '16px',
                        fontSize: '11px',
                        fontWeight: isCompleted ? 700 : 500,
                        color: isCompleted ? 'var(--text-main)' : 'var(--text-dim)',
                        textAlign: 'center',
                        textTransform: 'uppercase',
                        letterSpacing: '0.02em',
                        whiteSpace: 'nowrap'
                      }}
                    >
                      {step.name}
                    </span>

                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Detailed Itemized Receipt and Shipping Address */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '40px', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '40px' }}>
          
          {/* Shipping recipient & payment details */}
          <div>
            <h4 style={{ fontSize: '16px', marginBottom: '20px', fontWeight: 700, borderLeft: '3px solid #6366f1', paddingLeft: '10px' }}>
              Shipping Parameters
            </h4>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', color: 'var(--text-muted)', fontSize: '14px' }}>
              <div>
                <span style={{ fontSize: '10px', color: 'var(--text-dim)', display: 'block', fontWeight: 600, textTransform: 'uppercase' }}>
                  Recipient & Address
                </span>
                <span style={{ color: 'var(--text-main)', display: 'block', marginTop: '4px', lineHeight: '1.5' }}>
                  {order.shippingAddress}
                </span>
              </div>

              <div>
                <span style={{ fontSize: '10px', color: 'var(--text-dim)', display: 'block', fontWeight: 600, textTransform: 'uppercase' }}>
                  Chosen Payment Method
                </span>
                <span style={{ color: 'var(--text-main)', display: 'block', marginTop: '4px' }}>
                  {order.paymentMethod || 'Credit Card (Secure Auth)'}
                </span>
              </div>
            </div>
          </div>

          {/* Receipt details */}
          <div>
            <h4 style={{ fontSize: '16px', marginBottom: '20px', fontWeight: 700, borderLeft: '3px solid #a855f7', paddingLeft: '10px' }}>
              Order Review
            </h4>

            {/* List items */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '24px' }}>
              {order.items && order.items.map(item => (
                <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                      {item.quantity} x
                    </span>
                    <span style={{ fontSize: '13px', color: 'var(--text-main)', fontWeight: 600 }}>
                      {item.product ? item.product.name : 'Premium Goods'}
                    </span>
                  </div>
                  
                  <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-muted)' }}>
                    ${(Number(item.price) * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>

            {/* Grand summary total */}
            <div 
              style={{ 
                borderTop: '1px dashed rgba(255,255,255,0.08)', 
                paddingTop: '16px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center' 
              }}
            >
              <span style={{ fontSize: '14px', color: 'var(--text-muted)', fontWeight: 600 }}>
                Total Paid Amount
              </span>
              <span 
                style={{ 
                  fontSize: '22px', 
                  fontWeight: 800, 
                  fontFamily: 'var(--font-display)',
                  color: '#fff' 
                }}
                className="glow-text"
              >
                ${Number(order.total).toFixed(2)}
              </span>
            </div>
          </div>

        </div>

      </GlassCard>
    </div>
  );
};
export default OrderTracking;
