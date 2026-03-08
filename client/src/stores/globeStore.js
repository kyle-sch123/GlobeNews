import { create } from 'zustand';
import { generateMockData } from '../utils/mockData';

const ALL_CATEGORIES = [
  'conflict', 'politics', 'economy', 'technology',
  'environment', 'science', 'sports',
];

const useGlobeStore = create((set) => ({
  isAutoRotating: true,
  selectedPoint: null,
  heatmapData: [],
  pointsData: [],
  activeCategories: [...ALL_CATEGORIES],
  isGlobeReady: false,

  setSelectedPoint: (point) =>
    set({ selectedPoint: point, isAutoRotating: false }),

  clearSelection: () => set({ selectedPoint: null }),

  setAutoRotating: (value) => set({ isAutoRotating: value }),

  toggleCategory: (cat) =>
    set((state) => {
      const active = state.activeCategories;
      const next = active.includes(cat)
        ? active.filter((c) => c !== cat)
        : [...active, cat];
      return { activeCategories: next };
    }),

  setAllCategories: (cats) => set({ activeCategories: cats }),

  setGlobeReady: (val) => set({ isGlobeReady: val }),

  initializeMockData: () => {
    const points = generateMockData();
    set({
      pointsData: points,
      heatmapData: points.map((p) => ({
        lat: p.lat,
        lng: p.lng,
        weight: p.weight,
        category: p.category,
      })),
    });
  },
}));

export default useGlobeStore;
