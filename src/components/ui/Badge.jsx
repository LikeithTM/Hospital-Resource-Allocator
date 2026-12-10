export function SeverityBadge({ severity }) {
  const map = {
    Critical: 'badge-critical',
    High:     'badge-high',
    Medium:   'badge-medium',
    Low:      'badge-low',
  };
  const dot = {
    Critical: 'bg-red-400',
    High:     'bg-orange-400',
    Medium:   'bg-yellow-400',
    Low:      'bg-green-400',
  };
  return (
    <span className={map[severity] || 'badge-low'}>
      <span className={`w-1.5 h-1.5 rounded-full ${dot[severity] || 'bg-green-400'}`} />
      {severity}
    </span>
  );
}

export function StatusBadge({ selected }) {
  return selected ? (
    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold
                     bg-success-600/20 text-success-400 border border-success-600/30">
      <span className="w-1.5 h-1.5 rounded-full bg-success-400" />
      Selected
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold
                     bg-slate-700/50 text-slate-400 border border-slate-600/30">
      <span className="w-1.5 h-1.5 rounded-full bg-slate-500" />
      Rejected
    </span>
  );
}
