import { describe, expect, it } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { collectIconNames } from './generate-icons.js'

const manifestPath = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
  'src',
  'styles',
  'material-symbols-subset.json',
)

describe('material symbols subset', () => {
  it('covers every icon name rendered by src (fix: re-run node scripts/generate-icons.js)', () => {
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'))
    const covered = new Set(manifest.iconNames || [])
    const missing = [...collectIconNames().entries()]
      .filter(([name]) => !covered.has(name))
      .map(([name, where]) => `${name} (first used at ${where})`)
    expect(missing).toEqual([])
  })
})
