import type {Code, RootContent} from 'mdast'

const annotation = /^\s*(?:(?:\/\/|#)\s*|(?:\{\s*)?\/\*\s*|<!--\s*)(highlight-(?:next-line|start|end)|<?&(?:new|del|chg|att)>?)\s*(?:\*\/\s*\}?|-->)?\s*$/

export function exportCode({lang, meta, value}: Code): RootContent[] {
  const output: RootContent[] = []
  const title = meta?.match(/\btitle=(["'])(.*?)\1/)?.[2]
  if (title) {
    output.push({type: 'paragraph', children: [{type: 'inlineCode', value: title}]})
  }
  if (lang === 'mermaid') {
    return [...output, {type: 'code', lang, value}]
  }

  const lines: {text: string, operation?: string}[] = []
  const highlights: number[] = []
  const active = new Set<string>()
  let next: string | undefined
  for (const text of value.split('\n')) {
    const marker = text.match(annotation)?.[1]
    if (marker) {
      if (marker === 'highlight-start' || marker.endsWith('>')) {
        active.add(marker === 'highlight-start' ? '&att' : marker.slice(0, -1))
      } else if (marker === 'highlight-end' || marker.startsWith('<')) {
        active.delete(marker === 'highlight-end' ? '&att' : marker.slice(1))
      } else {
        next = marker === 'highlight-next-line' ? '&att' : marker
      }
      continue
    }

    const marks = new Set([...active, next])
    const operation = marks.has('&del') ? '-' : marks.has('&new') ? '+' : undefined
    if (marks.has('&att') || marks.has('&chg')) {
      highlights.push(lines.length + 1)
    }
    lines.push({text, operation})
    next = undefined
  }

  const range = meta?.replace(/\btitle=(["'])(.*?)\1/g, '')?.match(/\{([\d,-]+)\}/)?.[1]
  const highlightedLines = range ?? highlights.join(', ')
  if (highlightedLines) {
    output.push({type: 'paragraph', children: [{type: 'text', value: `Highlighted lines in the following example: ${highlightedLines}.`}]})
  }

  const diff = lines.some(line => line.operation)
  const code = lines.map(({text, operation}) => diff ? `${operation ?? ' '}${text}` : text).join('\n')
  return [...output, {type: 'code', lang: diff ? 'diff' : lang ?? 'text', value: code}]
}
