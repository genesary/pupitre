import { useMutation, useQueryClient, type UseQueryResult } from '@tanstack/react-query';
import { useState } from 'react';
import { toast } from 'sonner';

import { clearCourseCache, clearModuleCache, type CourseDefinition, type ModuleSpec } from '@pupitre/core/lib/api';
import { MODULE_TYPE_BADGES, removeModule, saveDefinition, setModule, type DefinitionChangedError } from '@/lib/course-definition';
import { moveItem } from '@/lib/reorder';
import { ConfirmDialog } from '@pupitre/ui/components/confirm-dialog';
import { ModuleForm } from '@/components/admin/courses/ModuleForm';
import { SortableList } from '@/components/admin/SortableList';
import { brandIcon } from '@pupitre/core/lib/branding';

// Modules tab of a course. The list is the
// definition's modules, hidden ones and git sources included; every change goes
// through saveDefinition (read again, compare, write whole).

const EMPTY: ModuleSpec = { name: '', type: 'text', content: '' };

export function ModulesTab({ slug, definition }: { slug: string; definition: UseQueryResult<CourseDefinition> }) {
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState<number | 'new' | null>(null);
  const [order, setOrder] = useState<ModuleSpec[] | null>(null);
  const [toDelete, setToDelete] = useState<number | null>(null);

  const opened = definition.data?.spec;
  const modules = opened?.modules ?? [];
  const reordering = order !== null;

  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: ['admin', 'courses'] });
    void queryClient.invalidateQueries({ queryKey: ['course', slug] });
  };
  const onError = (error: Error | DefinitionChangedError) => {
    toast.error(error.message || 'Erreur');
    if (error.name === 'DefinitionChangedError') refresh();
  };

  const save = useMutation({
    mutationFn: ({ change }: { change: Parameters<typeof saveDefinition>[2]; message: string }) => saveDefinition(slug, opened!, change),
    onSuccess: (_, { message }) => {
      toast.success(message);
      setEditing(null);
      setOrder(null);
      refresh();
    },
    onError,
  });
  const cache = useMutation({
    mutationFn: (index: number | null) => (index === null ? clearCourseCache(slug) : clearModuleCache(slug, index)),
    onSuccess: (data) => toast.success(`Cache vidé${data.reposCleared !== undefined ? ` (${data.reposCleared} dépôt${data.reposCleared > 1 ? 's' : ''})` : ''}`),
    onError,
  });

  if (definition.isPending) {
    return (
      <div className="loading-state !py-10.5 !px-0">
        <div className="spinner" />
      </div>
    );
  }
  if (definition.isError) return <p className="text-danger text-sm">{definition.error.message}</p>;

  const list = order ?? modules;

  return (
    <>
      <div className="flex items-center justify-between mb-6.5 gap-compact flex-wrap">
        {reordering ? (
          <div className="flex gap-3.25">
            <button
              className="btn btn-primary btn-sm"
              disabled={save.isPending}
              onClick={() => save.mutate({ change: (spec) => ({ ...spec, modules: order }), message: 'Ordre enregistré' })}
            >
              Enregistrer l'ordre
            </button>
            <button className="btn btn-secondary btn-sm" onClick={() => setOrder(null)}>
              Annuler
            </button>
          </div>
        ) : (
          <button
            className="btn btn-secondary btn-sm"
            title="Activer le glisser-déposer pour réordonner"
            disabled={modules.length < 2 || editing !== null}
            onClick={() => setOrder(modules)}
          >
            {brandIcon('reorder')} Réordonner
          </button>
        )}
        <div className="flex gap-3.25">
          {!reordering && editing === null && (
            <button className="btn btn-primary btn-sm" onClick={() => setEditing('new')}>
              + Ajouter
            </button>
          )}
          <button className="btn btn-secondary btn-sm" disabled={cache.isPending} onClick={() => cache.mutate(null)}>
            {brandIcon('delete')} Cache
          </button>
        </div>
      </div>

      {editing === 'new' && (
        <div className="mod-form">
          <p className="text-(length:--text-label) font-bold text-info mb-5.25">Nouveau module</p>
          <ModuleForm
            initial={EMPTY}
            isNew
            pending={save.isPending}
            onCancel={() => setEditing(null)}
            onSubmit={(module) => save.mutate({ change: (spec) => setModule(spec, null, module), message: 'Module ajouté' })}
          />
        </div>
      )}

      {list.length === 0 ? (
        <p className="text-soft text-sm">
          Aucun module. Cliquez <strong>+ Ajouter</strong>.
        </p>
      ) : (
        <SortableList
          items={list}
          locked={!reordering}
          keyOf={(module, index) => `${index}-${module.name}`}
          labelOf={(module) => module.name}
          onMove={(from, to) => setOrder((current) => moveItem(current ?? modules, from, to))}
          render={(module, index) => (
            <>
              <div className="mod-info">
                <div className="flex items-center gap-3.25 flex-wrap">
                  <span className="mod-name">{module.name}</span>
                  <span className={`badge ${MODULE_TYPE_BADGES[module.type] ?? 'badge-gray'} text-(length:--text-caption)`}>{module.type}</span>
                  {module.hidden && <span className="badge badge-red text-(length:--text-caption)">masqué</span>}
                  {module.inline && <span className="badge badge-blue text-(length:--text-caption)">inline</span>}
                  {module.src && <span className="badge badge-gray text-(length:--text-caption)">git</span>}
                </div>
                {module.src && (
                  <div className="text-(length:--text-caption) text-ink-muted mt-1 font-mono">
                    {module.path ? `${module.path} · ` : ''}
                    {module.src} @ {module.ref || 'main'}
                  </div>
                )}
                {editing === index && (
                  <div className="mod-inline-form">
                    <ModuleForm
                      initial={module}
                      isNew={false}
                      pending={save.isPending}
                      onCancel={() => setEditing(null)}
                      onSubmit={(next) => save.mutate({ change: (spec) => setModule(spec, index, next), message: 'Module enregistré' })}
                    />
                  </div>
                )}
              </div>
              {!reordering && editing !== index && (
                <div className="mod-actions">
                  {module.src && (
                    <button className="link-btn gray" title="Vider le cache de ce module" aria-label={`Vider le cache de ${module.name}`} onClick={() => cache.mutate(index)}>
                      {brandIcon('delete')}
                    </button>
                  )}
                  <button className="link-btn gray" disabled={editing !== null} onClick={() => setEditing(index)}>
                    Modifier
                  </button>
                  <button className="link-btn red" onClick={() => setToDelete(index)}>
                    Supprimer
                  </button>
                </div>
              )}
            </>
          )}
        />
      )}

      <ConfirmDialog
        open={toDelete !== null}
        onOpenChange={(open) => !open && setToDelete(null)}
        title={`Supprimer le module « ${toDelete !== null ? (modules[toDelete]?.name ?? '') : ''} » ?`}
        confirmLabel="Supprimer"
        onConfirm={() => toDelete !== null && save.mutate({ change: (spec) => removeModule(spec, toDelete), message: 'Module supprimé' })}
      />
    </>
  );
}
