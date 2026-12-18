import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';

import { listCourses, myCourses, myXp } from '@pupitre/core/lib/api';
import { COURSE_XP } from '@pupitre/core/lib/course-meta';
import { XP_LEVELS, XP_SOURCE_ICONS, XP_SOURCE_LABELS, xpProgress } from '@/lib/xp';
import { LoadError, LoadingState } from '@pupitre/ui/components/page-states';
import { brandIcon } from '@pupitre/core/lib/branding';
import { BrandIcon } from '@pupitre/core/components/BrandIcon';
import { Breadcrumb } from '@pupitre/core/components/Breadcrumb';
import { PageHeading } from '@pupitre/core/components/PageHeading';

// /my-xp, markup of pupitre's my-xp.astro.

const courseOf = (sourceSlug: string) => sourceSlug.split('/')[0] ?? '';

export function MyXp() {
  const xp = useQuery({ queryKey: ['my', 'xp'], queryFn: myXp });
  const courses = useQuery({ queryKey: ['courses'], queryFn: listCourses });
  const mine = useQuery({ queryKey: ['my', 'courses'], queryFn: myCourses });

  const total = xp.data?.total ?? 0;
  const level = xp.data?.level ?? 1;
  const levelName = xp.data?.levelName ?? 'Novice';
  const progress = xpProgress(total, level);
  const history = xp.data?.history ?? [];

  const titles = new Map((courses.data?.courses ?? []).map((c) => [c.slug, c.title || c.slug]));
  const titleOf = (slug: string, fallback?: string) => titles.get(slug) || fallback || slug.replace(/-/g, ' ');

  // A course's completion is the only 200 XP event (xp.go award amounts).
  const completed = new Set(history.filter((e) => e.amount === COURSE_XP).map((e) => courseOf(e.sourceSlug)));
  const inProgress = (mine.data?.courses ?? []).filter((c) => !c.completed && !completed.has(c.slug));

  return (
    <div className="page-outer">
      <div className="page-inner">
        <Breadcrumb items={[{ label: 'Mon XP' }]} />
        <PageHeading
          icon="nav.my-xp"
          title="Mon XP"
          className="mb-15"
          subtitle={xp.isSuccess ? `${total.toLocaleString('fr-FR')} points accumulés` : 'Chargement…'}
        />

        {xp.isPending ? (
          <LoadingState />
        ) : xp.isError ? (
          <LoadError icon={<BrandIcon name="page.error" />} error={xp.error} onRetry={() => xp.refetch()} />
        ) : (
          <div>
            <div className="xp-hero">
              <div className="xp-orb"><BrandIcon name="xp" /></div>
              <div className="flex-1 min-w-0">
                <div className="xp-total">{total.toLocaleString('fr-FR')}</div>
                <div className="xp-total-label">points d'expérience</div>
                <div className="xp-level-chip">
                  Niveau {level} — {levelName}
                </div>
                <div
                  className="xp-progress-bar"
                  role="progressbar"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={progress.percent}
                >
                  <div className="xp-progress-fill" style={{ width: `${progress.percent}%` }} />
                </div>
                <div className="xp-next-label">
                  {progress.next
                    ? `${progress.missing} XP jusqu'au niveau ${progress.next.level} (${progress.next.name})`
                    : <>Niveau maximum atteint <BrandIcon name="trophy" /></>}
                </div>
              </div>
            </div>

            <div className="xp-levels">
              {XP_LEVELS.map((entry) => (
                <div key={entry.level} className={`xp-level-card${entry.level === level ? ' current' : ''}`}>
                  <div className="xp-level-icon"><BrandIcon glyph={entry.icon} /></div>
                  <div className="xp-level-name">{entry.name}</div>
                  <div className="xp-level-thresh">
                    {entry.threshold === 0 ? 'Départ' : `${entry.threshold.toLocaleString('fr-FR')} XP`}
                  </div>
                </div>
              ))}
            </div>

            {inProgress.length > 0 && (
              <div>
                <div className="section-title">
                  En cours{' '}
                  <span className="text-label font-normal normal-case tracking-normal text-ink-muted">
                    ({inProgress.length} cours)
                  </span>
                </div>
                {inProgress.map((course) => (
                  <Link key={course.slug} to={`/courses/${course.slug}`} className="xp-hist-item">
                    <div className="xp-hist-icon xp-hist-icon-inprogress"><BrandIcon name="lesson" /></div>
                    <div className="xp-hist-meta">
                      <div className="xp-hist-slug">{titleOf(course.slug, course.title)}</div>
                      <div className="xp-hist-source">En cours · Compléter pour +{COURSE_XP} XP</div>
                    </div>
                    <div className="text-body font-semibold text-ink-muted whitespace-nowrap"><BrandIcon name="arrow-right" /></div>
                  </Link>
                ))}
              </div>
            )}

            <div className="section-title">Historique des gains</div>
            {history.length === 0 ? (
              <div className="xp-empty">
                Aucun XP gagné pour l'instant.
                <br />
                Terminez des leçons, des modules et des cours pour en gagner.
              </div>
            ) : (
              history.map((event, index) => {
                const slug = courseOf(event.sourceSlug);
                const date = new Date(event.earnedAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
                return (
                  <Link key={`${event.sourceSlug}-${index}`} to={`/courses/${slug}`} className="xp-hist-item">
                    <div className="xp-hist-icon"><BrandIcon glyph={XP_SOURCE_ICONS[event.source] ?? brandIcon('xp')} /></div>
                    <div className="xp-hist-meta">
                      <div className="xp-hist-slug">{titleOf(slug)}</div>
                      <div className="xp-hist-source">
                        {XP_SOURCE_LABELS[event.source] ?? event.source} · {date}
                      </div>
                    </div>
                    <div className="xp-hist-amount">+{event.amount} XP</div>
                  </Link>
                );
              })
            )}
          </div>
        )}
      </div>
    </div>
  );
}
