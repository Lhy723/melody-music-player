import React from 'react';
import { Bell, Minus, Square, X } from 'lucide-react';

type HeaderProps = {
  title: string;
  subtitle?: string;
};

const controlButtonClass =
  'no-drag inline-flex h-8 w-8 items-center justify-center rounded-full bg-black/10 text-on-surface-variant transition-colors hover:bg-black/15 hover:text-on-surface';

export const Header = ({ title, subtitle }: HeaderProps): React.JSX.Element => (
  <header className="sticky top-0 z-30 flex items-center justify-between border-b border-white/35 bg-background/65 px-8 py-4 backdrop-blur-xl lg:px-10">
    <div className="app-drag-region absolute inset-0 h-full" />
    <div className="relative z-10">
      <h1 className="text-3xl font-extrabold tracking-tight font-headline">{title}</h1>
      {subtitle ? <p className="mt-1 text-xs text-on-surface-variant">{subtitle}</p> : null}
    </div>

    <div className="relative z-10 flex items-center gap-2">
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
