import { AdminIcon } from '@pupitre/ui/components/icons';

import { BrandIcon } from '@pupitre/core/components/BrandIcon';
import { ADMIN_MENU, MANAGER_MENU } from '@pupitre/core/lib/navigation';

// The icon of an admin or manager page, read from its side menu entry so it is set in one place.
export function AdminPageIcon({ to }: { to: string }) {
  const admin = ADMIN_MENU.find((item) => item.to === to);
  if (admin) {
    const Icon = admin.icon;
    return (
      <span className="sidebar-icon size-14">
        {typeof Icon === 'string' ? <AdminIcon name={Icon} /> : <Icon strokeWidth={1.5} />}
      </span>
    );
  }
  const manager = MANAGER_MENU.find((item) => item.to === to);
  return <BrandIcon glyph={manager?.icon} />;
}
