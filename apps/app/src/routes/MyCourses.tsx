import { useQuery } from '@tanstack/react-query';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Link } from 'react-router';

import { myCourses } from '@pupitre/core/lib/api';
import type { MyCourse } from '@pupitre/core/lib/api-types';
import { courseIcon } from '@pupitre/core/lib/course-meta';
import { LoadError, LoadingState } from '@pupitre/ui/components/page-states';
import { BrandIcon } from '@pupitre/core/components/BrandIcon';
import { ProgressRing } from '@/components/ProgressRing';
import { useCourseLocks } from '@/lib/use-course-locks';
import { Breadcrumb } from '@pupitre/core/components/Breadcrumb';
import { PageHeading } from '@pupitre/core/components/PageHeading';

// /my-courses, markup of pupitre's my-courses.astro.

type Status = 'not-started' | 'in-progress' | 'completed';

/** Capped at 100: a course can lose modules after the learner completed them. */
function percent(course: MyCourse): number {
  if (!course.labCount || course.labCount <= 0) return 0;
  return Math.min(100, Math.round((course.completedLabs / course.labCount) * 100));
}

function statusOf(course: MyCourse): Status {
  if (course.completed) return 'completed';
  return percent(course) > 0 ? 'in-progress' : 'not-started';
}

const STATUS_BADGES: Record<Status, { className: string; label: ReactNode }> = {
  completed: { className: 'badge-green', label: <><BrandIcon name="check" /> Terminé</> },
  'in-progress': { className: 'badge-blue', label: 'En cours' },
  'not-started': { className: 'badge-gray', label: 'Non commencé' },
};

const CTA: Record<Status, ReactNode> = {
  'not-started': <>Commencer <BrandIcon name="next" /></>,
  'in-progress': <>Continuer <BrandIcon name="next" /></>,
  completed: <>Revoir <BrandIcon name="next" /></>,
};

function MyCourseCard({ course, locked }: { course: MyCourse; locked: boolean }) {
  const pct = percent(course);
  const status = statusOf(course);
  const badge = locked ? { className: 'badge-gray', label: <><BrandIcon name="lock" /> Verrouillé</> } : STATUS_BADGES[status];
  return (
    <div className="glass-card flex flex-col transition-[border-color,box-shadow,transform] duration-150 hover:-translate-y-1.5">
      <div className="course-card-thumb w-full overflow-hidden border-b border-line shrink-0">
        <BrandIcon glyph={courseIcon(course)} />
      </div>
      <div className="p-8.5 flex flex-col gap-5.25 flex-1">
        <div className="flex items-start justify-between gap-compact">
          <div className="font-semibold text-lede leading-snug line-clamp-2">{course.title}</div>
          <span className={`badge ${badge.className} text-caption`}>{badge.label}</span>
        </div>
        <div className="flex items-center gap-compact">
          <div className="progress-bar flex-1">
            <div className="progress-bar-fill" style={{ width: `${pct}%` }} />
          </div>
          <span className="text-label font-semibold text-info-ink shrink-0 min-w-16 text-right">{pct}%</span>
        </div>
        <div className="text-label text-ink-muted">
          {Math.min(course.completedLabs ?? 0, course.labCount ?? 0)}/{course.labCount ?? 0} modules terminés
        </div>
        <div className="mt-auto flex gap-compact">
          {!locked && (
            <Link to={`/courses/${course.slug}`} className="btn btn-primary btn-sm flex-1 justify-center">
              {CTA[status]}
            </Link>
          )}
          <Link to={`/courses/${course.slug}`} className="btn btn-secondary btn-sm">
            Détails
          </Link>
        </div>
      </div>
    </div>
  );
}

export function MyCourses() {
  const mine = useQuery({ queryKey: ['my', 'courses'], queryFn: myCourses });
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [progress, setProgress] = useState<'all' | Status>('all');

  // The search applies after 250 ms, like the Astro page.
  useEffect(() => {
    const timer = setTimeout(() => setQuery(search), 250);
    return () => clearTimeout(timer);
  }, [search]);

  const lockOf = useCourseLocks();
  const courses = useMemo(() => mine.data?.courses ?? [], [mine.data]);
  const visible = useMemo(() => {
    const q = query.toLowerCase().trim();
    return courses
      .filter((c) => !q || c.title.toLowerCase().includes(q) || (c.description || '').toLowerCase().includes(q))
      .filter((c) => progress === 'all' || statusOf(c) === progress);
  }, [courses, query, progress]);

  const totalModules = courses.reduce((sum, c) => sum + (c.labCount || 0), 0);
  const doneModules = courses.reduce((sum, c) => sum + Math.min(c.completedLabs || 0, c.labCount || 0), 0);
  const completedCourses = courses.filter((c) => c.completed).length;
  const overall = totalModules > 0 ? Math.min(100, Math.round((doneModules / totalModules) * 100)) : 0;
  // The course to resume: the first in progress, else the first not started and not locked.
  const resume = courses.find((c) => statusOf(c) === 'in-progress') ?? courses.find((c) => statusOf(c) === 'not-started' && !lockOf(c.slug));
  const resumeDone = resume ? Math.min(resume.completedLabs || 0, resume.labCount || 0) : 0;
  const resumePct = resume && resume.labCount ? Math.round((resumeDone / resume.labCount) * 100) : 0;

  return (
    <div className="page-outer">
      <div className="page-inner">
        <Breadcrumb items={[{ label: 'Mes cours' }]} />
        <div className="flex items-center justify-between gap-default mb-15 flex-wrap">
          <PageHeading icon="nav.my-courses" title="Mes cours" subtitle="Reprenez vos cours là où vous les avez laissés" />
          <Link to="/courses" className="btn btn-secondary btn-sm">
            Parcourir le catalogue
          </Link>
        </div>

        {mine.isPending ? (
          <LoadingState />
        ) : mine.isError ? (
          <LoadError icon={<BrandIcon name="page.error" />} error={mine.error} onRetry={() => mine.refetch()} />
        ) : courses.length === 0 ? (
          <div className="text-center py-42.5 px-12.75">
            <div className="text-jumbo mb-default"><BrandIcon name="books" /></div>
            <h2 className="text-title mb-compact">Vous n'êtes inscrit à aucun cours</h2>
            <p className="text-ink-muted text-lede mb-10.5">
              Commencez par parcourir le catalogue et inscrivez-vous à vos premiers cours.
            </p>
            <Link to="/courses" className="btn btn-primary">
              Découvrir le catalogue
            </Link>
          </div>
        ) : (
          <div>
            <section aria-label="Ma progression" className="card flex flex-wrap items-center gap-17 mb-15">
              <ProgressRing className="mx-auto sm:mx-0" value={overall} label="progression" />
              <dl className="flex flex-col gap-8.5 flex-1 sm:flex-none min-w-85">
                <div className="flex items-center gap-compact">
                  <span className="size-5 rounded-full bg-info shrink-0" aria-hidden="true" />
                  <dt className="text-body text-ink-muted flex-1 mr-12.75">Cours inscrits</dt>
                  <dd className="text-title font-semibold text-ink tabular-nums">{courses.length}</dd>
                </div>
                <div className="flex items-center gap-compact">
                  <span className="size-5 rounded-full bg-success shrink-0" aria-hidden="true" />
                  <dt className="text-body text-ink-muted flex-1 mr-12.75">Cours terminés</dt>
                  <dd className="text-title font-semibold text-ink tabular-nums">{completedCourses}</dd>
                </div>
                <div className="flex items-center gap-compact">
                  <span className="size-5 rounded-full bg-line-strong shrink-0" aria-hidden="true" />
                  <dt className="text-body text-ink-muted flex-1 mr-12.75">Modules terminés</dt>
                  <dd className="text-title font-semibold text-ink tabular-nums">{doneModules} / {totalModules}</dd>
                </div>
              </dl>
              {resume ? (
                <Link
                  to={`/courses/${resume.slug}`}
                  className="flex flex-wrap items-center gap-default flex-1 min-w-85 self-stretch rounded-card bg-info-soft text-ink no-underline p-card"
                >
                  <span className="text-display leading-none text-info-ink" aria-hidden="true">
                    <BrandIcon name="course" />
                  </span>
                  <span className="flex flex-col gap-3.25 flex-1 min-w-0">
                    <span className="text-body font-semibold">
                      {statusOf(resume) === 'in-progress' ? 'Reprendre' : 'Commencer'} : {resume.title}
                    </span>
                    <span className="progress-bar" aria-hidden="true">
                      <span className="progress-bar-fill block" style={{ width: `${resumePct}%` }} />
                    </span>
                    <span className="text-sm text-ink-muted">
                      {resumeDone} / {resume.labCount || 0} modules terminés · {resumePct}%
                    </span>
                  </span>
                  <span className="btn btn-primary btn-sm shrink-0 w-full sm:w-auto justify-center">
                    {statusOf(resume) === 'in-progress' ? 'Continuer' : 'Commencer'} <BrandIcon name="next" />
                  </span>
                </Link>
              ) : (
                <Link
                  to="/courses"
                  className="flex flex-wrap items-center gap-default flex-1 min-w-85 self-stretch rounded-card bg-success-soft text-ink no-underline p-card"
                >
                  <span className="text-display leading-none text-success-ink" aria-hidden="true">
                    <BrandIcon name="trophy" />
                  </span>
                  <span className="flex flex-col gap-3.25 flex-1 min-w-0">
                    <span className="text-body font-semibold">Tous vos cours sont terminés</span>
                    <span className="text-sm text-ink-muted">Trouvez votre prochain cours dans le catalogue.</span>
                  </span>
                  <span className="btn btn-primary btn-sm shrink-0 w-full sm:w-auto justify-center">
                    Parcourir le catalogue <BrandIcon name="next" />
                  </span>
                </Link>
              )}
            </section>

            <div className="flex items-center gap-6.5 mb-10.5 flex-wrap">
              <div className="relative flex-1 min-w-89.75 sm:min-w-0">
                <svg className="size-7.5 absolute left-6.5 top-1/2 -translate-y-1/2 text-ink-muted pointer-events-none" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.35-4.35" />
                </svg>
                <input
                  className="input pl-19"
                  type="search"
                  placeholder="Filtrer mes cours…"
                  aria-label="Filtrer mes cours"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </div>
              <select
                className="input w-auto flex-1 sm:flex-none shrink-0 self-stretch py-5.25"
                aria-label="Progression"
                value={progress}
                onChange={(event) => setProgress(event.target.value as 'all' | Status)}
              >
                <option value="all">Tous</option>
                <option value="in-progress">En cours</option>
                <option value="completed">Terminés</option>
                <option value="not-started">Non commencés</option>
              </select>
              <span className="text-body text-ink-muted whitespace-nowrap">{visible.length} cours</span>
            </div>

            {visible.length === 0 ? (
              <div className="text-center py-21.25 text-ink-muted">
                <div className="text-display mb-5.25"><BrandIcon name="search" /></div>
                <p>Aucun cours ne correspond à votre recherche.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-9">
                {visible.map((course) => (
                  <MyCourseCard key={course.slug} course={course} locked={Boolean(lockOf(course.slug))} />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
