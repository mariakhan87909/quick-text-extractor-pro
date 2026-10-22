import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'
import { reloadOnceForStaleChunk } from './utils/reloadOnStaleChunk'
import { installNofollowOutbound } from './utils/nofollowOutbound'

// A page left open across a redeploy references JS chunks that no longer
// exist; Vite reports that as a preload error. Reload once onto the new
// build instead of letting lazy imports fail with "Failed to fetch
// dynamically imported module".
window.addEventListener('vite:preloadError', (event) => {
  event.preventDefault();
  reloadOnceForStaleChunk();
});

createRoot(document.getElementById("root")!).render(<App />);

// Tag every outbound link rel="nofollow noopener" (internal links untouched).
installNofollowOutbound();
