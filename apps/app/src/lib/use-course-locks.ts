import { useQuery } from '@tanstack/react-query';
import { useCallback } from 'react';

import { myCourses, myPaths } from '@pupitre/core/lib/api';
import { useSession } from '@pupitre/core/lib/session';
import { courseLock, type CourseLock } from '@/lib/course-paths';

/** The lock the signed-in learner's paths put on a course. Like the API, an admin has none. */
export function useCourseLocks(): (slug: string) => CourseLock | null {
  const session = useSession();
  const learner = Boolean(session) && session?.user.role !== 'admin';
  const paths = useQuery({ queryKey: ['my', 'paths'], queryFn: myPaths, enabled: learner });
  const mine = useQuery({ queryKey: ['my', 'courses'], queryFn: myCourses, enabled: learner });
  const pathList = paths.data?.paths;
  const courseList = mine.data?.courses;
  return useCallback(
    (slug) => (learner && pathList ? courseLock(pathList, slug, courseList?.find((course) => course.slug === slug)) : null),
    [learner, pathList, courseList],
  );
}
