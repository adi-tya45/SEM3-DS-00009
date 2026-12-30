const STATUS_STYLES = {
  approved: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  resolved: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  paid: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  free: 'bg-sky-500/15 text-sky-400 border-sky-500/30',
  pending: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  'in-progress': 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  open: 'bg-indigo-500/15 text-indigo-400 border-indigo-500/30',
  rejected: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
};

export default function StatusBadge({ status, label }) {
  const key = (status || '').toLowerCase();
  const style = STATUS_STYLES[key] || 'bg-zinc-800 text-zinc-300 border-zinc-700';

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border capitalize ${style}`}
    >
      {label || status}
    </span>
  );
}
