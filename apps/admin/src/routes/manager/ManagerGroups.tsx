import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';

import {
  managerAddGroupMember,
  managerCreateGroup,
  managerCreateSubgroup,
  managerDeleteGroup,
  managerGroupMembers,
  managerGroups,
  managerRemoveGroupMember,
  managerUsers,
} from '@pupitre/core/lib/api';
import { buildTree, type GroupNode as Node } from '@/lib/group-tree';
import { ConfirmDialog } from '@pupitre/ui/components/confirm-dialog';
import { Modal, ModalClose } from '@pupitre/ui/components/modal';
import { BrandIcon } from '@pupitre/core/components/BrandIcon';
import { PageHeading } from '@pupitre/core/components/PageHeading';
import { AdminPageIcon } from '@/components/admin/AdminPageIcon';

// /manager/groups, markup of pupitre's
// manager/groups/index.astro; its inline styles are written as Tailwind classes.

type Target = { id: string; name: string };

function GroupRow({
  node,
  indent,
  onMembers,
  onSubgroup,
  onDelete,
}: {
  node: Node;
  indent: number;
  onMembers: (group: Target) => void;
  onSubgroup: (group: Target) => void;
  onDelete: (group: Target) => void;
}) {
  return (
    <>
      <div
        className="flex items-center gap-5.25 py-6.5 pr-9 border-b-thin border-line"
        style={{ paddingLeft: indent * 20 + 18 }}
      >
        {indent > 0 && <span className="text-ink-muted text-body shrink-0"><BrandIcon name="child" /></span>}
        <div className="flex-1 min-w-0">
          <div className="font-medium">{node.name}</div>
          <div className="text-label text-ink-muted mt-1">
            {node.memberCount} membre{node.memberCount !== 1 ? 's' : ''}
            {node.depth > 0 ? ' · sous-groupe' : ''}
          </div>
        </div>
        <button className="btn btn-secondary btn-sm" onClick={() => onMembers(node)}>
          Membres
        </button>
        <button
          className="btn btn-secondary btn-sm"
          title="Créer un sous-groupe"
          aria-label={`Créer un sous-groupe de ${node.name}`}
          onClick={() => onSubgroup(node)}
        >
          +
        </button>
        <button className="btn btn-sm bg-danger-soft text-danger-ink shrink-0" onClick={() => onDelete(node)}>
          Supprimer
        </button>
      </div>
      {node.children.map((child) => (
        <GroupRow
          key={child.id}
          node={child}
          indent={indent + 1}
          onMembers={onMembers}
          onSubgroup={onSubgroup}
          onDelete={onDelete}
        />
      ))}
    </>
  );
}

function NameModal({
  title,
  subtitle,
  label,
  placeholder,
  onClose,
  onSubmit,
  pending,
}: {
  title: string;
  subtitle?: string;
  label: string;
  placeholder: string;
  onClose: () => void;
  onSubmit: (name: string) => void;
  pending: boolean;
}) {
  const [name, setName] = useState('');
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim()) {
      toast.error('Nom requis');
      return;
    }
    onSubmit(name.trim());
  };
  return (
    <Modal
      open
      onOpenChange={(open) => !open && onClose()}
      title={title}
      contentClassName="w-190.25 max-w-modal"
      titleClassName={subtitle ? 'mb-compact' : 'mb-card'}
    >
      {subtitle && <p className="text-soft text-sm mb-10.5">{subtitle}</p>}
      <form onSubmit={submit}>
        <div className="form-group mb-10.5">
          <label className="label" htmlFor="group-name">
            {label}
          </label>
          <input
            id="group-name"
            className="input"
            placeholder={placeholder}
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </div>
        <div className="flex gap-compact justify-end">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Annuler
          </button>
          <button type="submit" className="btn btn-primary" disabled={pending}>
            {pending ? '…' : 'Créer'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

const ROLE_BADGES: Record<string, string> = { admin: 'badge-red', manager: 'badge-orange' };

function MembersModal({ group, onClose }: { group: Target; onClose: () => void }) {
  const queryClient = useQueryClient();
  const [userId, setUserId] = useState('');
  const members = useQuery({
    queryKey: ['manager', 'groups', group.id, 'members'],
    queryFn: () => managerGroupMembers(group.id),
  });
  // Only members of the scope are offered.
  const scope = useQuery({ queryKey: ['manager', 'users'], queryFn: managerUsers });

  const refresh = () => void queryClient.invalidateQueries({ queryKey: ['manager'] });
  const add = useMutation({
    mutationFn: () => managerAddGroupMember(group.id, userId),
    onSuccess: () => {
      setUserId('');
      toast.success('Membre ajouté');
      refresh();
    },
    onError: (error) => toast.error(error.message || 'Erreur'),
  });
  const remove = useMutation({
    mutationFn: (memberId: string) => managerRemoveGroupMember(group.id, memberId),
    onSuccess: () => {
      toast.success('Membre retiré');
      refresh();
    },
    onError: (error) => toast.error(error.message || 'Erreur'),
  });

  const list = members.data?.members ?? [];
  const candidates = (scope.data?.users ?? []).filter((u) => !list.some((m) => m.id === u.id));
  const sectionTitle = 'text-body font-semibold uppercase tracking-[.05em] text-ink-muted mb-5.25';

  return (
    <Modal
      open
      onOpenChange={(open) => !open && onClose()}
      title={`Membres — ${group.name}`}
      contentClassName="w-modal-wide max-w-modal max-h-sheet overflow-y-auto"
      header={(title) => (
        <div className="flex items-center justify-between mb-card">
          <h3>{title}</h3>
          <ModalClose className="bg-transparent border-0 cursor-pointer text-title text-ink-muted"><BrandIcon name="close" /></ModalClose>
        </div>
      )}
    >
      <div className="mb-10.5">
        <h4 className={sectionTitle}>Membres actuels</h4>
        {members.isPending ? (
          <div className="loading-state py-6.5 px-0">
            <div className="spinner w-10.5 h-10.5" />
          </div>
        ) : members.isError ? (
          <p className="text-danger-ink text-body">{members.error.message}</p>
        ) : list.length === 0 ? (
          <p className="text-soft text-sm">Aucun membre.</p>
        ) : (
          list.map((u) => (
            <div key={u.id} className="flex items-center gap-5.25 py-4.25 border-b-thin border-line">
              <div className="w-15 h-15 rounded-full bg-info-soft flex items-center justify-center font-bold text-label text-info-ink shrink-0">
                {(u.username.trim()[0] ?? '?').toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-body font-medium">{u.username}</div>
                <div className="text-label text-ink-muted">{u.email}</div>
              </div>
              <span className={`badge ${ROLE_BADGES[u.role] ?? 'badge-blue'} shrink-0`}>{u.role}</span>
              <button
                className="btn btn-sm bg-danger-soft text-danger-ink shrink-0"
                disabled={remove.isPending}
                onClick={() => remove.mutate(u.id)}
              >
                Retirer
              </button>
            </div>
          ))
        )}
      </div>
      <div className="border-t-thin border-line pt-10.5">
        <h4 className={sectionTitle}>Ajouter un membre</h4>
        <div className="flex gap-compact">
          <select
            className="input flex-1 h-auto py-4.25 px-7.5"
            aria-label="Utilisateur"
            value={userId}
            onChange={(event) => setUserId(event.target.value)}
          >
            <option value="">Choisir un utilisateur…</option>
            {candidates.map((u) => (
              <option key={u.id} value={u.id}>
                {u.username} ({u.email})
              </option>
            ))}
          </select>
          <button
            className="btn btn-primary"
            disabled={add.isPending}
            onClick={() => (userId ? add.mutate() : toast.error('Choisissez un utilisateur'))}
          >
            {add.isPending ? '…' : 'Ajouter'}
          </button>
        </div>
      </div>
    </Modal>
  );
}

export function ManagerGroups() {
  const queryClient = useQueryClient();
  const groups = useQuery({ queryKey: ['manager', 'groups'], queryFn: managerGroups });
  const [creating, setCreating] = useState(false);
  const [parent, setParent] = useState<Target | null>(null);
  const [membersOf, setMembersOf] = useState<Target | null>(null);
  const [toDelete, setToDelete] = useState<Target | null>(null);

  const refresh = () => void queryClient.invalidateQueries({ queryKey: ['manager'] });
  const create = useMutation({
    mutationFn: (name: string) => managerCreateGroup(name),
    onSuccess: () => {
      setCreating(false);
      toast.success('Groupe créé');
      refresh();
    },
    onError: (error) => toast.error(error.message || 'Erreur'),
  });
  const createSub = useMutation({
    mutationFn: ({ id, name }: { id: string; name: string }) => managerCreateSubgroup(id, name),
    onSuccess: () => {
      setParent(null);
      toast.success('Sous-groupe créé');
      refresh();
    },
    onError: (error) => toast.error(error.message || 'Erreur'),
  });
  const remove = useMutation({
    mutationFn: (id: string) => managerDeleteGroup(id),
    onSuccess: () => {
      toast.success('Groupe supprimé');
      refresh();
    },
    onError: (error) => toast.error(error.message || 'Erreur'),
  });

  const roots = buildTree(groups.data?.groups ?? []);

  return (
    <>
      <div className="admin-page-header">
        <PageHeading icon={<AdminPageIcon to="/manager/groups" />} title="Mes groupes" titleClassName="text-2xl">
          <p className="text-soft text-sm mt-2">Gérez les groupes dont vous êtes responsable et leurs membres</p>
        </PageHeading>
        <button className="btn btn-primary" onClick={() => setCreating(true)}>
          + Nouveau groupe
        </button>
      </div>

      <div className="card p-0 overflow-hidden">
        {groups.isPending ? (
          <div className="loading-state p-17">
            <div className="spinner" />
          </div>
        ) : groups.isError ? (
          <p className="text-danger-ink p-10.5">{groups.error.message}</p>
        ) : roots.length === 0 ? (
          <p className="text-soft text-sm p-10.5">Aucun groupe. Créez-en un pour commencer.</p>
        ) : (
          roots.map((node) => (
            <GroupRow
              key={node.id}
              node={node}
              indent={0}
              onMembers={setMembersOf}
              onSubgroup={setParent}
              onDelete={setToDelete}
            />
          ))
        )}
      </div>

      {creating && (
        <NameModal
          title="Nouveau groupe"
          label="Nom du groupe"
          placeholder="ex : equipe-frontend"
          pending={create.isPending}
          onClose={() => setCreating(false)}
          onSubmit={(name) => create.mutate(name)}
        />
      )}
      {parent && (
        <NameModal
          title="Nouveau sous-groupe"
          subtitle={`Sous-groupe de : ${parent.name}`}
          label="Nom du sous-groupe"
          placeholder="ex : equipe-backend"
          pending={createSub.isPending}
          onClose={() => setParent(null)}
          onSubmit={(name) => createSub.mutate({ id: parent.id, name })}
        />
      )}
      {membersOf && <MembersModal group={membersOf} onClose={() => setMembersOf(null)} />}
      <ConfirmDialog
        open={toDelete !== null}
        onOpenChange={(open) => !open && setToDelete(null)}
        title={`Supprimer le groupe « ${toDelete?.name ?? ''} » ?`}
        description="Cette action est irréversible."
        confirmLabel="Supprimer"
        onConfirm={() => toDelete && remove.mutate(toDelete.id)}
      />
    </>
  );
}
