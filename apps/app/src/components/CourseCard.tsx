import type { CSSProperties, ReactNode } from 'react';
import { Link } from 'react-router';

import type { Course } from '@pupitre/core/lib/api-types';
import { skillHref } from '@/lib/module-links';
import {
  categoryIcon,
  categoryLabel,
  courseIcon,
  DIFFICULTY_BADGES,
  DIFFICULTY_LABELS,
  type CategoryColor,
} from '@pupitre/core/lib/course-meta';
import { BrandIcon } from '@pupitre/core/components/BrandIcon';

// A course card of the catalogue grid. Each part takes a class, and the thumbnail an icon,
// with pupitre's as default.

type CourseCardProps = {
  course: Course;
  color: CategoryColor;
  enrolled: boolean;
  completed?: boolean;
  /** Closed by the learner's path: the card still opens the course, which says what to do first. */
  locked?: boolean;
  /** Position in the grid: staggers the entrance animation (index.css, .cat-grid). */
  index: number;
  /** The card the guided tour points at. */
  tour?: boolean;
  /** Replaces the icon derived from the category and skills. */
  icon?: ReactNode;
  className?: string;
  thumbClassName?: string;
  categoryClassName?: string;
  bodyClassName?: string;
  titleClassName?: string;
  footerClassName?: string;
  progressClassName?: string;
  progressFillClassName?: string;
};

export function CourseCard({
  course,
  color,
  enrolled,
  completed = false,
  locked = false,
  index,
  tour = false,
  icon = <BrandIcon glyph={courseIcon(course)} />,
  className = 'rail-card relative',
  thumbClassName = 'rail-card-thumb',
  categoryClassName = 'rail-card-cat',
  bodyClassName = 'rail-card-body',
  titleClassName = 'rail-card-title',
  footerClassName = 'rail-card-footer',
  progressClassName = 'rail-card-prog',
  progressFillClassName = 'rail-card-prog-fill',
}: CourseCardProps) {
  const difficulty = course.difficulty;
  return (
    <div
      className={className}
      data-tour={tour ? 'course-card' : undefined}
      style={{ '--cat-color': color.dot, '--i': index } as CSSProperties}
    >
      {/* Stretched link: the whole card opens the course, skill chips stay links of their own. */}
      <Link to={`/courses/${course.slug}`} className="absolute inset-0 z-1" aria-label={locked ? `${course.title} — verrouillé` : course.title} />
      <div className="rail-card-thumb-wrap">
        {/* --thumb-bg, not an inline background: dark mode tints the thumbnail instead (index.css). */}
        <div className={locked ? `${thumbClassName} grayscale` : thumbClassName} style={{ '--thumb-bg': color.thumbBg } as CSSProperties}>
          <span className="text-display">{icon}</span>
        </div>
        <span className={categoryClassName}>
          <BrandIcon glyph={categoryIcon(course.category)} /> {categoryLabel(course.category)}
        </span>
      </div>
      <div className={bodyClassName}>
        <div className={titleClassName}>{course.title}</div>
        <div className={footerClassName}>
          {completed && <span className="badge badge-done"><BrandIcon name="check" /> Terminé</span>}
          {locked && <span className="badge badge-gray"><BrandIcon name="lock" /> Verrouillé</span>}
          {difficulty && (
            <span className={`badge ${DIFFICULTY_BADGES[difficulty] ?? 'badge-blue'}`}>
              {DIFFICULTY_LABELS[difficulty] ?? difficulty}
            </span>
          )}
          {course.inPerson && <span className="badge badge-inperson text-micro"><BrandIcon name="in-person" /> Présentiel</span>}
          {(course.xpRequired ?? 0) > 0 && (
            <span className="badge badge-orange" title={`${course.xpRequired} XP requis`}>
              <BrandIcon name="xp" /> {course.xpRequired} XP requis
            </span>
          )}
          <span className="badge badge-xp-reward text-micro">+200 XP</span>
          {(course.skills ?? []).slice(0, 3).map((skill) => (
            <Link key={skill} to={skillHref(skill)} className="badge badge-purple text-micro no-underline relative z-10">
              <BrandIcon name="skill" /> {skill}
            </Link>
          ))}
        </div>
        {enrolled && (
          <div className={progressClassName}>
            <div className={progressFillClassName} style={{ width: '100%' }} />
          </div>
        )}
      </div>
    </div>
  );
}
