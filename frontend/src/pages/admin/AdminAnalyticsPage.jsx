import { useEffect, useState } from 'react';
import { analyticsApi } from '../../api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line,
} from 'recharts';

const COLORS = ['#2563eb', '#7c3aed', '#db2777', '#ea580c', '#16a34a', '#0891b2'];

const AdminAnalyticsPage = () => {
  const [data, setData] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      analyticsApi.getMostViewed(),
      analyticsApi.getTopLocations(),
      analyticsApi.getLeadSources(),
      analyticsApi.getConversionFunnel(),
      analyticsApi.getLeadAnalytics(),
      analyticsApi.getRevenue(),
    ]).then(([mostViewed, topLocations, leadSources, funnel, leads, revenue]) => {
      setData({
        mostViewed: mostViewed.data.data.properties,
        topLocations: topLocations.data.data.locations,
        leadSources: leadSources.data.data.sources,
        funnel: funnel.data.data.funnel,
        dailyLeads: leads.data.data.dailyLeads,
        monthlyLeads: leads.data.data.monthlyLeads,
        conversionRate: leads.data.data.conversionRate,
        revenue: revenue.data.data.revenue,
      });
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-8">
      <h2 className="text-xl font-bold text-slate-900">Analytics Dashboard</h2>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h3 className="font-semibold text-slate-900 mb-4">Daily Leads (30 days)</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={data.dailyLeads}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="_id" tick={{ fontSize: 10 }} />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="count" stroke="#2563eb" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h3 className="font-semibold text-slate-900 mb-4">Monthly Leads</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={[...(data.monthlyLeads || [])].reverse()}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="_id" tick={{ fontSize: 10 }} />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count" fill="#7c3aed" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h3 className="font-semibold text-slate-900 mb-4">Lead Sources</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={data.leadSources} dataKey="count" nameKey="_id" cx="50%" cy="50%" outerRadius={80} label>
                {data.leadSources?.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h3 className="font-semibold text-slate-900 mb-4">Conversion Funnel</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={data.funnel?.map((f) => ({ name: f._id.replace('_', ' '), count: f.count }))} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" />
              <YAxis dataKey="name" type="category" width={100} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="count" fill="#16a34a" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
          <p className="mt-2 text-center text-sm text-slate-500">Conversion Rate: {data.conversionRate}%</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h3 className="font-semibold text-slate-900 mb-4">Top Locations</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={data.topLocations?.map((l) => ({ name: l._id, count: l.count }))}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count" fill="#ea580c" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h3 className="font-semibold text-slate-900 mb-4">Revenue Analytics</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={[...(data.revenue || [])].reverse()}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="_id" tick={{ fontSize: 10 }} />
              <YAxis tickFormatter={(v) => `₹${(v / 100000).toFixed(0)}L`} />
              <Tooltip formatter={(v) => [`₹${v.toLocaleString('en-IN')}`, 'Revenue']} />
              <Bar dataKey="total" fill="#0891b2" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h3 className="font-semibold text-slate-900 mb-4">Most Viewed Properties</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-slate-500">
                <th className="pb-3 pr-4">Title</th>
                <th className="pb-3 pr-4">City</th>
                <th className="pb-3 pr-4">Views</th>
              </tr>
            </thead>
            <tbody>
              {data.mostViewed?.map((p) => (
                <tr key={p._id} className="border-b border-slate-100">
                  <td className="py-3 pr-4 font-medium">{p.title}</td>
                  <td className="py-3 pr-4">{p.address?.city}</td>
                  <td className="py-3 pr-4">{p.views}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminAnalyticsPage;
