import { useEffect } from 'react';
import AppShell from './components/AppShell';
import useGlobeStore from './stores/globeStore';

function App() {
  const initializeMockData = useGlobeStore((s) => s.initializeMockData);

  useEffect(() => {
    initializeMockData();
  }, [initializeMockData]);

  return <AppShell />;
}

export default App;
