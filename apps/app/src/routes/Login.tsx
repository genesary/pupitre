import { useMutation, useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router';

import { getPublicSettings, oidcAuthorize } from '@pupitre/core/lib/api';
import { rememberFlow } from '@/lib/oidc-flow';
import { landingPath } from '@pupitre/core/lib/auth-paths';
import { SiteNavigate } from '@pupitre/core/components/SiteLink';
import { useSession } from '@pupitre/core/lib/session';
import { safeExternalUrl, safeRedirect } from '@pupitre/core/lib/security';
import { branding } from '@pupitre/core/lib/branding';

// /login, with the card of pupitre's pages/login.astro. Keycloak
// is the only sign-in method: the e-mail, LDAP and registration parts are gone.

function SsoIcon() {
  return (
    <svg className="size-9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 8v4l3 3" />
    </svg>
  );
}

export function Login() {
  const session = useSession();
  const [params] = useSearchParams();
  const redirect = safeRedirect(params.get('redirect'), '');

  const settings = useQuery({ queryKey: ['settings', 'public'], queryFn: getPublicSettings });

  const signIn = useMutation({
    mutationFn: async () => {
      const { url, state } = await oidcAuthorize();
      const target = safeExternalUrl(url);
      if (!target) throw new Error("L'adresse de connexion renvoyée par le serveur est invalide.");
      return { target, state };
    },
    onSuccess: ({ target, state }) => {
      rememberFlow(state, redirect || null);
      window.location.assign(target);
    },
  });

  if (session) {
    return <SiteNavigate to={redirect || landingPath(session.user)} />;
  }

  const oidcEnabled = settings.data?.oidc_enabled === 'true';
  const error = signIn.error ?? settings.error;

  return (
    <div className="min-h-screen bg-surface-inset flex items-start justify-center px-8.5 pt-21.25 pb-21.25 sm:items-center sm:pt-0">
      <div className="w-full max-w-auth bg-surface-card border border-line rounded-lg px-10.5 pt-15 pb-12.75 flex flex-col gap-9 shadow-(--shadow-float) sm:px-19 sm:pt-19 sm:pb-17">
        <div className="flex items-center justify-center gap-6.5">
          <img src={branding().mascotSrc} alt={branding().name} className="w-29.75 h-29.75 object-contain sm:w-25.5 sm:h-25.5" />
          <span className="brand-font text-(length:--text-display) font-bold text-ink leading-none sm:text-(length:--text-display)">pupitre</span>
        </div>

        {error && (
          <div className="bg-danger-soft border-thin border-danger rounded-lg px-7.5 py-5.25 text-(length:--text-body) text-danger" role="alert">
            {error.message}
          </div>
        )}

        {settings.isPending ? (
          <div className="loading-state !py-8.5">
            <div className="spinner" />
          </div>
        ) : oidcEnabled ? (
          <div className="flex flex-col gap-6.5">
            <button
              type="button"
              className="sso-btn"
              disabled={signIn.isPending}
              onClick={() => signIn.mutate()}
            >
              {signIn.isPending ? <span className="spinner" /> : <SsoIcon />}
              <span>Se connecter avec Keycloak</span>
            </button>
          </div>
        ) : (
          settings.isSuccess && (
            <div className="bg-surface-inset border-thin border-line rounded-lg px-7.5 py-5.25 text-(length:--text-body) text-ink-muted">
              La connexion n'est pas configurée. Contactez un administrateur.
            </div>
          )
        )}
      </div>
    </div>
  );
}
