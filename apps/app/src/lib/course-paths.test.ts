import { describe, expect, it } from 'vitest';

import type { MyPath, ProgressStatus } from '@pupitre/core/lib/api-types';
import { coursePathSteps } from '@/lib/course-paths';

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
