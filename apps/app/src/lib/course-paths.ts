import type { MyPath } from '@pupitre/core/lib/api-types';
import { brandIcon, iconOf } from '@pupitre/core/lib/branding';

/** path.<slug>, the « -path » suffix dropped: devops-path and devops share path.devops. */
export const pathIcon = (slug: string) => iconOf(`path.${slug.replace(/-path$/, '')}`) ?? brandIcon('path.default');

/** A course's place in one of the learner's course paths. */
export type CoursePathStep = {
  path: MyPath;
  /** 1-based step of the course in the path. */
  step: number;
  total: number;
  /** The course to do next in the path, or null once every course of it is completed. */
  next: string | null;
};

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
