import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles.css';

// Keep origin locked to 127.0.0.1 so Spotify PKCE localStorage & Redirect URI always match
if (window.location.hostname === 'localhost') {
  window.location.replace(window.location.href.replace('://localhost', '://127.0.0.1'));
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
