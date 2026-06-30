import { useAnalytics, BarChartWidget, LineChartWidget, PieChartWidget } from '../../components/charts/DashboardCharts';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function AdminAnalytics() {
  const { data, loading } = useAnalytics();

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Lead Analytics</h1>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <LineChartWidget data={data?.dailyLeads?.map((d) => ({ date: d._id, leads: d.count })) || []} dataKey="leads" xKey="date" title="Daily Leads" />
        <BarChartWidget data={data?.monthlyLeads?.map((d) => ({ month: d._id, leads: d.count })) || []} dataKey="leads" xKey="month" title="Monthly Leads" />
        <PieChartWidget data={data?.leadSources || []} title="Lead Sources" />
        <BarChartWidget data={data?.conversionFunnel?.map((d) => ({ status: d._id.replace('_', ' '), count: d.count })) || []} dataKey="count" xKey="status" title="Conversion Funnel" color="#7c3aed" />
      </div>

      <div className="card p-6 mt-6">
        <h3 className="font-semibold mb-4">Most Viewed Properties</h3>
        <div className="space-y-3">
          {data?.mostViewed?.map((p, i) => (
            <div key={p._id} className="flex justify-between items-center py-2 border-b last:border-0">
              <div>
                <span className="text-gray-400 mr-2">#{i + 1}</span>
                <span className="font-medium">{p.title}</span>
                <span className="text-sm text-gray-500 ml-2">{p.address?.city}</span>
              </div>
              <span className="text-sm text-primary-600">{p.views} views</span>
            </div>
          ))}
        </div>
      </div>

      <div className="card p-6 mt-6">
        <h3 className="font-semibold mb-4">Top Locations</h3>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {data?.topLocations?.map((loc) => (
            <div key={loc._id} className="text-center p-4 bg-gray-50 rounded-lg">
              <p className="font-semibold">{loc._id}</p>
              <p className="text-sm text-gray-500">{loc.count} properties</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
