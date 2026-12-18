import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';

import { listCourses, myGroups } from '@pupitre/core/lib/api';
import type { Course, MyGroup } from '@pupitre/core/lib/api-types';
import { courseIcon } from '@pupitre/core/lib/course-meta';
import { LoadError } from '@pupitre/ui/components/page-states';
import { brandIcon } from '@pupitre/core/lib/branding';
import { BrandIcon } from '@pupitre/core/components/BrandIcon';
import { Breadcrumb } from '@pupitre/core/components/Breadcrumb';
import { PageHeading } from '@pupitre/core/components/PageHeading';

// /my-groups, markup of pupitre's my-groups.astro.

const ROLES: Record<string, { className: string; label: string }> = {
  admin: { className: 'mg-role-admin', label: 'Admin' },
  manager: { className: 'mg-role-manager', label: 'Manager' },
  student: { className: 'mg-role-student', label: 'Étudiant' },
};

function GroupCard({ group, courses }: { group: MyGroup; courses: Map<string, Course> }) {
  const isLocal = group.source === 'local';
  const role = group.mappedRole ? (ROLES[group.mappedRole] ?? ROLES.student!) : null;
  const linked = group.courseSlugs.flatMap((slug) => courses.get(slug) ?? []);
  return (
    <div className="mg-card">
      <div className="mg-card-top">
        <div className={`mg-icon ${isLocal ? 'local' : 'remote'}`}><BrandIcon name={isLocal ? 'group-local' : 'group-remote'} /></div>
        <div>
          <div className="mg-name">{group.name}</div>
          <div className="mg-source">{isLocal ? 'Groupe local' : `Synchronisé depuis ${group.source}`}</div>
        </div>
        {role && <span className={`mg-role-badge ${role.className}`}>{role.label}</span>}
      </div>
      <div className="h-px bg-line mb-7.5" />
      <div className="mg-courses-label">Cours du groupe</div>
      {linked.length > 0 ? (
        linked.map((course) => (
          <Link key={course.slug} to={`/courses/${course.slug}`} className="mg-course-link">
            <span className="mg-course-icon"><BrandIcon glyph={courseIcon(course, brandIcon('course'))} /></span>
            <span className="mg-course-title">{course.title || course.slug}</span>
          </Link>
        ))
      ) : (
        <p className="text-body text-ink-muted italic">Aucun cours associé à ce groupe.</p>
      )}
    </div>
  );
}

export function MyGroups() {
  const groups = useQuery({ queryKey: ['my', 'groups'], queryFn: myGroups });
  const courses = useQuery({ queryKey: ['courses'], queryFn: listCourses });

  const list = groups.data?.groups ?? [];
  const bySlug = new Map((courses.data?.courses ?? []).map((c) => [c.slug, c]));

  return (
    <div className="page-outer">
      <div className="page-inner">
        <Breadcrumb items={[{ label: 'Mes groupes' }]} />
        <PageHeading
          icon="nav.my-groups"
          title="Mes groupes"
          className="mb-19"
          subtitle={
            !groups.isSuccess
              ? 'Chargement…'
              : list.length
                ? `${list.length} groupe${list.length > 1 ? 's' : ''}`
                : "Vous n'appartenez à aucun groupe"
          }
        />

        {groups.isPending ? (
          <div className="loading-state py-21.25">
            <div className="spinner" />
          </div>
        ) : groups.isError ? (
          <LoadError icon={<BrandIcon name="page.error" />} error={groups.error} onRetry={() => groups.refetch()} />
        ) : list.length === 0 ? (
          <div className="mg-empty-card">
            <div className="text-jumbo mb-6.5"><BrandIcon name="people" /></div>
            <p>Vous n'appartenez à aucun groupe pour le moment.</p>
            <p className="text-body text-ink-muted mt-3.25">Un administrateur peut vous ajouter à un groupe.</p>
          </div>
        ) : (
          <div className="auto-grid-lg">
            {list.map((group) => (
              <GroupCard key={group.id} group={group} courses={bySlug} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
