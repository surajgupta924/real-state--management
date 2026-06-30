import { useEffect, useState } from 'react';
import { LEAD_STATUSES } from '../../utils/constants';
import { formatDate } from '../../utils/constants';
import api from '../../api/axios';

export default function AgentLeads() {
  const [leads, setLeads] = useState([]);
  const [selectedLead, setSelectedLead] = useState(null);
  const [note, setNote] = useState('');
  const [followUp, setFollowUp] = useState({ scheduledAt: '', note: '' });

  const fetchLeads = () => {
    api.get('/leads').then((r) => setLeads(r.data.data.leads)).catch(() => {});
  };

  useEffect(() => { fetchLeads(); }, []);

  const updateStatus = async (id, status) => {
    await api.patch(`/leads/${id}/status`, { status });
    fetchLeads();
    if (selectedLead?._id === id) {
      const { data } = await api.get(`/leads/${id}`);
      setSelectedLead(data.data.lead);
    }
  };

  const addNote = async () => {
    if (!note.trim() || !selectedLead) return;
    await api.post(`/leads/${selectedLead._id}/notes`, { content: note });
    setNote('');
    const { data } = await api.get(`/leads/${selectedLead._id}`);
    setSelectedLead(data.data.lead);
  };

  const scheduleFollowUp = async () => {
    if (!followUp.scheduledAt || !selectedLead) return;
    await api.post(`/leads/${selectedLead._id}/follow-ups`, followUp);
    setFollowUp({ scheduledAt: '', note: '' });
    const { data } = await api.get(`/leads/${selectedLead._id}`);
    setSelectedLead(data.data.lead);
  };

  const openLead = async (id) => {
    const { data } = await api.get(`/leads/${id}`);
    setSelectedLead(data.data.lead);
  };

  const statusColor = (s) => LEAD_STATUSES.find((ls) => ls.value === s)?.color || 'bg-gray-100';

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Lead Management</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-3 max-h-[70vh] overflow-y-auto">
          {leads.map((lead) => (
            <button key={lead._id} onClick={() => openLead(lead._id)} className={`card p-4 w-full text-left hover:shadow-md transition-shadow ${selectedLead?._id === lead._id ? 'ring-2 ring-primary-500' : ''}`}>
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-semibold">{lead.name}</p>
                  <p className="text-sm text-gray-500">{lead.email}</p>
                  <p className="text-xs text-gray-400 mt-1">{formatDate(lead.createdAt)}</p>
                </div>
                <span className={`text-xs px-2 py-1 rounded capitalize ${statusColor(lead.status)}`}>{lead.status.replace('_', ' ')}</span>
              </div>
            </button>
          ))}
          {leads.length === 0 && <p className="text-gray-500 text-center py-8">No leads yet.</p>}
        </div>

        {selectedLead ? (
          <div className="lg:col-span-2 space-y-4">
            <div className="card p-6">
              <h3 className="font-semibold text-lg">{selectedLead.name}</h3>
              <p className="text-gray-600">{selectedLead.email} | {selectedLead.phone}</p>
              {selectedLead.message && <p className="mt-2 text-sm bg-gray-50 p-3 rounded">{selectedLead.message}</p>}
              {selectedLead.property && <p className="mt-2 text-sm text-primary-600">Property: {selectedLead.property.title}</p>}

              <div className="mt-4">
                <label className="text-sm font-medium">Update Status</label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {LEAD_STATUSES.map((s) => (
                    <button key={s.value} onClick={() => updateStatus(selectedLead._id, s.value)} className={`text-xs px-3 py-1.5 rounded-full capitalize ${selectedLead.status === s.value ? s.color + ' ring-2 ring-offset-1 ring-primary-400' : 'bg-gray-100 hover:bg-gray-200'}`}>
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="card p-6">
              <h4 className="font-semibold mb-3">Notes Timeline</h4>
              <div className="space-y-3 mb-4 max-h-40 overflow-y-auto">
                {selectedLead.notes?.map((n, i) => (
                  <div key={i} className="text-sm border-l-2 border-primary-300 pl-3">
                    <p>{n.content}</p>
                    <p className="text-xs text-gray-400">{formatDate(n.createdAt)}</p>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Add a note..." className="input-field flex-1" />
                <button onClick={addNote} className="btn-primary">Add</button>
              </div>
            </div>

            <div className="card p-6">
              <h4 className="font-semibold mb-3">Schedule Follow-Up</h4>
              <div className="flex flex-col sm:flex-row gap-2">
                <input type="datetime-local" value={followUp.scheduledAt} onChange={(e) => setFollowUp({ ...followUp, scheduledAt: e.target.value })} className="input-field" />
                <input value={followUp.note} onChange={(e) => setFollowUp({ ...followUp, note: e.target.value })} placeholder="Follow-up note" className="input-field flex-1" />
                <button onClick={scheduleFollowUp} className="btn-primary">Schedule</button>
              </div>
              {selectedLead.followUps?.length > 0 && (
                <div className="mt-4 space-y-2">
                  {selectedLead.followUps.map((f, i) => (
                    <div key={i} className="text-sm flex justify-between bg-gray-50 p-2 rounded">
                      <span>{formatDate(f.scheduledAt)} - {f.note}</span>
                      <span className={f.completed ? 'text-green-600' : 'text-yellow-600'}>{f.completed ? 'Done' : 'Pending'}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="lg:col-span-2 card p-12 text-center text-gray-500">
            Select a lead to view details
          </div>
        )}
      </div>
    </div>
  );
}
