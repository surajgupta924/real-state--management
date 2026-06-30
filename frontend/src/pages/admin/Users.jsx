import { useEffect, useState } from 'react';
import { Ban, CheckCircle } from 'lucide-react';
import { formatDate } from '../../utils/constants';
import api from '../../api/axios';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [filter, setFilter] = useState('');
  const [showAddAgent, setShowAddAgent] = useState(false);
  const [agentForm, setAgentForm] = useState({ name: '', email: '', password: '', phone: '', licenseNumber: '', agency: '' });

  const fetchUsers = () => {
    const params = filter ? { role: filter } : {};
    api.get('/admin/users', { params }).then((r) => setUsers(r.data.data.users)).catch(() => {});
  };

  useEffect(() => { fetchUsers(); }, [filter]);

  const toggleBlock = async (id) => {
    await api.patch(`/admin/users/${id}/toggle-block`);
    fetchUsers();
  };

  const createAgent = async (e) => {
    e.preventDefault();
    await api.post('/admin/agents', agentForm);
    setShowAddAgent(false);
    setAgentForm({ name: '', email: '', password: '', phone: '', licenseNumber: '', agency: '' });
    fetchUsers();
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <h1 className="text-2xl font-bold">User Management</h1>
        <div className="flex gap-3">
          <select value={filter} onChange={(e) => setFilter(e.target.value)} className="input-field w-auto">
            <option value="">All Roles</option>
            <option value="buyer">Buyers</option>
            <option value="agent">Agents</option>
            <option value="admin">Admins</option>
          </select>
          <button onClick={() => setShowAddAgent(true)} className="btn-primary">Add Agent</button>
        </div>
      </div>

      <div className="overflow-x-auto card">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="text-left p-4 text-sm">Name</th>
              <th className="text-left p-4 text-sm">Email</th>
              <th className="text-left p-4 text-sm">Role</th>
              <th className="text-left p-4 text-sm">Joined</th>
              <th className="text-left p-4 text-sm">Status</th>
              <th className="text-right p-4 text-sm">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id} className="border-t">
                <td className="p-4 font-medium">{u.name}</td>
                <td className="p-4 text-sm">{u.email}</td>
                <td className="p-4 capitalize"><span className="px-2 py-1 bg-gray-100 rounded text-xs">{u.role}</span></td>
                <td className="p-4 text-sm text-gray-500">{formatDate(u.createdAt)}</td>
                <td className="p-4">{u.isBlocked ? <span className="text-red-600 text-sm">Blocked</span> : <span className="text-green-600 text-sm flex items-center gap-1"><CheckCircle className="w-3 h-3" /> Active</span>}</td>
                <td className="p-4 text-right">
                  {u.role !== 'admin' && (
                    <button onClick={() => toggleBlock(u._id)} className={`p-2 rounded ${u.isBlocked ? 'text-green-600 hover:bg-green-50' : 'text-red-600 hover:bg-red-50'}`} title={u.isBlocked ? 'Unblock' : 'Block'}>
                      <Ban className="w-4 h-4" />
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showAddAgent && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <form onSubmit={createAgent} className="card p-6 w-full max-w-md space-y-4">
            <h3 className="font-semibold text-lg">Add New Agent</h3>
            <input value={agentForm.name} onChange={(e) => setAgentForm({ ...agentForm, name: e.target.value })} placeholder="Name" className="input-field" required />
            <input value={agentForm.email} onChange={(e) => setAgentForm({ ...agentForm, email: e.target.value })} type="email" placeholder="Email" className="input-field" required />
            <input value={agentForm.password} onChange={(e) => setAgentForm({ ...agentForm, password: e.target.value })} type="password" placeholder="Password" className="input-field" required />
            <input value={agentForm.phone} onChange={(e) => setAgentForm({ ...agentForm, phone: e.target.value })} placeholder="Phone" className="input-field" />
            <input value={agentForm.licenseNumber} onChange={(e) => setAgentForm({ ...agentForm, licenseNumber: e.target.value })} placeholder="License Number" className="input-field" />
            <input value={agentForm.agency} onChange={(e) => setAgentForm({ ...agentForm, agency: e.target.value })} placeholder="Agency" className="input-field" />
            <div className="flex gap-3">
              <button type="button" onClick={() => setShowAddAgent(false)} className="btn-secondary flex-1">Cancel</button>
              <button type="submit" className="btn-primary flex-1">Create Agent</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
