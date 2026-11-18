// Test helper: read a stylesheet entry file and inline its `@import` graph.
//
// Stylesheets are authored as barrels that `@import` partials (to keep every
// file within the 80-line budget). Design-contract tests still need the whole
// cascade as text, so this resolves the imports recursively in order — the same
// order Vite/browser inlines them. Assertions stay byte-for-byte what they were.
import { readFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'

export async function readStylesheet(filePath) {
  const text = await readFile(filePath, 'utf8')
  const imports = [...text.matchAll(/@import\s+['"]([^'"]+)['"]/g)].map((match) => match[1])
  if (imports.length === 0) return text

  const parts = []
  for (const rel of imports) {
    parts.push(await readStylesheet(resolve(dirname(filePath), rel)))
  }
  return parts.join('\n')
}
