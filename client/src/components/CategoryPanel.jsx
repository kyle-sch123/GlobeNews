import useGlobeStore from '../stores/globeStore';
import { CATEGORIES } from '../utils/categories';

const ALL_KEYS = Object.keys(CATEGORIES);

export default function CategoryPanel() {
  const activeCategories = useGlobeStore((s) => s.activeCategories);
  const toggleCategory = useGlobeStore((s) => s.toggleCategory);
  const setAllCategories = useGlobeStore((s) => s.setAllCategories);

  const allActive = activeCategories.length === ALL_KEYS.length;

  return (
    <div className="fixed left-4 top-16 w-48 panel-frost rounded-lg p-3 z-20 animate-fade-in">
      <div className="font-mono text-[10px] text-slate-500 uppercase tracking-widest mb-2.5">
        Categories
      </div>

      <div className="space-y-1">
        {ALL_KEYS.map((key) => {
          const cat = CATEGORIES[key];
          const isActive = activeCategories.includes(key);

          return (
            <button
              key={key}
              onClick={() => toggleCategory(key)}
              className={`w-full flex items-center gap-2.5 px-2 py-1.5 rounded transition-all duration-200 text-left group
                ${isActive ? 'opacity-100' : 'opacity-30'}
                hover:bg-white/[0.03]`}
            >
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0 transition-shadow duration-200"
                style={{
                  backgroundColor: cat.color,
                  boxShadow: isActive
                    ? `0 0 8px ${cat.color}60`
                    : 'none',
                }}
              />
              <span className="font-mono text-xs text-slate-300">
                {cat.label}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-2.5 pt-2 border-t border-border-glow">
        <button
          onClick={() => setAllCategories(allActive ? [] : [...ALL_KEYS])}
          className="font-mono text-[10px] text-slate-500 hover:text-accent-cyan transition-colors duration-200 uppercase tracking-wider"
        >
          {allActive ? 'Hide All' : 'Show All'}
        </button>
      </div>
    </div>
  );
}
