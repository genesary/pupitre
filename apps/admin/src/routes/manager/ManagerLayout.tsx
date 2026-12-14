import { NavLink, Outlet } from 'react-router';

import { SiteLink } from '@pupitre/core/components/SiteLink';

import { MANAGER_MENU } from '@pupitre/core/lib/navigation';
import { BrandIcon } from '@pupitre/core/components/BrandIcon';

// The manager shell of layouts/Manager.astro, same markup and classes.

export function ManagerLayout() {
  return (
    <div className="shell-layout">
      <aside className="shell-sidebar">
        <div className="shell-sidebar-label">Mon espace</div>
        <nav className="shell-sidebar-nav">
          {MANAGER_MENU.map((item) => (
            <NavLink key={item.to} to={item.to} className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}>
              <BrandIcon glyph={item.icon} /> {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="shell-sidebar-bottom">
          <SiteLink to="/courses" className="sidebar-link text-ink-muted text-body">
            <BrandIcon name="arrow-left" /> Retour au catalogue
          </SiteLink>
        </div>
      </aside>
      <main className="shell-main">
        <Outlet />
      </main>
    </div>
  );
}
