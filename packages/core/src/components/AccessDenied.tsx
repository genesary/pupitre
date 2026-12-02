import { MessagePage, type MessagePageProps } from './MessagePage';

// The "Accès refusé" block of the pupitre admin pages.
export function AccessDenied(props: Partial<MessagePageProps>) {
  return (
    <MessagePage
      icon="🔒"
      title="Accès refusé"
      text="Vous n'avez pas les droits nécessaires pour accéder à cette page."
      {...props}
    />
  );
}
