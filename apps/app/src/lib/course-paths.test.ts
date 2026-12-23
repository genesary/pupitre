import { describe, expect, it } from 'vitest';

import type { MyCourse, MyPath, ProgressStatus } from '@pupitre/core/lib/api-types';
import { courseLock, courseParents, coursePathSteps } from '@/lib/course-paths';

function path(slug: string, courses: [string, ProgressStatus][], kind = 'course'): MyPath {
  return {
    slug,
    title: slug,
    kind,
    enrolledAt: '2026-12-01T00:00:00Z',
    courses: courses.map(([course, status]) => ({ slug: course, status })),
  };
}

describe('coursePathSteps', () => {
  it('gives the step of the course and the next course to do', () => {
    const devops = path('devops', [
      ['docker', 'completed'],
      ['kubernetes', 'available'],
      ['gitlab', 'locked'],
    ]);
    expect(coursePathSteps([devops], 'docker')).toEqual([{ path: devops, step: 1, total: 3, next: 'kubernetes' }]);
  });

  it('skips the courses already completed after it', () => {
    const devops = path('devops', [
      ['docker', 'completed'],
      ['kubernetes', 'completed'],
      ['gitlab', 'available'],
    ]);
    expect(coursePathSteps([devops], 'docker')[0]?.next).toBe('gitlab');
  });

  it('goes back to a course left behind once the end is reached', () => {
    const devops = path('devops', [
      ['docker', 'available'],
      ['kubernetes', 'completed'],
    ]);
    expect(coursePathSteps([devops], 'kubernetes')[0]?.next).toBe('docker');
  });

  it('has no next course once the whole path is completed', () => {
    const devops = path('devops', [
      ['docker', 'completed'],
      ['kubernetes', 'completed'],
    ]);
    expect(coursePathSteps([devops], 'kubernetes')[0]?.next).toBeNull();
  });

  it('leaves out the paths without the course and the skill paths', () => {
    const other = path('security', [['secrets', 'available']]);
    const skills = path('skills', [['docker', 'available']], 'skill');
    expect(coursePathSteps([other, skills], 'docker')).toEqual([]);
  });
});

describe('courseParents', () => {
  it('puts a course under the first path that holds it', () => {
    const paths = [path('security', [['secrets', 'available']]), path('devops', [['docker', 'available']]), path('cloud', [['docker', 'available']])];
    expect(courseParents(paths, 'docker')).toEqual([
      { label: 'Mes parcours', to: '/my-paths' },
      { label: 'devops', to: '/my-paths?path=devops' },
    ]);
  });

  it('puts a course in no path under the catalogue', () => {
    expect(courseParents([path('security', [['secrets', 'available']])], 'docker')).toEqual([{ label: 'Catalogue', to: '/courses' }]);
  });
});

describe('courseLock', () => {
  const devops = path('devops', [
    ['docker', 'completed'],
    ['kubernetes', 'available'],
    ['gitlab', 'locked'],
    ['terraform', 'locked'],
  ]);

  it('closes a locked course and gives the course to do now', () => {
    expect(courseLock([devops], 'terraform')).toEqual({ path: devops, todo: 'kubernetes' });
  });

  it('leaves the other courses open', () => {
    expect(courseLock([devops], 'docker')).toBeNull();
    expect(courseLock([devops], 'kubernetes')).toBeNull();
    expect(courseLock([devops], 'linux')).toBeNull();
    expect(courseLock([path('skills', [['gitlab', 'locked']], 'skill')], 'gitlab')).toBeNull();
  });

  it('leaves open a course another path has reached', () => {
    expect(courseLock([devops, path('ci', [['gitlab', 'available']])], 'gitlab')).toBeNull();
  });

  it('leaves open a course already started', () => {
    expect(courseLock([devops], 'gitlab', { lastActivity: '2026-12-01' } as MyCourse)).toBeNull();
    expect(courseLock([devops], 'gitlab', { lastActivity: null } as MyCourse)).not.toBeNull();
  });
});
