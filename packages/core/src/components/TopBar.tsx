import { useState, type ReactNode } from 'react';

import { NAV_AVATAR_CLASS } from '../lib/avatar';
import { signOut } from '../lib/sign-out';
import { useSession } from '../lib/session';
import { Brand } from '@pupitre/ui/components/brand';
import { HamburgerIcon, MoonIcon, SunIcon } from '@pupitre/ui/components/icons';
import { UserAvatar } from '@pupitre/ui/components/user-avatar';
import { toggleTheme, useTheme } from '@pupitre/ui/lib/theme';
import { cn } from '@pupitre/ui/lib/utils';

import { SideMenu } from './SideMenu';
import { SiteLink, SiteNavLink } from './SiteLink';
import { brandIcon } from '@pupitre/ui/lib/branding';

// The top bar of layouts/App.astro, same markup and classes, in both apps: its
// links to the other app are page loads (SiteLink). Each node has a data-slot for the theme,
// each icon is a prop; the caller's class is merged last on the bar.

type TopBarProps = {
  onStartTour?: () => void;
  className?: string;
  menuIcon?: ReactNode;
  lightIcon?: ReactNode;
  darkIcon?: ReactNode;
  adminIcon?: ReactNode;
};

export function TopBar({
  onStartTour,
  className,
  menuIcon = <HamburgerIcon />,
  lightIcon = <SunIcon />,
  darkIcon = <MoonIcon />,
  adminIcon = brandIcon('nav.admin'),
}: TopBarProps) {
  const linkClass = ({ isActive }: { isActive: boolean }) => `navlink${isActive ? ' active' : ''}`;
  const session = useSession();
  const theme = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const user = session?.user;

  return (
    <>
      <nav data-slot="topbar" className={cn('topnav', className)}>
        <button data-slot="topbar-menu" className="nav-hamburger" aria-label="Menu" data-tour="nav-menu" onClick={() => setMenuOpen(true)}>
          {menuIcon}
        </button>
        <SiteLink to="/courses" data-slot="topbar-brand" className="brand">
          <Brand />
        </SiteLink>
        <SiteNavLink to="/courses" end data-slot="topbar-link" data-tour="nav-catalogue" className={linkClass}>
          Catalogue
        </SiteNavLink>
        <SiteNavLink to="/my-courses" data-slot="topbar-link" data-tour="nav-my-courses" className={linkClass}>
          Mes cours
        </SiteNavLink>
        {user?.role === 'manager' && (
          <SiteNavLink
            to="/manager/users"
            id="nav-manager"
            data-slot="topbar-link"
            data-tour="nav-manager"
            className={linkClass}
          >
            Mon espace
          </SiteNavLink>
        )}
        <div data-slot="topbar-spacer" className="nav-spacer" />
        <button
          data-slot="topbar-theme"
          className="nav-hamburger"
          aria-label="Basculer le thème"
          title="Mode sombre / clair"
          data-tour="nav-theme"
          onClick={toggleTheme}
        >
          {theme === 'dark' ? lightIcon : darkIcon}
        </button>
        <div data-slot="topbar-account" className="flex items-center gap-compact">
          {user ? (
            <>
              <SiteLink to="/profile" data-tour="nav-profile" data-slot="topbar-user" className="flex items-center gap-compact no-underline text-inherit" title={user.username}>
                <UserAvatar username={user.username} avatarUrl={user.avatarUrl} className={NAV_AVATAR_CLASS} />
                <span
                  data-slot="topbar-username"
                  className="text-(length:--text-body) font-medium text-ink-muted max-w-60 overflow-hidden text-ellipsis whitespace-nowrap hidden sm:inline"
                >
                  {user.username}
                </span>
              </SiteLink>
              {user.role === 'admin' && (
                <SiteLink to="/admin" data-tour="nav-admin" data-slot="topbar-admin" className="btn btn-sm btn-admin-nav">
                  {adminIcon} Admin
                </SiteLink>
              )}
              <button id="nav-logout" data-slot="topbar-logout" className="btn btn-ghost btn-sm" onClick={() => signOut()}>
                Déconnexion
              </button>
            </>
          ) : (
            <SiteLink to="/login" data-slot="topbar-login" className="btn btn-secondary btn-sm">
              Se connecter
            </SiteLink>
          )}
        </div>
      </nav>
      <SideMenu open={menuOpen} onOpenChange={setMenuOpen} onStartTour={onStartTour} />
    </>
  );
}
