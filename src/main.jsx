import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import App from './App'
import { track } from './lib/track'
import './styles.css'
import './styles-polish.css'

// One-time legacy redirect: old WhatsApp-shared links may still carry a `#/…`
// fragment from the previous HashRouter. On load, rewrite that fragment to the
// clean path (a no-network replaceState) so those deep links keep working.
// The fragment already IS the clean path ("/product/g670"), so replace the
// whole location with it — do NOT concat onto location.pathname (a "/" path +
// "/product/…" makes "//product/…", which the browser reads as cross-origin).
if (location.hash.startsWith('#/')) {
  try {
    const cleanPath = location.hash.slice(1) // "#/product/g670" -> "/product/g670"
    history.replaceState(null, '', cleanPath + location.search)
  } catch {
    // Legacy deep-link rewrite is a nicety, never a crash: if it can't run in
    // this environment, just drop the fragment so the router (pathname-based)
    // still works. A leftover hash is harmless under BrowserRouter.
    history.replaceState(null, '', location.pathname + location.search)
  }
}

function ScrollAndTrack() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (!hash) window.scrollTo(0, 0)
    track.pageView()
  }, [pathname, hash])
  return null
}

// BrowserRouter: clean URLs (/product/g3730). The static host serves index.html
// for every path (public/_redirects → `/* /index.html 200`), so deep links and
// refreshes resolve. saveUtm() reads the query string on the real path.
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <ScrollAndTrack />
      <App />
    </BrowserRouter>
  </React.StrictMode>
)
