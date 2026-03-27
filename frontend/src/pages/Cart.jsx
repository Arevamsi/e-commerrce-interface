import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';
import { Trash2, Plus, Minus, ArrowRight, ShoppingBag } from 'lucide-react';
import Loader from '../components/Loader';

const Cart = () => {
  const { cart, loading, updateQuantity, removeFromCart } = useContext(CartContext);
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  if (loading) return <Loader />;

  const subtotal = cart.reduce((sum, item) => sum + (parseFloat(item.price) * item.quantity), 0);
  const tax = subtotal * 0.08;
  const total = subtotal + tax;

  if (cart.length === 0) {
    return (
      <div className="empty-cart">
        <div className="empty-icon-wrap">
          <ShoppingBag size={48} />
        </div>
        <h2 className="empty-title">Your cart is empty</h2>
        <p className="empty-desc">Looks like you haven't added anything to your cart yet.</p>
        <Link to="/" className="btn-primary" style={{ padding: '1rem 2rem', fontSize: '1.125rem' }}>
          Start Shopping
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className="page-title">Shopping Cart</h1>
      
      <div className="cart-layout">
        <div className="cart-items">
          {cart.map((item) => (
            <div key={item.id} className="cart-item">
              <img 
                src={item.image_url || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=200&q=80'} 
                alt={item.name} 
                className="cart-item-img"
              />
              <div className="cart-item-info">
                <Link to={`/products/${item.product_id}`} className="cart-item-title">
                  {item.name}
                </Link>
                <div className="cart-item-price">₹{parseFloat(item.price).toFixed(2)}</div>
              </div>
              
              <div className="cart-item-actions">
                <div className="qty-controller">
                  <button 
                    onClick={() => updateQuantity(item.id, item.quantity - 1, item.product_id)}
                    className="qty-btn"
                  >
                    <Minus size={16} />
                  </button>
                  <span className="qty-value" style={{ width: '2rem', fontSize: '1rem' }}>{item.quantity}</span>
                  <button 
                    onClick={() => updateQuantity(item.id, item.quantity + 1, item.product_id)}
                    className="qty-btn"
                  >
                    <Plus size={16} />
                  </button>
                </div>
                <button 
                  onClick={() => removeFromCart(item.id, item.product_id)}
                  className="btn-remove"
                  title="Remove from cart"
                >
                  <Trash2 size={20} />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="summary-box">
          <h2 className="summary-title">Order Summary</h2>
          
          <div style={{ marginBottom: '1.5rem' }}>
            <div className="summary-row">
              <span>Subtotal</span>
              <span style={{ fontWeight: 600 }}>₹{subtotal.toFixed(2)}</span>
            </div>
            <div className="summary-row">
              <span>Estimated Tax (8%)</span>
              <span style={{ fontWeight: 600 }}>₹{tax.toFixed(2)}</span>
            </div>
            <div className="summary-row">
              <span>Shipping</span>
              <span style={{ fontWeight: 600, color: 'var(--success)' }}>Free</span>
            </div>
            <div className="summary-row total">
              <span>Total</span>
              <span className="total-price">₹{total.toFixed(2)}</span>
            </div>
          </div>

          <button 
            onClick={() => {
              if (user) {
                navigate('/checkout');
              } else {
                navigate('/login', { state: { from: '/checkout' } });
              }
            }}
            className="btn-primary btn-block"
            style={{ fontSize: '1.125rem' }}
          >
            Proceed to Checkout <ArrowRight size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Cart;
