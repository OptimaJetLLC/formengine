import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {afterEach, describe, expect, it} from 'vitest'

const designerCssPath = resolve(process.cwd(), '../../packages/designer/public/css/formengine-rsuite.css')

const readDesignerBaseCss = () => {
  const css = readFileSync(designerCssPath, 'utf8')
  const whereMatch = css.match(/:where\(([\s\S]*?)\)\s*\{/)
  expect(whereMatch).not.toBeNull()

  const typographyMatch = css.match(/font-family:\s*Apple-System,[^;]+;\s*font-size:\s*([^;]+);\s*line-height:\s*([^;]+);/)
  expect(typographyMatch).not.toBeNull()

  return {
    css,
    selectors: whereMatch![1],
    fontSize: typographyMatch![1].trim(),
    lineHeight: typographyMatch![2].trim(),
  }
}

describe('Designer toolbar typography CSS', () => {
  afterEach(() => {
    document.head.replaceChildren()
    document.body.replaceChildren()
  })

  it('includes [data-fe-toolbar] in the shared base :where selector', () => {
    const {selectors} = readDesignerBaseCss()
    expect(selectors).toContain('.optimajet-formbuilder')
    expect(selectors).toContain('[data-fe-toolbar]')
  })

  it('applies shared base typography to [data-fe-toolbar]', () => {
    const {css, selectors, fontSize, lineHeight} = readDesignerBaseCss()
    expect(selectors).toContain('[data-fe-toolbar]')
    expect(fontSize).toBe('14px')
    expect(lineHeight).toBe('1.42857143')

    const style = document.createElement('style')
    style.textContent = css
    document.head.appendChild(style)

    const toolbar = document.createElement('div')
    toolbar.setAttribute('data-fe-toolbar', '')
    document.body.appendChild(toolbar)

    const builder = document.createElement('div')
    builder.className = 'optimajet-formbuilder'
    document.body.appendChild(builder)

    const plain = document.createElement('div')
    document.body.appendChild(plain)

    const toolbarStyle = getComputedStyle(toolbar)
    const builderStyle = getComputedStyle(builder)
    const plainStyle = getComputedStyle(plain)

    expect(toolbarStyle.fontSize).toBe(fontSize)
    // The unitless line-height resolves against the 14px font size.
    expect(toolbarStyle.lineHeight).toBe('20px')
    expect(toolbarStyle.fontFamily).toBe(builderStyle.fontFamily)
    expect(toolbarStyle.fontSize).toBe(builderStyle.fontSize)
    expect(toolbarStyle.lineHeight).toBe(builderStyle.lineHeight)
    expect(plainStyle.fontSize).not.toBe(fontSize)
  })
})
