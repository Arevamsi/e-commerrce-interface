import React, { useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { CreditCard, CheckCircle } from 'lucide-react';

const Checkout = () => {
  const { cart, clearCart } = useContext(CartContext);
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const subtotal = cart.reduce((sum, item) => sum + (parseFloat(item.price) * item.quantity), 0);
  const total = subtotal * 1.08; // 8% tax

  if (!user) {
    navigate('/login');
    return null;
  }

  if (cart.length === 0 && !success) {
    navigate('/cart');
    return null;
  }

  const handleCheckout = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/orders');
      clearCart();
      setSuccess(true);
      toast.success('Order placed successfully!');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="empty-cart" style={{ marginTop: '3rem' }}>
        <CheckCircle size={80} style={{ color: 'var(--success)', margin: '0 auto 1.5rem' }} />
        <h2 className="empty-title" style={{ color: 'var(--text-main)' }}>Order Confirmed!</h2>
        <p className="empty-desc">Thank you for your purchase. We've received your order and are processing it now.</p>
        <button 
          onClick={() => navigate('/')} 
          className="btn-primary"
          style={{ padding: '0.75rem 2rem', fontSize: '1.125rem' }}
        >
          Continue Shopping
        </button>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '48rem', margin: '0 auto' }}>
      <h1 className="page-title">Checkout</h1>
      
      <div className="form-container" style={{ margin: '0', maxWidth: '100%' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1.5rem' }}>Payment Details</h2>
        
        <form onSubmit={handleCheckout}>
          <div style={{ background: 'var(--bg-main)', padding: '1.5rem', borderRadius: '1rem', border: '1px solid var(--border)', color: 'var(--text-muted)', marginBottom: '2rem' }}>
            <p style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 500, marginBottom: '0.5rem', color: 'var(--text-main)' }}>
              <CreditCard size={20} /> Test Payment Mode
            </p>
            <p style={{ fontSize: '0.875rem' }}>Since this is a demo, no actual payment information is required. Just click "Place Order" to finish.</p>
          </div>

          <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '1.25rem', fontWeight: 700, marginBottom: '2rem' }}>
              <span>Total to Pay:</span>
              <span className="total-price">₹{total.toFixed(2)}</span>
            </div>
            
            <button 
              type="submit" 
              disabled={loading}
              className="btn-primary btn-block"
              style={{ fontSize: '1.125rem' }}
            >
              {loading ? (
                <div style={{ width: '1.5rem', height: '1.5rem', border: '2px solid white', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
              ) : (
                'Place Order'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Checkout;
