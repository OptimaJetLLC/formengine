import type {DocMetadata, LoadedContent, LoadedVersion} from '@docusaurus/plugin-content-docs'
import type {LoadContext, Plugin} from '@docusaurus/types'
import {aliasedSitePathToRelativePath} from '@docusaurus/utils'
import {writeFile} from 'node:fs/promises'
import {join} from 'node:path'

import {createMarkdownRenderer, serializeArticle, serializeMarkdown} from './markdown.ts'
import type {DocLink} from './mdx.ts'

const excludedSections = new Set(['tags', 'release-notes', 'api-reference', 'search'])
const heading = '# FormEngine documentation\n\n' +
  '> Developer guides for rendering React forms from JSON, embedding the visual Designer, and using component libraries.'

type Sidebar = LoadedVersion['sidebars'][string]

interface SidebarEntry {
  label: string
  groups: string[]
  doc: DocMetadata
  docLinks: DocLink[]
}

function isExcludedSection(path: string): boolean {
  return excludedSections.has(path.split(/[/?#]/, 1)[0])
}

function pageUrl(doc: DocMetadata, baseUrl: URL): URL {
  const url = new URL(doc.permalink, baseUrl)
  if (!url.pathname.endsWith('/')) {
    url.pathname += '/'
  }
  return url
}

function sidebarDocLinks(sidebar: Sidebar, docs: ReadonlyMap<string, DocMetadata>): DocLink[] {
  return sidebar.flatMap((item): DocLink[] => {
    if (item.type === 'category' && item.link?.type === 'generated-index') {
      return [{label: item.label, href: item.link.permalink, description: item.link.description}]
    }

    const id = item.type === 'category' && item.link?.type === 'doc' ? item.link.id
      : item.type === 'doc' || item.type === 'ref' ? item.id : undefined
    const doc = id ? docs.get(id) : undefined
    if (!doc) {
      return []
    }
    const label = item.type === 'category' ? item.label
      : doc.frontMatter.sidebar_label ?? ('label' in item ? item.label : undefined) ?? doc.title
    return [{label, href: doc.permalink, description: doc.description}]
  })
}

function sidebarEntries(sidebar: Sidebar, docs: ReadonlyMap<string, DocMetadata>, groups: string[] = []): SidebarEntry[] {
  return sidebar.flatMap((item): SidebarEntry[] => {
    if (item.type === 'category') {
      const docId = item.link?.type === 'doc' ? item.link.id : undefined
      if (docId && isExcludedSection(docId)) {
        return []
      }

      const doc = docId ? docs.get(docId) : undefined
      const section = [...groups, item.label]
      const children = sidebarEntries(item.items, docs, section)
      return doc ? [{label: item.label, groups: section, doc, docLinks: sidebarDocLinks(item.items, docs)}, ...children] : children
    }

    if (item.type === 'doc' || item.type === 'ref') {
      const doc = docs.get(item.id)
      if (doc) {
        return [{label: doc.frontMatter.sidebar_label ?? item.label ?? doc.title, groups, doc, docLinks: []}]
      }
    }
    return []
  })
}

function listEntry({label, doc}: SidebarEntry, url: URL): string {
  const title = label.replace(/\s+/g, ' ').trim().replace(/[\\[\]]/g, '\\$&')
  const description = doc.description.replace(/\s+/g, ' ').trim()
  return `- [${title}](${url.href})${description ? `: ${description}` : ''}`
}

export default function agentDocumentation({siteDir}: LoadContext): Plugin {
  let version: LoadedVersion | undefined

  return {
    name: 'formengine-agent-documentation',

    allContentLoaded({allContent}) {
      const content = allContent['docusaurus-plugin-content-docs']?.default as LoadedContent | undefined
      version = content?.loadedVersions.find(candidate => candidate.isLast)
    },

    async postBuild({outDir, siteConfig}) {
      if (!version?.sidebars.tutorialSidebar) {
        throw new Error('The FormEngine documentation sidebar is unavailable.')
      }

      const baseUrl = new URL(siteConfig.baseUrl, siteConfig.url)
      const omitLink = (href: string) => href.startsWith(baseUrl.href) && isExcludedSection(href.slice(baseUrl.href.length))
      const docs = version.docs.filter(doc => !doc.draft && !doc.unlisted &&
        !isExcludedSection(doc.id) && !omitLink(pageUrl(doc, baseUrl).href))
      const entries = sidebarEntries(version.sidebars.tutorialSidebar, new Map(docs.map(doc => [doc.id, doc])))
      const designerGuideBase = siteConfig.customFields?.designerGuideBaseUrl
      const renderArticle = createMarkdownRenderer({
        siteDir,
        baseUrl,
        designerGuideBase: typeof designerGuideBase === 'string' ? designerGuideBase : undefined,
        sourceToPermalink: new Map(version.docs.map(doc => [doc.source, doc.permalink])),
        omitLink,
      })
      const index = [heading]
      const full = [heading]
      let previousSection: string | undefined

      for (const entry of entries) {
        const {doc, groups, docLinks} = entry
        const url = pageUrl(doc, baseUrl)
        const source = new URL('index.md', url)
        const directory = join(outDir, decodeURIComponent(url.pathname.slice(baseUrl.pathname.length)))
        const path = join(siteDir, aliasedSitePathToRelativePath(doc.source))
        const article = await renderArticle({path, url, title: doc.title, docLinks})
        await writeFile(join(directory, 'index.md'), serializeMarkdown(article))

        const section = groups.join(' / ') || entry.label
        if (section !== previousSection) {
          index.push('', `## ${section}`, '')
          if (groups.length) {
            full.push(`## ${section}`)
          }
          previousSection = section
        }
        index.push(listEntry(entry, source))
        full.push(serializeArticle(article, source, groups.length ? 3 : 2), '---')
      }

      await Promise.all([
        writeFile(join(outDir, 'llms.txt'), index.join('\n') + '\n'),
        writeFile(join(outDir, 'llms-full.txt'), full.join('\n\n') + '\n'),
      ])
    },
  }
}
