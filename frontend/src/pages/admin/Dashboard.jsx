import { useEffect, useState } from 'react';
import { Users, Building, UserCheck, TrendingUp, DollarSign, BarChart3 } from 'lucide-react';
import { StatCard, LineChartWidget, BarChartWidget, PieChartWidget, useAnalytics } from '../../components/charts/DashboardCharts';
import { formatPrice } from '../../utils/constants';
import api from '../../api/axios';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const { data: analytics, loading: analyticsLoading } = useAnalytics();

  useEffect(() => {
    api.get('/admin/dashboard').then((r) => setStats(r.data.data.stats)).catch(() => {});
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Admin Dashboard</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-8">
        <StatCard title="Total Users" value={stats?.totalUsers || 0} icon={Users} />
        <StatCard title="Total Agents" value={stats?.totalAgents || 0} icon={UserCheck} color="green" />
        <StatCard title="Total Properties" value={stats?.totalProperties || 0} icon={Building} color="orange" />
        <StatCard title="Total Leads" value={stats?.totalLeads || 0} icon={TrendingUp} color="purple" />
        <StatCard title="Closed Deals" value={stats?.closedLeads || 0} icon={BarChart3} />
        <StatCard title="Revenue" value={formatPrice(stats?.revenue || 0)} icon={DollarSign} color="green" />
        <StatCard title="Conversion Rate" value={`${stats?.conversionRate || 0}%`} icon={TrendingUp} color="purple" />
        <StatCard title="Pending Properties" value={stats?.pendingProperties || 0} icon={Building} color="orange" />
      </div>

      {!analyticsLoading && analytics && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <LineChartWidget data={analytics.dailyLeads?.map((d) => ({ date: d._id, leads: d.count })) || []} dataKey="leads" xKey="date" title="Daily Leads (Last 30 Days)" />
          <BarChartWidget data={analytics.monthlyLeads?.map((d) => ({ month: d._id, leads: d.count })) || []} dataKey="leads" xKey="month" title="Monthly Leads" color="#16a34a" />
          <PieChartWidget data={analytics.leadSources || []} title="Lead Sources" />
          <BarChartWidget data={analytics.conversionFunnel?.map((d) => ({ status: d._id.replace('_', ' '), count: d.count })) || []} dataKey="count" xKey="status" title="Conversion Funnel" color="#db2777" />
        </div>
      )}
    </div>
  );
}
