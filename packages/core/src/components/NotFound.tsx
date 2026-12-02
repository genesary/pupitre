import { MessagePage, type MessagePageProps } from './MessagePage';

// Same look as the "Accès refusé" block (the Astro frontend had no 404 page).
export function NotFound(props: Partial<MessagePageProps>) {
  return <MessagePage icon="🔍" title="Page introuvable" text="Cette page n'existe pas ou a été déplacée." {...props} />;
}
