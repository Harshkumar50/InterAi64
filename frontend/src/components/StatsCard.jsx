export default function StatsCard({ label, value, subLabel }) {
  return (
    <div className="glass-card flex flex-col gap-2 rounded-2xl p-5">
      <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
        {label}
      </span>
      <span className="text-2xl font-bold tracking-tight text-white sm:text-3xl">{value}</span>
      {subLabel && <span className="text-sm text-slate-400">{subLabel}</span>}
    </div>
  );
}

