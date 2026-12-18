import { createElement } from 'react';
import { Link } from 'react-router';

import type { MyPath, ProgressStatus } from '@pupitre/core/lib/api-types';
import { skillHref } from '@/lib/module-links';
import { setCourseReturn } from '@/lib/course-return';
import { MAP, nodePosition, roadPath, viewBox, wrapLabel } from '@/lib/path-map';
import { brandIcon, type IconName } from '@pupitre/core/lib/branding';
import { lineIcon } from '@pupitre/core/lib/line-icons';

// The SVG progress map of a learning path,
// drawn like pupitre's my-paths.astro.

type StepTheme = { fill: string; ring: string; text: string; icon: string; badge: string; label: string };

// Colours are theme utilities (the map-* colours of tokens.css), which follow the colour roles.
// Whole class names, so that Tailwind finds them.
const STEPS: Record<ProgressStatus, StepTheme> = {
  completed: {
    fill: 'fill-map-completed',
    ring: 'stroke-map-completed',
    text: 'fill-map-completed-text',
    icon: 'text-map-completed-text',
    badge: 'fill-map-completed-badge',
    label: 'Terminé',
  },
  available: {
    fill: 'fill-map-available',
    ring: 'stroke-map-available',
    text: 'fill-map-available-text',
    icon: 'text-map-available-text',
    badge: 'fill-map-available-badge',
    label: 'Disponible',
  },
  locked: {
    fill: 'fill-map-locked',
    ring: 'stroke-map-locked',
    text: 'fill-map-locked-text',
    icon: 'text-map-locked-text',
    badge: 'fill-map-locked-badge',
    label: 'Verrouillé',
  },
};

const SHORT_NAMES: Record<string, string> = {
  'linux-intro': 'Linux',
  'docker-fundamentals': 'Docker',
  'kubernetes-basics': 'Kubernetes',
  'networking-basics': 'Réseaux',
  'cybersecurity-intro': 'Cybersécurité',
};

function stepName(slug: string): string {
  return (
    SHORT_NAMES[slug] ??
    slug
      .split('-')
      .map((word) => (word[0]?.toUpperCase() ?? '') + word.slice(1))
      .join(' ')
  );
}

const FONT = 'system-ui,sans-serif';
const BADGE_WIDTH = 64;
const BADGE_HEIGHT = 14;
const LINE_HEIGHT = 11;
// The width of a step's click area: the 16-character label lines are the widest part.
const HIT_WIDTH = 100;

/**
 * An icon of the icon table, drawn in SVG and centred on x, y. BrandIcon's HTML span is not drawn
 * inside an SVG text, which left the steps without their check and padlock. className is a text
 * colour: a character fills with it, a line icon strokes with it.
 */
function MapIcon({ name, x, y, size, className }: { name: IconName; x: number; y: number; size: number; className: string }) {
  const value = brandIcon(name);
  const line = lineIcon(value);
  if (line) {
    return createElement(line, { x: x - size / 2, y: y - size / 2, width: size, height: size, className, 'aria-hidden': true });
  }
  return (
    <text x={x} y={y} textAnchor="middle" dominantBaseline="middle" fontSize={size} fontWeight="800" className={`fill-current ${className}`} fontFamily={FONT}>
      {value}
    </text>
  );
}

export function PathMap({ path }: { path: MyPath }) {
  const theme = STEPS;

  const steps = path.courses ?? [];
  const isSkillPath = path.kind === 'skill';
  const total = steps.length;
  const done = steps.filter((s) => s.status === 'completed').length;
  const allDone = total > 0 && done === total;
  const points = steps.map((_, i) => nodePosition(i));
  const { width, height } = viewBox(total);

  const progressEnd = Math.min(done < total ? done : done - 1, total - 1);
  const showProgress = done > 0 || steps[0]?.status === 'available';
  const progress = showProgress ? roadPath(points.slice(0, progressEnd + 1)) : '';
  const progressColour = allDone ? 'stroke-map-progress-done' : 'stroke-map-progress';

  return (
    <svg width="100%" viewBox={`0 0 ${width} ${height}`} xmlns="http://www.w3.org/2000/svg" role="img" aria-label={`Progression : ${done}/${total}`}>
      <path d={roadPath(points)} fill="none" className="stroke-map-road" strokeWidth={MAP.road} strokeLinecap="round" strokeLinejoin="round" />
      {progress && (
        <path d={progress} fill="none" className={progressColour} strokeWidth={MAP.road} strokeLinecap="round" strokeLinejoin="round" />
      )}
      {steps.map((step, i) => {
        const { x, y } = points[i]!;
        const th = theme[step.status] ?? theme.locked;
        const locked = step.status === 'locked';
        const nameY = y + MAP.nodeRadius + 10;
        const badgeY = nameY + 2 * LINE_HEIGHT + 3;
        const r = MAP.nodeRadius;
        const node = (
          <>
            {/* An invisible area over the whole step, so a click between the circle and the
                name still opens it: the gap between the shapes caught no click. */}
            <rect
              x={x - HIT_WIDTH / 2}
              y={y - r - 3}
              width={HIT_WIDTH}
              height={badgeY + BADGE_HEIGHT - (y - r - 3)}
              fill="transparent"
            />
            {step.status === 'available' && (
              <circle cx={x} cy={y} r={r + 5} fill="none" className={th.ring} strokeWidth="2.5" opacity="0">
                <animate attributeName="r" values={`${r + 3};${r + 20}`} dur="2s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="0.35;0" dur="2s" repeatCount="indefinite" />
              </circle>
            )}
            <circle cx={x} cy={y} r={r + 3} className="fill-map-circle" />
            <circle cx={x} cy={y} r={r} className={th.fill} />
            {step.status === 'completed' ? (
              <MapIcon name="check" x={x} y={y} size={MAP.checkIcon} className={th.icon} />
            ) : (
              <text
                x={x}
                y={y}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize={12}
                fontWeight="800"
                className={th.text}
                fontFamily={FONT}
              >
                {i + 1}
              </text>
            )}
            {locked && (
              <>
                <circle cx={x + r - 5} cy={y - r + 5} r="9" className="fill-map-circle stroke-map-road" strokeWidth="1" />
                <MapIcon
                  name="lock"
                  x={x + r - 5}
                  y={y - r + 5}
                  size={MAP.lockIcon}
                  className={th.icon}
                />
              </>
            )}
            {wrapLabel(stepName(step.slug), 16).map((line, li) => (
              <text
                key={li}
                x={x}
                y={nameY + li * LINE_HEIGHT}
                textAnchor="middle"
                dominantBaseline="hanging"
                fontSize="9"
                fontWeight="500"
                className="fill-map-name"
                fontFamily={FONT}
              >
                {line}
              </text>
            ))}
            <rect x={x - BADGE_WIDTH / 2} y={badgeY} width={BADGE_WIDTH} height={BADGE_HEIGHT} rx={BADGE_HEIGHT / 2} className={th.badge} />
            <text
              x={x}
              y={badgeY + BADGE_HEIGHT / 2}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize="7"
              fontWeight="600"
              className={th.text}
              fontFamily={FONT}
            >
              {th.label}
            </text>
          </>
        );
        if (locked) return <g key={step.slug}>{node}</g>;
        return (
          <Link
            key={step.slug}
            to={isSkillPath ? skillHref(step.slug) : `/courses/${step.slug}`}
            className="cursor-pointer"
            aria-label={`${stepName(step.slug)} — ${th.label}`}
            onClick={() => {
              if (!isSkillPath) setCourseReturn(`/my-paths?path=${encodeURIComponent(path.slug)}`);
            }}
          >
            {node}
          </Link>
        );
      })}
    </svg>
  );
}
