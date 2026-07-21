export interface HudBounds {
  columns: number
  rows: number
}

const DEFAULT_BOUNDS: HudBounds = { columns: 36, rows: 6 }

function isWide(character: string): boolean {
  const code = character.codePointAt(0) ?? 0
  return (
    (code >= 0x1100 && code <= 0x115f)
    || (code >= 0x2e80 && code <= 0xa4cf)
    || (code >= 0xac00 && code <= 0xd7a3)
    || (code >= 0xf900 && code <= 0xfaff)
    || (code >= 0xff01 && code <= 0xff60)
    || (code >= 0xffe0 && code <= 0xffe6)
  )
}

export function displayWidth(value: string): number {
  return Array.from(value).reduce((width, character) => width + (isWide(character) ? 2 : 1), 0)
}

export function wrapText(value: string, columns: number): string[] {
  if (!Number.isInteger(columns) || columns < 2) throw new Error('columns must be an integer of at least 2')
  const lines: string[] = []
  let line = ''
  let width = 0

  for (const character of Array.from(value.replace(/\r/g, ''))) {
    if (character === '\n') {
      lines.push(line)
      line = ''
      width = 0
      continue
    }
    const nextWidth = isWide(character) ? 2 : 1
    if (line && width + nextWidth > columns) {
      lines.push(line)
      line = ''
      width = 0
    }
    line += character
    width += nextWidth
  }
  if (line || lines.length === 0) lines.push(line)
  return lines
}

export function formatForHud(value: string, bounds: HudBounds = DEFAULT_BOUNDS): string {
  const normalized = value.trim().replace(/[ \t]+/g, ' ')
  const lines = wrapText(normalized, bounds.columns)
  if (lines.length <= bounds.rows) return lines.join('\n')
  const visible = lines.slice(0, bounds.rows)
  const lastIndex = visible.length - 1
  while (displayWidth((visible[lastIndex] ?? '') + '…') > bounds.columns && visible[lastIndex]) {
    visible[lastIndex] = Array.from(visible[lastIndex] ?? '').slice(0, -1).join('')
  }
  visible[lastIndex] = `${visible[lastIndex] ?? ''}…`
  return visible.join('\n')
}
