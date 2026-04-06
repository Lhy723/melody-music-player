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
}: AppShellProps): React.JSX.Element => {
  const hasBottomPlayer = Boolean(bottomPlayer);

  return (
    <div className="theme-transition relative h-screen w-screen overflow-hidden bg-background text-on-surface font-body">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(185,0,52,0.2),transparent_55%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,rgba(120,134,160,0.28),transparent_60%)]" />
      <div className="relative z-10 grid h-full grid-cols-[260px_1fr]">
        {sidebar}
      <div className="relative min-w-0 overflow-hidden">
          <div className="absolute inset-x-0 top-0 z-40">{header}</div>
          <div className="h-full overflow-y-auto custom-scrollbar pt-[92px]">
            {content}
            {hasBottomPlayer ? <div aria-hidden className="h-28" /> : null}
          </div>
        </div>
      </div>
      {hasBottomPlayer ? (
        <div className="pointer-events-none fixed bottom-4 left-[276px] right-5 z-[140]">
          <div className="pointer-events-auto">{bottomPlayer}</div>
        </div>
      ) : null}
      {fullscreenOverlay}
    </div>
  );
};
