import useGlobeStore from '../stores/globeStore';
import GlobeView from './GlobeView';
import HeaderBar from './HeaderBar';
import CategoryPanel from './CategoryPanel';
import StatsPanel from './StatsPanel';
import DetailPanel from './DetailPanel';

export default function AppShell() {
  const selectedPoint = useGlobeStore((s) => s.selectedPoint);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-void">
      {/* Globe fills entire viewport behind everything */}
      <GlobeView />

      {/* Panels rendered directly — each handles its own positioning and pointer-events */}
      <HeaderBar />
      <CategoryPanel />
      <StatsPanel />
      {selectedPoint && <DetailPanel />}
    </div>
  );
}
