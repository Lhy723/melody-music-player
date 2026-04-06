import React from 'react';
import { createRoot } from 'react-dom/client';

type WindowControlsAPI = {
  minimize: () => void;
  toggleMaximize: () => void;
  close: () => void;
};

declare global {
  interface Window {
    windowControls?: WindowControlsAPI;
  }
}

const container = document.getElementById('root');

if (!container) {
  throw new Error('Root container not found');
}

const App = (): React.JSX.Element => (
  <main className="app-shell">
    <aside className="sidebar">
      <div className="sidebar-drag-zone" />
      <p className="sidebar-label">Navigation</p>
      <nav className="nav-list" aria-label="Main Navigation">
        <button className="nav-item nav-item-active" type="button">
          Home
        </button>
        <button className="nav-item" type="button">
          Discover
        </button>
        <button className="nav-item" type="button">
          Playlist
        </button>
        <button className="nav-item" type="button">
          Favorites
        </button>
      </nav>
    </aside>

    <section className="content-glass">
      <div className="content-drag-zone" />
      <div className="floating-window-controls">
        <button
          className="window-control-button floating-control"
          type="button"
          aria-label="Minimize Window"
          onClick={() => window.windowControls?.minimize()}>
          _
        </button>
        <button
          className="window-control-button floating-control"
          type="button"
          aria-label="Maximize Window"
          onClick={() => window.windowControls?.toggleMaximize()}>
          □
        </button>
        <button
          className="window-control-button floating-control window-control-close"
          type="button"
          aria-label="Close Window"
          onClick={() => window.windowControls?.close()}>
          ×
        </button>
      </div>

      <article className="content-body">
        <p className="content-label">Content</p>
        <h2>右侧内容区域（原色毛玻璃）</h2>
        <p>窗口控制按钮已悬浮在内容区右上角，左右分区贯通到窗口顶部和底部。</p>
      </article>
    </section>
  </main>
);

const root = createRoot(container);
root.render(<App />);
