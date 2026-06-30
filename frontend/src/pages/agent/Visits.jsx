import { useEffect, useState } from 'react';
import { formatDate } from '../../utils/constants';
import api from '../../api/axios';

export default function AgentVisits() {
  const [visits, setVisits] = useState([]);

  const fetchVisits = () => {
    api.get('/visits').then((r) => setVisits(r.data.data.visits)).catch(() => {});
  };

  useEffect(() => { fetchVisits(); }, []);

  const updateStatus = async (id, status, rejectionReason) => {
    await api.patch(`/visits/${id}/status`, { status, rejectionReason });
    fetchVisits();
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Visit Management</h1>
      <div className="space-y-4">
        {visits.map((v) => (
          <div key={v._id} className="card p-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h3 className="font-semibold">{v.property?.title}</h3>
                <p className="text-sm text-gray-500">Buyer: {v.buyer?.name} ({v.buyer?.phone})</p>
                <p className="text-sm mt-1">{formatDate(v.scheduledDate)} at {v.scheduledTime}</p>
                {v.message && <p className="text-sm text-gray-600 mt-1">{v.message}</p>}
              </div>
              <div className="flex items-center gap-2">
                {v.status === 'pending' ? (
                  <>
                    <button onClick={() => updateStatus(v._id, 'approved')} className="btn-primary text-sm">Approve</button>
                    <button onClick={() => updateStatus(v._id, 'rejected', 'Not available')} className="btn-secondary text-sm text-red-600">Reject</button>
                  </>
                ) : (
                  <span className={`capitalize px-3 py-1 rounded-full text-sm ${v.status === 'approved' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{v.status}</span>
                )}
              </div>
            </div>
          </div>
        ))}
        {visits.length === 0 && <p className="text-gray-500 text-center py-8">No visit requests.</p>}
      </div>
    </div>
  );
}
