import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building, Users, Calendar, CheckCircle } from 'lucide-react';
import { StatCard, BarChartWidget } from '../../components/charts/DashboardCharts';
import api from '../../api/axios';

export default function AgentDashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.get('/admin/agent-dashboard').then((r) => setStats(r.data.data.stats)).catch(() => {});
  }, []);

  const pipelineData = stats?.leadsByStatus?.map((s) => ({ status: s._id.replace('_', ' '), count: s.count })) || [];

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Agent Dashboard</h1>
        <Link to="/agent/properties/new" className="btn-primary">Add Property</Link>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard title="Total Leads" value={stats?.totalLeads || 0} icon={Users} />
        <StatCard title="Active Listings" value={stats?.activeListings || 0} icon={Building} color="green" />
        <StatCard title="Site Visits" value={stats?.siteVisits || 0} icon={Calendar} color="orange" />
        <StatCard title="Closed Deals" value={stats?.closedDeals || 0} icon={CheckCircle} color="purple" />
      </div>
      {pipelineData.length > 0 && (
        <BarChartWidget data={pipelineData} dataKey="count" xKey="status" title="Lead Pipeline" color="#7c3aed" />
      )}
    </div>
  );
}
