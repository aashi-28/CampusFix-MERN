const COLORS = {
  Pending: 'bg-amber-100 text-amber-800',
  'In Progress': 'bg-blue-100 text-blue-800',
  Resolved: 'bg-green-100 text-green-800',
  Rejected: 'bg-red-100 text-red-800',
};

export default function StatusBadge({ status }) {
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${COLORS[status] || 'bg-slate-100'}`}>{status}</span>;
}

export function PriorityBadge({ priority }) {
  const c = { Low: 'text-slate-600', Medium: 'text-orange-600', High: 'text-red-600' }[priority];
  return <span className={`text-xs font-semibold ${c}`}>● {priority}</span>;
}
