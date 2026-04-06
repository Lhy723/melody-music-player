import React from 'react';
import { Bell, Minus, MoonStar, Square, Sun, X } from 'lucide-react';
import { ResolvedTheme } from '../theme/useThemeMode';

type HeaderProps = {
  title: string;
  subtitle?: string;
  resolvedTheme: ResolvedTheme;
  onToggleTheme: () => void;
};

const controlButtonClass =
  'no-drag inline-flex h-8 w-8 items-center justify-center rounded-full bg-on-surface/10 text-on-surface-variant transition-colors hover:bg-on-surface/15 hover:text-on-surface';

export const Header = ({ title, subtitle, resolvedTheme, onToggleTheme }: HeaderProps): React.JSX.Element => (
  <header className="sticky top-0 z-30 flex items-center justify-between border-b border-on-surface/10 bg-background/70 px-8 py-4 backdrop-blur-xl lg:px-10">
    <div className="app-drag-region absolute inset-0 h-full" />
    <div className="relative z-10">
      <h1 className="text-3xl font-extrabold tracking-tight font-headline">{title}</h1>
      {subtitle ? <p className="mt-1 text-xs text-on-surface-variant">{subtitle}</p> : null}
    </div>

    <div className="relative z-10 flex items-center gap-2">
      <button className={controlButtonClass} type="button" aria-label="Toggle theme" onClick={onToggleTheme}>
        {resolvedTheme === 'dark' ? <Sun size={16} /> : <MoonStar size={16} />}
      </button>
      <button className={controlButtonClass} type="button" aria-label="Notifications">
        <Bell size={16} />
      </button>
      <button
        className={controlButtonClass}
        type="button"
        aria-label="Minimize"
        onClick={() => window.windowControls?.minimize()}>
        <Minus size={16} />
      </button>
      <button
        className={controlButtonClass}
        type="button"
        aria-label="Toggle maximize"
        onClick={() => window.windowControls?.toggleMaximize()}>
        <Square size={14} />
      </button>
      <button
        className={`${controlButtonClass} hover:bg-[#d9534f] hover:text-white`}
        type="button"
        aria-label="Close"
        onClick={() => window.windowControls?.close()}>
        <X size={15} />
      </button>
    </div>
  </header>
);
