import { createElement, type CSSProperties } from 'react';
import { Link } from 'react-router';

import type { MyPath, ProgressStatus } from '@pupitre/core/lib/api-types';
import { skillHref } from '@/lib/module-links';
import { setCourseReturn } from '@/lib/course-return';
import { bubbleWidth, MAP, mascotStep, nodePosition, roadPath, viewBox, wrapLabel, type Point } from '@/lib/path-map';
import { brandIcon, branding, type IconName } from '@pupitre/core/lib/branding';
import { lineIcon } from '@pupitre/core/lib/line-icons';

import './path-map.css';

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

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/**
 * The mascot, on the step to do. It walks the road there from the first step, then hops in
 * place; at the start and at the end of the path it says so in a bubble.
 */
function PathBird({
  points,
  step,
  cheer,
  done,
  width,
}: {
  points: Point[];
  step: number;
  cheer: string | null;
  /** The whole path is completed: the bubble takes the colours of the completed steps. */
  done: boolean;
  width: number;
}) {
  const target = points[step];
  if (!target) return null;
  const size = MAP.mascot;
  const top = -MAP.nodeRadius - size + MAP.mascotPerch;
  const walk = prefersReducedMotion() ? '' : roadPath(points.slice(0, step + 1));
  const walkSeconds = walk ? step * MAP.mascotWalk : 0;
  const bubble = cheer ? bubbleWidth(cheer) : 0;
  // The bubble goes right of the head, or left of it when the right side has no room.
  const bubbleX = target.x + size / 2 + bubble > width ? -size / 2 - bubble : size / 2;
  return (
    <g aria-hidden="true" pointerEvents="none" transform={walk ? undefined : `translate(${target.x} ${target.y})`}>
      {walk && <animateMotion path={walk} dur={`${walkSeconds}s`} fill="freeze" calcMode="paced" />}
      <g className="path-bird-land">
        <image href={branding().mascotSrc} x={-size / 2} y={top} width={size} height={size} className="path-bird" />
      </g>
      {cheer && (
        <g className="path-bubble" style={{ '--path-bubble-delay': `${walkSeconds}s` } as CSSProperties}>
          <rect
            x={bubbleX}
            y={top}
            width={bubble}
            height={MAP.bubbleHeight}
            rx={MAP.bubbleHeight / 2}
            className={`fill-map-circle ${done ? 'stroke-map-progress-done' : 'stroke-map-available'}`}
            strokeWidth="1.5"
          />
          <text
            x={bubbleX + bubble / 2}
            y={top + MAP.bubbleHeight / 2}
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize={MAP.bubbleFont}
            fontWeight="700"
            className={done ? 'fill-map-completed-text' : 'fill-map-available-text'}
            fontFamily={FONT}
          >
            {cheer}
          </text>
        </g>
      )}
    </g>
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
  const cheer = allDone ? 'Bravo !' : done === 0 ? "C'est parti !" : null;
  // Room above the first row for the mascot.
  const lift = total > 0 ? MAP.mascot : 0;

  return (
    // A full row fills the card. A shorter path keeps the same scale, so its share of the card
    // is its share of a full row: a path of few steps is not zoomed in.
    <svg
      style={{ width: `${(width / viewBox(MAP.perRow).width) * 100}%` }}
      className="mx-auto block h-auto"
      viewBox={`0 ${-lift} ${width} ${height + lift}`} xmlns="http://www.w3.org/2000/svg" role="img" aria-label={`Progression : ${done}/${total}`}>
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
      {total > 0 && <PathBird points={points} step={mascotStep(steps.map((s) => s.status))} cheer={cheer} done={allDone} width={width} />}
    </svg>
  );
}
