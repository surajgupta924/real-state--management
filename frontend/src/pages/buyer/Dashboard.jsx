import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { Heart, Calendar, History, GitCompare } from 'lucide-react';
import { StatCard } from '../../components/charts/DashboardCharts';
import api from '../../api/axios';

export default function BuyerDashboard() {
  const { user } = useSelector((s) => s.auth);
  const wishlistCount = useSelector((s) => s.wishlist.items.length);
  const compareCount = useSelector((s) => s.compare.properties.length);
  const [visits, setVisits] = useState([]);
  const [leads, setLeads] = useState([]);

  useEffect(() => {
    api.get('/visits').then((r) => setVisits(r.data.data.visits)).catch(() => {});
    api.get('/leads').then((r) => setLeads(r.data.data.leads || [])).catch(() => {});
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Welcome, {user?.name?.split(' ')[0]}!</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard title="Wishlist" value={wishlistCount} icon={Heart} color="purple" />
        <StatCard title="Visit Requests" value={visits.length} icon={Calendar} color="orange" />
        <StatCard title="Inquiries" value={leads.length} icon={History} color="primary" />
        <StatCard title="Compare List" value={compareCount} icon={GitCompare} color="green" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card p-6">
          <h3 className="font-semibold mb-4">Quick Actions</h3>
          <div className="grid grid-cols-2 gap-3">
            <Link to="/buyer/wishlist" className="btn-secondary text-center text-sm">View Wishlist</Link>
            <Link to="/properties" className="btn-secondary text-center text-sm">Browse Properties</Link>
            <Link to="/compare" className="btn-secondary text-center text-sm">Compare Properties</Link>
            <Link to="/emi-calculator" className="btn-secondary text-center text-sm">EMI Calculator</Link>
          </div>
        </div>
        <div className="card p-6">
          <h3 className="font-semibold mb-4">Recent Visit Requests</h3>
          {visits.slice(0, 3).map((v) => (
            <div key={v._id} className="flex justify-between py-2 border-b text-sm">
              <span>{v.property?.title}</span>
              <span className={`capitalize px-2 py-0.5 rounded text-xs ${v.status === 'approved' ? 'bg-green-100 text-green-700' : v.status === 'pending' ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100'}`}>{v.status}</span>
            </div>
          ))}
          {visits.length === 0 && <p className="text-gray-500 text-sm">No visit requests yet.</p>}
        </div>
      </div>
    </div>
  );
}
