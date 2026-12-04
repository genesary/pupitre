import { Dialog } from 'radix-ui';

import { signOut } from '../lib/sign-out';
import { useSession } from '../lib/session';
import type { ReactNode } from 'react';

import { CloseIcon } from '@pupitre/ui/components/icons';
import { brandIcon, branding } from '@pupitre/ui/lib/branding';
import { toggleTheme, useTheme } from '@pupitre/ui/lib/theme';

import { SIDE_MENU } from '../lib/navigation';
import { SiteNavLink } from './SiteLink';

// The side drawer of layouts/App.astro, same markup and classes. Radix Dialog
// brings focus trapping, Escape and the backdrop click; the look stays pupitre's.
// Each part takes a class, and each icon a node, with pupitre's as default.

type SideMenuProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Shows « Visite guidée » (learner app). */
  onStartTour?: () => void;
  overlayClassName?: string;
  contentClassName?: string;
  headerClassName?: string;
  titleClassName?: string;
  closeClassName?: string;
  bodyClassName?: string;
  sectionClassName?: string;
  labelClassName?: string;
  /** Class of a link or button; « active » is added to the current page's link. */
  linkClassName?: string;
  iconClassName?: string;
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
  overlayClassName = 'nav-drawer-overlay open',
  contentClassName = 'nav-drawer open',
  headerClassName = 'nav-drawer-header',
  titleClassName = 'brand-font text-2xl font-bold brand-logo-text',
  closeClassName = 'nav-drawer-close',
  bodyClassName = 'nav-drawer-body',
  sectionClassName = 'nav-drawer-section',
  labelClassName = 'nav-drawer-label',
  linkClassName = 'nav-drawer-link',
  iconClassName = 'nav-drawer-icon',
  closeIcon = <CloseIcon />,
  tourIcon = brandIcon('nav.tour'),
  lightIcon = brandIcon('nav.light'),
  darkIcon = brandIcon('nav.dark'),
  logoutIcon = brandIcon('nav.logout'),
}: SideMenuProps) {
  const session = useSession();
  const theme = useTheme();
  const close = () => onOpenChange(false);

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className={overlayClassName} />
        <Dialog.Content className={contentClassName} aria-describedby={undefined}>
          <div className={headerClassName}>
            <Dialog.Title className={titleClassName}>{branding().name}</Dialog.Title>
            <Dialog.Close className={closeClassName} aria-label="Fermer">
              {closeIcon}
            </Dialog.Close>
          </div>
          <div className={bodyClassName}>
            {SIDE_MENU.map((section) => (
              <div key={section.label} className={sectionClassName}>
                <div className={labelClassName}>{section.label}</div>
                {section.items.map((item) => (
                  <SiteNavLink
                    key={item.to}
                    to={item.to}
                    onClick={close}
                    className={({ isActive }) => `${linkClassName}${isActive ? ' active' : ''}`}
                  >
                    <span className={iconClassName}>{item.icon}</span>
                    {item.label}
                  </SiteNavLink>
                ))}
              </div>
            ))}
            <div className={sectionClassName}>
              {session && onStartTour && (
                <button
                  type="button"
                  className={`${linkClassName} w-full text-left`}
                  onClick={() => {
                    close();
                    onStartTour();
                  }}
                >
                  <span className={iconClassName}>{tourIcon}</span>
                  Visite guidée
                </button>
              )}
              <button type="button" className={`${linkClassName} w-full text-left`} onClick={toggleTheme}>
                <span className={iconClassName}>{theme === 'dark' ? lightIcon : darkIcon}</span>
                <span>{theme === 'dark' ? 'Mode clair' : 'Mode sombre'}</span>
              </button>
              {session && (
                <button
                  type="button"
                  className={`${linkClassName} w-full text-left text-danger`}
                  onClick={() => {
                    close();
                    signOut();
                  }}
                >
                  <span className={iconClassName}>{logoutIcon}</span>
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
