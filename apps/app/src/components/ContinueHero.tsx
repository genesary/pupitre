import type { ReactNode } from 'react';
import { useNavigate } from 'react-router';

import type { MyCourse } from '@pupitre/core/lib/api-types';
import { courseIcon } from '@pupitre/core/lib/course-meta';
import { BrandIcon } from '@pupitre/core/components/BrandIcon';

// The « Reprendre » block of the catalogue. Each part takes a class, and the thumbnail an
// icon, with pupitre's as default.

type ContinueHeroProps = {
  course: MyCourse;
  /** Replaces the icon derived from the category. */
  icon?: ReactNode;
  className?: string;
  thumbClassName?: string;
  badgeClassName?: string;
  titleClassName?: string;
  progressClassName?: string;
  progressFillClassName?: string;
  subtitleClassName?: string;
  buttonClassName?: string;
};

export function ContinueHero({
  course,
  icon = <BrandIcon glyph={courseIcon({ category: course.category })} />,
  className = 'continue-hero',
  thumbClassName = 'continue-thumb',
  badgeClassName = 'continue-badge',
  titleClassName = 'continue-title',
  progressClassName = 'continue-prog',
  progressFillClassName = 'continue-prog-fill',
  subtitleClassName = 'continue-sub',
  buttonClassName = 'continue-btn',
}: ContinueHeroProps) {
  const navigate = useNavigate();
  const done = course.completedLabs ?? 0;
  const total = course.labCount ?? 0;
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
  const open = () => navigate(`/courses/${course.slug}`);
  return (
    <div className={className} data-tour="continue-hero" role="link" tabIndex={0} onClick={open} onKeyDown={(e) => e.key === 'Enter' && open()}>
      <div className={thumbClassName}>{icon}</div>
      <div className="continue-meta">
        <div className={badgeClassName}>Reprendre</div>
        <div className={titleClassName}>{course.title}</div>
        <div className={progressClassName}>
          <div className={progressFillClassName} style={{ width: `${pct}%` }} />
        </div>
        <div className={subtitleClassName}>
          {done}/{total} modules · {pct}%
        </div>
      </div>
      <button
        className={buttonClassName}
        onClick={(event) => {
          event.stopPropagation();
          open();
        }}
      >
        Continuer <BrandIcon name="next" />
      </button>
    </div>
  );
}
