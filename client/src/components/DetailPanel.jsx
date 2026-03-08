import useGlobeStore from '../stores/globeStore';
import { CATEGORIES } from '../utils/categories';

export default function DetailPanel() {
  const selectedPoint = useGlobeStore((s) => s.selectedPoint);
  const clearSelection = useGlobeStore((s) => s.clearSelection);

  if (!selectedPoint) return null;

  const cat = CATEGORIES[selectedPoint.category];
  const catColor = cat?.color ?? '#9ca3af';

  return (
    <div className="fixed right-0 top-12 bottom-0 w-80 panel-frost border-l border-border-glow z-30 flex flex-col animate-slide-in-right">
      {/* Header */}
      <div className="flex items-start justify-between p-4 pb-3 border-b border-border-glow">
        <div className="flex-1 min-w-0">
          {/* Category badge */}
          <span
            className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-mono uppercase tracking-wider mb-2"
            style={{
              backgroundColor: `${catColor}18`,
              color: catColor,
              border: `1px solid ${catColor}30`,
            }}
          >
            <span
              className="w-1.5 h-1.5 rounded-full"
              style={{ backgroundColor: catColor }}
            />
            {selectedPoint.category}
          </span>

          {/* City name */}
          <h2 className="font-display text-base text-white font-bold tracking-wide leading-tight">
            {selectedPoint.city}
          </h2>

          {/* Coords */}
          <p className="font-mono text-[10px] text-slate-600 mt-1 tabular-nums">
            {selectedPoint.lat.toFixed(2)}°{selectedPoint.lat >= 0 ? 'N' : 'S'},{' '}
            {selectedPoint.lng.toFixed(2)}°{selectedPoint.lng >= 0 ? 'E' : 'W'}
          </p>
        </div>

        {/* Close */}
        <button
          onClick={clearSelection}
          className="text-slate-600 hover:text-white transition-colors duration-150 p-1 -mr-1 -mt-1"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          >
            <path d="M4 4l8 8M12 4l-8 8" />
          </svg>
        </button>
      </div>

      {/* Weight + article count bar */}
      <div className="px-4 py-3 border-b border-border-glow">
        <div className="flex items-baseline justify-between mb-1.5">
          <span className="font-mono text-[10px] text-slate-500 uppercase tracking-wider">
            Intensity
          </span>
          <span className="font-display text-lg text-accent-cyan font-bold tabular-nums">
            {selectedPoint.articleCount}
            <span className="font-mono text-[10px] text-slate-500 font-normal ml-1">
              articles
            </span>
          </span>
        </div>
        <div className="h-1.5 rounded-full bg-white/[0.05] overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${selectedPoint.weight * 100}%`,
              backgroundColor: catColor,
              boxShadow: `0 0 12px ${catColor}40`,
            }}
          />
        </div>
      </div>

      {/* Articles list */}
      <div className="flex-1 overflow-y-auto custom-scrollbar">
        <div className="px-4 pt-3 pb-1">
          <span className="font-mono text-[10px] text-slate-500 uppercase tracking-widest">
            Latest Headlines
          </span>
        </div>

        <div className="px-3 pb-4 space-y-1.5">
          {selectedPoint.articles?.map((article, i) => (
            <article
              key={i}
              className="group p-2.5 rounded-md border-l-2 bg-white/[0.02] hover:bg-white/[0.05] transition-colors duration-150 cursor-pointer"
              style={{ borderLeftColor: catColor }}
            >
              <p className="font-mono text-xs text-slate-200 leading-relaxed group-hover:text-white transition-colors duration-150">
                {article.title}
              </p>
              <div className="flex items-center gap-2 mt-1.5">
                <span
                  className="font-mono text-[9px] px-1.5 py-0.5 rounded uppercase tracking-wider"
                  style={{
                    backgroundColor: `${catColor}12`,
                    color: `${catColor}cc`,
                  }}
                >
                  {article.source}
                </span>
                <span className="font-mono text-[9px] text-slate-600">
                  {article.timeAgo}
                </span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
