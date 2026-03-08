export const CATEGORIES = {
  conflict: { color: '#ef4444', label: 'Conflict' },
  politics: { color: '#3b82f6', label: 'Politics' },
  economy: { color: '#f59e0b', label: 'Economy' },
  technology: { color: '#06b6d4', label: 'Technology' },
  environment: { color: '#22c55e', label: 'Environment' },
  science: { color: '#a855f7', label: 'Science' },
  sports: { color: '#f97316', label: 'Sports' },
};

export function getCategoryColor(category) {
  return CATEGORIES[category]?.color ?? '#9ca3af';
}
