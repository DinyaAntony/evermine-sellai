import React from 'react';
import Navbar from './components/Navbar';
import Landing from './pages/Landing';
import AppPage from './pages/App';

/**
 * Simple hash-based router. Checks window.location.pathname.
 */
function useRoute() {
  const [path, setPath] = React.useState(window.location.pathname);

  React.useEffect(() => {
    const onPop = () => setPath(window.location.pathname);
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  return path;
}

export default function App() {
  const path = useRoute();
  const isApp = path.startsWith('/app');

  return (
    <>
      {!isApp && <Navbar />}
      {isApp ? <AppPage /> : <Landing />}
    </>
  );
}
