import { useEffect, useState } from 'react';
import { leadApi } from '../../api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { LEAD_STATUSES, getStatusBadge, formatPrice, getPrimaryImage } from '../../utils/constants';

const AgentLeadsPage = () => {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedLead, setSelectedLead] = useState(null);
  const [note, setNote] = useState('');
  const [followUp, setFollowUp] = useState({ scheduledAt: '', note: '' });
  const [statusFilter, setStatusFilter] = useState('');

  const fetchLeads = () => {
    setLoading(true);
    leadApi.getAll(statusFilter ? { status: statusFilter } : {})
      .then(({ data }) => setLeads(data.data.leads))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchLeads(); }, [statusFilter]);

  const handleStatusChange = async (id, status) => {
    await leadApi.updateStatus(id, { status });
    fetchLeads();
    if (selectedLead?._id === id) {
      const { data } = await leadApi.getById(id);
      setSelectedLead(data.data.lead);
    }
  };

  const handleAddNote = async () => {
    if (!note.trim() || !selectedLead) return;
    await leadApi.addNote(selectedLead._id, { content: note });
    setNote('');
    const { data } = await leadApi.getById(selectedLead._id);
    setSelectedLead(data.data.lead);
  };

  const handleScheduleFollowUp = async () => {
    if (!followUp.scheduledAt || !selectedLead) return;
    await leadApi.scheduleFollowUp(selectedLead._id, followUp);
    setFollowUp({ scheduledAt: '', note: '' });
    const { data } = await leadApi.getById(selectedLead._id);
    setSelectedLead(data.data.lead);
  };

  const openLead = async (id) => {
    const { data } = await leadApi.getById(id);
    setSelectedLead(data.data.lead);
  };

  if (loading && !leads.length) return <LoadingSpinner />;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-slate-900">Lead Management</h2>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded-lg border border-slate-200 px-3 py-2 text-sm">
          <option value="">All Statuses</option>
          {LEAD_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="space-y-3">
          {leads.map((lead) => {
            const badge = getStatusBadge(lead.status, LEAD_STATUSES);
            return (
              <div
                key={lead._id}
                onClick={() => openLead(lead._id)}
                className={`rounded-xl border p-4 cursor-pointer transition ${selectedLead?._id === lead._id ? 'border-primary-300 bg-primary-50' : 'border-slate-200 bg-white hover:border-slate-300'}`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-semibold text-slate-900">{lead.name}</p>
                    <p className="text-sm text-slate-500">{lead.email} · {lead.phone}</p>
                    {lead.property && <p className="text-sm text-primary-600 mt-1">{lead.property.title}</p>}
                  </div>
                  <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${badge.color}`}>{badge.label}</span>
                </div>
              </div>
            );
          })}
        </div>

        {selectedLead && (
          <div className="rounded-xl border border-slate-200 bg-white p-6 sticky top-24">
            <h3 className="font-semibold text-slate-900">{selectedLead.name}</h3>
            <p className="text-sm text-slate-500">{selectedLead.email} · {selectedLead.phone}</p>

            <div className="mt-4">
              <label className="text-sm font-medium text-slate-700">Update Status</label>
              <select
                value={selectedLead.status}
                onChange={(e) => handleStatusChange(selectedLead._id, e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              >
                {LEAD_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
            </div>

            <div className="mt-4">
              <label className="text-sm font-medium text-slate-700">Add Note</label>
              <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
              <button onClick={handleAddNote} className="mt-2 rounded-lg bg-primary-600 px-4 py-1.5 text-sm text-white">Add Note</button>
            </div>

            <div className="mt-4">
              <label className="text-sm font-medium text-slate-700">Schedule Follow-Up</label>
              <input type="datetime-local" value={followUp.scheduledAt} onChange={(e) => setFollowUp({ ...followUp, scheduledAt: e.target.value })} className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
              <button onClick={handleScheduleFollowUp} className="mt-2 rounded-lg bg-slate-800 px-4 py-1.5 text-sm text-white">Schedule</button>
            </div>

            {selectedLead.notes?.length > 0 && (
              <div className="mt-6 border-t border-slate-200 pt-4">
                <h4 className="text-sm font-medium text-slate-700">Notes Timeline</h4>
                <div className="mt-2 space-y-2 max-h-40 overflow-y-auto">
                  {selectedLead.notes.map((n, i) => (
                    <div key={i} className="text-sm border-l-2 border-primary-200 pl-3">
                      <p className="text-slate-600">{n.content}</p>
                      <p className="text-xs text-slate-400">{new Date(n.createdAt).toLocaleString()}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AgentLeadsPage;
