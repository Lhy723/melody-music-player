import React from 'react';
import { Minus, Square } from 'lucide-react';
import UseAnimations from 'react-useanimations';
import notification from 'react-useanimations/lib/notification';
import plusToX from 'react-useanimations/lib/plusToX';
import toggle from 'react-useanimations/lib/toggle';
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
  <header className="frosted-header relative z-30 flex items-center justify-between px-8 py-4 lg:px-10">
    <div className="app-drag-region absolute inset-0 h-full" />
    <div className="relative z-10">
      <h1 className="text-3xl font-extrabold tracking-tight font-headline">{title}</h1>
      {subtitle ? <p className="mt-1 text-xs text-on-surface-variant">{subtitle}</p> : null}
    </div>

    <div className="relative z-10 flex items-center gap-2">
      <button className={controlButtonClass} type="button" aria-label="Toggle theme" onClick={onToggleTheme}>
        <UseAnimations animation={toggle} size={16} strokeColor="currentColor" reverse={resolvedTheme === 'dark'} />
      </button>
      <button className={controlButtonClass} type="button" aria-label="Notifications">
        <UseAnimations animation={notification} size={16} strokeColor="currentColor" />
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
        <UseAnimations animation={plusToX} size={15} strokeColor="currentColor" reverse />
      </button>
    </div>
  </header>
);
