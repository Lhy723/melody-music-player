import React from 'react';

type AppShellProps = {
  sidebar: React.ReactNode;
  header: React.ReactNode;
  content: React.ReactNode;
  bottomPlayer: React.ReactNode;
  fullscreenOverlay?: React.ReactNode;
};

export const AppShell = ({
  sidebar,
  header,
  content,
  bottomPlayer,
  fullscreenOverlay,
}: AppShellProps): React.JSX.Element => (
  <div className="relative h-screen w-screen overflow-hidden bg-background text-on-surface font-body">
    <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(185,0,52,0.2),transparent_55%)]" />
    <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,rgba(120,134,160,0.28),transparent_60%)]" />
    <div className="relative z-10 grid h-full grid-cols-[260px_1fr]">
      {sidebar}
      <div className="relative min-w-0 overflow-hidden">
        {header}
        <div className="h-full overflow-y-auto custom-scrollbar">{content}</div>
        {bottomPlayer}
      </div>
    </div>
    {fullscreenOverlay}
  </div>
);
