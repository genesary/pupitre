import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';
import { Link, useSearchParams } from 'react-router';

import { myPaths } from '@pupitre/core/lib/api';
import type { MyPath } from '@pupitre/core/lib/api-types';
import { skillHref } from '@/lib/module-links';
import { LoadError, LoadingState } from '@pupitre/ui/components/page-states';
import { PathMap } from '@/components/paths/PathMap';
import { brandIcon, iconOf } from '@pupitre/core/lib/branding';
import { BrandIcon } from '@pupitre/core/components/BrandIcon';
import { PageHeading } from '@pupitre/core/components/PageHeading';

// /my-paths, markup of pupitre's my-paths.astro:
// the list of paths, then the detail of the one chosen. The chosen path is in
// the URL (?path=), so the end of a course and the back button return to it.

/** path.<slug>, the « -path » suffix dropped: devops-path and devops share path.devops. */
const pathIcon = (slug: string) => iconOf(`path.${slug.replace(/-path$/, '')}`) ?? brandIcon('path.default');

function progressOf(path: MyPath) {
  const steps = path.courses ?? [];
  const done = steps.filter((s) => s.status === 'completed').length;
  const total = steps.length;
  return { done, total, pct: total > 0 ? Math.round((done / total) * 100) : 0 };
}

function PathListCard({ path, index, onOpen }: { path: MyPath; index: number; onOpen: () => void }) {
  const { done, total, pct } = progressOf(path);
  const allDone = pct === 100;
  const sub =
    path.kind === 'skill'
      ? <>{total} compétence{total > 1 ? 's' : ''} · {allDone ? <><BrandIcon name="check" /> Acquises</> : done > 0 ? `${done}/${total} acquises` : 'À commencer'}</>
      : <>{done}/{total} cours · {allDone ? <><BrandIcon name="check" /> Terminé</> : pct > 0 ? 'En cours' : 'À commencer'}</>;
  return (
    <div
      className={`path-list-card path-palette-${index % 5}`}
      role="button"
      tabIndex={0}
      onClick={onOpen}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onOpen();
        }
      }}
    >
      <div className="path-list-banner">
        <div className="path-list-icon"><BrandIcon glyph={pathIcon(path.slug)} /></div>
        <div className="path-list-body">
          <div className="path-list-title">{path.title || path.slug}</div>
          <div className="path-list-sub">{sub}</div>
        </div>
        <span className="path-list-pct">{pct}%</span>
        <span className="path-list-chevron">›</span>
      </div>
      <div className="path-list-progress">
        <div className="path-list-progress-fill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function PathDetail({ path }: { path: MyPath }) {
  const isSkillPath = path.kind === 'skill';
  const { done, total, pct } = progressOf(path);
  const allDone = total > 0 && done === total;
  const colour = allDone ? 'bg-success text-success' : 'text-info';
  return (
    <>
      <div>
        <div className="detail-title">{path.title || path.slug}</div>
        {path.description && <div className="detail-desc">{path.description}</div>}
        {!isSkillPath && (path.skills?.length ?? 0) > 0 && (
          <div className="flex flex-wrap gap-2.75 my-3.25">
            {path.skills!.map((skill) => (
              <Link key={skill} to={skillHref(skill)} className="badge badge-purple text-micro no-underline">
                <BrandIcon name="skill" /> {skill}
              </Link>
            ))}
          </div>
        )}
        <div className="detail-prog">
          <div className="progress-bar flex-1">
            <div className={`progress-bar-fill ${colour}`} style={{ width: `${pct}%` }} />
          </div>
          <span className={`detail-prog-pct ${allDone ? 'text-success-ink' : 'text-info-ink'}`}>{pct}%</span>
          <span>
            {done}/{total} {isSkillPath ? `compétence${total > 1 ? 's' : ''}` : 'cours'}
          </span>
        </div>
      </div>
      <div className="snake-wrap">
        <PathMap path={path} />
      </div>
      {allDone && <div className="text-center py-5.25 text-base font-bold text-success-ink"><BrandIcon name="trophy" /> Parcours terminé</div>}
    </>
  );
}

export function MyPaths() {
  const paths = useQuery({ queryKey: ['my', 'paths'], queryFn: myPaths });
  const [params, setParams] = useSearchParams();
  const list = paths.data?.paths ?? [];
  const selected = list.find((p) => p.slug === params.get('path'));

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [selected]);

  return (
    <div className="page-outer">
      <div className="page-inner">
        <PageHeading
          icon="nav.my-paths"
          title="Mes parcours"
          className="mb-15"
          subtitle={paths.isSuccess ? `${list.length} parcours en cours` : 'Chargement…'}
        />

        {paths.isPending ? (
          <LoadingState />
        ) : paths.isError ? (
          <LoadError icon={<BrandIcon name="page.error" />} error={paths.error} onRetry={() => paths.refetch()} />
        ) : selected ? (
          <div>
            <button className="detail-back" onClick={() => setParams({})}>
              <BrandIcon name="previous" /> Mes parcours
            </button>
            <PathDetail path={selected} />
          </div>
        ) : list.length === 0 ? (
          <div className="text-center py-42.5 px-12.75">
            <div className="text-jumbo mb-7.5"><BrandIcon name="path" /></div>
            <h2 className="text-title mb-compact">Aucun parcours en cours</h2>
            <p className="text-ink-muted text-body mb-10.5">
              Vous n'êtes inscrit à aucun parcours. Contactez un administrateur pour être inscrit.
            </p>
            <Link to="/courses" className="btn btn-primary">
              Voir le catalogue
            </Link>
          </div>
        ) : (
          <div className="flex flex-col gap-default">
            {list.map((path, index) => (
              <PathListCard key={path.slug} path={path} index={index} onOpen={() => setParams({ path: path.slug })} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
