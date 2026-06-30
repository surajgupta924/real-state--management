import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Edit, Trash2 } from 'lucide-react';
import { formatPrice } from '../../utils/constants';
import api from '../../api/axios';

export default function AgentProperties() {
  const [properties, setProperties] = useState([]);

  const fetchProperties = () => {
    api.get('/properties').then((r) => setProperties(r.data.data.properties)).catch(() => {});
  };

  useEffect(() => { fetchProperties(); }, []);

  const handleDelete = async (id) => {
    if (!confirm('Delete this property?')) return;
    await api.delete(`/properties/${id}`);
    fetchProperties();
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">My Properties</h1>
        <Link to="/agent/properties/new" className="btn-primary flex items-center gap-2"><Plus className="w-4 h-4" /> Add Property</Link>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full card">
          <thead className="bg-gray-50">
            <tr>
              <th className="text-left p-4 text-sm font-medium">Property</th>
              <th className="text-left p-4 text-sm font-medium">Price</th>
              <th className="text-left p-4 text-sm font-medium">Status</th>
              <th className="text-left p-4 text-sm font-medium">Views</th>
              <th className="text-right p-4 text-sm font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {properties.map((p) => (
              <tr key={p._id} className="border-t">
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    <img src={p.images?.[0]?.url || ''} alt="" className="w-12 h-12 rounded object-cover" />
                    <div>
                      <p className="font-medium line-clamp-1">{p.title}</p>
                      <p className="text-xs text-gray-500 capitalize">{p.propertyType}</p>
                    </div>
                  </div>
                </td>
                <td className="p-4">{formatPrice(p.price)}</td>
                <td className="p-4"><span className={`capitalize px-2 py-1 rounded text-xs ${p.status === 'approved' ? 'bg-green-100 text-green-700' : p.status === 'pending' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'}`}>{p.status}</span></td>
                <td className="p-4">{p.views}</td>
                <td className="p-4 text-right">
                  <Link to={`/agent/properties/edit/${p._id}`} className="p-2 text-primary-600 hover:bg-primary-50 rounded inline-block"><Edit className="w-4 h-4" /></Link>
                  <button onClick={() => handleDelete(p._id)} className="p-2 text-red-600 hover:bg-red-50 rounded"><Trash2 className="w-4 h-4" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {properties.length === 0 && <p className="text-center py-8 text-gray-500">No properties yet.</p>}
      </div>
    </div>
  );
}
