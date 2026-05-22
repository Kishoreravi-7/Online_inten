import React, { useState, useEffect } from 'react';
import api from '../utils/api.js';
import GlassCard from '../components/GlassCard.jsx';

export const Orders = ({ setSelectedOrderId, setActiveTab, showToast }) => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const data = await api.get('/orders/my-orders');
      setOrders(data);
    } catch (err) {
      console.error('Error fetching orders:', err);
      showToast('Could not fetch purchase history.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleTrackClick = (orderId) => {
    setSelectedOrderId(orderId);
    setActiveTab('order-tracking');
  };

  return (
    <div className="animate-slide-up" style={{ paddingBottom: '80px' }}>
      
      <h2 style={{ fontSize: '32px', marginBottom: '32px', fontFamily: 'var(--font-display)' }} className="glow-text">
        Purchase History
      </h2>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px 0' }}>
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
      ) : orders.length === 0 ? (
        <GlassCard 
          style={{ 
            padding: '60px 20px', 
            textAlign: 'center', 
            border: '1px dashed rgba(255,255,255,0.06)' 
          }}
        >
          <span style={{ fontSize: '36px' }}>📦</span>
          <h3 style={{ fontSize: '18px', marginTop: '16px', color: 'var(--text-main)' }}>No Orders Placed Yet</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginTop: '8px', marginBottom: '24px' }}>
            You haven't made any purchases in this store yet. 
          </p>
          <button
            onClick={() => setActiveTab('store')}
            className="glow-btn"
            style={{ padding: '12px 24px', fontSize: '13px' }}
          >
            Browse Premium Catalog
          </button>
        </GlassCard>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {orders.map((order) => (
            <GlassCard 
              key={order.id} 
              style={{ 
                padding: '24px 30px', 
                background: 'rgba(12, 18, 38, 0.4)',
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '20px'
              }}
              className="glass-panel-hover"
            >
              
              {/* Left Side: Order Identifiers */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <span style={{ fontSize: '12px', color: 'var(--text-dim)', fontWeight: 700, letterSpacing: '0.05em' }}>
                  ORDER ID: #LUX-00{order.id}
                </span>
                <span style={{ fontSize: '14px', color: 'var(--text-main)', fontWeight: 600 }}>
                  Placed on: {new Date(order.createdAt).toLocaleDateString(undefined, { dateStyle: 'long' })}
                </span>
                <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                  Items Count: {order.items ? order.items.reduce((acc, curr) => acc + curr.quantity, 0) : 1} products
                </span>
              </div>

              {/* Center Side: Order Totals & Payment Method */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', minWidth: '150px' }}>
                <span style={{ fontSize: '11px', color: 'var(--text-dim)', fontWeight: 700, textTransform: 'uppercase' }}>
                  Total Payment
                </span>
                <span style={{ fontSize: '18px', fontWeight: 800, fontFamily: 'var(--font-display)' }}>
                  ${Number(order.total).toFixed(2)}
                </span>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                  via Credit Card
                </span>
              </div>

              {/* Right Side: Order Status Tag & Action */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                {/* Status tag */}
                <span 
                  style={{
                    padding: '6px 14px',
                    borderRadius: '30px',
                    fontSize: '12px',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.02em',
                    background: 
                      order.status === 'Delivered' ? 'rgba(16, 185, 129, 0.1)' :
                      order.status === 'Cancelled' ? 'rgba(239, 68, 68, 0.1)' :
                      order.status === 'Shipped' ? 'rgba(59, 130, 246, 0.1)' :
                      'rgba(245, 158, 11, 0.1)',
                    color: 
                      order.status === 'Delivered' ? '#34d399' :
                      order.status === 'Cancelled' ? '#f87171' :
                      order.status === 'Shipped' ? '#60a5fa' :
                      '#fbbf24',
                    border: '1px solid',
                    borderColor: 
                      order.status === 'Delivered' ? 'rgba(16, 185, 129, 0.2)' :
                      order.status === 'Cancelled' ? 'rgba(239, 68, 68, 0.2)' :
                      order.status === 'Shipped' ? 'rgba(59, 130, 246, 0.2)' :
                      'rgba(245, 158, 11, 0.2)',
                  }}
                >
                  {order.status}
                </span>

                {/* Track Button */}
                <button
                  onClick={() => handleTrackClick(order.id)}
                  className="glow-btn"
                  style={{ padding: '8px 18px', fontSize: '12px', borderRadius: '6px' }}
                >
                  Track Order
                </button>
              </div>

            </GlassCard>
          ))}
        </div>
      )}
    </div>
  );
};
export default Orders;
