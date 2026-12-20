import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate, useParams } from 'react-router';
import { toast } from 'sonner';

import { ApiError } from '@pupitre/core/lib/api-client';
import {
  enroll,
  getCourse,
  listCourses,
  listModules,
  myBadges,
  myCourses,
  myPaths,
  mySessionBookings,
} from '@pupitre/core/lib/api';
import type { Course, ModuleSummary } from '@pupitre/core/lib/api-types';
import { loginPath } from '@pupitre/core/lib/auth-paths';
import { useSession } from '@pupitre/core/lib/session';

import { COURSE_XP, courseIcon, DIFFICULTY_BADGES, DIFFICULTY_LABELS } from '@pupitre/core/lib/course-meta';
import { coursePathSteps, pathIcon } from '@/lib/course-paths';
import { useCourseLocks } from '@/lib/use-course-locks';
import { hostOf, inlineQuizzesByHost, isModuleDone, moduleHref, skillHref } from '@/lib/module-links';
import { ModuleRow } from '@/components/ModuleList';
import { SessionCard } from '@/components/sessions/SessionCard';
import { brandIcon } from '@pupitre/core/lib/branding';
import { Breadcrumb } from '@pupitre/core/components/Breadcrumb';
import { BrandIcon } from '@pupitre/core/components/BrandIcon';

// /courses/:slug, markup of
// pupitre's pages/courses/[slug]/index.astro.

/** Where to go once the course is completed. */
type NextStep = { href: string; label: string; detail?: string };

function EnrollArea({
  course,
  enrolled,
  modules,
  nextStep,
}: {
  course: Course;
  enrolled: boolean;
  modules: ModuleSummary[];
  nextStep: NextStep;
}) {
  const session = useSession();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const enrolment = useMutation({
    mutationFn: () => enroll(course.slug),
    onSuccess: () => {
      toast.success('Inscription confirmée');
      void queryClient.invalidateQueries({ queryKey: ['my', 'courses'] });
      void queryClient.invalidateQueries({ queryKey: ['course', course.slug] });
    },
    // The Astro page ignored this error and reloaded.
    onError: (error) => toast.error(error.message),
  });

  if (!enrolled) {
    if (!course.isPublic) {
      return <div className="course-restricted"><BrandIcon name="lock" /> Accès restreint — contactez un administrateur</div>;
    }
    return (
      <button
        className="btn btn-primary w-full"
        disabled={enrolment.isPending}
        onClick={() => {
          if (!session) navigate(loginPath({ pathname: `/courses/${course.slug}`, search: '' }));
          else enrolment.mutate();
        }}
      >
        S'inscrire au cours
      </button>
    );
  }

  if (modules.length === 0) return null;

  const completed = modules.filter(isModuleDone).length;
  const pct = Math.round((completed / modules.length) * 100);
  const listModules = modules.filter((m) => !m.inline);
  const next = modules.find((m) => !isModuleDone(m) && !m.locked);
  const target = next ? (next.inline ? (hostOf(modules, next) ?? next) : next) : listModules[0];
  const ctaHref = target ? moduleHref(course.slug, target) : '#';
  const xpEarned = Math.round((pct / 100) * COURSE_XP);

  return (
    <>
      <div className="course-enroll-progress">
        <div className="course-enroll-progress-header">
          {pct === 100 ? (
            <span className="inline-flex items-center gap-2 font-semibold text-success-ink">
              <BrandIcon name="check" /> Cours terminé
            </span>
          ) : (
            <span>
              {completed}/{modules.length} complétés
            </span>
          )}
          <span className="course-enroll-pct">{pct}%</span>
        </div>
        <div className="progress-bar">
          <div className={`progress-bar-fill${pct === 100 ? ' good' : ''}`} style={{ width: `${pct}%` }} />
        </div>
      </div>
      <Link to="/my-xp" className="course-xp-card no-underline cursor-pointer">
        <div className={`course-xp-row ${pct < 100 ? 'mb-2.75' : ''}`}>
          <span><BrandIcon name="xp" /> XP de ce cours</span>
          <span className="course-xp-amount">{pct === 100 ? <>+{COURSE_XP} XP <BrandIcon name="check" /></> : `${xpEarned} / ${COURSE_XP} XP`}</span>
        </div>
        {pct < 100 && (
          <div className="course-xp-bar">
            <div className="course-xp-bar-fill" style={{ width: `${pct}%` }} />
          </div>
        )}
      </Link>
      {pct === 100 ? (
        // A completed course leads on: the next course of its path, else the catalogue.
        <>
          <Link to={nextStep.href} className="btn btn-primary w-full inline-flex">
            <span className="flex flex-col items-center min-w-0">
              {nextStep.label}
              {nextStep.detail && <span className="text-label font-medium truncate max-w-full">{nextStep.detail}</span>}
            </span>
            <BrandIcon name="next" />
          </Link>
          <Link to={ctaHref} className="btn btn-secondary w-full inline-flex mt-compact">
            Revoir le cours
          </Link>
        </>
      ) : (
        <Link to={ctaHref} className="btn btn-primary w-full inline-flex">
          {pct === 0 ? 'Commencer le cours' : 'Continuer le cours'} <BrandIcon name="next" />
        </Link>
      )}
    </>
  );
}

export function CourseDetail() {
  const { slug = '' } = useParams();
  const signedIn = Boolean(useSession());

  const course = useQuery({ queryKey: ['course', slug], queryFn: () => getCourse(slug) });
  const mine = useQuery({ queryKey: ['my', 'courses'], queryFn: myCourses, enabled: signedIn });
  const badges = useQuery({ queryKey: ['my', 'badges'], queryFn: myBadges, enabled: signedIn });
  const paths = useQuery({ queryKey: ['my', 'paths'], queryFn: myPaths, enabled: signedIn });
  const catalogue = useQuery({ queryKey: ['courses'], queryFn: listCourses, enabled: signedIn });
  const lock = useCourseLocks()(slug);
  const enrolled = Boolean(mine.data?.courses.some((c) => c.slug === slug || c.id === slug));
  const modules = useQuery({
    queryKey: ['course', slug, 'modules'],
    queryFn: () => listModules(slug),
    enabled: signedIn && enrolled && !paths.isPending && !lock,
  });
  const hasSessions = Boolean(course.data?.inPerson && course.data.sessions?.length);
  const bookings = useQuery({
    queryKey: ['my', 'session-bookings'],
    queryFn: mySessionBookings,
    enabled: signedIn && hasSessions,
  });

  if (course.isPending || (signedIn && (mine.isPending || paths.isPending))) {
    return (
      <div className="course-outer">
        <div className="loading-state">
          <div className="spinner" />
          <span>Chargement…</span>
        </div>
      </div>
    );
  }

  if (course.isError) {
    return (
      <div className="course-outer">
        <div className="not-found-state">
          <div className="not-found-icon"><BrandIcon name="sad" /></div>
          <h2>Cours introuvable</h2>
          <Link to="/courses" className="btn btn-primary mt-default inline-flex">
            Retour au catalogue
          </Link>
        </div>
      </div>
    );
  }

  const data = course.data;
  const allModules = modules.data?.modules ?? [];
  const listed = allModules.filter((m) => !m.inline);
  const inlineByHost = inlineQuizzesByHost(allModules);
  const prereqBlocked = modules.error instanceof ApiError && modules.error.status === 403;
  const earned = badges.data?.badges.some((b) => b.courseSlug === slug) ?? false;
  const finished = enrolled && allModules.length > 0 && allModules.every(isModuleDone);
  const pathSteps = coursePathSteps(paths.data?.paths ?? [], slug);
  const titleOf = (course: string) => catalogue.data?.courses.find((c) => c.slug === course)?.title ?? course;
  const nextInPath = pathSteps.find((s) => s.next);
  const nextStep: NextStep = nextInPath?.next
    ? { href: `/courses/${nextInPath.next}`, label: 'Cours suivant', detail: titleOf(nextInPath.next) }
    : pathSteps[0]
      ? { href: `/my-paths?path=${encodeURIComponent(pathSteps[0].path.slug)}`, label: 'Voir mon parcours' }
      : { href: '/courses', label: 'Voir le catalogue' };
  const bookedIds = new Set(
    (bookings.data?.bookings ?? []).filter((b) => b.courseSlug === slug).map((b) => b.sessionId),
  );

  return (
    <div className="course-outer">
      <div className="course-page">
        <aside className="course-sidebar">
          <Breadcrumb items={[{ label: 'Catalogue', to: '/courses' }, { label: data.title }]} className="mb-0 sm:hidden" />
          <div className="course-thumb"><BrandIcon glyph={courseIcon(data, brandIcon('lesson'))} /></div>
          {/* The course's state, above the title: apart from the tags, which describe the course. */}
          <div className="flex flex-col items-start gap-compact">
            {finished && (
              <span className="badge badge-done">
                <BrandIcon name="check" /> Terminé
              </span>
            )}
            <h1 className="course-title-head" data-tour="page-title">{data.title}</h1>
          </div>
          <div className="course-tags">
            {data.difficulty && (
              <span className={`badge ${DIFFICULTY_BADGES[data.difficulty] ?? 'badge-blue'}`}>
                {DIFFICULTY_LABELS[data.difficulty] ?? data.difficulty}
              </span>
            )}
            {data.category && <span className="badge badge-blue">{data.category}</span>}
            {(data.skills ?? []).map((skill) => (
              <Link key={skill} to={skillHref(skill)} className="badge badge-purple text-label no-underline">
                <BrandIcon name="skill" /> {skill}
              </Link>
            ))}
          </div>
          <p className="text-soft text-sm course-desc-text">{data.description}</p>
          {pathSteps.map(({ path, step, total }) => (
            <Link
              key={path.slug}
              to={`/my-paths?path=${encodeURIComponent(path.slug)}`}
              className="course-badge-card course-badge-locked"
            >
              <span className="text-headline"><BrandIcon glyph={pathIcon(path.slug)} /></span>
              <div>
                <div className="course-badge-label course-badge-label-locked">
                  Parcours · étape {step} sur {total}
                </div>
                <div className="course-badge-name">{path.title}</div>
              </div>
            </Link>
          ))}
          {data.badge && (
            <div>
              {earned ? (
                <Link to="/my-badges" className="course-badge-card course-badge-earned">
                  <span className="text-headline"><BrandIcon glyph={data.badge.icon || brandIcon('badge')} /></span>
                  <div>
                    <div className="course-badge-label course-badge-label-earned"><BrandIcon name="check" /> Badge obtenu</div>
                    <div className="course-badge-name">{data.badge.name || 'Badge'}</div>
                  </div>
                </Link>
              ) : (
                <div className="course-badge-card course-badge-locked">
                  <span className="text-headline"><BrandIcon glyph={data.badge.icon || brandIcon('badge')} /></span>
                  <div>
                    <div className="course-badge-label course-badge-label-locked">Badge à obtenir</div>
                    <div className="course-badge-name">{data.badge.name || 'Badge'}</div>
                  </div>
                </div>
              )}
            </div>
          )}
          <div data-tour="course-action">
            {lock ? (
              <div className="course-restricted"><BrandIcon name="lock" /> Cours verrouillé</div>
            ) : (
              <EnrollArea course={data} enrolled={enrolled} modules={allModules} nextStep={nextStep} />
            )}
          </div>
        </aside>

        <div className="course-main" data-tour="course-modules">
          {/* In the white block of the main column; on a phone, at the top of the sidebar instead,
              which then stacks above this column. One of the two is shown. */}
          <Breadcrumb items={[{ label: 'Catalogue', to: '/courses' }, { label: data.title }]} className="max-sm:hidden" />
          <div className="course-main-header">
            <h2 className="text-lede font-bold">Contenu du cours</h2>
            <span className="text-soft text-sm">
              {listed.length > 0 ? `${listed.length} module${listed.length !== 1 ? 's' : ''}` : ''}
            </span>
          </div>

          {lock ? (
            <div className="prereq-blocked">
              <div className="text-display mb-5.25"><BrandIcon name="lock" /></div>
              <p className="font-semibold mb-2">Terminez d'abord « {titleOf(lock.todo)} »</p>
              <p className="text-soft text-sm mb-default">
                Les cours du parcours « {lock.path.title} » s'ouvrent l'un après l'autre.
              </p>
              <Link to={`/courses/${lock.todo}`} className="btn btn-primary inline-flex">
                Aller au cours <BrandIcon name="next" />
              </Link>
            </div>
          ) : prereqBlocked ? (
            <div className="prereq-blocked">
              <div className="text-display mb-5.25"><BrandIcon name="lock" /></div>
              <p className="font-semibold mb-2">Prérequis non satisfaits</p>
              <p className="text-soft text-sm">Terminez les cours prérequis pour accéder à ce contenu.</p>
              {(data.prerequisites ?? []).length > 0 && (
                <p className="text-sm mt-5.25 flex flex-wrap gap-3.25 justify-center">
                  {data.prerequisites!.map((prereq) => (
                    <Link key={prereq.course} to={`/courses/${prereq.course}`} className="badge badge-blue no-underline">
                      {prereq.course}
                    </Link>
                  ))}
                </p>
              )}
            </div>
          ) : enrolled && modules.isPending ? (
            <div className="loading-state">
              <div className="spinner" />
            </div>
          ) : enrolled && listed.length > 0 ? (
            <div>
              {listed.map((module) => (
                <ModuleRow key={module.index} slug={slug} module={module} inlineQuiz={inlineByHost.get(module.index)} />
              ))}
            </div>
          ) : (
            <div className="modules-empty">
              <div className="text-hero mb-6.5"><BrandIcon name="empty" /></div>
              <p>{enrolled ? 'Aucun contenu disponible pour le moment.' : 'Inscrivez-vous pour accéder aux modules.'}</p>
            </div>
          )}

          {hasSessions && (
            <div className="mt-17">
              <div className="sessions-section-header">
                <span className="text-title"><BrandIcon name="location" /></span>
                <h2 className="text-lede font-bold">Sessions en présentiel</h2>
              </div>
              <div>
                {data.sessions!.map((session) => (
                  <SessionCard key={session.id} slug={slug} session={session} booked={bookedIds.has(session.id)} />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
