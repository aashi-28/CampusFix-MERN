import { useState } from 'react';
import api, { getError } from '../api/axios';
import { CATEGORIES, PRIORITIES } from '../constants';
import Modal from './Modal';

const input = 'w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none';

export default function ComplaintForm({ complaint, onClose, onSaved }) {
  const [form, setForm] = useState({
    title: complaint?.title || '',
    description: complaint?.description || '',
    category: complaint?.category || CATEGORIES[0],
    priority: complaint?.priority || 'Medium',
    location: complaint?.location || '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (form.title.trim().length < 5) return setError('Title must be at least 5 characters');
    if (form.description.trim().length < 10) return setError('Description must be at least 10 characters');
    setLoading(true);
    setError('');
    try {
      if (complaint) await api.put(`/complaints/${complaint._id}`, form);
      else await api.post('/complaints', form);
      onSaved();
    } catch (err) {
      setError(getError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal title={complaint ? 'Edit Complaint' : 'New Complaint'} onClose={onClose}>
      <form onSubmit={submit} className="space-y-3">
        {error && <p className="rounded bg-red-50 p-2 text-sm text-red-700">{error}</p>}
        <div>
          <label className="mb-1 block text-sm font-medium">Title</label>
          <input name="title" value={form.title} onChange={change} maxLength={100} className={input} placeholder="e.g. Wi-Fi not working in Block B" />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Description</label>
          <textarea name="description" value={form.description} onChange={change} maxLength={1000} rows={4} className={input} placeholder="Describe the problem in detail" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-sm font-medium">Category</label>
            <select name="category" value={form.category} onChange={change} className={input}>
              {CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Priority</label>
            <select name="priority" value={form.priority} onChange={change} className={input}>
              {PRIORITIES.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Location (optional)</label>
          <input name="location" value={form.location} onChange={change} maxLength={100} className={input} placeholder="e.g. Hostel Block B, Room 204" />
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="rounded-lg border px-4 py-2 text-sm">
            Cancel
          </button>
          <button disabled={loading} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60">
            {loading ? 'Saving...' : complaint ? 'Update' : 'Submit'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
