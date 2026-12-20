import { useQuery } from '@tanstack/react-query';
import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';

import { listCourses, myCourses, mySkills } from '@pupitre/core/lib/api';
import type { Course, MyCourse, SkillLevel } from '@pupitre/core/lib/api-types';
import { useSession } from '@pupitre/core/lib/session';
import { Slider } from '@pupitre/ui/components/ui/slider';
import { ContinueHero } from '@/components/ContinueHero';
import { CourseCard } from '@/components/CourseCard';
import { useCourseLocks } from '@/lib/use-course-locks';
import {
  ALL_LEVELS,
  isFullRange,
  LEVELS,
  levelLabel,
  matchesDifficulty,
  rangeLabel,
  type DifficultyRange,
} from '@/lib/difficulty-range';

import {
  categoryColors,
  categoryLabel,
  DIFFICULTY_LABELS,
  LEVEL_ORDER,
} from '@pupitre/core/lib/course-meta';
import { BrandIcon } from '@pupitre/core/components/BrandIcon';
import { Breadcrumb } from '@pupitre/core/components/Breadcrumb';
import { PageHeading } from '@pupitre/core/components/PageHeading';

// /courses, markup of pupitre's pages/courses/index.astro.

function SearchIcon() {
  return (
    <svg className="size-7.5 absolute left-6.5 top-1/2 -translate-y-1/2 text-ink-muted pointer-events-none" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.35-4.35" />
    </svg>
  );
}

function progressOf(course: MyCourse): number {
  return course.labCount > 0 ? course.completedLabs / course.labCount : 0;
}

/** ?skill= filter: courses of the skill, from the learner's level up. */
function matchesSkill(course: Course, skill: string | null, levels: SkillLevel[]): boolean {
  if (!skill) return true;
  if (!(course.skills ?? []).includes(skill)) return false;
  const entry = levels.find((level) => level.skill === skill);
  if (!entry) return true;
  return (LEVEL_ORDER[course.difficulty] ?? 0) >= (LEVEL_ORDER[entry.level] ?? 1);
}

export function Catalogue() {
  const session = useSession();
  const signedIn = Boolean(session);
  const [params, setParams] = useSearchParams();
  const skill = params.get('skill');

  const [search, setSearch] = useState('');
  const deferredSearch = useDeferredValue(search);
  const [query, setQuery] = useState('');
  const [difficulty, setDifficulty] = useState<DifficultyRange>(ALL_LEVELS);
  const [categories, setCategories] = useState<Set<string>>(new Set());
  const [showCompleted, setShowCompleted] = useState(false);

  // The search applies after 280 ms, like the Astro page.
  useEffect(() => {
    const timer = setTimeout(() => setQuery(deferredSearch), 280);
    return () => clearTimeout(timer);
  }, [deferredSearch]);

  const courses = useQuery({ queryKey: ['courses'], queryFn: listCourses });
  const mine = useQuery({ queryKey: ['my', 'courses'], queryFn: myCourses, enabled: signedIn });
  const skills = useQuery({ queryKey: ['my', 'skills'], queryFn: mySkills, enabled: signedIn });

  const all = useMemo(() => courses.data?.courses ?? [], [courses.data]);
  const enrolled = useMemo(() => mine.data?.courses ?? [], [mine.data]);
  const enrolledIds = useMemo(() => new Set(enrolled.map((course) => course.slug)), [enrolled]);
  const levels = useMemo(() => skills.data?.skills ?? [], [skills.data]);

  // Completed courses are left out unless the learner asks to see them.
  const completedIds = useMemo(
    () => new Set(enrolled.filter((course) => course.completed).map((course) => course.slug)),
    [enrolled],
  );
  const isOffered = (course: Course) => showCompleted || !completedIds.has(course.slug);
  const lockOf = useCourseLocks();

  const categorySlugs = useMemo(() => [...new Set(all.map((c) => c.category).filter(Boolean))], [all]);
  const colorOf = useMemo(() => categoryColors(categorySlugs), [categorySlugs]);

  // The unfinished course worked on last; without any activity, the last one enrolled in (the
  // API's order). A completed or locked course is never one to resume. lastActivity always has the same
  // timestamp format, so comparing the strings compares the dates.
  const unfinished = enrolled.filter((c) => !c.completed && progressOf(c) < 1 && !lockOf(c.slug));
  const heroCourse =
    unfinished
      .filter((c) => c.lastActivity)
      .sort((a, b) => (a.lastActivity! < b.lastActivity! ? 1 : -1))[0] ?? unfinished[0];

  const matching = useMemo(() => {
    const q = query.toLowerCase().trim();
    return all
      .filter(
        (c) =>
          !q ||
          c.title.toLowerCase().includes(q) ||
          (c.description || '').toLowerCase().includes(q) ||
          (c.category || '').toLowerCase().includes(q),
      )
      .filter((c) => categories.size === 0 || categories.has(c.category))
      .filter((c) => matchesSkill(c, skill, levels))
      .filter((c) => matchesDifficulty(c, difficulty))
      .sort((a, b) => a.title.localeCompare(b.title, 'fr', { sensitivity: 'base' }));
  }, [all, query, categories, skill, levels, difficulty]);
  const visible = matching.filter(isOffered);
  const tourCourse = visible.find((course) => !lockOf(course.slug)) ?? visible[0];

  // Nothing left to show but completed courses: say so, instead of « Aucun cours trouvé ».
  const onlyCompleted = visible.length === 0 && matching.length > 0;
  const onlyCategories = categories.size > 0 && !query.trim() && !skill && isFullRange(difficulty);
  const completedTitle = all.every((course) => completedIds.has(course.slug))
    ? 'Bravo, vous avez terminé tous les cours !'
    : onlyCategories
      ? `Vous avez terminé tous les cours de ${categories.size > 1 ? 'ces catégories' : 'cette catégorie'}`
      : 'Vous avez terminé tous les cours de cette sélection';

  const filterKey = [
    query.trim(),
    difficulty.join('-'),
    skill ?? '',
    [...categories].sort().join(','),
    showCompleted,
  ].join('|');

  const skillEntry = levels.find((level) => level.skill === skill);
  const toggleCategory = (slug: string) =>
    setCategories((current) => {
      const next = new Set(current);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      return next;
    });

  return (
    <div className="cat-outer">
      <div className="page-inner cat-panel">
        <Breadcrumb items={[{ label: 'Catalogue' }]} />
        <PageHeading icon="nav.courses" title="Catalogue" subtitle="Trouvez votre prochain cours" className="mb-10.5" />

        <div className="flex items-center gap-5.25 mb-7.5 flex-wrap" data-tour="catalogue-search">
          <div className="relative flex-1 min-w-80.25 max-w-209.75">
            <input
              className="input pl-19 w-full h-19 text-body backdrop-blur-[8px]"
              type="search"
              placeholder="Rechercher un cours…"
              aria-label="Rechercher un cours"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            {/* After the field: its backdrop blur makes it a layer that hid the icon placed before it. */}
            <SearchIcon />
          </div>
          <div className="cat-diff-range" role="group" aria-label="Difficulté">
            <span className="cat-diff-range-name">Difficulté</span>
            <Slider
              className="cat-diff-range-slider"
              min={1}
              max={LEVELS.length}
              step={1}
              value={difficulty}
              onValueChange={([low = 1, high = LEVELS.length]) => setDifficulty([low, high])}
              thumbLabels={['Difficulté minimale', 'Difficulté maximale']}
              getValueText={levelLabel}
            />
            {/* No aria-live: the focused thumb already announces its level (aria-valuetext). */}
            <span className="cat-diff-range-value">
              {(() => {
                const [from, to] = rangeLabel(difficulty);
                return to ? (
                  <>
                    {from} <BrandIcon name="arrow-right" />
                    <span className="sr-only"> à </span> {to}
                  </>
                ) : (
                  from
                );
              })()}
            </span>
          </div>
          <span className="cat-count-label">{visible.length > 0 ? `${visible.length} cours` : ''}</span>
        </div>

        {skill && (
          <div className="skill-filter-banner">
            <span>
              <BrandIcon name="skill" /> Cours adaptés à ton niveau — {skill}
              {skillEntry ? ` (${DIFFICULTY_LABELS[skillEntry.level] ?? skillEntry.level} et +)` : ''}
            </span>
            <button
              onClick={() => {
                const next = new URLSearchParams(params);
                next.delete('skill');
                setParams(next, { replace: true });
              }}
            >
              <BrandIcon name="close" /> Retirer le filtre
            </button>
          </div>
        )}

        {(categorySlugs.length >= 2 || completedIds.size > 0) && (
          <div className="cat-chips">
            {categorySlugs.length >= 2 && (
              <button className={`chip-reset${categories.size > 0 ? ' has-filter' : ''}`} onClick={() => setCategories(new Set())}>
                Tout
              </button>
            )}
            {categorySlugs.length >= 2 && categorySlugs.map((slug) => {
              const color = colorOf(slug);
              const active = categories.has(slug);
              return (
                <button
                  key={slug}
                  className={`cat-chip${active ? ' active' : ''}`}
                  style={active ? { background: color.dot, borderColor: color.dot } : undefined}
                  aria-pressed={active}
                  onClick={() => toggleCategory(slug)}
                >
                  <span className={`chip-dot${active ? ' bg-on-primary/53' : ''}`} style={active ? undefined : { background: color.dot }} />
                  {categoryLabel(slug)}
                  <span className="chip-count">{all.filter((c) => c.category === slug && isOffered(c)).length}</span>
                </button>
              );
            })}
            {completedIds.size > 0 && (
              <button
                // A display option, not a category: tinted like « Tout » when a filter is on.
                className={`chip-reset gap-2.75 whitespace-nowrap${showCompleted ? ' has-filter' : ''}`}
                aria-pressed={showCompleted}
                title="Afficher les cours terminés"
                onClick={() => setShowCompleted((shown) => !shown)}
              >
                <BrandIcon name="check-bold" />
                Terminés
                <span className="font-bold text-caption">{completedIds.size}</span>
              </button>
            )}
          </div>
        )}

        {courses.isPending ? (
          <div className="loading-state">
            <div className="spinner" />
            <span>Chargement des cours…</span>
          </div>
        ) : courses.isError ? (
          <div className="cat-empty">
            <div className="cat-empty-icon"><BrandIcon name="warning" /></div>
            <h3 className="cat-empty-title">Impossible de charger le catalogue</h3>
            <p className="text-soft text-sm mb-default">{courses.error.message}</p>
            <button className="btn btn-primary" onClick={() => courses.refetch()}>
              Réessayer
            </button>
          </div>
        ) : (
          // Marks the end of loading for the guided tour.
          <div data-tour={signedIn && mine.isPending ? undefined : 'catalogue-loaded'}>
            {heroCourse && <ContinueHero course={heroCourse} />}
            {onlyCompleted ? (
              <div className="cat-empty">
                <div className="cat-empty-icon"><BrandIcon name="trophy" /></div>
                <h3 className="cat-empty-title">{completedTitle}</h3>
                <p className="text-soft text-sm mb-default">Vous pouvez les revoir quand vous voulez.</p>
                <button className="btn btn-primary" onClick={() => setShowCompleted(true)}>
                  Afficher les cours terminés
                </button>
              </div>
            ) : visible.length === 0 ? (
              <div className="cat-empty">
                <div className="cat-empty-icon"><BrandIcon name="empty" /></div>
                <h3 className="cat-empty-title">Aucun cours trouvé</h3>
                <p className="text-soft text-sm">Essayez d'ajuster votre recherche ou vos filtres</p>
              </div>
            ) : (
              // Keyed on the filters: a new filter remounts the grid, which replays the cards' entrance.
              <div key={filterKey} className="courses-grid-lg cat-grid">
                {visible.map((course, index) => (
                  <CourseCard
                    key={course.slug}
                    course={course}
                    color={colorOf(course.category)}
                    enrolled={enrolledIds.has(course.slug)}
                    locked={Boolean(lockOf(course.slug))}
                    index={index}
                    tour={course === tourCourse}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
