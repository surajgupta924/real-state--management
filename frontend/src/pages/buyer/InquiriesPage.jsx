import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { leadApi } from '../../api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { LEAD_STATUSES, getStatusBadge, formatPrice, getPrimaryImage } from '../../utils/constants';

const InquiriesPage = () => {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    leadApi.getAll()
      .then(({ data }) => setLeads(data.data.leads))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <h2 className="text-xl font-bold text-slate-900 mb-6">Inquiry History</h2>
      {leads.length === 0 ? (
        <div className="text-center py-16 text-slate-500">
          <p>No inquiries yet.</p>
          <Link to="/properties" className="mt-4 inline-block text-primary-600 font-medium">Browse Properties</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {leads.map((lead) => {
            const badge = getStatusBadge(lead.status, LEAD_STATUSES);
            return (
              <div key={lead._id} className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col sm:flex-row gap-4">
                {lead.property?.images && (
                  <img src={getPrimaryImage(lead.property)} alt="" className="h-24 w-32 rounded-lg object-cover shrink-0" />
                )}
                <div className="flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      {lead.property ? (
                        <Link to={`/properties/${lead.property._id}`} className="font-semibold text-slate-900 hover:text-primary-600">
                          {lead.property.title}
                        </Link>
                      ) : (
                        <p className="font-semibold text-slate-900">General Inquiry</p>
                      )}
                      {lead.property && <p className="text-sm text-primary-600">{formatPrice(lead.property.price)}</p>}
                    </div>
                    <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${badge.color}`}>{badge.label}</span>
                  </div>
                  {lead.message && <p className="mt-2 text-sm text-slate-600">{lead.message}</p>}
                  <p className="mt-2 text-xs text-slate-400">{new Date(lead.createdAt).toLocaleDateString()}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default InquiriesPage;
