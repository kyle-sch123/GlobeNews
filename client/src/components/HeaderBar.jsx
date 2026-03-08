import useGlobeStore from '../stores/globeStore';

export default function HeaderBar() {
  const pointsData = useGlobeStore((s) => s.pointsData);
  const activeCategories = useGlobeStore((s) => s.activeCategories);

  const activeCount = pointsData.filter((p) =>
    activeCategories.includes(p.category)
  ).length;

  return (
    <header className="fixed top-0 left-0 right-0 h-12 z-30 panel-frost border-b border-border-glow flex items-center justify-between px-5">
      {/* Branding */}
      <div className="flex items-center gap-3">
        <h1 className="font-display font-black text-accent-cyan tracking-[0.25em] text-sm uppercase select-none">
          GlobeNews
        </h1>
        <div className="h-4 w-px bg-border-glow" />
        <div className="flex items-center gap-1.5">
          <span className="ping-dot inline-block w-2 h-2 rounded-full bg-emerald-400" />
          <span className="font-mono text-[10px] text-emerald-400 uppercase tracking-wider">
            Live
          </span>
        </div>
      </div>

      {/* Status */}
      <div className="flex items-center gap-4">
        <span className="font-mono text-[11px] text-slate-500 tracking-wide">
          {activeCount} events tracked
        </span>
        <div className="h-4 w-px bg-border-glow" />
        <span className="font-mono text-[11px] text-slate-600 tabular-nums">
          {new Date().toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: false,
            timeZoneName: 'short',
          })}
        </span>
      </div>
    </header>
  );
}
