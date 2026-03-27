import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart } from 'lucide-react';
import { CartContext } from '../context/CartContext';

const ProductCard = ({ product }) => {
  const { addToCart } = useContext(CartContext);

  return (
    <div className="card">
      <Link to={`/products/${product.id}`} className="card-img-wrap">
        <img 
          src={product.image_url || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&q=80'} 
          alt={product.name} 
          className="card-img"
        />
        {product.stock <= 0 && (
          <div className="out-of-stock-overlay">
            <span className="out-of-stock-badge">Out of Stock</span>
          </div>
        )}
      </Link>
      <div className="card-body">
        <p className="card-category">{product.category_name}</p>
        <Link to={`/products/${product.id}`}>
          <h3 className="card-title" title={product.name}>
            {product.name}
          </h3>
        </Link>
        <div className="card-footer">
          <span className="card-price">₹{parseFloat(product.price).toFixed(2)}</span>
          <button 
            onClick={() => addToCart(product)}
            disabled={product.stock <= 0}
            className="btn-primary btn-icon"
            title="Add to Cart"
          >
            <ShoppingCart size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
