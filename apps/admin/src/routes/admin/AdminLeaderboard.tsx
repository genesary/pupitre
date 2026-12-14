import { useQuery } from '@tanstack/react-query';

import { adminLeaderboard } from '@pupitre/core/lib/api';
import { ScoreLeaderboardRows } from '@/components/admin/ScoreLeaderboard';
import { PageHeading } from '@pupitre/core/components/PageHeading';
import { AdminPageIcon } from '@/components/admin/AdminPageIcon';

// /admin/leaderboard, markup of pupitre's
// admin/leaderboard/index.astro, without its « Recalculer » button.

export function AdminLeaderboard() {
  const board = useQuery({ queryKey: ['admin', 'leaderboard'], queryFn: adminLeaderboard });
  const entries = board.data?.leaderboard ?? [];

  return (
    <>
      <div className="admin-page-header">
        <PageHeading icon={<AdminPageIcon to="/admin/leaderboard" />} title="Classement" titleClassName="text-2xl">
          <p className="text-soft text-sm mt-2">Progression globale des apprenants sur la plateforme</p>
        </PageHeading>
      </div>
      <div className="card !p-0 overflow-hidden">
        <div className="flex items-center justify-between px-10.5 py-9 border-b-thin border-line">
          <h2 className="text-title">Classement général</h2>
          {board.isSuccess && <span className="badge badge-gray">{entries.length} participants</span>}
        </div>
        {board.isPending ? (
          <div className="loading-state">
            <div className="spinner" />
            <span className="text-soft text-sm">Chargement…</span>
          </div>
        ) : board.isError ? (
          <p className="text-danger-ink p-12.75">{board.error.message}</p>
        ) : entries.length === 0 ? (
          <p className="text-soft text-sm p-12.75">Aucune donnée de classement.</p>
        ) : (
          <ScoreLeaderboardRows entries={entries} showEmail />
        )}
      </div>
    </>
  );
}
