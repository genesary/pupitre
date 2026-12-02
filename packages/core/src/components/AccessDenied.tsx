import { MessagePage, type MessagePageProps } from './MessagePage';
import { brandIcon } from '@pupitre/ui/lib/branding';

// The "Accès refusé" block of the pupitre admin pages.
export function AccessDenied(props: Partial<MessagePageProps>) {
  return (
    <MessagePage
      icon={brandIcon('page.access-denied')}
      title="Accès refusé"
      text="Vous n'avez pas les droits nécessaires pour accéder à cette page."
      {...props}
    />
  );
}
