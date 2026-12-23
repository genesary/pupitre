import type { Crumb } from '@pupitre/core/components/Breadcrumb';
import type { MyCourse, MyPath } from '@pupitre/core/lib/api-types';
import { brandIcon, iconOf } from '@pupitre/core/lib/branding';

/** path.<slug>, the « -path » suffix dropped: devops-path and devops share path.devops. */
export const pathIcon = (slug: string) => iconOf(`path.${slug.replace(/-path$/, '')}`) ?? brandIcon('path.default');

/** The page of a path of the learner. */
export const pathHref = (slug: string) => `/my-paths?path=${encodeURIComponent(slug)}`;

/** A course's place in one of the learner's course paths. */
export type CoursePathStep = {
  path: MyPath;
  /** 1-based step of the course in the path. */
  step: number;
  total: number;
  /** The course to do next in the path, or null once every course of it is completed. */
  next: string | null;
};

/** Why a course is closed: the path that keeps it so, and the course of that path to do now. */
export type CourseLock = { path: MyPath; todo: string };

/**
 * The lock the learner's paths put on a course, or null when it is open: the rule of the API
 * (path_lock.go). It is closed while the course before it in the path is not completed, except
 * when another of their paths has reached it or when they have already started it.
 */
export function courseLock(paths: MyPath[], slug: string, mine?: MyCourse): CourseLock | null {
  if (mine?.completed || mine?.lastActivity) return null;
  const holders = paths.flatMap((path) => {
    const courses = path.kind === 'skill' ? [] : (path.courses ?? []);
    const position = courses.findIndex((course) => course.slug === slug);
    return position < 0 ? [] : [{ path, courses, position }];
  });
  const first = holders[0];
  if (!first || holders.some(({ courses, position }) => courses[position]!.status !== 'locked')) return null;
  const todo = first.courses.slice(0, first.position).findLast((course) => course.status === 'available');
  return todo ? { path: first.path, todo: todo.slug } : null;
}

/**
 * The learner's course paths that hold the course, in the order of /my/paths. The next course is
 * the first one not completed after this course, else the first one not completed before it.
 */
export function coursePathSteps(paths: MyPath[], slug: string): CoursePathStep[] {
  return paths.flatMap((path) => {
    const courses = path.kind === 'skill' ? [] : (path.courses ?? []);
    const position = courses.findIndex((course) => course.slug === slug);
    if (position < 0) return [];
    const todo = (course: { slug: string; status: string }) => course.slug !== slug && course.status !== 'completed';
    const next = courses.slice(position + 1).find(todo) ?? courses.slice(0, position).find(todo);
    return [{ path, step: position + 1, total: courses.length, next: next?.slug ?? null }];
  });
}

/** What a course sits under in the breadcrumb: the first of the learner's paths that holds it, else the catalogue. */
export function courseParents(paths: MyPath[], slug: string): Crumb[] {
  const path = coursePathSteps(paths, slug)[0]?.path;
  if (!path) return [{ label: 'Catalogue', to: '/courses' }];
  return [
    { label: 'Mes parcours', to: '/my-paths' },
    { label: path.title, to: pathHref(path.slug) },
  ];
}
