import { useEffect, useRef, useSyncExternalStore } from 'react';

import { cn } from '../lib/utils';
import { SafeHtml, type SanitizedHtml } from './safe-html';

// Sanitised lesson HTML plus the two enhancements of the Astro lesson page:
// « Copier » buttons on code blocks and mermaid diagrams that follow the theme.
// Both build DOM nodes with text only.

function addCopyButtons(root: HTMLElement, copiedIcon: string) {
  root.querySelectorAll('pre').forEach((pre) => {
    if (pre.parentElement?.classList.contains('code-wrapper')) return;
    const wrapper = document.createElement('div');
    wrapper.className = 'code-wrapper';
    wrapper.dataset.slot = 'markdown-code';
    pre.parentNode?.insertBefore(wrapper, pre);
    wrapper.appendChild(pre);
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'copy-btn';
    button.dataset.slot = 'markdown-copy';
    button.textContent = 'Copier';
    button.addEventListener('click', () => {
      const text = pre.querySelector('code')?.textContent ?? pre.textContent ?? '';
      void navigator.clipboard.writeText(text).then(() => {
        button.textContent = `${copiedIcon} Copié`;
        button.classList.add('copied');
        setTimeout(() => {
          button.textContent = 'Copier';
          button.classList.remove('copied');
        }, 2000);
      });
    });
    wrapper.appendChild(button);
  });
}

async function renderMermaid(root: HTMLElement, dark: boolean) {
  const nodes = [...root.querySelectorAll<HTMLElement>('.mermaid')];
  if (nodes.length === 0) return;
  for (const node of nodes) {
    node.dataset.src ??= node.textContent ?? '';
    node.removeAttribute('data-processed');
    node.textContent = node.dataset.src;
  }
  const { default: mermaid } = await import('mermaid');
  mermaid.initialize({ startOnLoad: false, theme: dark ? 'dark' : 'default', securityLevel: 'strict' });
  await mermaid.run({ nodes, suppressErrors: true });
}

// The dark class of <html>, set by the app's theme: the diagrams follow it.
function subscribeToDarkClass(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  return () => observer.disconnect();
}

function useDarkClass() {
  return useSyncExternalStore(subscribeToDarkClass, () => document.documentElement.classList.contains('dark'));
}

type MarkdownContentProps = {
  html: SanitizedHtml;
  /** Shown before « Copié » once a code block is copied. */
  copiedIcon: string;
  className?: string;
};

export function MarkdownContent({ html, copiedIcon, className }: MarkdownContentProps) {
  const ref = useRef<HTMLDivElement>(null);
  const dark = useDarkClass();

  useEffect(() => {
    if (ref.current) addCopyButtons(ref.current, copiedIcon);
  }, [html, copiedIcon]);

  useEffect(() => {
    if (ref.current) renderMermaid(ref.current, dark).catch((error) => console.warn('Mermaid:', error));
  }, [html, dark]);

  return (
    <div ref={ref} data-slot="markdown-content">
      <SafeHtml html={html} className={cn('prose', className)} />
    </div>
  );
}
