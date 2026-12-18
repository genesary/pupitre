import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router";

import { listCourses, myBadges } from "@pupitre/core/lib/api";
import { LoadError, LoadingState } from "@pupitre/ui/components/page-states";
import { brandIcon } from "@pupitre/core/lib/branding";
import { BrandIcon } from "@pupitre/core/components/BrandIcon";
import { ProgressRing } from "@/components/ProgressRing";
import { Breadcrumb } from "@pupitre/core/components/Breadcrumb";
import { PageHeading } from "@pupitre/core/components/PageHeading";

// /my-badges, markup of pupitre's my-badges.astro.
// The possible badges are those of the courses.

const plural = (count: number, word: string) =>
  `${word}${count !== 1 ? "s" : ""}`;

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function MyBadges() {
  const mine = useQuery({ queryKey: ["my", "badges"], queryFn: myBadges });
  const courses = useQuery({ queryKey: ["courses"], queryFn: listCourses });

  const earned = mine.data?.badges ?? [];
  const all = courses.data?.courses ?? [];
  const earnedSlugs = new Set(earned.map((b) => b.courseSlug));
  const titleOf = (slug: string) =>
    all.find((c) => c.slug === slug)?.title || slug;
  const available = all.flatMap((c) =>
    c.badge ? [{ ...c.badge, courseSlug: c.slug, courseTitle: c.title }] : [],
  );
  const locked = available.filter((b) => !earnedSlugs.has(b.courseSlug));
  const remaining = Math.max(available.length - earned.length, 0);

  const pending = mine.isPending || courses.isPending;
  const error = mine.error ?? courses.error;

  return (
    <div className="page-outer">
      <div className="page-inner">
        <Breadcrumb items={[{ label: 'Mes badges' }]} />
        <PageHeading
          icon="nav.my-badges"
          title="Mes badges"
          className="mb-17"
          subtitle={
            pending || error
              ? "Chargement…"
              : `${earned.length} ${plural(earned.length, "badge")} ${plural(earned.length, "obtenu")} sur ${available.length} disponibles`
          }
        />

        {pending ? (
          <LoadingState />
        ) : error ? (
          <LoadError
            icon={<BrandIcon name="page.error" />}
            error={error}
            onRetry={() => {
              void mine.refetch();
              void courses.refetch();
            }}
          />
        ) : (
          <div>
            <section
              aria-label="Progression des badges"
              className="card flex flex-wrap items-center gap-17 mb-17"
            >
              <ProgressRing
                className="mx-auto sm:mx-0"
                value={
                  available.length > 0
                    ? (earned.length / available.length) * 100
                    : 0
                }
                label="complété"
              />
              <dl className="flex flex-col gap-8.5 flex-1 sm:flex-none min-w-85">
                <div className="flex items-center gap-compact">
                  <span
                    className="size-5 rounded-full bg-success shrink-0"
                    aria-hidden="true"
                  />
                  <dt className="text-body text-ink-muted flex-1 mr-12.75">
                    {plural(earned.length, "Badge")}{" "}
                    {plural(earned.length, "obtenu")}
                  </dt>
                  <dd className="text-title font-semibold text-ink tabular-nums">
                    {earned.length}
                  </dd>
                </div>
                <div className="flex items-center gap-compact">
                  <span
                    className="size-5 rounded-full bg-line-strong shrink-0"
                    aria-hidden="true"
                  />
                  <dt className="text-body text-ink-muted flex-1 mr-12.75">
                    À débloquer
                  </dt>
                  <dd className="text-title font-semibold text-ink tabular-nums">
                    {remaining}
                  </dd>
                </div>
              </dl>
              {locked[0] && (
                <Link
                  to={`/courses/${locked[0].courseSlug}`}
                  className="flex items-center gap-compact flex-1 min-w-85 self-stretch rounded-card bg-reward-soft text-ink no-underline p-card"
                >
                  <span
                    className="text-display leading-none text-reward-ink"
                    aria-hidden="true"
                  >
                    <BrandIcon name="trophy" />
                  </span>
                  <span className="flex flex-col flex-1">
                    <span className="text-body font-semibold">
                      Prochain badge : {locked[0].name || locked[0].courseSlug}
                    </span>
                    <span className="text-sm text-ink-muted">
                      Terminer « {locked[0].courseTitle} »
                    </span>
                  </span>
                  <BrandIcon name="next" />
                </Link>
              )}
            </section>

            {earned.length > 0 && (
              <div>
                <div className="section-title">Obtenus ({earned.length})</div>
                <div className="auto-grid">
                  {earned.map((badge) => (
                    <Link
                      key={badge.courseSlug}
                      to={`/courses/${badge.courseSlug}`}
                      className="badge-card"
                    >
                      <span className="badge-card-ribbon">
                        <BrandIcon name="check" /> Obtenu
                      </span>
                      <div className="badge-card-icon">
                        <BrandIcon glyph={badge.icon || brandIcon("badge")} />
                      </div>
                      <div className="badge-card-name">
                        {badge.name || badge.courseSlug}
                      </div>
                      <div className="badge-card-course">
                        {titleOf(badge.courseSlug)}
                      </div>
                      <div className="badge-card-earned-by">
                        {badge.earnedBy} apprenant
                        {badge.earnedBy > 1 ? "s" : ""}
                      </div>
                      <div className="badge-card-date">
                        Obtenu le {formatDate(badge.earnedAt)}
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {locked.length > 0 && (
              <div>
                <div className="section-title">
                  À débloquer ({locked.length})
                </div>
                <div className="auto-grid">
                  {locked.map((badge) => (
                    <Link
                      key={badge.courseSlug}
                      to={`/courses/${badge.courseSlug}`}
                      className="badge-card-locked no-underline text-inherit"
                    >
                      <div className="badge-card-locked-icon">
                        <BrandIcon glyph={badge.icon || brandIcon("badge")} />
                      </div>
                      <div className="badge-card-locked-name">
                        {badge.name || badge.courseSlug}
                      </div>
                      <div className="badge-card-locked-course">
                        {badge.courseTitle}
                      </div>
                      <div className="mb-lock-label">
                        <BrandIcon name="lock" /> Non obtenu
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
