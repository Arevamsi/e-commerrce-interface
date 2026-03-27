import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, User, LogOut, Package, ShieldCheck, Key } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const { cart } = useContext(CartContext);
  const navigate = useNavigate();

  const cartItemsCount = cart.reduce((total, item) => total + item.quantity, 0);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand">
          <Package size={32} />
          ShopHub
        </Link>

        <div className="nav-links">
          <Link to="/cart" className="nav-link">
            <ShoppingCart size={24} />
            {cartItemsCount > 0 && (
              <span className="cart-badge">
                {cartItemsCount}
              </span>
            )}
          </Link>

          {user ? (
            <div className="flex items-center gap-4">
              <span className="nav-user">Hi, {user.name}</span>
              <Link to="/change-password" className="nav-link" title="Change Password">
                <Key size={20} />
              </Link>
              {user.role === 'admin' && (
                <Link to="/admin" className="admin-panel-link">
                  <ShieldCheck size={16} />
                  Admin Panel
                </Link>
              )}
              <button onClick={handleLogout} className="icon-btn" title="Logout">
                <LogOut size={20} />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-4">
              <Link to="/login" className="nav-link">
                <User size={20} /> Login
              </Link>
              <Link to="/admin/login" className="admin-login-nav-link">
                <ShieldCheck size={16} />
                Admin
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
