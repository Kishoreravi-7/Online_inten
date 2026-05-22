import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext.jsx';
import GlassCard from '../components/GlassCard.jsx';

export const Login = ({ setActiveTab, showToast }) => {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { loginUser, registerUser } = useContext(AuthContext);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isRegister) {
        if (!name || !email || !password) {
          throw new Error('All fields are required.');
        }
        await registerUser(name, email, password);
        showToast('Account registered successfully!', 'success');
      } else {
        if (!email || !password) {
          throw new Error('Email and password are required.');
        }
        await loginUser(email, password);
        showToast('Welcome back to GLASS•LUX!', 'success');
      }
      setActiveTab('store');
    } catch (err) {
      setError(err.message || 'Authentication failed. Please check your credentials.');
      showToast(err.message || 'Authentication failed.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div 
      className="animate-slide-up"
      style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '60px 20px',
        minHeight: 'calc(100vh - 120px)'
      }}
    >
      <GlassCard 
        style={{
          width: '100%',
          maxWidth: '450px',
          padding: '40px',
          background: 'rgba(12, 18, 38, 0.75)',
          boxShadow: '0 20px 50px rgba(0, 0, 0, 0.5), 0 0 30px rgba(99, 102, 241, 0.15)',
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <h2 style={{ fontSize: '28px', marginBottom: '8px' }} className="glow-text">
            {isRegister ? 'Create Account' : 'Welcome Back'}
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
            {isRegister ? 'Join the premium shopping experience' : 'Sign in to access your dashboard'}
          </p>
        </div>

        {error && (
          <div 
            style={{
              background: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid rgba(239, 68, 68, 0.2)',
              color: '#f87171',
              padding: '12px 16px',
              borderRadius: '8px',
              fontSize: '13px',
              marginBottom: '20px',
              lineHeight: '1.4'
            }}
          >
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {isRegister && (
            <div style={{ marginBottom: '20px' }}>
              <label className="glass-label">Full Name</label>
              <input 
                type="text" 
                className="glass-input" 
                placeholder="e.g. Kishore R"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
          )}

          <div style={{ marginBottom: '20px' }}>
            <label className="glass-label">Email Address</label>
            <input 
              type="email" 
              className="glass-input" 
              placeholder="e.g. user@ecommerce.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div style={{ marginBottom: '28px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label className="glass-label">Password</label>
            </div>
            <input 
              type="password" 
              className="glass-input" 
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button 
            type="submit" 
            className="glow-btn"
            style={{ width: '100%', padding: '14px', fontSize: '15px' }}
            disabled={loading}
          >
            {loading ? 'Authenticating...' : isRegister ? 'Sign Up' : 'Sign In'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '24px' }}>
          <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>
            {isRegister ? 'Already have an account?' : "Don't have an account?"}
            <button
              onClick={() => {
                setIsRegister(!isRegister);
                setError('');
              }}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--accent-purple)',
                fontWeight: 700,
                cursor: 'pointer',
                marginLeft: '6px',
                textDecoration: 'underline'
              }}
            >
              {isRegister ? 'Sign In' : 'Sign Up'}
            </button>
          </p>
        </div>

        {/* Demo Hint */}
        <div 
          style={{
            marginTop: '30px',
            padding: '12px',
            background: 'rgba(255,255,255,0.02)',
            border: '1px solid rgba(255,255,255,0.05)',
            borderRadius: '8px',
            fontSize: '11px',
            color: 'var(--text-dim)',
            lineHeight: '1.5',
            textAlign: 'center'
          }}
        >
          🔑 <strong>Quick Testing:</strong><br />
          Customer: <code>user@ecommerce.com</code> / <code>password123</code><br />
          Administrator: <code>admin@ecommerce.com</code> / <code>password123</code>
        </div>
      </GlassCard>
    </div>
  );
};
export default Login;
