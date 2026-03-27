import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import Loader from '../components/Loader';
import { CartContext } from '../context/CartContext';
import { ArrowLeft, ShoppingCart, Minus, Plus } from 'lucide-react';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useContext(CartContext);
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await api.get(`/products/${id}`);
        setProduct(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  if (loading) return <Loader />;
  if (!product) return <div className="text-center" style={{ padding: '5rem 0', fontSize: '1.25rem' }}>Product not found.</div>;

  return (
    <div className="detail-card">
      <div className="detail-img-box">
        <button onClick={() => navigate(-1)} className="back-btn" title="Go back">
          <ArrowLeft size={24} />
        </button>
        <img 
          src={product.image_url || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80'} 
          alt={product.name} 
          className="detail-img"
        />
      </div>

      <div className="detail-info">
        <div>
          <span className="badge">
            {product.category_name}
          </span>
        </div>
        <h1 className="detail-title">{product.name}</h1>
        <p className="detail-price">₹{parseFloat(product.price).toFixed(2)}</p>
        
        <p className="detail-desc">
          {product.description || 'No description available for this product.'}
        </p>

        <div className="availability-box">
          <p className="availability-title">Availability</p>
          {product.stock > 0 ? (
            <p className="status-text status-green">
              <span className="dot dot-green"></span> In Stock ({product.stock} units)
            </p>
          ) : (
            <p className="status-text status-red">
              <span className="dot dot-red"></span> Out of Stock
            </p>
          )}
        </div>

        <div className="action-box">
          <div className="qty-controller">
            <button 
              onClick={() => setQuantity(q => Math.max(1, q - 1))}
              className="qty-btn"
            >
              <Minus size={20} />
            </button>
            <span className="qty-value">{quantity}</span>
            <button 
              onClick={() => setQuantity(q => Math.min(product.stock, q + 1))}
              className="qty-btn"
            >
              <Plus size={20} />
            </button>
          </div>
          <button 
            onClick={() => addToCart(product, quantity)}
            disabled={product.stock <= 0}
            className="btn-primary"
            style={{ flexGrow: 1, padding: '1rem', fontSize: '1.125rem' }}
          >
            <ShoppingCart size={24} /> 
            {product.stock <= 0 ? 'Out of Stock' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
