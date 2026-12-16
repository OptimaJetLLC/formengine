import type {Expression} from 'estree'
import type {List, Paragraph, PhrasingContent, RootContent, TableCell, TableRow} from 'mdast'
import type {MdxJsxFlowElement, MdxJsxTextElement} from 'mdast-util-mdx-jsx'
import {toString} from 'mdast-util-to-string'
import {readFile} from 'node:fs/promises'
import {basename, join} from 'node:path'
import {visit} from 'unist-util-visit'
import {componentDocs} from '../../src/lib/component-docs.ts'

type Element = MdxJsxFlowElement | MdxJsxTextElement
type Attribute = string | Expression | undefined

export interface DocLink {
  label: string
  href: string
  description?: string
}

interface MdxContext {
  sourcePath: string
  siteDir: string
  imports: ReadonlyMap<string, string>
  docLinks: DocLink[]
  renderChildren: (nodes: RootContent[]) => Promise<RootContent[]>
  renderFragment: (path: string) => Promise<RootContent[]>
}

const componentBases: Readonly<Record<string, string>> = {
  MantineComponentsDocItem: componentDocs.mantine,
  MaterialUIComponentsDocItem: componentDocs.materialUi,
  RSuiteComponentsDocItem: componentDocs.rsuite,
  ComponentLink: componentDocs.rsuite,
}

function attribute(node: Element, name: string): Attribute {
  const attr = node.attributes.find(item => item.type === 'mdxJsxAttribute' && item.name === name)
  const value = attr?.value
  if (typeof value === 'string') {
    return value
  }
  const statement = value?.data?.estree?.body[0]
  return statement?.type === 'ExpressionStatement' ? statement.expression : undefined
}

function textAttribute(node: Element, name: string): string {
  const value = attribute(node, name)
  if (typeof value === 'string') {
    return value
  }
  return value?.type === 'Literal' ? String(value.value) : ''
}

function link(label: string, url: string): PhrasingContent {
  const children = [{type: 'text' as const, value: label}]
  return url ? {type: 'link', url, children} : children[0]
}

function docLink({label, href, description}: DocLink): Paragraph {
  const children = [link(label, href)]
  if (description) {
    children.push({type: 'text', value: ` — ${description}`})
  }
  return {type: 'paragraph', children}
}

function docLinkList(links: DocLink[]): List {
  return {
    type: 'list',
    ordered: false,
    children: links.map(item => ({type: 'listItem', children: [docLink(item)]})),
  }
}

function cardProperty(item: Attribute, name: string): string {
  if (typeof item !== 'object' || item.type !== 'ObjectExpression') {
    return ''
  }
  const property = item.properties.find(prop => prop.type === 'Property' &&
    ((prop.key.type === 'Identifier' && prop.key.name === name) || (prop.key.type === 'Literal' && prop.key.value === name)))
  return property?.type === 'Property' && property.value.type === 'Literal' ? String(property.value.value) : ''
}

function phrasing(nodes: RootContent[]): PhrasingContent[] {
  return nodes.flatMap(node => {
    if (node.type === 'paragraph') {
      return node.children
    }
    return [node as PhrasingContent]
  })
}

function tableCell(value: string): TableCell {
  return {type: 'tableCell', children: [{type: 'text', value}]}
}

async function exportTable(node: Element, context: MdxContext): Promise<RootContent> {
  const sourceRows: Element[] = []
  visit(node, 'mdxJsxFlowElement', element => {
    if (element.name === 'tr') {
      sourceRows.push(element)
    }
  })
  const rows: TableRow[] = []
  const spans = new Map<number, {remaining: number, cell: TableCell}>()
  for (const row of sourceRows) {
    const sourceCells: Element[] = []
    visit(row, ['mdxJsxFlowElement', 'mdxJsxTextElement'], element => {
      if ((element.type === 'mdxJsxFlowElement' || element.type === 'mdxJsxTextElement') &&
        (element.name === 'td' || element.name === 'th')) {
        sourceCells.push(element)
      }
    })
    const cells: TableCell[] = []
    let column = 0
    function appendSpanningCells() {
      for (let span = spans.get(column); span; span = spans.get(column)) {
        cells.push(span.cell)
        if (--span.remaining === 0) {
          spans.delete(column)
        }
        column++
      }
    }
    for (const cell of sourceCells) {
      appendSpanningCells()
      const content = phrasing(await context.renderChildren(cell.children))
      const value: TableCell = {type: 'tableCell', children: content}
      visit(value, 'text', text => {
        text.value = text.value.replace(/\s*\n\s*/g, ' ')
      })
      const rowSpan = Number(textAttribute(cell, 'rowSpan') || 1)
      const colSpan = Number(textAttribute(cell, 'colSpan') || 1)
      cells.push(value)
      if (rowSpan > 1) {
        spans.set(column, {remaining: rowSpan - 1, cell: value})
      }
      for (let offset = 1; offset < colSpan; offset++) {
        cells.push(tableCell(''))
      }
      column += colSpan
    }
    appendSpanningCells()
    rows.push({type: 'tableRow', children: cells})
  }
  return {type: 'table', children: rows}
}

async function exportChart(path: string): Promise<RootContent[]> {
  const spec = JSON.parse(await readFile(path, 'utf8')) as {
    title?: string
    data?: {values?: Record<string, unknown>[]}
  }
  const values = spec.data?.values
  if (!values?.length) {
    return [{type: 'code', lang: 'json', value: JSON.stringify(spec, null, 2)}]
  }
  const fields = [...new Set(values.flatMap(row => Object.keys(row)))]
  const rows = [fields, ...values.map(row => fields.map(field => String(row[field] ?? '')))]
  const table: RootContent = {
    type: 'table',
    children: rows.map(row => ({type: 'tableRow', children: row.map(tableCell)})),
  }
  return spec.title ? [{type: 'paragraph', children: [{type: 'text', value: spec.title}]}, table] : [table]
}

export async function renderMdx(node: Element, context: MdxContext): Promise<RootContent[]> {
  const name = node.name ?? ''
  const imported = context.imports.get(name)
  if (imported && /\.mdx?$/.test(imported)) {
    return context.renderFragment(imported)
  }

  const base = componentBases[name]
  if (base) {
    const pathname = textAttribute(node, 'link')
    const label = name === 'ComponentLink' ? `<${textAttribute(node, 'tag')}>` : textAttribute(node, 'caption')
    const content = link(label, pathname ? base + pathname : '')
    return node.type === 'mdxJsxTextElement' ? [content] : [{type: 'paragraph', children: [content]}]
  }

  switch (name) {
    case 'ComponentInfo': {
      const children = [link(textAttribute(node, 'packageName'), textAttribute(node, 'packageUrl'))]
      const source = textAttribute(node, 'sourceUrl')
      if (source) {
        children.push({type: 'text', value: ' · '}, link('Source', source))
      }
      return [{type: 'paragraph', children}]
    }
    case 'DocCard': {
      const item = attribute(node, 'item')
      return [docLink({label: cardProperty(item, 'label'), href: cardProperty(item, 'href'), description: cardProperty(item, 'description')})]
    }
    case 'DocCardList':
      return context.docLinks.length ? [docLinkList(context.docLinks)] : []
    case 'TableExample': {
      const file = textAttribute(node, 'formName')
      const value = await readFile(join(context.siteDir, 'src/components/forms/table', `${basename(file)}.json`), 'utf8')
      return [{type: 'code', lang: 'json', value: value.trim()}]
    }
    case 'LiveCodeWithDetails': {
      const value = await context.renderChildren(node.children)
      return [{type: 'code', lang: 'tsx', value: value.map(child => toString(child)).join('\n').trim()}]
    }
    case 'VegaLite': {
      const spec = attribute(node, 'spec')
      const path = typeof spec === 'object' && spec.type === 'Identifier' ? context.imports.get(spec.name) : undefined
      if (!path) {
        throw new Error(`Missing source data for VegaLite in ${context.sourcePath}.`)
      }
      return exportChart(path)
    }
    case 'table':
      return [await exportTable(node, context)]
    case 'iframe':
      return [docLink({label: textAttribute(node, 'title') || 'Video', href: textAttribute(node, 'src')})]
    case 'br':
      return [{type: 'html', value: '<br />'}]
    case 'kbd':
      return [{type: 'inlineCode', value: toString(node)}]
    case 'b':
    case 'strong':
    case 'summary': {
      const content = {type: 'strong' as const, children: phrasing(await context.renderChildren(node.children))}
      return node.type === 'mdxJsxTextElement' ? [content] : [{type: 'paragraph', children: [content]}]
    }
    case 'details':
    case 'div':
    case 'span':
    case 'sub':
    case 'sup':
    case 'Tracking':
    case '':
      return context.renderChildren(node.children)
    default:
      throw new Error(`Missing Markdown export for <${name}> in ${context.sourcePath}.`)
  }
}
