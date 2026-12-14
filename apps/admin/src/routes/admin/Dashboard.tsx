import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';

import { adminLeaderboard } from '@pupitre/core/lib/api';
import { ADMIN_MENU } from '@pupitre/core/lib/navigation';
import { AdminIcon } from '@pupitre/ui/components/icons';
import { UserAvatar } from '@pupitre/core/components/UserAvatar';
import { AdminStatCards } from '@/components/admin/AdminStatCards';
import { BrandIcon } from '@pupitre/core/components/BrandIcon';
import { PageHeading } from '@pupitre/core/components/PageHeading';
import { AdminPageIcon } from '@/components/admin/AdminPageIcon';

// /admin, markup of pupitre's admin/index.astro.

export function Dashboard() {
  const board = useQuery({ queryKey: ['admin', 'leaderboard'], queryFn: adminLeaderboard });
  const top = (board.data?.leaderboard ?? []).slice(0, 5);
  const shortcuts = ADMIN_MENU.filter((item) => item.to !== '/admin');

  return (
    <div>
      <div className="admin-page-header">
        <PageHeading icon={<AdminPageIcon to="/admin" />} title="Tableau de bord" titleClassName="text-2xl">
          <p className="text-soft text-sm mt-2">Vue d'ensemble de la plateforme pupitre</p>
        </PageHeading>
      </div>

      <AdminStatCards />

      <div className="card mb-15">
        <div className="flex items-center justify-between mb-12.75">
          <h2 className="text-title">Classement</h2>
          <Link to="/admin/leaderboard" className="btn btn-secondary btn-sm">
            Voir tout <BrandIcon name="arrow-right" />
          </Link>
        </div>
        {board.isPending ? (
          <div className="loading-state">
            <div className="spinner" />
          </div>
        ) : board.isError ? (
          <p className="text-soft text-sm">Classement indisponible.</p>
        ) : top.length === 0 ? (
          <p className="text-soft text-sm">Aucune donnée.</p>
        ) : (
          top.map((entry, index) => (
            <div key={entry.id} className="lb-row">
              <span className={`lb-rank${index < 3 ? ' top' : ''}`}>{index + 1}</span>
              <div className="lb-avatar">
                <UserAvatar
                  username={entry.username}
                  avatarUrl={entry.avatarUrl}
                  className="data-[kind=image]:size-full data-[kind=image]:object-cover data-[kind=image]:rounded-full"
                />
              </div>
              <div className="lb-info">
                <div className="lb-name">{entry.username}</div>
                <div className="lb-sub">
                  {entry.passedModules} module{(entry.passedModules ?? 0) > 1 ? 's' : ''} · {entry.enrolledCourses} cours
                </div>
              </div>
              <span className="lb-score">{entry.totalScore} pts</span>
            </div>
          ))
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6.5">
        {shortcuts.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              className="card-sm flex flex-col items-center gap-compact p-8.5 text-center no-underline text-inherit hover:border-info"
            >
              <span className="sidebar-icon" style={{ color: item.color }}>
                {typeof Icon === 'string' ? <AdminIcon name={Icon} /> : <Icon strokeWidth={1.5} />}
              </span>
              <span className="text-sm font-medium">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
