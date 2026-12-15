#!/usr/bin/env node
//
// PostToolUse hook (also usable by hand: `node .claude/hooks/check-styleguide.mjs <files>`).
// Checks the edited file against the rules of docs/styleguide that Biome cannot:
//   - CSS Modules: every class is camelCase and starts with the component name
//     (Foo.module.css -> .fooLabel), and the 480px media query is the last block.
//   - Components: named exports only, no inline style={{ }}, no `any`.
// Exit 2 reports the problems back to Claude (the edit already happened).

import { existsSync, readFileSync } from 'node:fs';
import { basename } from 'node:path';

const readStdinPath = () => {
  try {
    return JSON.parse(readFileSync(0, 'utf8')).tool_input?.file_path ?? '';
  } catch {
    return '';
  }
};

const files =
  process.argv.length > 2 ? process.argv.slice(2) : [readStdinPath()];
const problems = [];

const lineOf = (text, index) => text.slice(0, index).split('\n').length;

const checkCssModule = (file, css) => {
  const component = basename(file).replace(/\.module\.css$/, '');
  const prefix = component.charAt(0).toLowerCase() + component.slice(1);
  const stripped = css
    .replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '))
    .replace(/:global\([^)]*\)/g, (m) => ' '.repeat(m.length));

  const seen = new Set();
  for (const match of stripped.matchAll(/\.([A-Za-z_][\w-]*)/g)) {
    const name = match[1];
    if (seen.has(name)) continue;
    seen.add(name);
    if (!name.startsWith(prefix) || /[-_]/.test(name)) {
      problems.push(
        `${file}:${lineOf(stripped, match.index)} class ".${name}" must be camelCase and start with "${prefix}" (component name + name of the part, e.g. ".${prefix}Label")`,
      );
    }
  }

  const lastMedia = stripped.lastIndexOf('@media');
  const lastBase = stripped.search(/\n\.[\w]+[^@{]*\{[^}]*\}\s*$/);
  if (lastMedia !== -1 && lastBase > lastMedia) {
    problems.push(
      `${file}: the @media block must be at the bottom (base -> variants -> dark mode -> elements -> @supports -> @media)`,
    );
  }
};

const checkComponent = (file, source) => {
  if (/export\s+default\b/.test(source)) {
    problems.push(`${file}: no default exports, use a named export`);
  }
  for (const m of source.matchAll(/style=\{\{/g)) {
    problems.push(
      `${file}:${lineOf(source, m.index)} no inline style={{ }}, use a CSS Module class or Chakra props`,
    );
  }
  for (const m of source.matchAll(/:\s*any\b|<any>|as any\b/g)) {
    problems.push(`${file}:${lineOf(source, m.index)} no "any"`);
  }
};

for (const file of files) {
  if (!file || !existsSync(file)) continue;
  const source = readFileSync(file, 'utf8');
  if (file.endsWith('.module.css')) checkCssModule(file, source);
  else if (/\/src\/.*\.tsx$/.test(file) && !file.includes('/components/ui/')) {
    checkComponent(file, source);
  }
}

if (problems.length > 0) {
  console.error(
    `Styleguide (docs/styleguide) problems:\n${problems.join('\n')}`,
  );
  process.exit(2);
}
