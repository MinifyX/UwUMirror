/**
 * Where the page starts: the stylesheets (bundled, never fetched), the
 * appearance onto <html> before the first paint, Nyu's poses, then React.
 */

import './styles/index.css';

import { loadNyuPoses } from '@uwusuite/design';
import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App';
import { applyAppearance } from './lib/settings';

// Dark by default, like the rest of the family; Settings → General switches to
// light or follows the system, and decides about animations.
applyAppearance();

// Nyu's painted poses are private: only the release build fills /nyu/ (the
// nyu-assets action in installers.yml). Without them the app simply shows no Nyu.
void loadNyuPoses('/nyu/', { app: 'spiegel' });

const root = document.getElementById('root');
if (!root) throw new Error('#root missing from index.html');

ReactDOM.createRoot(root).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
