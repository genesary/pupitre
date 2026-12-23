import { useQuery } from '@tanstack/react-query';

import { Breadcrumb } from '@pupitre/core/components/Breadcrumb';
import { myPaths } from '@pupitre/core/lib/api';
import { useSession } from '@pupitre/core/lib/session';
import { courseParents } from '@/lib/course-paths';

/**
 * The breadcrumb of a course, or of one of its lessons and quizzes (`page`): under the learner's
 * path that holds the course, else under the catalogue.
 */
export function CourseBreadcrumb({ slug, title, page, className }: { slug: string; title: string; page?: string; className?: string }) {
  const signedIn = Boolean(useSession());
  const paths = useQuery({ queryKey: ['my', 'paths'], queryFn: myPaths, enabled: signedIn });
  // Nothing above the course until the paths are known: the catalogue would show, then be replaced.
  const parents = paths.isLoading ? [] : courseParents(paths.data?.paths ?? [], slug);
  const course = { label: title, to: `/courses/${slug}` };
  return <Breadcrumb items={page ? [...parents, course, { label: page }] : [...parents, course]} className={className} />;
}
