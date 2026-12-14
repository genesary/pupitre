import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { toast } from 'sonner';

import { adminSettings, listPaths, updateSettings, type PlatformSetting } from '@pupitre/core/lib/api';
import {
  changedValues,
  SECRET_MASK,
  SETTING_SECTIONS,
  settingWarnings,
  toValues,
  type SettingField,
  type SettingSection,
  type SettingValues,
} from '@/lib/settings';
import { BrandIcon } from '@pupitre/core/components/BrandIcon';
import { PageHeading } from '@pupitre/core/components/PageHeading';
import { AdminPageIcon } from '@/components/admin/AdminPageIcon';

// /admin/settings, markup of pupitre's
// admin/settings/index.astro. Each section saves only its changed keys; the
// Astro page sent every key back, masked secrets included.

type Settings = { settings: PlatformSetting[] };

function useSaveSettings() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateSettings,
    onSuccess: (data) => {
      queryClient.setQueryData<Settings>(['admin', 'settings'], data);
      // The public settings drive the sign-in page.
      void queryClient.invalidateQueries({ queryKey: ['settings', 'public'] });
      toast.success('Paramètres enregistrés');
    },
    onError: (error) => toast.error(error.message || 'Erreur'),
  });
}

function SecretInput({ field, value, onChange }: { field: SettingField; value: string; onChange: (value: string) => void }) {
  const [editing, setEditing] = useState(value !== SECRET_MASK);
  if (!editing) {
    return (
      <div className="flex gap-compact items-center">
        <input className="input flex-1" id={`f-${field.key}`} type="password" value={SECRET_MASK} disabled readOnly />
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => {
            onChange('');
            setEditing(true);
          }}
        >
          Modifier
        </button>
      </div>
    );
  }
  return (
    <input
      className="input"
      id={`f-${field.key}`}
      type="password"
      autoComplete="new-password"
      placeholder="Nouvelle valeur"
      value={value === SECRET_MASK ? '' : value}
      onChange={(event) => onChange(event.target.value)}
    />
  );
}

function PathSelect({ field, value, onChange }: { field: SettingField; value: string; onChange: (value: string) => void }) {
  const paths = useQuery({ queryKey: ['paths'], queryFn: listPaths });
  const list = paths.data?.paths ?? [];
  return (
    <select className="input" id={`f-${field.key}`} value={value} disabled={paths.isPending} onChange={(event) => onChange(event.target.value)}>
      <option value="">Aucun</option>
      {/* A saved slug no longer in the catalogue stays visible, so it can be cleared. */}
      {value && !paths.isPending && !list.some((path) => path.slug === value) && <option value={value}>{value}</option>}
      {list.map((path) => (
        <option key={path.slug} value={path.slug}>
          {path.title}
        </option>
      ))}
    </select>
  );
}

function FieldControl({ field, value, onChange }: { field: SettingField; value: string; onChange: (value: string) => void }) {
  if (field.kind === 'toggle') {
    const on = value === 'true';
    return (
      <div className="setting-row col-span-full">
        <div className="setting-label">
          <p id={`l-${field.key}`}>{field.label}</p>
          {field.help && <small>{field.help}</small>}
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={on}
          aria-labelledby={`l-${field.key}`}
          className={`toggle${on ? ' on' : ''}`}
          onClick={() => onChange(on ? 'false' : 'true')}
        >
          <span className="toggle-thumb" />
        </button>
      </div>
    );
  }
  return (
    <div>
      <label className="label" htmlFor={`f-${field.key}`}>
        {field.label}
      </label>
      {field.help && <small className="text-soft settings-help">{field.help}</small>}
      {field.kind === 'secret' ? (
        <SecretInput field={field} value={value} onChange={onChange} />
      ) : field.kind === 'path' ? (
        <PathSelect field={field} value={value} onChange={onChange} />
      ) : (
        <input
          className={`input${field.kind === 'number' ? ' w-42.5 text-center' : ''}`}
          id={`f-${field.key}`}
          type={field.kind === 'number' ? 'number' : 'text'}
          min={field.kind === 'number' ? 4 : undefined}
          max={field.kind === 'number' ? 128 : undefined}
          placeholder={field.placeholder}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      )}
    </div>
  );
}

/** A section with more fields than this shows them in two columns. */
const WIDE_SECTION_FIELDS = 4;
const isWide = (section: SettingSection) => section.fields.length > WIDE_SECTION_FIELDS;

/**
 * Splits the sections into two columns of about the same height, in their order: each goes to the
 * column with fewer fields so far (a folded section counts as one line). `order` keeps the original
 * order when the columns collapse into one.
 */
function splitInColumns(sections: SettingSection[]) {
  const columns: { section: SettingSection; order: number }[][] = [[], []];
  const weights = [0, 0];
  sections.forEach((section, order) => {
    const target = weights[0]! <= weights[1]! ? 0 : 1;
    columns[target]!.push({ section, order });
    weights[target]! += 1 + (section.folded ? 0 : isWide(section) ? Math.ceil(section.fields.length / 2) : section.fields.length);
  });
  return columns;
}

function SectionCard({ section, initial, className = '' }: { section: SettingSection; initial: SettingValues; className?: string }) {
  const [values, setValues] = useState(initial);
  // Bumped by a save that changes no server value (a secret stays masked),
  // to bring the fields back to their state on opening.
  const [revision, setRevision] = useState(0);
  const save = useSaveSettings();
  const changes = changedValues(section, initial, values);
  const dirty = Object.keys(changes).length > 0;

  const body = (
    <div className="flex flex-col gap-default">
      {/* A long section lays its fields out in two columns, so it is not much taller than the others. */}
      <div className={isWide(section) ? 'grid xl:grid-cols-2 gap-default items-end' : 'contents'}>
        {section.fields.map((field) => (
          <FieldControl
            key={`${field.key}-${revision}`}
            field={field}
            value={values[field.key] ?? ''}
            onChange={(value) => setValues((current) => ({ ...current, [field.key]: value }))}
          />
        ))}
      </div>
      {section.id === 'sso' && values.sso_local_login_enabled === 'false' && initial.oidc_enabled !== 'true' && (
        <div className="warn-box"><BrandIcon name="warning" /> La connexion locale est désactivée : vérifiez que la connexion OIDC est activée.</div>
      )}
      {section.id === 'oidc' && values.oidc_enabled === 'true' && !values.oidc_provider_url?.trim() && (
        <div className="warn-box"><BrandIcon name="warning" /> OIDC est activé mais aucune Provider URL n'est définie.</div>
      )}
      {section.id === 'oidc' && (
        <div className="info-box">Les groupes OIDC sont mappés aux rôles depuis la page Groupes.</div>
      )}
      <div className="flex justify-end">
        <button
          className="btn btn-primary"
          disabled={!dirty || save.isPending}
          onClick={() =>
            save.mutate(changes, {
              onSuccess: (data) => {
                setValues(toValues(data.settings));
                setRevision((current) => current + 1);
              },
            })
          }
        >
          {save.isPending ? 'Enregistrement…' : 'Enregistrer'}
        </button>
      </div>
    </div>
  );

  if (section.folded) {
    return (
      <details className={`card mb-10.5 ${className}`}>
        <summary className="cursor-pointer">
          <h2 className="inline">{section.icon && <><BrandIcon glyph={section.icon} /> </>}{section.title}</h2>
          <span className="text-soft text-sm ml-4.25">- {section.folded}</span>
        </summary>
        <div className="mt-default">{body}</div>
      </details>
    );
  }

  return (
    <div className={`card mb-10.5 ${className}`}>
      <h2 className={section.intro ? 'mb-1' : 'mb-default'}>{section.icon && <><BrandIcon glyph={section.icon} /> </>}{section.title}</h2>
      {section.intro && <p className="text-soft text-sm mb-default">{section.intro}</p>}
      {body}
    </div>
  );
}

export function Settings() {
  const settings = useQuery({ queryKey: ['admin', 'settings'], queryFn: adminSettings });
  const fix = useSaveSettings();
  const values = toValues(settings.data?.settings ?? []);
  const warnings = settingWarnings(values);

  return (
    <>
      <div className="admin-page-header">
        <PageHeading icon={<AdminPageIcon to="/admin/settings" />} title="Paramètres" titleClassName="text-2xl">
          <p className="text-soft text-sm mt-2">Configuration runtime - les changements prennent effet immédiatement.</p>
        </PageHeading>
      </div>

      {settings.isPending ? (
        <div className="loading-state !py-25.5 !px-0">
          <div className="spinner" />
          <span className="text-soft text-sm">Chargement…</span>
        </div>
      ) : settings.isError ? (
        <p className="text-danger-ink p-12.75">{settings.error.message}</p>
      ) : (
        <div>
          {warnings.length > 0 && (
            <div className="warn-box mb-10.5" role="alert">
              <p className="font-semibold mb-compact"><BrandIcon name="warning" /> Réglages à corriger pour une connexion par Keycloak uniquement :</p>
              <ul className="flex flex-col gap-compact">
                {warnings.map((warning) => (
                  <li key={warning.key} className="flex items-center justify-between gap-6.5">
                    <span>{warning.message}</span>
                    <button
                      className="btn btn-secondary btn-sm shrink-0"
                      disabled={fix.isPending}
                      onClick={() => fix.mutate({ [warning.key]: warning.fix })}
                    >
                      Corriger
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {/* Remounted when its own server values change: saving one section keeps what is being typed in the others. */}
          {/* Two columns of about the same height on a wide screen; one column, in order, below. */}
          {/* The last card of each column takes the few pixels left, so both columns end on one line. */}
          <div className="grid xl:grid-cols-2 gap-x-10.5">
            {splitInColumns(SETTING_SECTIONS).map((column, index) => (
              <div key={index} className="contents xl:flex xl:flex-col">
                {column.map(({ section, order }, i) => (
                  <div
                    key={`${section.id}-${JSON.stringify(section.fields.map((field) => values[field.key]))}`}
                    style={{ order }}
                    className={i === column.length - 1 ? 'xl:flex xl:flex-col xl:flex-1' : undefined}
                  >
                    <SectionCard section={section} initial={values} className={i === column.length - 1 ? 'xl:flex-1' : ''} />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
