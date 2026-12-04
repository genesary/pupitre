/** HTML that went through the sanitizer of @pupitre/core (lib/security.ts): the only HTML <SafeHtml> takes. */
export type SanitizedHtml = string & { readonly __sanitized: unique symbol };

type SafeHtmlProps = {
  html: SanitizedHtml;
  className?: string;
  /** Element to render; `span` for inline text inside buttons or paragraphs. */
  as?: 'div' | 'span' | 'p';
};

/**
 * The only component allowed to render raw HTML. It takes sanitized HTML only: the type
 * comes from the sanitizer, so a caller cannot pass a plain string.
 */
export function SafeHtml({ html, className, as: Tag = 'div' }: SafeHtmlProps) {
  return <Tag data-slot="safe-html" className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}
