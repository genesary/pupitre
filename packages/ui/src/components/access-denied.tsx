import { MessagePage, type MessagePageProps } from './message-page';

// The "Accès refusé" block of the pupitre admin pages.
export function AccessDenied(props: Omit<MessagePageProps, 'title' | 'text'>) {
  return (
    <MessagePage title="Accès refusé" text="Vous n'avez pas les droits nécessaires pour accéder à cette page." {...props} />
  );
}
