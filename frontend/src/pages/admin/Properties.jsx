import { useEffect, useState } from 'react';
import { Check, X, Star } from 'lucide-react';
import { formatPrice } from '../../utils/constants';
import api from '../../api/axios';

export default function AdminProperties() {
  const [properties, setProperties] = useState([]);
  const [filter, setFilter] = useState('pending');

  const fetchProperties = () => {
    api.get('/properties', { params: { status: filter || undefined } }).then((r) => setProperties(r.data.data.properties)).catch(() => {});
  };

  useEffect(() => { fetchProperties(); }, [filter]);

  const moderate = async (id, status, isFeatured) => {
    await api.patch(`/properties/${id}/moderate`, { status, isFeatured });
    fetchProperties();
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Property Moderation</h1>
        <select value={filter} onChange={(e) => setFilter(e.target.value)} className="input-field w-auto">
          <option value="">All</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>
      <div className="space-y-4">
        {properties.map((p) => (
          <div key={p._id} className="card p-4 flex flex-col md:flex-row gap-4">
            <img src={p.images?.[0]?.url || ''} alt="" className="w-full md:w-32 h-24 object-cover rounded-lg" />
            <div className="flex-1">
              <h3 className="font-semibold">{p.title}</h3>
              <p className="text-primary-600 font-medium">{formatPrice(p.price)}</p>
              <p className="text-sm text-gray-500">{p.address?.city} | Agent: {p.agent?.name}</p>
              <span className={`inline-block mt-1 capitalize px-2 py-0.5 rounded text-xs ${p.status === 'approved' ? 'bg-green-100 text-green-700' : p.status === 'pending' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'}`}>{p.status}</span>
              {p.isFeatured && <span className="ml-2 inline-block px-2 py-0.5 rounded text-xs bg-accent-100 text-accent-700">Featured</span>}
            </div>
            <div className="flex flex-wrap gap-2 items-start">
              {p.status === 'pending' && (
                <>
                  <button onClick={() => moderate(p._id, 'approved')} className="btn-primary text-sm flex items-center gap-1"><Check className="w-4 h-4" /> Approve</button>
                  <button onClick={() => moderate(p._id, 'rejected')} className="btn-secondary text-sm text-red-600 flex items-center gap-1"><X className="w-4 h-4" /> Reject</button>
                </>
              )}
              {p.status === 'approved' && (
                <button onClick={() => moderate(p._id, 'approved', !p.isFeatured)} className="btn-secondary text-sm flex items-center gap-1">
                  <Star className="w-4 h-4" /> {p.isFeatured ? 'Unfeature' : 'Feature'}
                </button>
              )}
            </div>
          </div>
        ))}
        {properties.length === 0 && <p className="text-gray-500 text-center py-8">No properties found.</p>}
      </div>
    </div>
  );
}
