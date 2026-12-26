import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const css = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '../tokens.css'), 'utf8')

const token = (name) => {
  const match = css.match(new RegExp(`${name}:\\s*([^;]+);`))
  if (!match) throw new Error(`missing ${name}`)
  return match[1].trim().toLowerCase()
}

describe('court side tokens', () => {
  it('keeps the two sides distinct from each other and from the primary colour', () => {
    const sideA = token('--color-side-a')
    const sideB = token('--color-side-b')
    const primary = token('--color-primary')

    expect(sideA).not.toBe(sideB)
    expect(sideA).not.toBe(primary)
    expect(sideB).not.toBe(primary)
  })
})
