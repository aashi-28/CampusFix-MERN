import { useCallback, useEffect, useState } from 'react';
import api, { getError } from '../api/axios';
import { STATUSES } from '../constants';
import ComplaintForm from '../components/ComplaintForm';
import Pagination from '../components/Pagination';
import StatusBadge, { PriorityBadge } from '../components/StatusBadge';

export default function StudentDashboard() {
  const [complaints, setComplaints] = useState([]);
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [searchText, setSearchText] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/complaints', { params: { status, search, page, limit: 6 } });
      setComplaints(data.complaints);
      setPages(data.pages);
      setError('');
    } catch (err) {
      setError(getError(err));
    } finally {
      setLoading(false);
    }
  }, [status, search, page]);

  useEffect(() => {
    load();
  }, [load]);

  const remove = async (id) => {
    if (!window.confirm('Delete this complaint?')) return;
    try {
      await api.delete(`/complaints/${id}`);
      load();
    } catch (err) {
      setError(getError(err));
    }
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditing(null);
  };

  return (
    <div className="mx-auto max-w-6xl p-4">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-bold">My Complaints</h2>
        <button onClick={() => setFormOpen(true)} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">
          + New Complaint
        </button>
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className="rounded-lg border border-slate-300 px-3 py-2 text-sm">
          <option value="">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <form onSubmit={(e) => { e.preventDefault(); setSearch(searchText); setPage(1); }} className="flex gap-2">
          <input value={searchText} onChange={(e) => setSearchText(e.target.value)} placeholder="Search title or description" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          <button className="rounded-lg border px-3 py-2 text-sm">Search</button>
        </form>
      </div>

      {error && <p className="mb-3 rounded bg-red-50 p-2 text-sm text-red-700">{error}</p>}

      {loading ? (
        <p className="py-10 text-center text-slate-500">Loading...</p>
      ) : complaints.length === 0 ? (
        <div className="rounded-xl border border-dashed bg-white py-16 text-center text-slate-500">No complaints found. Click "New Complaint" to report an issue.</div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {complaints.map((c) => (
            <div key={c._id} className="rounded-xl bg-white p-4 shadow-sm">
              <div className="mb-2 flex items-start justify-between gap-2">
                <h3 className="font-semibold">{c.title}</h3>
                <StatusBadge status={c.status} />
              </div>
              <p className="mb-3 text-sm text-slate-600">{c.description}</p>
              <div className="mb-2 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                <span className="rounded bg-slate-100 px-2 py-0.5">{c.category}</span>
                <PriorityBadge priority={c.priority} />
                {c.location && <span>📍 {c.location}</span>}
                <span>{new Date(c.createdAt).toLocaleDateString()}</span>
              </div>
              {c.adminRemark && <p className="mb-2 rounded bg-indigo-50 p-2 text-sm text-indigo-800">Admin remark: {c.adminRemark}</p>}
              {c.status === 'Pending' && (
                <div className="flex gap-3 text-sm">
                  <button onClick={() => setEditing(c)} className="font-medium text-indigo-600">Edit</button>
                  <button onClick={() => remove(c._id)} className="font-medium text-red-600">Delete</button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <Pagination page={page} pages={pages} onChange={setPage} />

      {(formOpen || editing) && (
        <ComplaintForm complaint={editing} onClose={closeForm} onSaved={() => { closeForm(); load(); }} />
      )}
    </div>
  );
}
