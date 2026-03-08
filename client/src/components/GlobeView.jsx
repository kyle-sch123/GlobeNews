import { useRef, useEffect, useState, useCallback, useMemo } from 'react';
import Globe from 'react-globe.gl';
import useGlobeStore from '../stores/globeStore';
import { getCategoryColor } from '../utils/categories';

const GLOBE_IMAGE = 'https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg';
const BUMP_IMAGE = 'https://unpkg.com/three-globe/example/img/earth-topology.png';
const BACKGROUND_IMAGE = 'https://unpkg.com/three-globe/example/img/night-sky.png';

const AUTO_ROTATE_SPEED = 0.4;
const RESUME_DELAY = 5000;

export default function GlobeView() {
  const globeRef = useRef();
  const resumeTimer = useRef(null);
  const [dimensions, setDimensions] = useState({
    width: window.innerWidth,
    height: window.innerHeight,
  });

  const {
    heatmapData,
    pointsData,
    activeCategories,
    setSelectedPoint,
    setAutoRotating,
    setGlobeReady,
  } = useGlobeStore();

  // Filter data by active categories
  const filteredPoints = useMemo(
    () => pointsData.filter((p) => activeCategories.includes(p.category)),
    [pointsData, activeCategories]
  );

  const filteredHeatmap = useMemo(
    () => heatmapData.filter((h) => activeCategories.includes(h.category)),
    [heatmapData, activeCategories]
  );

  const heatmapLayers = filteredHeatmap.length
    ? [{ points: filteredHeatmap, maxVal: 1, altitude: 0.06 }]
    : [];

  // Resize handler
  useEffect(() => {
    const onResize = () =>
      setDimensions({ width: window.innerWidth, height: window.innerHeight });
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Auto-rotate setup
  useEffect(() => {
    const globe = globeRef.current;
    if (!globe) return;

    const controls = globe.controls();
    controls.autoRotate = true;
    controls.autoRotateSpeed = AUTO_ROTATE_SPEED;
    setAutoRotating(true);
  }, [setAutoRotating]);

  // Pause/resume auto-rotate on interaction
  const pauseRotation = useCallback(() => {
    const controls = globeRef.current?.controls();
    if (!controls) return;

    controls.autoRotate = false;
    setAutoRotating(false);

    clearTimeout(resumeTimer.current);
    resumeTimer.current = setTimeout(() => {
      controls.autoRotate = true;
      controls.autoRotateSpeed = AUTO_ROTATE_SPEED;
      setAutoRotating(true);
    }, RESUME_DELAY);
  }, [setAutoRotating]);

  useEffect(() => {
    const el = globeRef.current?.renderer()?.domElement;
    if (!el) return;

    el.addEventListener('mousedown', pauseRotation);
    el.addEventListener('touchstart', pauseRotation);
    return () => {
      el.removeEventListener('mousedown', pauseRotation);
      el.removeEventListener('touchstart', pauseRotation);
      clearTimeout(resumeTimer.current);
    };
  }, [pauseRotation]);

  const handlePointClick = useCallback(
    (point) => {
      console.log('Clicked point:', point);
      setSelectedPoint(point);
      pauseRotation();
    },
    [setSelectedPoint, pauseRotation]
  );

  // Heatmap color: orange-red to hot magenta gradient
  const heatmapColorFn = useCallback((weight) => {
    const r = Math.round(200 + 55 * weight);
    const g = Math.round(50 * (1 - weight));
    const b = Math.round(70 + 180 * weight);
    const a = Math.min(weight * 1.8, 0.85);
    return `rgba(${r}, ${g}, ${b}, ${a})`;
  }, []);

  return (
    <div
      className="absolute inset-0 bg-void"
      style={{ touchAction: 'none' }}
    >
      <Globe
        ref={globeRef}
        width={dimensions.width}
        height={dimensions.height}
        globeImageUrl={GLOBE_IMAGE}
        bumpImageUrl={BUMP_IMAGE}
        backgroundImageUrl={BACKGROUND_IMAGE}
        showAtmosphere={true}
        atmosphereColor="#38bdf8"
        atmosphereAltitude={0.18}
        onGlobeReady={() => setGlobeReady(true)}
        // Heatmap layer
        heatmapsData={heatmapLayers}
        heatmapPointLat="lat"
        heatmapPointLng="lng"
        heatmapPointWeight="weight"
        heatmapBandwidth={2.5}
        heatmapColorFn={heatmapColorFn}
        heatmapSize={0.6}
        heatmapsTransitionDuration={300}
        // Points layer
        pointsData={filteredPoints}
        pointLat="lat"
        pointLng="lng"
        pointAltitude={(d) => 0.01 + d.weight * 0.06}
        pointRadius={(d) => 0.25 + d.weight * 0.3}
        pointColor={(d) => getCategoryColor(d.category)}
        pointLabel={(d) => `${d.label} · ${d.articleCount} articles`}
        onPointClick={handlePointClick}
      />
    </div>
  );
}
