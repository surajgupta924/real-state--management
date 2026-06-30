import { useEffect, useState } from 'react';
import { Users, Building2, MessageSquare, DollarSign, TrendingUp, Calendar } from 'lucide-react';
import { adminApi } from '../../api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { formatPrice } from '../../utils/constants';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi.getDashboard()
      .then(({ data }) => setStats(data.data.stats))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;
  if (!stats) return null;

  const cards = [
    { label: 'Total Users', value: stats.totalUsers, icon: Users, color: 'bg-blue-50 text-blue-600' },
    { label: 'Total Agents', value: stats.totalAgents, icon: Users, color: 'bg-purple-50 text-purple-600' },
    { label: 'Total Properties', value: stats.totalProperties, icon: Building2, color: 'bg-green-50 text-green-600' },
    { label: 'Pending Approval', value: stats.pendingProperties, icon: Building2, color: 'bg-yellow-50 text-yellow-600' },
    { label: 'Total Leads', value: stats.totalLeads, icon: MessageSquare, color: 'bg-orange-50 text-orange-600' },
    { label: 'Closed Deals', value: stats.closedLeads, icon: TrendingUp, color: 'bg-emerald-50 text-emerald-600' },
    { label: 'Revenue', value: formatPrice(stats.revenue), icon: DollarSign, color: 'bg-indigo-50 text-indigo-600' },
    { label: 'Conversion Rate', value: `${stats.conversionRate}%`, icon: Calendar, color: 'bg-pink-50 text-pink-600' },
  ];

  return (
    <div>
      <h2 className="text-xl font-bold text-slate-900 mb-6">Admin Dashboard</h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="rounded-xl border border-slate-200 bg-white p-6">
            <div className={`inline-flex rounded-lg p-2.5 ${color}`}><Icon className="h-5 w-5" /></div>
            <p className="mt-4 text-2xl font-bold text-slate-900">{value}</p>
            <p className="text-sm text-slate-500">{label}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminDashboard;
