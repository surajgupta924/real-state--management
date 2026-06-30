import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, MessageSquare, Calendar, GitCompare } from 'lucide-react';
import { wishlistApi, leadApi, visitApi } from '../../api';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const BuyerDashboard = () => {
  const [stats, setStats] = useState({ wishlist: 0, inquiries: 0, visits: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      wishlistApi.get(),
      leadApi.getAll(),
      visitApi.getAll(),
    ]).then(([wish, leads, visits]) => {
      setStats({
        wishlist: wish.data.data.wishlist?.properties?.length || 0,
        inquiries: leads.data.data.leads?.length || 0,
        visits: visits.data.data.visits?.length || 0,
      });
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  const cards = [
    { label: 'Saved Properties', value: stats.wishlist, icon: Heart, to: '/buyer/wishlist', color: 'text-red-600 bg-red-50' },
    { label: 'Inquiries Sent', value: stats.inquiries, icon: MessageSquare, to: '/buyer/inquiries', color: 'text-blue-600 bg-blue-50' },
    { label: 'Visit Requests', value: stats.visits, icon: Calendar, to: '/buyer/visits', color: 'text-green-600 bg-green-50' },
    { label: 'Compare', value: 'Up to 4', icon: GitCompare, to: '/buyer/compare', color: 'text-purple-600 bg-purple-50' },
  ];

  return (
    <div>
      <h2 className="text-xl font-bold text-slate-900 mb-6">Welcome to Your Dashboard</h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(({ label, value, icon: Icon, to, color }) => (
          <Link key={label} to={to} className="rounded-xl border border-slate-200 bg-white p-6 hover:shadow-md transition">
            <div className={`inline-flex rounded-lg p-2.5 ${color}`}>
              <Icon className="h-5 w-5" />
            </div>
            <p className="mt-4 text-2xl font-bold text-slate-900">{value}</p>
            <p className="text-sm text-slate-500">{label}</p>
          </Link>
        ))}
      </div>
      <div className="mt-8 rounded-xl border border-slate-200 bg-white p-6">
        <h3 className="font-semibold text-slate-900">Quick Actions</h3>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link to="/properties" className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700">Browse Properties</Link>
          <Link to="/emi-calculator" className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50">EMI Calculator</Link>
        </div>
      </div>
    </div>
  );
};

export default BuyerDashboard;
