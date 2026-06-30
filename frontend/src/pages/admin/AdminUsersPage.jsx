import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { adminApi } from '../../api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { showToast } from '../../store/slices/uiSlice';

const AdminUsersPage = () => {
  const dispatch = useDispatch();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [roleFilter, setRoleFilter] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [agentForm, setAgentForm] = useState({ name: '', email: '', password: '', phone: '', licenseNumber: '', agency: '' });

  const fetchUsers = () => {
    adminApi.getUsers(roleFilter ? { role: roleFilter } : {})
      .then(({ data }) => setUsers(data.data.users))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchUsers(); }, [roleFilter]);

  const handleToggleBlock = async (id) => {
    await adminApi.toggleBlockUser(id);
    dispatch(showToast({ message: 'User status updated', type: 'success' }));
    fetchUsers();
  };

  const handleCreateAgent = async (e) => {
    e.preventDefault();
    try {
      await adminApi.createAgent(agentForm);
      dispatch(showToast({ message: 'Agent created successfully', type: 'success' }));
      setShowForm(false);
      setAgentForm({ name: '', email: '', password: '', phone: '', licenseNumber: '', agency: '' });
      fetchUsers();
    } catch (err) {
      dispatch(showToast({ message: err.response?.data?.message || 'Failed to create agent', type: 'error' }));
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-slate-900">User Management</h2>
        <div className="flex gap-3">
          <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className="rounded-lg border border-slate-200 px-3 py-2 text-sm">
            <option value="">All Roles</option>
            <option value="buyer">Buyers</option>
            <option value="agent">Agents</option>
            <option value="admin">Admins</option>
          </select>
          <button onClick={() => setShowForm(!showForm)} className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700">
            Add Agent
          </button>
        </div>
      </div>

      {showForm && (
        <form onSubmit={handleCreateAgent} className="mb-6 rounded-xl border border-slate-200 bg-white p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input placeholder="Name" value={agentForm.name} onChange={(e) => setAgentForm({ ...agentForm, name: e.target.value })} required className="rounded-lg border border-slate-200 px-3 py-2 text-sm" />
          <input placeholder="Email" type="email" value={agentForm.email} onChange={(e) => setAgentForm({ ...agentForm, email: e.target.value })} required className="rounded-lg border border-slate-200 px-3 py-2 text-sm" />
          <input placeholder="Password" type="password" value={agentForm.password} onChange={(e) => setAgentForm({ ...agentForm, password: e.target.value })} required className="rounded-lg border border-slate-200 px-3 py-2 text-sm" />
          <input placeholder="Phone" value={agentForm.phone} onChange={(e) => setAgentForm({ ...agentForm, phone: e.target.value })} className="rounded-lg border border-slate-200 px-3 py-2 text-sm" />
          <input placeholder="License Number" value={agentForm.licenseNumber} onChange={(e) => setAgentForm({ ...agentForm, licenseNumber: e.target.value })} className="rounded-lg border border-slate-200 px-3 py-2 text-sm" />
          <input placeholder="Agency" value={agentForm.agency} onChange={(e) => setAgentForm({ ...agentForm, agency: e.target.value })} className="rounded-lg border border-slate-200 px-3 py-2 text-sm" />
          <button type="submit" className="sm:col-span-2 rounded-lg bg-primary-600 py-2 text-sm font-medium text-white">Create Agent</button>
        </form>
      )}

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-200 text-left text-sm text-slate-500">
              <th className="p-4">Name</th>
              <th className="p-4">Email</th>
              <th className="p-4">Role</th>
              <th className="p-4">Status</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user._id} className="border-b border-slate-100">
                <td className="p-4 font-medium text-slate-900">{user.name}</td>
                <td className="p-4 text-sm text-slate-600">{user.email}</td>
                <td className="p-4"><span className="capitalize rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium">{user.role}</span></td>
                <td className="p-4">
                  <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${user.isBlocked ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}`}>
                    {user.isBlocked ? 'Blocked' : 'Active'}
                  </span>
                </td>
                <td className="p-4">
                  {user.role !== 'admin' && (
                    <button onClick={() => handleToggleBlock(user._id)} className="text-sm text-primary-600 font-medium hover:text-primary-700">
                      {user.isBlocked ? 'Unblock' : 'Block'}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminUsersPage;
