import { MessagePage, type MessagePageProps } from './message-page';

// Same look as the "Accès refusé" block (the Astro frontend had no 404 page).
export function NotFound(props: Omit<MessagePageProps, 'title' | 'text'>) {
  return <MessagePage title="Page introuvable" text="Cette page n'existe pas ou a été déplacée." {...props} />;
}
