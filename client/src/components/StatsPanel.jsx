import { useMemo } from 'react';
import useGlobeStore from '../stores/globeStore';
import { CATEGORIES } from '../utils/categories';

export default function StatsPanel() {
  const pointsData = useGlobeStore((s) => s.pointsData);
  const activeCategories = useGlobeStore((s) => s.activeCategories);

  const stats = useMemo(() => {
    const filtered = pointsData.filter((p) =>
      activeCategories.includes(p.category)
    );
    const totalArticles = filtered.reduce((sum, p) => sum + p.articleCount, 0);

    // Category counts
    const counts = {};
    for (const p of filtered) {
      counts[p.category] = (counts[p.category] || 0) + 1;
    }

    // Top category
    let topCat = null;
    let topCount = 0;
    for (const [cat, count] of Object.entries(counts)) {
      if (count > topCount) {
        topCat = cat;
        topCount = count;
      }
    }

    return { eventCount: filtered.length, totalArticles, counts, topCat };
  }, [pointsData, activeCategories]);

  const maxCount = Math.max(...Object.values(stats.counts), 1);

  return (
    <div className="fixed left-4 bottom-4 w-48 panel-frost rounded-lg p-3 z-20 animate-fade-in">
      <div className="font-mono text-[10px] text-slate-500 uppercase tracking-widest mb-2">
        Overview
      </div>

      <div className="flex items-baseline gap-2 mb-1">
        <span className="font-display text-2xl text-accent-cyan font-bold tabular-nums leading-none">
          {stats.eventCount}
        </span>
        <span className="font-mono text-[10px] text-slate-500">events</span>
      </div>

      <div className="font-mono text-[11px] text-slate-400 mb-3">
        {stats.totalArticles} articles
        {stats.topCat && (
          <span className="text-slate-500">
            {' '}· top:{' '}
            <span style={{ color: CATEGORIES[stats.topCat]?.color }}>
              {stats.topCat}
            </span>
          </span>
        )}
      </div>

      {/* Mini bar chart */}
      <div className="space-y-1">
        {Object.entries(stats.counts).map(([cat, count]) => (
          <div key={cat} className="flex items-center gap-2">
            <span className="font-mono text-[9px] text-slate-600 w-3 text-right tabular-nums">
              {count}
            </span>
            <div className="flex-1 h-1 rounded-full bg-white/[0.04] overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${(count / maxCount) * 100}%`,
                  backgroundColor: CATEGORIES[cat]?.color,
                  opacity: 0.7,
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
