import {rsTab} from '@react-form-builder/components-rsuite'
import {ComponentStore, checkSlotCondition, Model} from '@react-form-builder/core'
import {afterEach, describe, expect, it, vi} from 'vitest'

function createPaneChild(slotCondition?: string) {
  const child = new ComponentStore('input', 'RsInput')
  child.slot = 'pane'
  child.slotCondition = slotCondition
  return child
}

function disallowStringCompilation() {
  vi.stubGlobal(
    'Function',
    vi.fn(function () {
      throw new EvalError('String compilation blocked by Content Security Policy')
    })
  )
}

describe('tab slot conditions', () => {
  const {meta, model} = rsTab.build()

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it.each([
    ["return parentProps.activeKey === 'Item1'", 'Item1'],
    [String.raw`return parentProps.activeKey === 'Legacy\' \\ \u{1F4CB}'`, "Legacy' \\ 📋"],
  ])('reads a persisted tab condition without compiling it', (condition, activeKey) => {
    const child = createPaneChild(condition)
    disallowStringCompilation()

    expect(checkSlotCondition(child, {activeKey}, model)).toBe(true)
    expect(checkSlotCondition(child, {activeKey: 'Other tab'}, model)).toBe(false)
  })

  it.each(['', `Both "quotes" and 'apostrophes' with a \\ backslash`])(
    'generates a tab condition that works without compilation for key %j',
    activeKey => {
      const pane = meta.properties.find(property => property.key === 'pane')
      const condition = pane?.slotConditionBuilder?.({activeKey: {value: activeKey}})
      const child = createPaneChild(condition)
      disallowStringCompilation()

      expect(condition).toBeDefined()
      expect(checkSlotCondition(child, {activeKey}, model)).toBe(true)
      expect(checkSlotCondition(child, {activeKey: 'Other tab'}, model)).toBe(false)
    }
  )

  it('rejects conditions outside the RsTab pane format even when compilation is allowed', () => {
    const child = createPaneChild('return parentProps.activeKey === "Item1" || parentProps.showPane')

    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})

    expect(checkSlotCondition(child, {activeKey: 'Item2', showPane: true}, model)).toBe(false)
    expect(warn).toHaveBeenCalledWith('Invalid RsTab pane slot condition')
    expect(checkSlotCondition(child, {activeKey: 'Item2', showPane: true})).toBe(true)
  })

  it('propagates syntax errors in custom conditions', () => {
    const child = createPaneChild('return parentProps.')

    expect(() => checkSlotCondition(child, {})).toThrow(SyntaxError)
  })

  it('hides a child when CSP blocks its custom condition', () => {
    const child = createPaneChild('return parentProps.showPane')
    const sibling = createPaneChild()
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    disallowStringCompilation()

    expect(checkSlotCondition(child, {showPane: true})).toBe(false)
    expect(checkSlotCondition(sibling, {}, model)).toBe(true)
    expect(warn).toHaveBeenCalledWith(expect.any(EvalError))
  })

  it('only resolves a tab condition on the pane slot of an RsTab parent', () => {
    const otherParent = new Model(() => null)
    const child = createPaneChild("return parentProps.activeKey === 'Scoped pane'")
    const props = {activeKey: 'Scoped pane'}
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    disallowStringCompilation()

    expect(checkSlotCondition(child, props, model)).toBe(true)
    expect(checkSlotCondition(child, props, otherParent)).toBe(false)
    child.slot = 'children'
    expect(checkSlotCondition(child, props, model)).toBe(false)
    expect(warn).toHaveBeenCalledTimes(2)
  })
})
