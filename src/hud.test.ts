import { describe, expect, it } from 'vitest'
import { displayWidth, formatForHud, wrapText } from './hud'

describe('HUD formatting', () => {
  it('counts wide characters as two columns', () => {
    expect(displayWidth('abc')).toBe(3)
    expect(displayWidth('表示A')).toBe(5)
  })

  it('wraps without dropping characters', () => {
    const source = 'ローカルで安全に動作する表示サンプルです'
    const lines = wrapText(source, 12)
    expect(lines.every((line) => displayWidth(line) <= 12)).toBe(true)
    expect(lines.join('')).toBe(source)
  })

  it('keeps line count bounded', () => {
    const value = formatForHud('A'.repeat(300), { columns: 20, rows: 3 })
    expect(value.split('\n')).toHaveLength(3)
    expect(value.endsWith('…')).toBe(true)
  })
})
