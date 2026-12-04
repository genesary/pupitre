import { useSearchParams } from 'react-router';

import { UserAvatar } from '@pupitre/ui/components/user-avatar';

import { NAV_AVATAR_CLASS } from '../lib/avatar';
import { MOCK_ACCOUNTS } from './data';

// Stand-in for the Keycloak sign-in page, mounted only by `pnpm dev:mock`. It
// returns to /auth/callback exactly like Keycloak would, so the real callback
// code (state check included) is exercised. Styled like the login card.

function callbackUrl(params: Record<string, string>) {
  return `/auth/callback?${new URLSearchParams(params).toString()}`;
}

export function MockKeycloakPage() {
  const [params] = useSearchParams();
  const state = params.get('state') ?? '';

  return (
    <div className="min-h-screen bg-surface-inset flex items-start justify-center px-8.5 pt-21.25 pb-21.25 sm:items-center sm:pt-0">
      <div className="w-full max-w-auth bg-surface-card border border-line rounded-lg px-10.5 pt-15 pb-12.75 flex flex-col gap-9 shadow-(--shadow-float) sm:px-19 sm:pt-19 sm:pb-17">
        <div className="text-center">
          <h2>🧪 Keycloak simulé</h2>
          <p className="text-ink-muted text-(length:--text-body) mt-2">
            Mode mock : choisissez le compte avec lequel vous connecter.
          </p>
        </div>
        {!state && (
          <div className="bg-danger-soft border-thin border-danger rounded-lg px-7.5 py-5.25 text-(length:--text-body) text-danger">
            Paramètre « state » manquant : repartez de la page de connexion.
          </div>
        )}
        <div className="flex flex-col gap-6.5">
          {MOCK_ACCOUNTS.map(({ user, description }) => (
            <button
              key={user.id}
              type="button"
              className="sso-btn !justify-start text-left"
              disabled={!state}
              onClick={() => window.location.assign(callbackUrl({ code: user.id, state }))}
            >
              <UserAvatar username={user.username} avatarUrl={user.avatarUrl} className={NAV_AVATAR_CLASS} />
              <span className="flex-1 min-w-0">
                <span className="block font-semibold truncate">{user.username}</span>
                <span className="block text-(length:--text-body) text-ink-muted truncate">{description}</span>
              </span>
            </button>
          ))}
        </div>
        <div className="divider !my-0" />
        <button
          type="button"
          className="btn btn-ghost w-full"
          onClick={() => window.location.assign(callbackUrl({ error: 'access_denied' }))}
        >
          Annuler la connexion
        </button>
      </div>
    </div>
  );
}
