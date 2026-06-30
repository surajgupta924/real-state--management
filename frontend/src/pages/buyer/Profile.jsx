import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import api from '../../api/axios';

export default function BuyerProfile() {
  const { user } = useSelector((s) => s.auth);
  const { register, handleSubmit, reset } = useForm();
  const [message, setMessage] = useState('');
  const [passwordMsg, setPasswordMsg] = useState('');

  useEffect(() => {
    reset({ name: user?.name, phone: user?.phone, address: user?.address, city: user?.city });
  }, [user, reset]);

  const onSubmit = async (data) => {
    try {
      await api.put('/auth/profile', data);
      setMessage('Profile updated successfully');
    } catch {
      setMessage('Failed to update profile');
    }
  };

  const onChangePassword = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    try {
      await api.put('/auth/change-password', {
        currentPassword: fd.get('currentPassword'),
        newPassword: fd.get('newPassword'),
      });
      setPasswordMsg('Password changed successfully');
      e.target.reset();
    } catch (err) {
      setPasswordMsg(err.response?.data?.message || 'Failed to change password');
    }
  };

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold mb-6">Profile Settings</h1>
      <form onSubmit={handleSubmit(onSubmit)} className="card p-6 space-y-4 mb-6">
        <div>
          <label className="block text-sm font-medium mb-1">Full Name</label>
          <input {...register('name')} className="input-field" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Email</label>
          <input value={user?.email || ''} disabled className="input-field bg-gray-50" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Phone</label>
          <input {...register('phone')} className="input-field" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Address</label>
          <input {...register('address')} className="input-field" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">City</label>
          <input {...register('city')} className="input-field" />
        </div>
        {message && <p className="text-sm text-green-600">{message}</p>}
        <button type="submit" className="btn-primary">Save Changes</button>
      </form>

      <form onSubmit={onChangePassword} className="card p-6 space-y-4">
        <h3 className="font-semibold">Change Password</h3>
        <input name="currentPassword" type="password" placeholder="Current Password" className="input-field" required />
        <input name="newPassword" type="password" placeholder="New Password" className="input-field" required minLength={6} />
        {passwordMsg && <p className={`text-sm ${passwordMsg.includes('success') ? 'text-green-600' : 'text-red-600'}`}>{passwordMsg}</p>}
        <button type="submit" className="btn-secondary">Change Password</button>
      </form>
    </div>
  );
}
