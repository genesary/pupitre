import { useEffect, useRef, useSyncExternalStore } from 'react';

import { cn } from '../lib/utils';
import { SafeHtml, type SanitizedHtml } from './safe-html';

// Sanitised lesson HTML plus the two enhancements of the Astro lesson page:
// « Copier » buttons on code blocks and mermaid diagrams painted with the theme's tokens.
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
        const icon = document.createElement('span');
        icon.setAttribute('aria-hidden', 'true');
        icon.textContent = copiedIcon;
        button.replaceChildren(icon, ' Copié');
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

/** A token of the theme as #rrggbb, the only form mermaid derives its other colours from. */
function tokenColor(probe: HTMLElement, pixel: CanvasRenderingContext2D, token: string) {
  probe.style.color = `var(${token})`;
  pixel.clearRect(0, 0, 1, 1);
  pixel.fillStyle = getComputedStyle(probe).color;
  pixel.fillRect(0, 0, 1, 1);
  const [r = 0, g = 0, b = 0] = pixel.getImageData(0, 0, 1, 1).data;
  return `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

/** The diagram colours, read from the tokens: a theme or dark mode repaints the diagrams too. */
function themeVariables(root: HTMLElement, dark: boolean) {
  const probe = root.appendChild(document.createElement('span'));
  const pixel = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
  const color = (token: string) => tokenColor(probe, pixel, token);
  const variables = {
    darkMode: dark,
    fontFamily: getComputedStyle(root).fontFamily,
    background: color('--color-surface-card'),
    mainBkg: color('--color-surface-inset'),
    primaryColor: color('--color-surface-inset'),
    primaryTextColor: color('--color-ink'),
    primaryBorderColor: color('--color-info'),
    secondaryColor: color('--color-surface-raised'),
    tertiaryColor: color('--color-surface-page'),
    lineColor: color('--color-ink-muted'),
    textColor: color('--color-ink'),
  };
  probe.remove();
  return variables;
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
  mermaid.initialize({ startOnLoad: false, theme: 'base', themeVariables: themeVariables(root, dark), securityLevel: 'strict' });
  await mermaid.run({ nodes, suppressErrors: true });
}

// The dark class and the data-theme of <html>, set by the app: the diagrams follow them.
function subscribeToTheme(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme'] });
  return () => observer.disconnect();
}

function useTheme() {
  return useSyncExternalStore(subscribeToTheme, () => {
    const root = document.documentElement;
    return `${root.classList.contains('dark') ? 'dark' : 'light'} ${root.dataset.theme ?? ''}`;
  });
}

type MarkdownContentProps = {
  html: SanitizedHtml;
  /** Shown before « Copié » once a code block is copied. */
  copiedIcon: string;
  className?: string;
};

export function MarkdownContent({ html, copiedIcon, className }: MarkdownContentProps) {
  const ref = useRef<HTMLDivElement>(null);
  const theme = useTheme();

  useEffect(() => {
    if (ref.current) addCopyButtons(ref.current, copiedIcon);
  }, [html, copiedIcon]);

  useEffect(() => {
    if (ref.current) {
      renderMermaid(ref.current, theme.startsWith('dark')).catch((error) => console.warn('Mermaid:', error));
    }
  }, [html, theme]);

  return (
    <div ref={ref} data-slot="markdown-content">
      <SafeHtml html={html} className={cn('prose', className)} />
    </div>
  );
}
