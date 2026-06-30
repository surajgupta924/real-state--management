import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { visitApi } from '../../api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { VISIT_STATUSES, getStatusBadge, formatPrice, getPrimaryImage } from '../../utils/constants';

const VisitsPage = () => {
  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    visitApi.getAll()
      .then(({ data }) => setVisits(data.data.visits))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <h2 className="text-xl font-bold text-slate-900 mb-6">Visit Requests</h2>
      {visits.length === 0 ? (
        <div className="text-center py-16 text-slate-500">
          <p>No visit requests yet.</p>
          <Link to="/properties" className="mt-4 inline-block text-primary-600 font-medium">Browse Properties</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {visits.map((visit) => {
            const badge = getStatusBadge(visit.status, VISIT_STATUSES);
            return (
              <div key={visit._id} className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col sm:flex-row gap-4">
                {visit.property && (
                  <img src={getPrimaryImage(visit.property)} alt="" className="h-24 w-32 rounded-lg object-cover shrink-0" />
                )}
                <div className="flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <Link to={`/properties/${visit.property?._id}`} className="font-semibold text-slate-900 hover:text-primary-600">
                        {visit.property?.title}
                      </Link>
                      <p className="text-sm text-slate-500">
                        {new Date(visit.scheduledDate).toLocaleDateString()} at {visit.scheduledTime}
                      </p>
                      {visit.property && <p className="text-sm text-primary-600">{formatPrice(visit.property.price, visit.property.listingType)}</p>}
                    </div>
                    <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${badge.color}`}>{badge.label}</span>
                  </div>
                  {visit.rejectionReason && <p className="mt-2 text-sm text-red-600">Reason: {visit.rejectionReason}</p>}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default VisitsPage;
