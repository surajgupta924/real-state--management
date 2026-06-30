import { useEffect, useState } from 'react';
import { visitApi } from '../../api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { VISIT_STATUSES, getStatusBadge, getPrimaryImage } from '../../utils/constants';

const AgentVisitsPage = () => {
  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchVisits = () => {
    visitApi.getAll()
      .then(({ data }) => setVisits(data.data.visits))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchVisits(); }, []);

  const handleStatus = async (id, status, rejectionReason) => {
    await visitApi.updateStatus(id, { status, rejectionReason });
    fetchVisits();
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <h2 className="text-xl font-bold text-slate-900 mb-6">Visit Management</h2>
      {visits.length === 0 ? (
        <div className="text-center py-16 text-slate-500">No visit requests yet.</div>
      ) : (
        <div className="space-y-4">
          {visits.map((visit) => {
            const badge = getStatusBadge(visit.status, VISIT_STATUSES);
            return (
              <div key={visit._id} className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex flex-col sm:flex-row gap-4">
                  {visit.property && (
                    <img src={getPrimaryImage(visit.property)} alt="" className="h-24 w-32 rounded-lg object-cover shrink-0" />
                  )}
                  <div className="flex-1">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-semibold text-slate-900">{visit.property?.title}</p>
                        <p className="text-sm text-slate-500">Buyer: {visit.buyer?.name} ({visit.buyer?.phone})</p>
                        <p className="text-sm text-slate-500">
                          {new Date(visit.scheduledDate).toLocaleDateString()} at {visit.scheduledTime}
                        </p>
                      </div>
                      <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${badge.color}`}>{badge.label}</span>
                    </div>
                    {visit.status === 'pending' && (
                      <div className="mt-4 flex gap-2">
                        <button onClick={() => handleStatus(visit._id, 'approved')} className="rounded-lg bg-green-600 px-4 py-1.5 text-sm text-white hover:bg-green-700">Approve</button>
                        <button onClick={() => handleStatus(visit._id, 'rejected', 'Not available at requested time')} className="rounded-lg bg-red-600 px-4 py-1.5 text-sm text-white hover:bg-red-700">Reject</button>
                        <button onClick={() => handleStatus(visit._id, 'completed')} className="rounded-lg bg-blue-600 px-4 py-1.5 text-sm text-white hover:bg-blue-700">Mark Completed</button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default AgentVisitsPage;
