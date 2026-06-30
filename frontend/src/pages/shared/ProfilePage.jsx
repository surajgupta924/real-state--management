import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { authApi } from '../../api';
import { fetchUser } from '../../store/slices/authSlice';
import { showToast } from '../../store/slices/uiSlice';

const ProfilePage = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const [changingPassword, setChangingPassword] = useState(false);
  const { register, handleSubmit, reset } = useForm({
    defaultValues: { name: user?.name, phone: user?.phone, address: user?.address, city: user?.city, bio: user?.bio, agency: user?.agency },
  });

  const onSubmit = async (data) => {
    try {
      await authApi.updateProfile(data);
      dispatch(fetchUser());
      dispatch(showToast({ message: 'Profile updated successfully', type: 'success' }));
    } catch {
      dispatch(showToast({ message: 'Failed to update profile', type: 'error' }));
    }
  };

  const onPasswordChange = async (e) => {
    e.preventDefault();
    const form = e.target;
    try {
      await authApi.changePassword({
        currentPassword: form.currentPassword.value,
        newPassword: form.newPassword.value,
      });
      dispatch(showToast({ message: 'Password changed successfully', type: 'success' }));
      setChangingPassword(false);
      form.reset();
    } catch (err) {
      dispatch(showToast({ message: err.response?.data?.message || 'Failed to change password', type: 'error' }));
    }
  };

  return (
    <div className="max-w-2xl">
      <h2 className="text-xl font-bold text-slate-900 mb-6">Profile Settings</h2>

      <form onSubmit={handleSubmit(onSubmit)} className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Name</label>
          <input {...register('name')} className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm" />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
          <input value={user?.email} disabled className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm bg-slate-50 text-slate-500" />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Phone</label>
          <input {...register('phone')} className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">City</label>
            <input {...register('city')} className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Address</label>
            <input {...register('address')} className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm" />
          </div>
        </div>
        {user?.role === 'agent' && (
          <>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Agency</label>
              <input {...register('agency')} className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Bio</label>
              <textarea {...register('bio')} rows={3} className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm" />
            </div>
          </>
        )}
        <button type="submit" className="rounded-lg bg-primary-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-primary-700">Save Changes</button>
      </form>

      <div className="mt-6 rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-slate-900">Change Password</h3>
          <button onClick={() => setChangingPassword(!changingPassword)} className="text-sm text-primary-600 font-medium">
            {changingPassword ? 'Cancel' : 'Change'}
          </button>
        </div>
        {changingPassword && (
          <form onSubmit={onPasswordChange} className="mt-4 space-y-3">
            <input name="currentPassword" type="password" placeholder="Current Password" required className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm" />
            <input name="newPassword" type="password" placeholder="New Password" required minLength={6} className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm" />
            <button type="submit" className="rounded-lg bg-slate-800 px-6 py-2.5 text-sm font-medium text-white hover:bg-slate-900">Update Password</button>
          </form>
        )}
      </div>
    </div>
  );
};

export default ProfilePage;
