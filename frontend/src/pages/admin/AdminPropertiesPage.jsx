import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { propertyApi } from '../../api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { formatPrice, getPrimaryImage } from '../../utils/constants';
import { showToast } from '../../store/slices/uiSlice';

const AdminPropertiesPage = () => {
  const dispatch = useDispatch();
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('pending');

  const fetchProperties = () => {
    setLoading(true);
    propertyApi.getAll({ status: statusFilter, limit: 50 })
      .then(({ data }) => setProperties(data.data.properties))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchProperties(); }, [statusFilter]);

  const handleModerate = async (id, status, isFeatured) => {
    try {
      await propertyApi.moderate(id, { status, isFeatured, rejectionReason: status === 'rejected' ? 'Does not meet listing guidelines' : undefined });
      dispatch(showToast({ message: `Property ${status}`, type: 'success' }));
      fetchProperties();
    } catch {
      dispatch(showToast({ message: 'Failed to moderate property', type: 'error' }));
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-slate-900">Property Moderation</h2>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded-lg border border-slate-200 px-3 py-2 text-sm">
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {properties.length === 0 ? (
        <div className="text-center py-16 text-slate-500">No {statusFilter} properties.</div>
      ) : (
        <div className="space-y-4">
          {properties.map((p) => (
            <div key={p._id} className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col sm:flex-row gap-4">
              <img src={getPrimaryImage(p)} alt="" className="h-32 w-44 rounded-lg object-cover shrink-0" />
              <div className="flex-1">
                <h3 className="font-semibold text-slate-900">{p.title}</h3>
                <p className="text-sm text-slate-500">Agent: {p.agent?.name} · {p.address?.city}</p>
                <p className="text-lg font-bold text-primary-600 mt-1">{formatPrice(p.price, p.listingType)}</p>
                <p className="mt-2 text-sm text-slate-600 line-clamp-2">{p.description}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {statusFilter === 'pending' && (
                    <>
                      <button onClick={() => handleModerate(p._id, 'approved')} className="rounded-lg bg-green-600 px-4 py-1.5 text-sm text-white hover:bg-green-700">Approve</button>
                      <button onClick={() => handleModerate(p._id, 'rejected')} className="rounded-lg bg-red-600 px-4 py-1.5 text-sm text-white hover:bg-red-700">Reject</button>
                    </>
                  )}
                  {statusFilter === 'approved' && (
                    <button onClick={() => handleModerate(p._id, 'approved', !p.isFeatured)} className="rounded-lg bg-primary-600 px-4 py-1.5 text-sm text-white hover:bg-primary-700">
                      {p.isFeatured ? 'Remove Featured' : 'Mark Featured'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminPropertiesPage;
