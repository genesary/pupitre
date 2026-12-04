// Literal style values stay in the Tailwind theme (docs/adr/0001-ui-theming-v1.md): colours, font
// sizes, font families and weights, radii, spacing, shadows, and icons in the icon table. Counts the literal values of each
// frontend file and fails when a file holds more than scripts/theme-baseline.json allows. The
// baseline only shrinks: `--update` rewrites it, and a review refuses any rise.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const baselinePath = join(root, 'scripts', 'theme-baseline.json');

// Where literal values belong: the theme, the theme files and the icon table.
const allowed = [
  /^packages\/ui\/src\/styles\/pupitre\/tokens\.css$/,
  /^packages\/ui\/src\/styles\/themes\//,
  /^packages\/core\/src\/lib\/icons\.ts$/,
];
// Not frontend styling: tests, mock data, generated files.
const skipped = [/\.test\.tsx?$/, /\/test\//, /\/mocks\//, /\.d\.ts$/];

const length = String.raw`-?\d*\.?\d+(?:px|rem)`;
// Checked in every file.
const anywhere = [
  // Colours: hex, colour functions, default Tailwind colours (class names or CSS @apply).
  /(?<![\w&#])#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![\w-])/g,
  /(?<![A-Za-z-])(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch)\(/g,
  /\b(?:bg|text|border|ring|fill|stroke|from|to|via|outline|divide|shadow|accent|caret|decoration)-(?:white|black|(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d{2,3})\b/g,
  // Arbitrary Tailwind lengths: text-[.8rem], rounded-[10px], px-[18px], shadow-[0_2px_8px…].
  new RegExp(String.raw`(?<![\w-])text-\[${length}\]`, 'g'),
  new RegExp(String.raw`(?<![\w-])rounded(?:-[a-z]{1,2})?-\[${length}\]`, 'g'),
  new RegExp(
    String.raw`(?<![\w-])-?(?:p[xytblrse]?|m[xytblrse]?|gap(?:-[xy])?|space-[xy]|w|h|min-[wh]|max-[wh]|size|top|left|right|bottom|inset(?:-[xy])?|basis|translate-[xy])-\[${length}\]`,
    'g',
  ),
  /(?<![\w-])shadow-\[[^\]]*\d+px[^\]]*\]/g,
  // Tailwind's shadow-sm, shadow-lg…: their value is copied at build time, where a theme cannot reach
  // it. Use shadow-(--shadow-sm). Not an object key or a property (`shadow:`, `.shadow`).
  /(?<![\w.-])shadow(?:-(?:2xs|xs|sm|md|lg|xl|2xl))?(?![\w\-[(/:])/g,
  // The display size of an icon: <svg width="18">. Use a class (size-4.5).
  /<svg\b[^>]*\s(?:width|height)=["'{][\d.]+(?:px)?["'}]/g,
  // A length passed to a component in pixels: offset={24}.
  /\s(?:offset|gap|padding|margin)=\{\d+\}/g,
  // An icon or emoji: brandIcon('check') (packages/core/src/lib/icons.ts), or var(--icon-check) in CSS.
  /[ℹ←-⇿⌀-⏿─-╿■-➿⠀-⣿⬀-⯿\u{1F000}-\u{1FAFF}]/gu,
];
// Checked in CSS files only: named colours and literal values of the themed properties.
const inCss = [
  /(?<![-\w.])(?:white|black)(?![-\w])/g,
  new RegExp(String.raw`^\s*font-size\s*:[^;]*?${length}`, 'gm'),
  new RegExp(String.raw`^\s*border(?:-(?:top|bottom)-(?:left|right))?-radius\s*:[^;]*?${length}`, 'gm'),
  /^\s*box-shadow\s*:(?![^;]*var\(--(?:elevation|ring|shadow))[^;]*\d+px/gm,
  /^\s*font-family\s*:(?!\s*(?:var\(|inherit))[^;]+/gm,
  /^\s*font-weight\s*:\s*\d+/gm,
  new RegExp(
    String.raw`^\s*(?:padding|margin|gap|row-gap|column-gap|(?:min-|max-)?(?:width|height)|top|left|right|bottom|inset)(?:-[a-z-]+)?\s*:[^;]*?(?<![\w.])(?!-?0(?:px|rem))${length}`,
    'gm',
  ),
];

function walk(dir, files = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === 'dist') continue;
    const path = join(dir, entry.name);
    if (entry.isDirectory()) walk(path, files);
    else if (/\.(css|tsx?)$/.test(entry.name)) files.push(path);
  }
  return files;
}

function stripComments(source, isCss) {
  const blocks = source.replace(/\/\*[\s\S]*?\*\//g, '');
  return isCss ? blocks : blocks.replace(/(^|[^:'"`\\])\/\/.*$/gm, '$1');
}

function count(file) {
  const isCss = file.endsWith('.css');
  const source = stripComments(readFileSync(join(root, file), 'utf8'), isCss);
  return [...anywhere, ...(isCss ? inCss : [])].reduce((total, re) => total + (source.match(re) ?? []).length, 0);
}

const sources = ['apps/app/src', 'apps/admin/src', 'packages/core/src', 'packages/ui/src']
  .flatMap((dir) => walk(join(root, dir)))
  .map((path) => relative(root, path).split(sep).join('/'))
  .filter((file) => !allowed.some((re) => re.test(file)) && !skipped.some((re) => re.test(file)))
  .sort();

const counts = Object.fromEntries(sources.map((file) => [file, count(file)]).filter(([, n]) => n > 0));

if (process.argv.includes('--update')) {
  writeFileSync(baselinePath, `${JSON.stringify(counts, null, 2)}\n`);
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  console.log(`Theme baseline updated: ${total} literal values in ${Object.keys(counts).length} files.`);
  process.exit(0);
}

const baseline = JSON.parse(readFileSync(baselinePath, 'utf8'));
const risen = Object.entries(counts).filter(([file, n]) => n > (baseline[file] ?? 0));
const shrunk = Object.entries(baseline).filter(([file, n]) => (counts[file] ?? 0) < n);

if (risen.length > 0) {
  console.error('Literal style values added. Use a theme variable (packages/ui/src/styles/pupitre/tokens.css):');
  for (const [file, n] of risen) console.error(`  ${file}: ${n} (baseline ${baseline[file] ?? 0})`);
  process.exit(1);
}
if (shrunk.length > 0) {
  // Lower the baseline in the same change, so the values removed cannot come back.
  console.error('Fewer literal values than the baseline: run `pnpm lint:theme --update`.');
  for (const [file, n] of shrunk) console.error(`  ${file}: ${counts[file] ?? 0} (baseline ${n})`);
  process.exit(1);
}
