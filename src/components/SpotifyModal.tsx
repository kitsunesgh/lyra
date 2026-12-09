import React, { useState } from 'react';
import { Check, Copy, ExternalLink, LogOut, Music2, X } from 'lucide-react';
import {
  disconnectSpotify,
  getRedirectUri,
  getStoredClientId,
  redirectToSpotifyAuth,
  setStoredClientId,
} from '../lib/spotify';

interface SpotifyModalProps {
  open: boolean;
  isConnected: boolean;
  errorMessage?: string | null;
  onClose: () => void;
  onDisconnected: () => void;
}

export const SpotifyModal: React.FC<SpotifyModalProps> = ({
  open,
  isConnected,
  errorMessage,
  onClose,
  onDisconnected,
}) => {
  const [clientId, setClientId] = useState(getStoredClientId());
  const [copied, setCopied] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (!open) return null;

  const redirectUri = getRedirectUri();

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(redirectUri);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored
    }
  };

  const handleConnect = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    if (!clientId.trim()) {
      setLocalError('Paste your Spotify Client ID from developer.spotify.com.');
      return;
    }
    try {
      setBusy(true);
      setStoredClientId(clientId.trim());
      await redirectToSpotifyAuth(clientId.trim());
    } catch (err) {
      setBusy(false);
      setLocalError(err instanceof Error ? err.message : 'Unable to start Spotify authorization.');
    }
  };

  const handleDisconnect = () => {
    disconnectSpotify();
    onDisconnected();
    onClose();
  };

  return (
    <div className="lyra-modal-backdrop" onClick={onClose}>
      <div className="lyra-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <div className="lyra-modal-header">
          <div className="lyra-modal-title-row">
            <span className="lyra-spotify-dot">
              <Music2 size={16} />
            </span>
            <div>
              <h2>Connect Spotify</h2>
              <p>OAuth 2.0 PKCE — runs locally in your browser, no client secret required.</p>
            </div>
          </div>
          <button className="lyra-icon-btn" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        {(errorMessage || localError) && (
          <div className="lyra-modal-alert">{localError || errorMessage}</div>
        )}

        <ol className="lyra-setup-steps">
          <li>
            Open{' '}
            <a href="https://developer.spotify.com/dashboard" target="_blank" rel="noreferrer">
              Spotify Developer Dashboard <ExternalLink size={12} />
            </a>{' '}
            and create an app (enable <strong>Web API</strong>).
          </li>
          <li>
            Add this exact <strong>Redirect URI</strong> in your app settings:
            <div className="lyra-copy-row">
              <code>{redirectUri}</code>
              <button type="button" className="lyra-copy-btn" onClick={handleCopy}>
                {copied ? <Check size={14} /> : <Copy size={14} />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          </li>
          <li>Paste your <strong>Client ID</strong> below and authorize playback reading.</li>
        </ol>

        <form onSubmit={handleConnect} className="lyra-modal-form">
          <label htmlFor="spotify-client-id">Spotify Client ID</label>
          <input
            id="spotify-client-id"
            type="text"
            placeholder="e.g. 8a4f2c9e1b7d4a3f9c0e5d1b2a3c4d5e"
            value={clientId}
            onChange={(e) => setClientId(e.target.value)}
            autoComplete="off"
            spellCheck={false}
          />

          <div className="lyra-modal-actions">
            {isConnected && (
              <button type="button" className="lyra-btn-ghost" onClick={handleDisconnect}>
                <LogOut size={15} />
                <span>Disconnect</span>
              </button>
            )}
            <button type="submit" className="lyra-btn-spotify" disabled={busy}>
              {busy ? 'Redirecting…' : isConnected ? 'Reconnect Spotify' : 'Authorize with Spotify'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
