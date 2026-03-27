import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { AuthContext } from '../context/AuthContext';
import Loader from '../components/Loader';
import toast from 'react-hot-toast';

const TABS = ['Products', 'Orders', 'Users'];

const Admin = () => {
  const { user, loading: authLoading } = useContext(AuthContext);
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('Products');
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  // New Product Form State
  const [formData, setFormData] = useState({
    name: '', description: '', price: '', stock: '', category_id: '', image_url: ''
  });

  useEffect(() => {
    if (!authLoading) {
      if (!user || user.role !== 'admin') {
        navigate('/admin/login');
      } else {
        fetchData();
      }
    }
  }, [user, authLoading, navigate]);

  const fetchData = async () => {
    try {
      const [prodRes, catRes, ordRes, usrRes] = await Promise.all([
        api.get('/products'),
        api.get('/products/categories'),
        api.get('/orders/all'),
        api.get('/auth/users'),
      ]);
      setProducts(prodRes.data);
      setCategories(catRes.data);
      setOrders(ordRes.data);
      setUsers(usrRes.data);
    } catch (err) {
      toast.error('Failed to fetch admin data');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    try {
      await api.post('/products', formData);
      toast.success('Product created');
      setFormData({ name: '', description: '', price: '', stock: '', category_id: '', image_url: '' });
      fetchData();
    } catch (err) {
      toast.error('Failed to create product');
    }
  };

  const handleDeleteProduct = async (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await api.delete(`/products/${id}`);
        toast.success('Product deleted');
        fetchData();
      } catch (err) {
        toast.error('Failed to delete product');
      }
    }
  };

  const handleToggleUser = async (userId) => {
    try {
      const res = await api.patch(`/auth/users/${userId}/toggle`);
      setUsers(prev =>
        prev.map(u => u.id === userId ? { ...u, is_active: res.data.is_active } : u)
      );
      const newStatus = res.data.is_active ? 'enabled' : 'disabled';
      toast.success(`Account ${newStatus} successfully`);
    } catch (err) {
      toast.error(err?.response?.data?.error || 'Failed to update user status');
    }
  };

  if (authLoading || loading) return <Loader />;

  return (
    <div>
      <h1 className="page-title">Admin Dashboard</h1>

      {/* Tab Navigation */}
      <div className="admin-tabs">
        {TABS.map(tab => (
          <button
            key={tab}
            className={`tab-btn${activeTab === tab ? ' active' : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
            {tab === 'Products' && <span className="tab-count">{products.length}</span>}
            {tab === 'Orders' && <span className="tab-count">{orders.length}</span>}
            {tab === 'Users' && <span className="tab-count">{users.length}</span>}
          </button>
        ))}
      </div>

      {/* Products Tab */}
      {activeTab === 'Products' && (
        <>
          {/* Create Product Section */}
          <div className="admin-card">
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1.5rem' }}>Create New Product</h2>
            <form onSubmit={handleCreateProduct} className="admin-grid">
              <div className="form-group" style={{ marginBottom: 0 }}>
                <input required placeholder="Product Name" className="form-input" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <select required className="form-input" style={{ background: 'white' }} value={formData.category_id} onChange={e => setFormData({ ...formData, category_id: e.target.value })}>
                  <option value="">Select Category</option>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <input required type="number" step="0.01" placeholder="Price" className="form-input" value={formData.price} onChange={e => setFormData({ ...formData, price: e.target.value })} />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <input required type="number" placeholder="Stock" className="form-input" value={formData.stock} onChange={e => setFormData({ ...formData, stock: e.target.value })} />
              </div>
              <div className="form-group admin-input-full" style={{ marginBottom: 0 }}>
                <input placeholder="Image URL" className="form-input" value={formData.image_url} onChange={e => setFormData({ ...formData, image_url: e.target.value })} />
              </div>
              <div className="form-group admin-input-full" style={{ marginBottom: 0 }}>
                <textarea placeholder="Description" className="form-input" rows="3" value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} />
              </div>
              <button type="submit" className="btn-primary admin-input-full" style={{ padding: '0.75rem 1.5rem' }}>
                Create Product
              </button>
            </form>
          </div>

          {/* Products List */}
          <div className="admin-card">
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1.5rem' }}>Manage Products ({products.length})</h2>
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>ID</th><th>Name</th><th>Price</th><th>Stock</th><th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map(p => (
                    <tr key={p.id} className="table-row">
                      <td>{p.id}</td>
                      <td style={{ fontWeight: 500 }}>{p.name}</td>
                      <td>₹{p.price}</td>
                      <td>{p.stock}</td>
                      <td>
                        <button onClick={() => handleDeleteProduct(p.id)} style={{ color: 'var(--danger)', fontWeight: 700, fontSize: '0.875rem' }}>Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* Orders Tab */}
      {activeTab === 'Orders' && (
        <div className="admin-card">
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1.5rem' }}>All Orders ({orders.length})</h2>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Order ID</th><th>User</th><th>Total</th><th>Status</th><th>Date</th>
                </tr>
              </thead>
              <tbody>
                {orders.map(o => (
                  <tr key={o.id} className="table-row">
                    <td>#{o.id}</td>
                    <td>{o.user_name || o.user_id}</td>
                    <td>₹{o.total_amount}</td>
                    <td><span className={`status-badge ${o.status === 'delivered' ? 'badge-active' : 'badge-pending'}`}>{o.status}</span></td>
                    <td>{new Date(o.created_at).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Users Tab */}
      {activeTab === 'Users' && (
        <div className="admin-card">
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1.5rem' }}>User Accounts ({users.length})</h2>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id} className="table-row">
                    <td>{u.id}</td>
                    <td style={{ fontWeight: 600 }}>{u.name}</td>
                    <td style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>{u.email}</td>
                    <td>
                      <span className={`role-badge ${u.role === 'admin' ? 'role-admin' : 'role-user'}`}>
                        {u.role}
                      </span>
                    </td>
                    <td>
                      <span className={`status-badge ${u.is_active ? 'badge-active' : 'badge-disabled'}`}>
                        {u.is_active ? 'Active' : 'Disabled'}
                      </span>
                    </td>
                    <td style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                      {new Date(u.created_at).toLocaleDateString()}
                    </td>
                    <td>
                      {u.role !== 'admin' ? (
                        <button
                          onClick={() => handleToggleUser(u.id)}
                          className={`btn-toggle ${u.is_active ? 'btn-toggle-disable' : 'btn-toggle-enable'}`}
                        >
                          {u.is_active ? 'Disable' : 'Enable'}
                        </button>
                      ) : (
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default Admin;
