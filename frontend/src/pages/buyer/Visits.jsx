import { useEffect, useState } from 'react';
import { formatDate } from '../../utils/constants';
import api from '../../api/axios';

export default function VisitRequests() {
  const [visits, setVisits] = useState([]);

  useEffect(() => {
    api.get('/visits').then((r) => setVisits(r.data.data.visits)).catch(() => {});
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Visit Requests</h1>
      <div className="space-y-4">
        {visits.map((v) => (
          <div key={v._id} className="card p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h3 className="font-semibold">{v.property?.title}</h3>
              <p className="text-sm text-gray-500">{v.property?.address?.city}</p>
              <p className="text-sm mt-1">{formatDate(v.scheduledDate)} at {v.scheduledTime}</p>
            </div>
            <span className={`capitalize px-3 py-1 rounded-full text-sm font-medium self-start ${
              v.status === 'approved' ? 'bg-green-100 text-green-700' :
              v.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
              v.status === 'rejected' ? 'bg-red-100 text-red-700' : 'bg-gray-100'
            }`}>{v.status}</span>
          </div>
        ))}
        {visits.length === 0 && <p className="text-gray-500 text-center py-8">No visit requests yet.</p>}
      </div>
    </div>
  );
}
