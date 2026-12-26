import { useCallback, useEffect, useState } from 'react';
import api, { getError } from '../api/axios';
import { CATEGORIES, PRIORITIES, STATUSES } from '../constants';
import Modal from '../components/Modal';
import Pagination from '../components/Pagination';
import StatusBadge, { PriorityBadge } from '../components/StatusBadge';

const sel = 'rounded-lg border border-slate-300 px-3 py-2 text-sm';

export default function AdminDashboard() {
  const [stats, setStats] = useState({ total: 0, byStatus: [], byCategory: [] });
  const [complaints, setComplaints] = useState([]);
  const [filters, setFilters] = useState({ status: '', category: '', priority: '' });
  const [search, setSearch] = useState('');
  const [searchText, setSearchText] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState(null);
  const [newStatus, setNewStatus] = useState('Pending');
  const [remark, setRemark] = useState('');
  const [saving, setSaving] = useState(false);

  const loadStats = useCallback(async () => {
    try {
      const { data } = await api.get('/complaints/stats');
      setStats(data);
    } catch (err) {
      setError(getError(err));
    }
  }, []);

  const loadComplaints = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/complaints', { params: { ...filters, search, page, limit: 8 } });
      setComplaints(data.complaints);
      setPages(data.pages);
      setError('');
    } catch (err) {
      setError(getError(err));
    } finally {
      setLoading(false);
    }
  }, [filters, search, page]);

  useEffect(() => { loadStats(); }, [loadStats]);
  useEffect(() => { loadComplaints(); }, [loadComplaints]);

  const count = (status) => stats.byStatus.find((s) => s._id === status)?.count || 0;
  const maxCat = Math.max(1, ...stats.byCategory.map((c) => c.count));

  const setFilter = (key) => (e) => {
    setFilters({ ...filters, [key]: e.target.value });
    setPage(1);
  };

  const openUpdate = (c) => {
    setSelected(c);
    setNewStatus(c.status);
    setRemark(c.adminRemark || '');
  };

  const saveStatus = async () => {
    setSaving(true);
    try {
      await api.patch(`/complaints/${selected._id}/status`, { status: newStatus, adminRemark: remark });
      setSelected(null);
      loadComplaints();
      loadStats();
    } catch (err) {
      setError(getError(err));
      setSelected(null);
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this complaint permanently?')) return;
    try {
      await api.delete(`/complaints/${id}`);
      loadComplaints();
      loadStats();
    } catch (err) {
      setError(getError(err));
    }
  };

  const cards = [
    { label: 'Total', value: stats.total, color: 'text-slate-800' },
    { label: 'Pending', value: count('Pending'), color: 'text-amber-600' },
    { label: 'In Progress', value: count('In Progress'), color: 'text-blue-600' },
    { label: 'Resolved', value: count('Resolved'), color: 'text-green-600' },
  ];

  return (
    <div className="mx-auto max-w-6xl p-4">
      <h2 className="mb-4 text-2xl font-bold">Admin Dashboard</h2>

      <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="rounded-xl bg-white p-4 shadow-sm">
            <p className="text-sm text-slate-500">{c.label}</p>
            <p className={`text-3xl font-bold ${c.color}`}>{c.value}</p>
          </div>
        ))}
      </div>

      {stats.byCategory.length > 0 && (
        <div className="mb-6 rounded-xl bg-white p-4 shadow-sm">
          <h3 className="mb-3 font-semibold">Complaints by category</h3>
          <div className="space-y-2">
            {stats.byCategory.map((c) => (
              <div key={c._id} className="flex items-center gap-3 text-sm">
                <span className="w-28 shrink-0">{c._id}</span>
                <div className="h-3 flex-1 rounded bg-slate-100">
                  <div className="h-3 rounded bg-indigo-500" style={{ width: `${(c.count / maxCat) * 100}%` }} />
                </div>
                <span className="w-6 text-right">{c.count}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mb-4 flex flex-wrap gap-2">
        <select value={filters.status} onChange={setFilter('status')} className={sel}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <select value={filters.category} onChange={setFilter('category')} className={sel}>
          <option value="">All categories</option>
          {CATEGORIES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <select value={filters.priority} onChange={setFilter('priority')} className={sel}>
          <option value="">All priorities</option>
          {PRIORITIES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <form onSubmit={(e) => { e.preventDefault(); setSearch(searchText); setPage(1); }} className="flex gap-2">
          <input value={searchText} onChange={(e) => setSearchText(e.target.value)} placeholder="Search..." className={sel} />
          <button className="rounded-lg border px-3 py-2 text-sm">Search</button>
        </form>
      </div>

      {error && <p className="mb-3 rounded bg-red-50 p-2 text-sm text-red-700">{error}</p>}

      <div className="overflow-x-auto rounded-xl bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-100 text-xs uppercase text-slate-500">
            <tr>
              <th className="p-3">Complaint</th>
              <th className="p-3">Student</th>
              <th className="p-3">Category</th>
              <th className="p-3">Priority</th>
              <th className="p-3">Status</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="6" className="p-6 text-center text-slate-500">Loading...</td></tr>
            ) : complaints.length === 0 ? (
              <tr><td colSpan="6" className="p-6 text-center text-slate-500">No complaints found</td></tr>
            ) : (
              complaints.map((c) => (
                <tr key={c._id} className="border-t align-top">
                  <td className="max-w-xs p-3">
                    <p className="font-medium">{c.title}</p>
                    <p className="line-clamp-2 text-xs text-slate-500">{c.description}</p>
                    <p className="mt-1 text-xs text-slate-400">{new Date(c.createdAt).toLocaleDateString()}{c.location ? ` · ${c.location}` : ''}</p>
                  </td>
                  <td className="p-3">{c.createdBy?.name || 'Deleted user'}</td>
                  <td className="p-3">{c.category}</td>
                  <td className="p-3"><PriorityBadge priority={c.priority} /></td>
                  <td className="p-3"><StatusBadge status={c.status} /></td>
                  <td className="space-x-3 p-3 whitespace-nowrap">
                    <button onClick={() => openUpdate(c)} className="font-medium text-indigo-600">Update</button>
                    <button onClick={() => remove(c._id)} className="font-medium text-red-600">Delete</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Pagination page={page} pages={pages} onChange={setPage} />

      {selected && (
        <Modal title="Update complaint" onClose={() => setSelected(null)}>
          <p className="mb-3 text-sm font-medium">{selected.title}</p>
          <label className="mb-1 block text-sm font-medium">Status</label>
          <select value={newStatus} onChange={(e) => setNewStatus(e.target.value)} className={`${sel} mb-3 w-full`}>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
          <label className="mb-1 block text-sm font-medium">Remark for student</label>
          <textarea value={remark} onChange={(e) => setRemark(e.target.value)} maxLength={500} rows={3} className={`${sel} w-full`} placeholder="e.g. Technician assigned, will be fixed by tomorrow" />
          <div className="mt-4 flex justify-end gap-2">
            <button onClick={() => setSelected(null)} className="rounded-lg border px-4 py-2 text-sm">Cancel</button>
            <button onClick={saveStatus} disabled={saving} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-60">
              {saving ? 'Saving...' : 'Save'}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
