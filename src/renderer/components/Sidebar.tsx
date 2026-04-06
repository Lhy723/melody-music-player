import React from 'react';
import {
  Clock3,
  Disc3,
  Home,
  LayoutGrid,
  ListMusic,
  Music2,
  Radio,
  Search,
  Settings,
  Users,
} from 'lucide-react';
import { AppPage } from '../types';

type SidebarProps = {
  currentPage: AppPage;
  onNavigate: (nextPage: AppPage) => void;
  trackCount: number;
  playlistCount: number;
};

type NavItem = {
  id: AppPage;
  label: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
};

const mainItems: NavItem[] = [
  { id: 'search', label: 'Search', icon: Search },
  { id: 'home', label: 'Home', icon: Home },
  { id: 'new', label: 'New', icon: LayoutGrid },
  { id: 'radio', label: 'Radio', icon: Radio },
];

const libraryItems: NavItem[] = [
  { id: 'recently-added', label: 'Recently Added', icon: Clock3 },
  { id: 'artists', label: 'Artists', icon: Users },
  { id: 'albums', label: 'Albums', icon: Disc3 },
  { id: 'songs', label: 'Songs', icon: Music2 },
];

const playlistItems: NavItem[] = [{ id: 'playlists', label: 'All Playlists', icon: ListMusic }];

const navItemClass = (active: boolean): string =>
  `no-drag flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm transition-colors ${
    active
      ? 'bg-on-surface/12 text-on-surface font-semibold'
      : 'text-on-surface-variant hover:bg-on-surface/10 hover:text-on-surface'
  }`;

const renderNavGroup = (
  items: NavItem[],
  currentPage: AppPage,
  onNavigate: (nextPage: AppPage) => void
): React.JSX.Element => (
  <nav className="space-y-1">
    {items.map(({ id, label, icon: Icon }) => (
      <button key={id} className={navItemClass(currentPage === id)} type="button" onClick={() => onNavigate(id)}>
        <Icon size={18} />
        <span>{label}</span>
      </button>
    ))}
  </nav>
);

export const Sidebar = ({
  currentPage,
  onNavigate,
  trackCount,
  playlistCount,
}: SidebarProps): React.JSX.Element => (
  <aside className="relative flex h-full flex-col border-r border-on-surface/12 bg-surface/45 p-4 backdrop-blur-3xl">
    <div className="app-drag-region absolute inset-x-0 top-0 h-12" />
    <div className="mt-3 mb-5 px-2">
      <p className="text-base font-bold uppercase tracking-[0.22em] text-on-surface-variant">Melody</p>
      <p className="mt-1 text-[11px] text-on-surface-variant">
        {trackCount} tracks · {playlistCount} playlists
      </p>
    </div>

    {renderNavGroup(mainItems, currentPage, onNavigate)}

    <div className="mt-6">
      <h4 className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-on-surface-variant/70">
        Library
      </h4>
      {renderNavGroup(libraryItems, currentPage, onNavigate)}
    </div>

    <div className="mt-6">
      <h4 className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-on-surface-variant/70">
        Playlists
      </h4>
      {renderNavGroup(playlistItems, currentPage, onNavigate)}
    </div>

    <div className="mt-auto border-t border-on-surface/12 pt-4">
      <button
        className={navItemClass(currentPage === 'settings')}
        type="button"
        onClick={() => onNavigate('settings')}>
        <Settings size={18} />
        <span>Settings</span>
      </button>
    </div>
  </aside>
);
