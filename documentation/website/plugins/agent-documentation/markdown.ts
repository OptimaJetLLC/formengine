import {escapeMarkdownHeadingIds, resolveMarkdownLinkPathname} from '@docusaurus/utils'
import type {Blockquote, Definition, Heading, PhrasingContent, Root, RootContent} from 'mdast'
import {gfmToMarkdown} from 'mdast-util-gfm'
import {toMarkdown} from 'mdast-util-to-markdown'
import {readFile} from 'node:fs/promises'
import {dirname, join, resolve} from 'node:path'
import remarkDirective from 'remark-directive'
import remarkFrontmatter from 'remark-frontmatter'
import remarkGfm from 'remark-gfm'
import remarkMdx from 'remark-mdx'
import remarkParse from 'remark-parse'
import {unified} from 'unified'
import {visit} from 'unist-util-visit'
import {extractDesignerGuidePath, toDesignerGuideHref} from '../../src/lib/designer-guide-base.mjs'
import {exportCode} from './code.ts'
import {type DocLink, renderMdx} from './mdx.ts'

const parser = unified().use(remarkParse).use(remarkFrontmatter).use(remarkGfm).use(remarkDirective).use(remarkMdx)
const markdownOptions = {extensions: [gfmToMarkdown()], bullet: '-' as const, fences: true}

interface MarkdownContext {
  siteDir: string
  baseUrl: URL
  designerGuideBase?: string
  sourceToPermalink: Map<string, string>
  omitLink: (href: string) => boolean
}

interface Article {
  path: string
  url: URL
  title: string
  docLinks: DocLink[]
}

function resolveHref(href: string, url: URL, sourcePath: string, context: MarkdownContext): string {
  const {baseUrl, designerGuideBase, siteDir, sourceToPermalink} = context
  const guidePath = extractDesignerGuidePath(href)
  const target = guidePath === null ? href : toDesignerGuideHref(guidePath, designerGuideBase)
  if (target.startsWith('pathname://')) {
    return new URL(target.slice('pathname://'.length), baseUrl).href
  }
  if (/^(?:[\w+.-]+:|\/\/)/.test(target)) {
    return new URL(target, url).href
  }
  const [pathname, ...suffix] = target.split(/(?=[?#])/)
  if (/\.mdx?$/.test(pathname)) {
    const permalink = resolveMarkdownLinkPathname(pathname, {
      sourceFilePath: sourcePath,
      siteDir,
      contentPaths: {contentPath: resolve(siteDir, '../docs'), contentPathLocalized: undefined},
      sourceToPermalink,
    })
    if (permalink) {
      return new URL(permalink + suffix.join(''), baseUrl).href
    }
  }
  if (target.startsWith('/') && !target.startsWith(baseUrl.pathname)) {
    return new URL(target.slice(1), baseUrl).href
  }
  return new URL(target, url).href
}

function importPaths(tree: Root, sourcePath: string, siteDir: string): Map<string, string> {
  const imports = new Map<string, string>()
  for (const node of tree.children) {
    if (node.type !== 'mdxjsEsm') {
      continue
    }
    for (const statement of node.data?.estree?.body ?? []) {
      if (statement.type !== 'ImportDeclaration' || typeof statement.source.value !== 'string') {
        continue
      }
      const source = statement.source.value
      const path = source.startsWith('@site/') ? join(siteDir, source.slice(6)) : resolve(dirname(sourcePath), source)
      for (const specifier of statement.specifiers) {
        if (specifier.type === 'ImportDefaultSpecifier' && /\.(?:mdx?|json)$/.test(source)) {
          imports.set(specifier.local.name, path)
        }
      }
    }
  }
  return imports
}

function stripHeadingId(node: Heading): Heading {
  const children = [...node.children]
  const last = children.at(-1)
  if (last?.type === 'text') {
    children[children.length - 1] = {...last, value: last.value.replace(/\s*\{#[^}]+\}$/, '')}
  }
  return {...node, children}
}

export function createMarkdownRenderer(context: MarkdownContext) {
  const cache = new Map<string, Promise<{tree: Root, text: string}>>()
  function readSource(path: string): Promise<{tree: Root, text: string}> {
    let source = cache.get(path)
    if (!source) {
      source = readFile(path, 'utf8').then(value => {
        const text = escapeMarkdownHeadingIds(value)
        return {tree: parser.parse(text), text}
      })
      cache.set(path, source)
    }
    return source
  }

  return async function renderArticle(article: Article): Promise<Root> {
    async function renderFile(sourcePath: string, parents: string[]): Promise<RootContent[]> {
      if (parents.includes(sourcePath)) {
        throw new Error(`Circular Markdown include: ${[...parents, sourcePath].join(' -> ')}.`)
      }
      const {tree, text} = await readSource(sourcePath)
      const imports = importPaths(tree, sourcePath, context.siteDir)
      const definitions = new Map<string, Definition>()
      visit(tree, 'definition', definition => {
        if (!definitions.has(definition.identifier)) {
          definitions.set(definition.identifier, definition)
        }
      })

      async function renderNodes(nodes: RootContent[]): Promise<RootContent[]> {
        const output: RootContent[] = []
        for (const node of nodes) {
          switch (node.type) {
            case 'definition':
            case 'mdxjsEsm':
            case 'yaml':
              break
            case 'code':
              output.push(...exportCode(node))
              break
            case 'mdxJsxFlowElement':
            case 'mdxJsxTextElement': {
              const content = await renderMdx(node, {
                sourcePath,
                siteDir: context.siteDir,
                imports,
                docLinks: article.docLinks,
                renderChildren: renderNodes,
                renderFragment: path => renderFile(path, [...parents, sourcePath]),
              })
              output.push(...content.flatMap(child =>
                node.type === 'mdxJsxTextElement' && child.type === 'paragraph' ? child.children : [child]))
              break
            }
            case 'mdxFlowExpression':
            case 'mdxTextExpression': {
              const statement = node.data?.estree?.body[0]
              const expression = statement?.type === 'ExpressionStatement' ? statement.expression : undefined
              if (expression?.type === 'TemplateLiteral' && !expression.expressions.length) {
                output.push({type: 'text', value: expression.quasis.map(part => part.value.cooked).join('')})
              } else if (expression?.type === 'Literal') {
                output.push({type: 'text', value: String(expression.value)})
              }
              break
            }
            case 'containerDirective': {
              const children = await renderNodes(node.children)
              const label = children[0]
              if (!label?.data || !('directiveLabel' in label.data) || !label.data.directiveLabel) {
                const title = node.name[0].toUpperCase() + node.name.slice(1)
                children.unshift({type: 'paragraph', children: [{type: 'strong', children: [{type: 'text', value: title}]}]})
              }
              output.push({type: 'blockquote', children: children as Blockquote['children']})
              break
            }
            case 'textDirective':
            case 'leafDirective': {
              const value = node.position ? text.slice(node.position.start.offset, node.position.end.offset) : `:${node.name}`
              output.push({type: 'text', value})
              break
            }
            case 'linkReference':
            case 'imageReference': {
              const definition = definitions.get(node.identifier)
              if (definition) {
                const url = resolveHref(definition.url, article.url, sourcePath, context)
                output.push(node.type === 'linkReference'
                  ? {type: 'link', url, title: definition.title, children: await renderNodes(node.children) as PhrasingContent[]}
                  : {type: 'image', url, title: definition.title, alt: node.alt})
              }
              break
            }
            case 'link':
              output.push({
                ...node,
                url: resolveHref(node.url, article.url, sourcePath, context),
                children: await renderNodes(node.children) as PhrasingContent[],
              })
              break
            case 'image':
              output.push({...node, url: resolveHref(node.url, article.url, sourcePath, context)})
              break
            case 'heading': {
              const heading = stripHeadingId(node)
              output.push({...heading, children: await renderNodes(heading.children) as PhrasingContent[]})
              break
            }
            default:
              output.push('children' in node ? {...node, children: await renderNodes(node.children)} as RootContent : {...node})
          }
        }
        return output
      }

      return renderNodes(tree.children)
    }

    const children = await renderFile(article.path, [])
    if (children[0]?.type !== 'heading' || children[0].depth !== 1) {
      children.unshift({type: 'heading', depth: 1, children: [{type: 'text', value: article.title}]})
    }
    const document: Root = {type: 'root', children}
    visit(document, ['link', 'image'], (node, index, parent) => {
      if (node.type !== 'link' && node.type !== 'image') {
        return undefined
      }
      node.url = resolveHref(node.url, article.url, article.path, context)
      if (node.type === 'link' && context.omitLink(node.url) && index !== undefined && parent) {
        parent.children.splice(index, 1, ...node.children)
        return index
      }
      return undefined
    })
    return document
  }
}

export function serializeMarkdown(document: Root): string {
  return toMarkdown(document, markdownOptions)
}

export function serializeArticle(document: Root, source: URL, depth: 2 | 3): string {
  const section = structuredClone(document)
  visit(section, 'heading', heading => {
    heading.depth = Math.min(heading.depth + depth - 1, 6) as Heading['depth']
  })
  const [title, ...body] = section.children
  const heading = serializeMarkdown({type: 'root', children: [title]}).trimEnd()
  return `${heading}\n\nSource: ${source.href}\n\n${serializeMarkdown({type: 'root', children: body}).trimEnd()}`
}
