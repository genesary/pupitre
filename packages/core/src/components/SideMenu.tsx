import { Dialog } from 'radix-ui';

import { signOut } from '../lib/sign-out';
import { useSession } from '../lib/session';
import type { ReactNode } from 'react';

import { CloseIcon } from '@pupitre/ui/components/icons';
import { branding } from '../lib/branding';
import { toggleTheme, useTheme } from '../lib/theme';
import { cn } from '../lib/utils';

import { SIDE_MENU } from '../lib/navigation';
import { SiteNavLink } from './SiteLink';
import { BrandIcon } from './BrandIcon';

// The side drawer of layouts/App.astro, same markup and classes. Radix Dialog
// brings focus trapping, Escape and the backdrop click; the look stays pupitre's.
// Each node has a data-slot for the theme, each icon is a prop; slot classes are merged last.

type SideMenuProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Shows « Visite guidée » (learner app). */
  onStartTour?: () => void;
  overlayClassName?: string;
  contentClassName?: string;
  titleClassName?: string;
  bodyClassName?: string;
  closeClassName?: string;
  closeIcon?: ReactNode;
  tourIcon?: ReactNode;
  lightIcon?: ReactNode;
  darkIcon?: ReactNode;
  logoutIcon?: ReactNode;
};

export function SideMenu({
  open,
  onOpenChange,
  onStartTour,
  overlayClassName,
  contentClassName,
  titleClassName,
  bodyClassName,
  closeClassName,
  closeIcon = <CloseIcon />,
  tourIcon = <BrandIcon name="nav.tour" />,
  lightIcon = <BrandIcon name="nav.light" />,
  darkIcon = <BrandIcon name="nav.dark" />,
  logoutIcon = <BrandIcon name="nav.logout" />,
}: SideMenuProps) {
  const session = useSession();
  const theme = useTheme();
  const close = () => onOpenChange(false);

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay data-slot="side-menu-overlay" className={cn('nav-drawer-overlay open', overlayClassName)} />
        <Dialog.Content data-slot="side-menu-content" className={cn('nav-drawer open', contentClassName)} aria-describedby={undefined}>
          <div data-slot="side-menu-header" className="nav-drawer-header">
            <Dialog.Title data-slot="side-menu-title" className={cn('brand-font text-2xl font-bold brand-logo-text', titleClassName)}>{branding().name}</Dialog.Title>
            <Dialog.Close data-slot="side-menu-close" className={cn('nav-drawer-close', closeClassName)} aria-label="Fermer">
              {closeIcon}
            </Dialog.Close>
          </div>
          <div data-slot="side-menu-body" className={cn('nav-drawer-body', bodyClassName)}>
            {SIDE_MENU.map((section) => (
              <div key={section.label} data-slot="side-menu-section" className="nav-drawer-section">
                <div data-slot="side-menu-label" className="nav-drawer-label">
                  {section.label}
                </div>
                {section.items.map((item) => (
                  <SiteNavLink
                    key={item.to}
                    to={item.to}
                    onClick={close}
                    data-slot="side-menu-link"
                    className={({ isActive }) => `nav-drawer-link${isActive ? ' active' : ''}`}
                  >
                    <span data-slot="side-menu-icon" aria-hidden="true" className="nav-drawer-icon"><BrandIcon glyph={item.icon} /></span>
                    {item.label}
                  </SiteNavLink>
                ))}
              </div>
            ))}
            <div data-slot="side-menu-section" className="nav-drawer-section">
              {session && onStartTour && (
                <button
                  type="button"
                  data-slot="side-menu-link"
                  className="nav-drawer-link w-full text-left"
                  onClick={() => {
                    close();
                    onStartTour();
                  }}
                >
                  <span data-slot="side-menu-icon" className="nav-drawer-icon">{tourIcon}</span>
                  Visite guidée
                </button>
              )}
              <button type="button" data-slot="side-menu-link"
                  className="nav-drawer-link w-full text-left" onClick={toggleTheme}>
                <span data-slot="side-menu-icon" className="nav-drawer-icon">{theme === 'dark' ? lightIcon : darkIcon}</span>
                <span data-slot="side-menu-text">{theme === 'dark' ? 'Mode clair' : 'Mode sombre'}</span>
              </button>
              {session && (
                <button
                  type="button"
                  data-slot="side-menu-link"
                  className="nav-drawer-link w-full text-left text-danger-ink"
                  onClick={() => {
                    close();
                    signOut();
                  }}
                >
                  <span data-slot="side-menu-icon" className="nav-drawer-icon">{logoutIcon}</span>
                  Déconnexion
                </button>
              )}
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
