import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '../api/axios';
import { AuthContext } from './AuthContext';
import toast from 'react-hot-toast';

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const { user } = useContext(AuthContext);
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Load local cart
    const localCart = JSON.parse(localStorage.getItem('guestCart')) || [];
    
    if (user) {
      if (localCart.length > 0) {
        syncCart(localCart).then(() => {
          localStorage.removeItem('guestCart');
        });
      } else {
        fetchCart();
      }
    } else {
      setCart(localCart);
      setLoading(false);
    }
  }, [user]);

  const fetchCart = async () => {
    try {
      const res = await api.get('/cart');
      setCart(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const syncCart = async (localItems) => {
    try {
      setLoading(true);
      const itemsPayload = localItems.map(item => ({ product_id: item.product_id, quantity: item.quantity }));
      const res = await api.post('/cart/sync', { items: itemsPayload });
      setCart(res.data);
    } catch (err) {
      console.error(err);
      toast.error('Failed to sync cart');
    } finally {
      setLoading(false);
    }
  };

  const addToCart = async (product, quantity = 1) => {
    if (user) {
      try {
        const res = await api.post('/cart/add', { product_id: product.id, quantity });
        setCart(res.data);
        toast.success(`Added ${product.name} to cart`);
      } catch (err) {
        toast.error('Failed to add to cart');
      }
    } else {
      const newCart = [...cart];
      const existing = newCart.find(i => i.product_id === product.id);
      if (existing) {
        existing.quantity += quantity;
      } else {
        newCart.push({ id: Date.now(), product_id: product.id, quantity, name: product.name, price: product.price, image_url: product.image_url });
      }
      setCart(newCart);
      localStorage.setItem('guestCart', JSON.stringify(newCart));
      toast.success(`Added ${product.name} to cart`);
    }
  };

  const updateQuantity = async (itemId, quantity, productId) => {
    if (user) {
      try {
        const res = await api.put(`/cart/update/${itemId}`, { quantity });
        setCart(res.data);
      } catch (err) {
        toast.error('Failed to update quantity');
      }
    } else {
      let newCart = [...cart];
      if (quantity <= 0) {
        newCart = newCart.filter(i => i.product_id !== productId);
      } else {
        const item = newCart.find(i => i.product_id === productId);
        if (item) item.quantity = quantity;
      }
      setCart(newCart);
      localStorage.setItem('guestCart', JSON.stringify(newCart));
    }
  };

  const removeFromCart = async (itemId, productId) => {
    if (user) {
      try {
        const res = await api.delete(`/cart/remove/${itemId}`);
        setCart(res.data);
        toast.success('Removed from cart');
      } catch (err) {
        toast.error('Failed to remove from cart');
      }
    } else {
      const newCart = cart.filter(i => i.product_id !== productId);
      setCart(newCart);
      localStorage.setItem('guestCart', JSON.stringify(newCart));
      toast.success('Removed from cart');
    }
  };

  const clearCart = () => {
    setCart([]);
    if (!user) {
      localStorage.removeItem('guestCart');
    }
  };

  return (
    <CartContext.Provider value={{ cart, loading, addToCart, updateQuantity, removeFromCart, clearCart }}>
      {children}
    </CartContext.Provider>
  );
};
