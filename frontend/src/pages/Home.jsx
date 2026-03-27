import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import ProductCard from '../components/ProductCard';
import Loader from '../components/Loader';
import { Search } from 'lucide-react';

const Home = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchProducts();
    }, 500);
    return () => clearTimeout(delayDebounceFn);
  }, [search, category]);

  const fetchCategories = async () => {
    try {
      const res = await api.get('/products/categories');
      setCategories(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const res = await api.get('/products', {
        params: { search, category }
      });
      setProducts(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-col gap-6">
      <div className="hero-section">
        <h1 className="hero-title">Welcome to ShopHub</h1>
        <p className="hero-subtitle">Discover our amazing collection of premium products at unbeatable prices.</p>
        
        <div className="search-container">
          <input 
            type="text" 
            placeholder="Search products..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="search-input"
          />
          <Search size={24} className="search-icon" />
        </div>
      </div>

      <div className="home-layout">
        <div className="sidebar">
          <div className="sidebar-box">
            <h2 className="sidebar-title">Categories</h2>
            <div>
              <button 
                onClick={() => setCategory('')} 
                className={`category-btn ${category === '' ? 'active' : ''}`}
              >
                All Products
              </button>
              {categories.map(cat => (
                <button 
                  key={cat.id} 
                  onClick={() => setCategory(cat.name)} 
                  className={`category-btn ${category === cat.name ? 'active' : ''}`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="product-grid">
          <div className="grid-header">
            <h2 className="grid-title">
              {category ? category : 'All Products'} <span className="grid-count">({products.length})</span>
            </h2>
          </div>
          
          {loading ? (
            <Loader />
          ) : products.length > 0 ? (
            <div className="grid-container">
              {products.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="card" style={{ padding: '4rem 1rem', textAlign: 'center' }}>
              <p style={{ color: 'var(--text-muted)', fontSize: '1.25rem' }}>No products found.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Home;
