import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { propertyApi } from '../../api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { formatPrice, getPrimaryImage, getStatusBadge } from '../../utils/constants';

const statusColors = [
  { value: 'pending', label: 'Pending', color: 'bg-yellow-100 text-yellow-800' },
  { value: 'approved', label: 'Approved', color: 'bg-green-100 text-green-800' },
  { value: 'rejected', label: 'Rejected', color: 'bg-red-100 text-red-800' },
  { value: 'sold', label: 'Sold', color: 'bg-blue-100 text-blue-800' },
];

const AgentPropertiesPage = () => {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchProperties = () => {
    propertyApi.getAll({ limit: 50 })
      .then(({ data }) => setProperties(data.data.properties))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchProperties(); }, []);

  const handleDelete = async (id) => {
    if (!confirm('Delete this property?')) return;
    await propertyApi.delete(id);
    fetchProperties();
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-slate-900">My Properties</h2>
        <Link to="/agent/properties/new" className="flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700">
          <Plus className="h-4 w-4" /> Add Property
        </Link>
      </div>

      {properties.length === 0 ? (
        <div className="text-center py-16 text-slate-500">
          <p>No properties yet.</p>
          <Link to="/agent/properties/new" className="mt-4 inline-block text-primary-600 font-medium">Add your first property</Link>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-200 text-left text-sm text-slate-500">
                <th className="pb-3 pr-4">Property</th>
                <th className="pb-3 pr-4">Price</th>
                <th className="pb-3 pr-4">Status</th>
                <th className="pb-3 pr-4">Views</th>
                <th className="pb-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {properties.map((p) => {
                const badge = getStatusBadge(p.status, statusColors);
                return (
                  <tr key={p._id} className="border-b border-slate-100">
                    <td className="py-4 pr-4">
                      <div className="flex items-center gap-3">
                        <img src={getPrimaryImage(p)} alt="" className="h-12 w-16 rounded-lg object-cover" />
                        <div>
                          <p className="font-medium text-slate-900 line-clamp-1">{p.title}</p>
                          <p className="text-xs text-slate-500 capitalize">{p.propertyType} · {p.address?.city}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 pr-4 text-sm font-medium">{formatPrice(p.price, p.listingType)}</td>
                    <td className="py-4 pr-4"><span className={`rounded-full px-2.5 py-1 text-xs font-medium ${badge.color}`}>{badge.label}</span></td>
                    <td className="py-4 pr-4 text-sm">{p.views}</td>
                    <td className="py-4">
                      <div className="flex gap-2">
                        <Link to={`/agent/properties/${p._id}/edit`} className="p-1.5 text-slate-400 hover:text-primary-600"><Pencil className="h-4 w-4" /></Link>
                        <button onClick={() => handleDelete(p._id)} className="p-1.5 text-slate-400 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AgentPropertiesPage;
