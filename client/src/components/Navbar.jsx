import React, { useContext } from 'react';
import { AuthContext } from '../context/AuthContext.jsx';
import { CartContext } from '../context/CartContext.jsx';

export const Navbar = ({ onCartClick, activeTab, setActiveTab }) => {
  const { user, logoutUser } = useContext(AuthContext);
  const { cartCount, badgePop } = useContext(CartContext);

  const handleNavClick = (tab) => {
    setActiveTab(tab);
  };

  return (
    <header 
      className="glass-panel"
      style={{
        position: 'sticky',
        top: '16px',
        margin: '16px auto',
        width: 'calc(100% - 32px)',
        maxWidth: '1200px',
        zIndex: 1000,
        padding: '12px 24px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        background: 'rgba(10, 15, 30, 0.7)',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.3)',
      }}
    >
      {/* Brand Logo */}
      <div 
        onClick={() => handleNavClick('store')}
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: '22px',
          fontWeight: 800,
          letterSpacing: '0.15em',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}
      >
        <span style={{ 
          background: 'var(--gradient-glow)', 
          width: '12px', 
          height: '12px', 
          borderRadius: '50%',
          boxShadow: '0 0 10px #8b5cf6' 
        }}></span>
        <span className="glow-text">GLASS•LUX</span>
      </div>

      {/* Nav Menu Links */}
      <nav style={{ display: 'flex', gap: '24px', alignItems: 'center' }}>
        <button
          onClick={() => handleNavClick('store')}
          style={{
            background: 'none',
            border: 'none',
            color: activeTab === 'store' ? 'var(--text-main)' : 'var(--text-muted)',
            fontWeight: activeTab === 'store' ? 600 : 500,
            fontSize: '14px',
            cursor: 'pointer',
            position: 'relative',
          }}
        >
          Catalog
          {activeTab === 'store' && (
            <span style={{
              position: 'absolute',
              bottom: '-6px',
              left: '0',
              width: '100%',
              height: '2px',
              background: 'var(--gradient-glow)',
              borderRadius: '2px'
            }}></span>
          )}
        </button>

        {user && (
          <button
            onClick={() => handleNavClick('orders')}
            style={{
              background: 'none',
              border: 'none',
              color: activeTab === 'orders' ? 'var(--text-main)' : 'var(--text-muted)',
              fontWeight: activeTab === 'orders' ? 600 : 500,
              fontSize: '14px',
              cursor: 'pointer',
              position: 'relative',
            }}
          >
            My Orders
            {activeTab === 'orders' && (
              <span style={{
                position: 'absolute',
                bottom: '-6px',
                left: '0',
                width: '100%',
                height: '2px',
                background: 'var(--gradient-glow)',
                borderRadius: '2px'
              }}></span>
            )}
          </button>
        )}

        {user && user.role === 'admin' && (
          <button
            onClick={() => handleNavClick('admin')}
            style={{
              background: 'none',
              border: 'none',
              color: activeTab === 'admin' ? '#c084fc' : 'var(--text-muted)',
              fontWeight: activeTab === 'admin' ? 700 : 500,
              fontSize: '14px',
              cursor: 'pointer',
              position: 'relative',
            }}
          >
            ⚙️ Admin Panel
            {activeTab === 'admin' && (
              <span style={{
                position: 'absolute',
                bottom: '-6px',
                left: '0',
                width: '100%',
                height: '2px',
                background: 'var(--gradient-glow)',
                borderRadius: '2px'
              }}></span>
            )}
          </button>
        )}
      </nav>

      {/* User Area & Cart Action */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
        {/* Shopping Cart Button */}
        <button
          onClick={onCartClick}
          style={{
            background: 'rgba(255,255,255,0.04)',
            border: '1px solid rgba(255,255,255,0.06)',
            borderRadius: '50%',
            width: '42px',
            height: '42px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            position: 'relative',
          }}
          className="glass-panel-hover"
        >
          <span style={{ fontSize: '18px' }}>🛒</span>
          {cartCount > 0 && (
            <span
              className={badgePop ? 'animate-pop' : ''}
              style={{
                position: 'absolute',
                top: '-4px',
                right: '-4px',
                background: 'var(--gradient-glow)',
                color: '#fff',
                fontSize: '11px',
                fontWeight: 800,
                borderRadius: '50%',
                width: '20px',
                height: '20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 0 8px rgba(168, 85, 247, 0.6)',
              }}
            >
              {cartCount}
            </span>
          )}
        </button>

        {/* User Auth Action */}
        {user ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
              <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-main)' }}>{user.name}</span>
              <span style={{ fontSize: '9px', fontWeight: 600, color: user.role === 'admin' ? '#c084fc' : 'var(--text-muted)' }}>
                {user.role.toUpperCase()}
              </span>
            </div>
            <button
              onClick={() => {
                logoutUser();
                setActiveTab('store');
              }}
              style={{
                background: 'rgba(239, 68, 68, 0.1)',
                border: '1px solid rgba(239, 68, 68, 0.2)',
                color: '#f87171',
                padding: '6px 12px',
                borderRadius: '6px',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Log Out
            </button>
          </div>
        ) : (
          <button
            onClick={() => handleNavClick('login')}
            className="glow-btn"
            style={{
              padding: '8px 18px',
              fontSize: '12px',
              borderRadius: '6px',
            }}
          >
            Sign In
          </button>
        )}
      </div>
    </header>
  );
};
export default Navbar;
