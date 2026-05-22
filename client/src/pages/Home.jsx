import React, { useState, useEffect, useContext } from 'react';
import api from '../utils/api.js';
import GlassCard from '../components/GlassCard.jsx';
import { CartContext } from '../context/CartContext.jsx';

export const Home = ({ setSelectedProductId, setActiveTab, showToast }) => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState(['All', 'Electronics', 'Apparel', 'Accessories', 'Home Decor']);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOption, setSortOption] = useState('rating');
  const [loading, setLoading] = useState(true);

  const { addToCart } = useContext(CartContext);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const endpoint = `/products?category=${selectedCategory}&search=${searchQuery}&sort=${sortOption}`;
      const data = await api.get(endpoint);
      setProducts(data);
    } catch (err) {
      console.error('Error fetching catalog:', err);
      showToast('Could not sync store catalog.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [selectedCategory, sortOption]); // Trigger on pill filter or sorting change

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchProducts();
  };

  const handleQuickAdd = (product, e) => {
    e.stopPropagation(); // Stop from triggering card selection click
    try {
      addToCart(product, 1);
      showToast(`Added ${product.name} to cart!`, 'success');
    } catch (error) {
      showToast(error.message, 'error');
    }
  };

  const handleProductCardClick = (productId) => {
    setSelectedProductId(productId);
    setActiveTab('product-detail');
  };

  return (
    <div className="animate-slide-up" style={{ paddingBottom: '80px' }}>
      
      {/* 🚀 Visual Premium Hero Banner */}
      <section 
        style={{
          position: 'relative',
          padding: '60px 40px',
          borderRadius: '24px',
          overflow: 'hidden',
          marginBottom: '40px',
          background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.15) 0%, rgba(168, 85, 247, 0.15) 100%)',
          border: '1px solid rgba(255,255,255,0.06)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          boxShadow: 'inset 0 0 50px rgba(99, 102, 241, 0.1)'
        }}
      >
        <div 
          style={{
            position: 'absolute',
            top: '-20%',
            left: '30%',
            width: '300px',
            height: '300px',
            background: 'radial-gradient(circle, rgba(168, 85, 247, 0.2) 0%, transparent 60%)',
            filter: 'blur(30px)',
            pointerEvents: 'none'
          }}
        ></div>

        <span 
          style={{ 
            fontSize: '11px', 
            fontWeight: 800, 
            letterSpacing: '0.25em', 
            color: 'var(--accent-purple)',
            marginBottom: '12px',
            textTransform: 'uppercase'
          }}
        >
          Elevated Aesthetics • Uncompromising Quality
        </span>
        <h1 
          style={{ 
            fontSize: '44px', 
            fontWeight: 800, 
            lineHeight: '1.15', 
            letterSpacing: '-0.03em', 
            marginBottom: '16px',
            fontFamily: 'var(--font-display)' 
          }}
        >
          Discover the <span className="glow-text">Future of Retail</span>
        </h1>
        <p 
          style={{ 
            color: 'var(--text-muted)', 
            maxWidth: '600px', 
            fontSize: '15px', 
            lineHeight: '1.6',
            marginBottom: '32px' 
          }}
        >
          Curated luxurious products designed to complement a state-of-the-art lifestyle. 
          Experience glassmorphism elements backed by instant MySQL integration.
        </p>

        {/* Catalog search bar */}
        <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: '12px', width: '100%', maxWidth: '500px' }}>
          <input
            type="text"
            className="glass-input"
            placeholder="Search premium goods..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              borderRadius: '30px',
              padding: '14px 24px',
              fontSize: '14px',
              border: '1px solid rgba(255,255,255,0.1)'
            }}
          />
          <button 
            type="submit" 
            className="glow-btn"
            style={{
              borderRadius: '30px',
              padding: '12px 28px',
              fontSize: '14px',
              flexShrink: 0
            }}
          >
            Search
          </button>
        </form>
      </section>

      {/* Filter and Categorization Shelf */}
      <div 
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '20px',
          marginBottom: '32px',
          paddingBottom: '16px',
          borderBottom: '1px solid rgba(255,255,255,0.05)'
        }}
      >
        {/* Category Pills */}
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              style={{
                background: selectedCategory === cat ? 'var(--gradient-glow)' : 'rgba(255,255,255,0.03)',
                color: selectedCategory === cat ? '#fff' : 'var(--text-muted)',
                border: '1px solid',
                borderColor: selectedCategory === cat ? 'rgba(255,255,255,0.15)' : 'rgba(255,255,255,0.05)',
                padding: '8px 18px',
                borderRadius: '30px',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
                boxShadow: selectedCategory === cat ? '0 4px 15px rgba(99, 102, 241, 0.3)' : 'none',
                transform: selectedCategory === cat ? 'translateY(-1px)' : 'none',
              }}
              className="glass-panel-hover"
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Sorting Dropdown */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
            Sort By:
          </span>
          <select
            value={sortOption}
            onChange={(e) => setSortOption(e.target.value)}
            style={{
              background: 'rgba(10, 15, 30, 0.8)',
              color: 'var(--text-main)',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: '8px',
              padding: '8px 12px',
              fontSize: '13px',
              outline: 'none',
              cursor: 'pointer'
            }}
          >
            <option value="rating">Top Rated</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Grid of Catalog Cards */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '80px 0' }}>
          <div style={{
            display: 'inline-block',
            width: '40px',
            height: '40px',
            border: '3px solid rgba(255,255,255,0.05)',
            borderTopColor: 'var(--accent-indigo)',
            borderRadius: '50%',
            animation: 'scalePop 1s infinite linear'
          }}></div>
          <p style={{ color: 'var(--text-muted)', marginTop: '16px', fontSize: '14px' }}>Syncing with MySQL database...</p>
        </div>
      ) : products.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '80px 20px', background: 'rgba(255,255,255,0.01)', borderRadius: '16px', border: '1px dashed rgba(255,255,255,0.06)' }}>
          <span style={{ fontSize: '36px' }}>📭</span>
          <h3 style={{ fontSize: '18px', marginTop: '16px', color: 'var(--text-main)' }}>No Products Found</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginTop: '8px' }}>
            We couldn't locate any products matching your search criteria.
          </p>
        </div>
      ) : (
        <div 
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
            gap: '30px'
          }}
        >
          {products.map((prod) => (
            <GlassCard
              key={prod.id}
              onClick={() => handleProductCardClick(prod.id)}
              className="glass-panel-hover"
              style={{
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden',
                position: 'relative'
              }}
            >
              {/* Product Category Label Badge */}
              <span 
                style={{
                  position: 'absolute',
                  top: '12px',
                  left: '12px',
                  background: 'rgba(10, 15, 30, 0.75)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  color: 'var(--text-main)',
                  padding: '4px 10px',
                  borderRadius: '30px',
                  fontSize: '10px',
                  fontWeight: 800,
                  zIndex: 2,
                  textTransform: 'uppercase'
                }}
              >
                {prod.category}
              </span>

              {/* Product Photo Canvas */}
              <div 
                style={{ 
                  height: '240px', 
                  overflow: 'hidden',
                  position: 'relative',
                  background: 'rgba(255,255,255,0.01)',
                  borderBottom: '1px solid rgba(255,255,255,0.05)'
                }}
              >
                <img 
                  src={prod.image} 
                  alt={prod.name} 
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    transition: 'transform 0.5s ease'
                  }}
                  onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
                  onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
                />
              </div>

              {/* Detail Info Panels */}
              <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                  <h3 style={{ fontSize: '17px', fontWeight: 700, fontFamily: 'var(--font-sans)', color: 'var(--text-main)' }}>
                    {prod.name}
                  </h3>
                  <span style={{ fontSize: '13px', fontWeight: 600, color: '#fbbf24' }}>
                    ★ {Number(prod.rating).toFixed(1)}
                  </span>
                </div>
                
                <p 
                  style={{ 
                    color: 'var(--text-muted)', 
                    fontSize: '13px', 
                    lineHeight: '1.5',
                    marginBottom: '16px',
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                    height: '38px'
                  }}
                >
                  {prod.description}
                </p>

                <div 
                  style={{ 
                    marginTop: 'auto',
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'center',
                    paddingTop: '12px',
                    borderTop: '1px solid rgba(255,255,255,0.03)'
                  }}
                >
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <span style={{ fontSize: '10px', color: 'var(--text-dim)', fontWeight: 600, textTransform: 'uppercase' }}>
                      Price
                    </span>
                    <span style={{ fontSize: '18px', fontWeight: 800, color: '#fff', fontFamily: 'var(--font-display)' }}>
                      ₹{Number(prod.price).toFixed(2)}
                    </span>
                  </div>

                  {prod.stock > 0 ? (
                    <button
                      onClick={(e) => handleQuickAdd(prod, e)}
                      style={{
                        padding: '10px 16px',
                        fontSize: '12px',
                        borderRadius: '6px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px'
                      }}
                      className="glow-btn"
                    >
                      <span>+</span> Add to Cart
                    </button>
                  ) : (
                    <span style={{ fontSize: '11px', fontWeight: 700, color: '#ef4444', padding: '6px 12px', background: 'rgba(239, 68, 68, 0.08)', borderRadius: '6px', border: '1px dashed rgba(239, 68, 68, 0.2)' }}>
                      OUT OF STOCK
                    </span>
                  )}
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      )}
    </div>
  );
};
export default Home;
