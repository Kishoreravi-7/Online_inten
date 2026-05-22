import React, { useState, useContext } from 'react';
import { CartContext } from '../context/CartContext.jsx';
import api from '../utils/api.js';
import GlassCard from '../components/GlassCard.jsx';

export const Checkout = ({ setActiveTab, setSelectedOrderId, showToast }) => {
  const { cartItems, cartTotal, clearCart } = useContext(CartContext);

  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [loading, setLoading] = useState(false);
  const [orderDone, setOrderDone] = useState(false);

  // Totals calculations
  const shippingFee = cartTotal > 300 ? 0 : 15.00;
  const estimatedTax = cartTotal * 0.07;
  const grandTotal = cartTotal + shippingFee + estimatedTax;

  // Credit Card formatting (inserts space every 4 digits)
  const handleCardNumberChange = (e) => {
    let value = e.target.value.replace(/\D/g, ''); // Numbers only
    if (value.length > 16) value = value.slice(0, 16);
    const formatted = value.match(/.{1,4}/g)?.join(' ') || '';
    setCardNumber(formatted);
  };

  // Expiry formatting (MM/YY)
  const handleExpiryChange = (e) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 4) value = value.slice(0, 4);
    if (value.length > 2) {
      value = `${value.slice(0, 2)}/${value.slice(2)}`;
    }
    setExpiry(value);
  };

  // CVV formatting
  const handleCvvChange = (e) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 3) value = value.slice(0, 3);
    setCvv(value);
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (cartItems.length === 0) {
      showToast('Cannot place order: Cart is empty!', 'error');
      return;
    }
    if (!name || !address || !cardNumber || !expiry || !cvv) {
      showToast('Please fill out all shipping & billing fields.', 'error');
      return;
    }

    setLoading(true);

    try {
      // Map cartItems to server-expected schema
      const itemsPayload = cartItems.map(item => ({
        productId: item.product.id,
        quantity: item.quantity
      }));

      // Send to API
      const result = await api.post('/orders', {
        items: itemsPayload,
        shippingAddress: `${name}, ${address}`,
        paymentMethod: `Credit Card (Ending in ${cardNumber.slice(-4)})`
      });

      // Clear Shopping Cart and play completion checkmark
      clearCart();
      setSelectedOrderId(result.orderId);
      setOrderDone(true);
      showToast('Payment processed. Order placed!', 'success');

      // Short delay for user to admire the success tick, then redirect to tracking
      setTimeout(() => {
        setActiveTab('orders'); // Redirect to orders tracking list
      }, 2500);

    } catch (err) {
      console.error('Checkout error:', err);
      showToast(err.message || 'Payment processing failed.', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (orderDone) {
    return (
      <div 
        className="animate-fade-in"
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: 'calc(100vh - 200px)',
          textAlign: 'center'
        }}
      >
        <div 
          style={{
            width: '80px',
            height: '80px',
            borderRadius: '50%',
            background: 'rgba(16, 185, 129, 0.1)',
            border: '2px solid #10b981',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '40px',
            color: '#10b981',
            marginBottom: '24px',
            boxShadow: '0 0 25px rgba(16, 185, 129, 0.3)',
            animation: 'scalePop 0.5s ease both'
          }}
        >
          ✓
        </div>
        <h2 style={{ fontSize: '32px', marginBottom: '12px' }} className="glow-text">
          Transaction Authorized!
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '15px', maxWidth: '400px' }}>
          Your payment was processed successfully. 
          Redirecting you to your order history to track your shipment...
        </p>
      </div>
    );
  }

  return (
    <div className="animate-slide-up" style={{ paddingBottom: '80px' }}>
      
      <h2 style={{ fontSize: '32px', marginBottom: '32px', fontFamily: 'var(--font-display)' }} className="glow-text">
        Secure Checkout
      </h2>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '40px' }}>
        
        {/* Left Column: Form Sheets */}
        <form onSubmit={handlePlaceOrder}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
            
            {/* Step 1: Shipping Addresses */}
            <GlassCard style={{ padding: '30px', background: 'rgba(12, 18, 38, 0.5)' }}>
              <h3 style={{ fontSize: '18px', marginBottom: '20px', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '10px' }}>
                1. Shipping Address
              </h3>
              
              <div style={{ marginBottom: '20px' }}>
                <label className="glass-label">Recipient's Full Name</label>
                <input 
                  type="text" 
                  className="glass-input" 
                  placeholder="e.g. Kishore R"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="glass-label">Delivery Address Details</label>
                <textarea 
                  className="glass-input" 
                  placeholder="Street Address, Suite, City, State, ZIP Code"
                  rows="3"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  style={{ resize: 'vertical' }}
                  required
                ></textarea>
              </div>
            </GlassCard>

            {/* Step 2: Payment Details with formatting */}
            <GlassCard style={{ padding: '30px', background: 'rgba(12, 18, 38, 0.5)' }}>
              <h3 style={{ fontSize: '18px', marginBottom: '20px', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '10px' }}>
                2. Billing Details
              </h3>

              <div style={{ marginBottom: '20px' }}>
                <label className="glass-label">Cardholder's Name</label>
                <input 
                  type="text" 
                  className="glass-input" 
                  placeholder="NAME ON CARD"
                  required
                />
              </div>

              <div style={{ marginBottom: '20px' }}>
                <label className="glass-label">Credit Card Number</label>
                <input 
                  type="text" 
                  className="glass-input" 
                  placeholder="0000 0000 0000 0000"
                  value={cardNumber}
                  onChange={handleCardNumberChange}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                <div>
                  <label className="glass-label">Expiration Date</label>
                  <input 
                    type="text" 
                    className="glass-input" 
                    placeholder="MM/YY"
                    value={expiry}
                    onChange={handleExpiryChange}
                    required
                  />
                </div>
                <div>
                  <label className="glass-label">CVV Security Code</label>
                  <input 
                    type="password" 
                    className="glass-input" 
                    placeholder="•••"
                    value={cvv}
                    onChange={handleCvvChange}
                    required
                  />
                </div>
              </div>
            </GlassCard>
            
          </div>
        </form>

        {/* Right Column: Order Summaries & Estimates */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
          
          <GlassCard style={{ padding: '30px', background: 'rgba(12, 18, 38, 0.7)' }}>
            <h3 style={{ fontSize: '18px', marginBottom: '20px', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '10px' }}>
              Order Review
            </h3>

            {/* List items in review */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '28px', maxHeight: '200px', overflowY: 'auto', paddingRight: '6px' }}>
              {cartItems.map(item => (
                <div key={item.product.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{ fontSize: '12px', background: 'rgba(255,255,255,0.06)', borderRadius: '4px', padding: '4px 8px', fontWeight: 700 }}>
                      {item.quantity}x
                    </span>
                    <span style={{ fontSize: '13px', color: 'var(--text-main)', fontWeight: 600 }}>{item.product.name}</span>
                  </div>
                  <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-muted)' }}>
                    ₹{(Number(item.product.price) * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>

            {/* Calculation rows */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '20px', marginBottom: '24px' }}>
              
              <div style={{ display: 'flex', justifySelf: 'stretch', justifyContent: 'space-between', fontSize: '13px', color: 'var(--text-muted)' }}>
                <span>Subtotal</span>
                <span>${cartTotal.toFixed(2)}</span>
              </div>

              <div style={{ display: 'flex', justifySelf: 'stretch', justifyContent: 'space-between', fontSize: '13px', color: 'var(--text-muted)' }}>
                <span>Shipping & Handling</span>
                <span>{shippingFee === 0 ? 'FREE' : `$${shippingFee.toFixed(2)}`}</span>
              </div>

              <div style={{ display: 'flex', justifySelf: 'stretch', justifyContent: 'space-between', fontSize: '13px', color: 'var(--text-muted)' }}>
                <span>Estimated VAT (7%)</span>
                <span>${estimatedTax.toFixed(2)}</span>
              </div>

              <div 
                style={{ 
                  display: 'flex', 
                  justifySelf: 'stretch', 
                  justifyContent: 'space-between', 
                  fontSize: '18px', 
                  fontWeight: 800, 
                  color: '#fff', 
                  fontFamily: 'var(--font-display)',
                  borderTop: '1px dashed rgba(255,255,255,0.08)',
                  paddingTop: '12px',
                  marginTop: '4px' 
                }}
              >
                <span>Grand Total</span>
                <span className="glow-text">${grandTotal.toFixed(2)}</span>
              </div>

            </div>

            {/* Action Pay Button */}
            <button
              onClick={handlePlaceOrder}
              className="glow-btn"
              style={{
                width: '100%',
                padding: '16px',
                fontSize: '15px'
              }}
              disabled={loading || cartItems.length === 0}
            >
              {loading ? 'Authorizing Credit Card...' : `Authorize & Pay $${grandTotal.toFixed(2)}`}
            </button>
            
          </GlassCard>

        </div>

      </div>

    </div>
  );
};
export default Checkout;
