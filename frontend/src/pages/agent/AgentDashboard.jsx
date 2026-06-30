import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, Building2, Calendar, CheckCircle } from 'lucide-react';
import { adminApi } from '../../api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const AgentDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi.getAgentDashboard()
      .then(({ data }) => setStats(data.data.stats))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;
  if (!stats) return null;

  const pipelineData = stats.leadsByStatus?.map((s) => ({
    name: s._id.replace('_', ' '),
    count: s.count,
  })) || [];

  const cards = [
    { label: 'Total Leads', value: stats.totalLeads, icon: Users, color: 'bg-blue-50 text-blue-600' },
    { label: 'Active Listings', value: stats.activeListings, icon: Building2, color: 'bg-green-50 text-green-600' },
    { label: 'Site Visits', value: stats.siteVisits, icon: Calendar, color: 'bg-orange-50 text-orange-600' },
    { label: 'Closed Deals', value: stats.closedDeals, icon: CheckCircle, color: 'bg-purple-50 text-purple-600' },
  ];

  return (
    <div>
      <h2 className="text-xl font-bold text-slate-900 mb-6">Agent Dashboard</h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
        {cards.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="rounded-xl border border-slate-200 bg-white p-6">
            <div className={`inline-flex rounded-lg p-2.5 ${color}`}><Icon className="h-5 w-5" /></div>
            <p className="mt-4 text-2xl font-bold text-slate-900">{value}</p>
            <p className="text-sm text-slate-500">{label}</p>
          </div>
        ))}
      </div>

      {pipelineData.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h3 className="font-semibold text-slate-900 mb-4">Lead Pipeline</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={pipelineData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count" fill="#2563eb" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="mt-6 flex gap-3">
        <Link to="/agent/properties/new" className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700">Add Property</Link>
        <Link to="/agent/leads" className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50">View Leads</Link>
      </div>
    </div>
  );
};

export default AgentDashboard;
