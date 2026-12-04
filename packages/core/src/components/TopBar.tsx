import { useState, type ReactNode } from 'react';

import { signOut } from '../lib/sign-out';
import { useSession } from '../lib/session';
import { Brand } from '@pupitre/ui/components/brand';
import { HamburgerIcon, MoonIcon, SunIcon } from '@pupitre/ui/components/icons';
import { UserAvatar } from '@pupitre/ui/components/user-avatar';
import { toggleTheme, useTheme } from '@pupitre/ui/lib/theme';

import { SideMenu } from './SideMenu';
import { SiteLink, SiteNavLink } from './SiteLink';
import { brandIcon } from '@pupitre/ui/lib/branding';

// The top bar of layouts/App.astro, same markup and classes, in both apps: its
// links to the other app are page loads (SiteLink). Each part takes a class, and each icon a
// node, with pupitre's as default.

type TopBarProps = {
  onStartTour?: () => void;
  className?: string;
  /** The menu and theme buttons. */
  iconButtonClassName?: string;
  brandClassName?: string;
  /** Class of a page link; « active » is added to the current page's link. */
  navLinkClassName?: string;
  userClassName?: string;
  usernameClassName?: string;
  adminLinkClassName?: string;
  logoutClassName?: string;
  loginClassName?: string;
  menuIcon?: ReactNode;
  lightIcon?: ReactNode;
  darkIcon?: ReactNode;
  adminIcon?: ReactNode;
};

export function TopBar({
  onStartTour,
  className = 'topnav',
  iconButtonClassName = 'nav-hamburger',
  brandClassName = 'brand',
  navLinkClassName = 'navlink',
  userClassName = 'flex items-center gap-compact no-underline text-inherit',
  usernameClassName = 'text-(length:--text-body) font-medium text-ink-muted max-w-60 overflow-hidden text-ellipsis whitespace-nowrap hidden sm:inline',
  adminLinkClassName = 'btn btn-sm btn-admin-nav',
  logoutClassName = 'btn btn-ghost btn-sm',
  loginClassName = 'btn btn-secondary btn-sm',
  menuIcon = <HamburgerIcon />,
  lightIcon = <SunIcon />,
  darkIcon = <MoonIcon />,
  adminIcon = brandIcon('nav.admin'),
}: TopBarProps) {
  const linkClass = ({ isActive }: { isActive: boolean }) => `${navLinkClassName}${isActive ? ' active' : ''}`;
  const session = useSession();
  const theme = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const user = session?.user;

  return (
    <>
      <nav className={className}>
        <button className={iconButtonClassName} aria-label="Menu" data-tour="nav-menu" onClick={() => setMenuOpen(true)}>
          {menuIcon}
        </button>
        <SiteLink to="/courses" className={brandClassName}>
          <Brand />
        </SiteLink>
        <SiteNavLink to="/courses" end data-tour="nav-catalogue" className={linkClass}>
          Catalogue
        </SiteNavLink>
        <SiteNavLink to="/my-courses" data-tour="nav-my-courses" className={linkClass}>
          Mes cours
        </SiteNavLink>
        {user?.role === 'manager' && (
          <SiteNavLink
            to="/manager/users"
            id="nav-manager"
            data-tour="nav-manager"
            className={linkClass}
          >
            Mon espace
          </SiteNavLink>
        )}
        <div className="nav-spacer" />
        <button
          className={iconButtonClassName}
          aria-label="Basculer le thème"
          title="Mode sombre / clair"
          data-tour="nav-theme"
          onClick={toggleTheme}
        >
          {theme === 'dark' ? lightIcon : darkIcon}
        </button>
        <div className="flex items-center gap-compact">
          {user ? (
            <>
              <SiteLink to="/profile" data-tour="nav-profile" className={userClassName} title={user.username}>
                <UserAvatar username={user.username} avatarUrl={user.avatarUrl} />
                <span className={usernameClassName}>
                  {user.username}
                </span>
              </SiteLink>
              {user.role === 'admin' && (
                <SiteLink to="/admin" data-tour="nav-admin" className={adminLinkClassName}>
                  {adminIcon} Admin
                </SiteLink>
              )}
              <button id="nav-logout" className={logoutClassName} onClick={() => signOut()}>
                Déconnexion
              </button>
            </>
          ) : (
            <SiteLink to="/login" className={loginClassName}>
              Se connecter
            </SiteLink>
          )}
        </div>
      </nav>
      <SideMenu open={menuOpen} onOpenChange={setMenuOpen} onStartTour={onStartTour} />
    </>
  );
}
