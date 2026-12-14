import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';

import { adminCourses, adminLeaderboard } from '@pupitre/core/lib/api';
import { AdminStatCards } from '@/components/admin/AdminStatCards';
import { ScoreLeaderboardRows } from '@/components/admin/ScoreLeaderboard';
import { BrandIcon } from '@pupitre/core/components/BrandIcon';
import { PageHeading } from '@pupitre/core/components/PageHeading';
import { AdminPageIcon } from '@/components/admin/AdminPageIcon';

// /admin/monitoring, markup of pupitre's
// admin/monitoring/index.astro. Its « Recalculer la progression » button is not
// carried over: the route it calls marks one lesson for one user.

export function Monitoring() {
  const courses = useQuery({ queryKey: ['admin', 'courses'], queryFn: adminCourses });
  const board = useQuery({ queryKey: ['admin', 'leaderboard'], queryFn: adminLeaderboard });

  const list = [...(courses.data?.courses ?? [])].sort((a, b) => (b.enrollmentCount ?? 0) - (a.enrollmentCount ?? 0));
  const top = (board.data?.leaderboard ?? []).slice(0, 10);

  return (
    <>
      <div className="admin-page-header">
        <PageHeading icon={<AdminPageIcon to="/admin/monitoring" />} title="Monitoring" titleClassName="text-2xl">
          <p className="text-soft text-sm mt-2">Statistiques et activité de la plateforme</p>
        </PageHeading>
        <Link to="/admin/leaderboard" className="btn btn-secondary btn-sm">
          <BrandIcon name="trophy" /> Classement complet
        </Link>
      </div>

      <AdminStatCards className="mb-15" />

      <div className="card !p-0 overflow-x-auto mb-15">
        <div className="px-10.5 py-9 border-b-thin border-line">
          <h2 className="text-title">Aperçu des cours</h2>
        </div>
        {courses.isPending ? (
          <div className="loading-state">
            <div className="spinner" />
            <span className="text-soft text-sm">Chargement…</span>
          </div>
        ) : courses.isError ? (
          <p className="text-danger-ink p-10.5">{courses.error.message}</p>
        ) : list.length === 0 ? (
          <p className="text-soft text-sm p-10.5">Aucun cours.</p>
        ) : (
          <table className="admin-table">
            <thead>
              <tr className="admin-tr-head">
                <th className="admin-th-sm">Titre</th>
                <th className="admin-th-sm">Catégorie</th>
                <th className="admin-th-center">Modules</th>
                <th className="admin-th-center">Inscrits</th>
                <th className="admin-th-center">Accès</th>
              </tr>
            </thead>
            <tbody>
              {list.map((course, index) => (
                <tr key={course.slug} className={index < list.length - 1 ? 'admin-tr' : undefined}>
                  <td className="admin-td">
                    <div className="username-text">{course.title}</div>
                    <div className="mono-id">{course.id}</div>
                  </td>
                  <td className="admin-td text-soft">{course.category || '—'}</td>
                  <td className="admin-td-center">{course.moduleCount ?? '—'}</td>
                  <td className="admin-td-center">{course.enrollmentCount ?? 0}</td>
                  <td className="admin-td-center">
                    <span className={`badge ${course.isPublic ? 'badge-green' : 'badge-gray'} badge-xs`}>
                      {course.isPublic ? 'Public' : 'Privé'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="card !p-0 overflow-hidden">
        <div className="flex items-center justify-between px-10.5 py-9 border-b-thin border-line">
          <h2 className="text-title">Top 10 — Classement</h2>
          <Link to="/admin/leaderboard" className="text-info-ink text-sm">
            Voir tout <BrandIcon name="arrow-right" />
          </Link>
        </div>
        {board.isPending ? (
          <div className="loading-state">
            <div className="spinner" />
            <span className="text-soft text-sm">Chargement…</span>
          </div>
        ) : board.isError ? (
          <p className="text-danger-ink p-12.75">{board.error.message}</p>
        ) : top.length === 0 ? (
          <p className="text-soft text-sm p-12.75">Aucune donnée.</p>
        ) : (
          <ScoreLeaderboardRows entries={top} />
        )}
      </div>
    </>
  );
}
