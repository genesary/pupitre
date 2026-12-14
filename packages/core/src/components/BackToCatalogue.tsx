import { SiteLink } from './SiteLink';

/** The way out of the « Accès refusé » and « Page introuvable » pages. */
export function BackToCatalogue() {
  return (
    <SiteLink to="/courses" data-slot="message-page-link" className="btn btn-primary">
      Retour au catalogue
    </SiteLink>
  );
}
