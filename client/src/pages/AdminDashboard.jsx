import React, { useState, useEffect } from 'react';
import api from '../utils/api.js';
import GlassCard from '../components/GlassCard.jsx';

export const AdminDashboard = ({ showToast }) => {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal controls
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null); // If null, we are ADDING a product

  // Form Fields
  const [prodName, setProdName] = useState('');
  const [prodDesc, setProdDesc] = useState('');
  const [prodPrice, setProdPrice] = useState('');
  const [prodImage, setProdImage] = useState('');
  const [prodCategory, setProdCategory] = useState('Electronics');
  const [prodStock, setProdStock] = useState(10);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const prodData = await api.get('/products');
      const orderData = await api.get('/orders/all-orders');
      setProducts(prodData);
      setOrders(orderData);
    } catch (err) {
      console.error('Error fetching admin dashboard:', err);
      showToast('Could not fetch administrative datasets.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Compute analytics
  const totalSales = orders
    .filter(o => o.status !== 'Cancelled')
    .reduce((sum, o) => sum + Number(o.total), 0);

  const lowStockCount = products.filter(p => p.stock < 5).length;

  const handleOpenAddModal = () => {
    setEditingProduct(null);
    setProdName('');
    setProdDesc('');
    setProdPrice('');
    setProdImage('');
    setProdCategory('Electronics');
    setProdStock(10);
    setIsProductModalOpen(true);
  };

  const handleOpenEditModal = (product) => {
    setEditingProduct(product);
    setProdName(product.name);
    setProdDesc(product.description);
    setProdPrice(product.price);
    setProdImage(product.image);
    setProdCategory(product.category);
    setProdStock(product.stock);
    setIsProductModalOpen(true);
  };

  const handleDeleteProduct = async (productId) => {
    if (!window.confirm('Are you absolutely sure you want to delete this premium product from the catalog?')) return;
    try {
      await api.delete(`/products/${productId}`);
      showToast('Product successfully deleted.', 'success');
      fetchDashboardData();
    } catch (err) {
      showToast(err.message || 'Deletion failed.', 'error');
    }
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    if (!prodName || !prodDesc || prodPrice === '' || !prodImage || prodStock === '') {
      showToast('Please fill out all product details.', 'error');
      return;
    }

    const payload = {
      name: prodName,
      description: prodDesc,
      price: Number(prodPrice),
      image: prodImage,
      category: prodCategory,
      stock: Number(prodStock)
    };

    try {
      if (editingProduct) {
        // Edit Product
        await api.put(`/products/${editingProduct.id}`, payload);
        showToast('Product specifications updated successfully!', 'success');
      } else {
        // Create Product
        await api.post('/products', payload);
        showToast('New product added to catalog.', 'success');
      }
      setIsProductModalOpen(false);
      fetchDashboardData();
    } catch (err) {
      showToast(err.message || 'Saving failed.', 'error');
    }
  };

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await api.put(`/orders/${orderId}/status`, { status: newStatus });
      showToast(`Order status updated to "${newStatus}"!`, 'success');
      fetchDashboardData();
    } catch (err) {
      showToast(err.message || 'Failed to update order status.', 'error');
    }
  };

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

  return (
    <div className="animate-slide-up" style={{ paddingBottom: '80px' }}>
      
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' }}>
        <h2 style={{ fontSize: '32px', fontFamily: 'var(--font-display)' }} className="glow-text">
          ⚙️ Admin Operations Control
        </h2>
        <button className="glow-btn" onClick={handleOpenAddModal}>
          + Create Product
        </button>
      </div>

      {/* Analytics widgets row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '40px' }}>
        <GlassCard style={{ padding: '20px', background: 'rgba(99, 102, 241, 0.08)', borderGlow: 'rgba(99,102,241,0.2)' }}>
          <span style={{ fontSize: '11px', color: 'var(--text-dim)', fontWeight: 700, textTransform: 'uppercase' }}>Total Revenue</span>
          <h3 style={{ fontSize: '28px', color: '#fff', marginTop: '6px', fontFamily: 'var(--font-display)', fontWeight: 800 }}>
            ${totalSales.toFixed(2)}
          </h3>
        </GlassCard>

        <GlassCard style={{ padding: '20px', background: 'rgba(168, 85, 247, 0.08)' }}>
          <span style={{ fontSize: '11px', color: 'var(--text-dim)', fontWeight: 700, textTransform: 'uppercase' }}>Orders Handled</span>
          <h3 style={{ fontSize: '28px', color: '#fff', marginTop: '6px', fontFamily: 'var(--font-display)', fontWeight: 800 }}>
            {orders.length}
          </h3>
        </GlassCard>

        <GlassCard style={{ padding: '20px', background: 'rgba(16, 185, 129, 0.08)' }}>
          <span style={{ fontSize: '11px', color: 'var(--text-dim)', fontWeight: 700, textTransform: 'uppercase' }}>Total Products</span>
          <h3 style={{ fontSize: '28px', color: '#fff', marginTop: '6px', fontFamily: 'var(--font-display)', fontWeight: 800 }}>
            {products.length}
          </h3>
        </GlassCard>

        <GlassCard style={{ padding: '20px', background: lowStockCount > 0 ? 'rgba(239, 68, 68, 0.08)' : 'rgba(255,255,255,0.02)' }}>
          <span style={{ fontSize: '11px', color: 'var(--text-dim)', fontWeight: 700, textTransform: 'uppercase' }}>Stock Alerts (&lt;5)</span>
          <h3 style={{ fontSize: '28px', color: lowStockCount > 0 ? '#ef4444' : '#fff', marginTop: '6px', fontFamily: 'var(--font-display)', fontWeight: 800 }}>
            {lowStockCount}
          </h3>
        </GlassCard>
      </div>

      {/* Grid: Left Column is Products; Right Column is Orders */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))', gap: '30px' }}>
        
        {/* Products inventory table panel */}
        <GlassCard style={{ padding: '24px', background: 'rgba(12, 18, 38, 0.4)' }}>
          <h4 style={{ fontSize: '16px', marginBottom: '20px', fontWeight: 700, borderLeft: '3px solid #6366f1', paddingLeft: '10px' }}>
            Products Inventory Manager
          </h4>
          
          <div style={{ overflowY: 'auto', maxHeight: '400px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {products.map(prod => (
              <div 
                key={prod.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '12px',
                  background: 'rgba(255,255,255,0.02)',
                  border: '1px solid rgba(255,255,255,0.04)',
                  borderRadius: '10px'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <img src={prod.image} alt={prod.name} style={{ width: '40px', height: '40px', objectFit: 'cover', borderRadius: '6px' }} />
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-main)' }}>{prod.name}</span>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                      Stock: <strong style={{ color: prod.stock < 5 ? '#f87171' : '#34d399' }}>{prod.stock}</strong> | ${Number(prod.price).toFixed(2)}
                    </span>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '10px' }}>
                  <button 
                    onClick={() => handleOpenEditModal(prod)}
                    style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)', color: 'var(--accent-purple)', padding: '6px 12px', borderRadius: '4px', fontSize: '11px', fontWeight: 600, cursor: 'pointer' }}
                  >
                    Edit
                  </button>
                  <button 
                    onClick={() => handleDeleteProduct(prod.id)}
                    style={{ background: 'rgba(239, 68, 68, 0.05)', border: '1px solid rgba(239, 68, 68, 0.1)', color: '#f87171', padding: '6px 12px', borderRadius: '4px', fontSize: '11px', fontWeight: 600, cursor: 'pointer' }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </GlassCard>

        {/* Live Client Orders list tracker */}
        <GlassCard style={{ padding: '24px', background: 'rgba(12, 18, 38, 0.4)' }}>
          <h4 style={{ fontSize: '16px', marginBottom: '20px', fontWeight: 700, borderLeft: '3px solid #a855f7', paddingLeft: '10px' }}>
            Live Client Orders status
          </h4>

          <div style={{ overflowY: 'auto', maxHeight: '400px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {orders.length === 0 ? (
              <p style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)', fontSize: '13px' }}>
                No active orders in the database.
              </p>
            ) : (
              orders.map(order => (
                <div 
                  key={order.id}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    padding: '16px',
                    background: 'rgba(255,255,255,0.01)',
                    border: '1px solid rgba(255,255,255,0.04)',
                    borderRadius: '10px',
                    gap: '12px'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-dim)' }}>
                        ORDER #LUX-00{order.id}
                      </span>
                      <span style={{ fontSize: '13px', color: 'var(--text-main)', marginTop: '2px', fontWeight: 600 }}>
                        Total Paid: <strong>${Number(order.total).toFixed(2)}</strong>
                      </span>
                    </div>

                    {/* Status updater dropdown */}
                    <select
                      value={order.status}
                      onChange={(e) => handleStatusChange(order.id, e.target.value)}
                      style={{
                        background: 'rgba(10, 15, 30, 0.9)',
                        color: 
                          order.status === 'Delivered' ? '#34d399' :
                          order.status === 'Cancelled' ? '#f87171' :
                          order.status === 'Shipped' ? '#60a5fa' :
                          '#fbbf24',
                        border: '1px solid rgba(255,255,255,0.08)',
                        borderRadius: '6px',
                        padding: '6px 10px',
                        fontSize: '11px',
                        fontWeight: 700,
                        outline: 'none',
                        cursor: 'pointer'
                      }}
                    >
                      <option value="Placed">Placed</option>
                      <option value="Processing">Processing</option>
                      <option value="Shipped">Shipped</option>
                      <option value="Out for Delivery">Out for Delivery</option>
                      <option value="Delivered">Delivered</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </div>
                  
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)', lineHeight: '1.4' }}>
                    📍 {order.shippingAddress}
                  </span>
                </div>
              ))
            )}
          </div>
        </GlassCard>

      </div>

      {/* Product Creator & Editor Overlay Modal */}
      {isProductModalOpen && (
        <div 
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            background: 'rgba(5, 8, 17, 0.75)',
            backdropFilter: 'blur(10px)',
            zIndex: 99999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
            animation: 'fadeIn 0.3s ease'
          }}
        >
          <GlassCard style={{ width: '100%', maxWidth: '500px', padding: '36px', background: 'rgba(10,15,30,0.95)' }}>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h3 style={{ fontSize: '20px', fontFamily: 'var(--font-display)' }} className="glow-text">
                {editingProduct ? 'Edit Product Specifications' : 'Catalog New Product'}
              </h3>
              <button 
                onClick={() => setIsProductModalOpen(false)}
                style={{ background: 'none', border: 'none', color: '#9ca3af', cursor: 'pointer', fontSize: '16px' }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveProduct} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              
              <div>
                <label className="glass-label">Product Name</label>
                <input 
                  type="text" 
                  className="glass-input" 
                  value={prodName}
                  onChange={(e) => setProdName(e.target.value)}
                  placeholder="e.g. Lumina Ambient Orb"
                  required
                />
              </div>

              <div>
                <label className="glass-label">Product Description</label>
                <textarea 
                  className="glass-input" 
                  value={prodDesc}
                  onChange={(e) => setProdDesc(e.target.value)}
                  placeholder="Provide luxury detail descriptions of items..."
                  rows="3"
                  required
                ></textarea>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label className="glass-label">Retail Price ($)</label>
                  <input 
                    type="number" 
                    step="0.01"
                    className="glass-input" 
                    value={prodPrice}
                    onChange={(e) => setProdPrice(e.target.value)}
                    placeholder="199.99"
                    required
                  />
                </div>
                <div>
                  <label className="glass-label">Initial Stock</label>
                  <input 
                    type="number" 
                    className="glass-input" 
                    value={prodStock}
                    onChange={(e) => setProdStock(e.target.value)}
                    placeholder="15"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="glass-label">Category</label>
                <select
                  value={prodCategory}
                  onChange={(e) => setProdCategory(e.target.value)}
                  className="glass-input"
                  style={{ background: 'rgba(10,15,30,0.9)', color: '#fff', cursor: 'pointer' }}
                >
                  <option value="Electronics">Electronics</option>
                  <option value="Apparel">Apparel</option>
                  <option value="Accessories">Accessories</option>
                  <option value="Home Decor">Home Decor</option>
                </select>
              </div>

              <div>
                <label className="glass-label">High-Res Image URL</label>
                <input 
                  type="url" 
                  className="glass-input" 
                  value={prodImage}
                  onChange={(e) => setProdImage(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  required
                />
              </div>

              <button type="submit" className="glow-btn" style={{ marginTop: '10px', padding: '14px' }}>
                {editingProduct ? 'Commit Specifications' : 'Inject Product to Database'}
              </button>

            </form>

          </GlassCard>
        </div>
      )}

    </div>
  );
};
export default AdminDashboard;
