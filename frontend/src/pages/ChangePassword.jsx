import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import toast from 'react-hot-toast';

const ChangePassword = () => {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { changePassword: updatePassword } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (newPassword !== confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }

    if (newPassword.length < 6) {
      toast.error('Password must be at least 6 characters long');
      return;
    }

    setLoading(true);
    try {
      await updatePassword(currentPassword, newPassword);
      toast.success('Password changed successfully!');
      navigate('/profile');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to change password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-container">
      <h2 className="form-title">Change Password</h2>
      <p className="form-subtitle">Update your account password</p>
      
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label">Current Password</label>
          <input 
            type="password" 
            required
            className="form-input"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
          />
        </div>
        
        <div className="form-group">
          <label className="form-label">New Password</label>
          <input 
            type="password" 
            required
            className="form-input"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            minLength="6"
          />
        </div>
        
        <div className="form-group">
          <label className="form-label">Confirm New Password</label>
          <input 
            type="password" 
            required
            className="form-input"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            minLength="6"
          />
        </div>
        
        <button 
          type="submit" 
          disabled={loading}
          className="btn-primary btn-block"
        >
          {loading ? 'Updating...' : 'Change Password'}
        </button>
      </form>
      
      <p className="form-footerText">
        <button 
          type="button" 
          className="form-link"
          onClick={() => navigate('/profile')}
        >
          Cancel
        </button>
      </p>
    </div>
  );
};

export default ChangePassword;
