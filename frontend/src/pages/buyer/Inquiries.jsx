import { useEffect, useState } from 'react';
import { formatDate } from '../../utils/constants';
import api from '../../api/axios';

export default function InquiryHistory() {
  const [leads, setLeads] = useState([]);

  useEffect(() => {
    api.get('/leads').then((r) => setLeads(r.data.data.leads)).catch(() => {});
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Inquiry History</h1>
      <div className="space-y-4">
        {leads.map((lead) => (
          <div key={lead._id} className="card p-4">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-semibold">{lead.property?.title || 'General Inquiry'}</h3>
                <p className="text-sm text-gray-500 mt-1">{lead.message}</p>
                <p className="text-xs text-gray-400 mt-2">{formatDate(lead.createdAt)}</p>
              </div>
              <span className="capitalize px-2 py-1 bg-gray-100 rounded text-xs">{lead.status.replace('_', ' ')}</span>
            </div>
          </div>
        ))}
        {leads.length === 0 && <p className="text-gray-500 text-center py-8">No inquiries yet.</p>}
      </div>
    </div>
  );
}
