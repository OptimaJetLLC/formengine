import {rsTab} from '@react-form-builder/components-rsuite'
import {ComponentStore, checkSlotCondition} from '@react-form-builder/core'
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

    expect(checkSlotCondition(child, {activeKey})).toBe(true)
    expect(checkSlotCondition(child, {activeKey: 'Other tab'})).toBe(false)
  })

  it.each(['', `Both "quotes" and 'apostrophes' with a \\ backslash`])(
    'generates a tab condition that works without compilation for key %j',
    activeKey => {
      const pane = rsTab.build().meta.properties.find(property => property.key === 'pane')
      const condition = pane?.slotConditionBuilder?.({activeKey: {value: activeKey}})
      const child = createPaneChild(condition)
      disallowStringCompilation()

      expect(condition).toBeDefined()
      expect(checkSlotCondition(child, {activeKey})).toBe(true)
      expect(checkSlotCondition(child, {activeKey: 'Other tab'})).toBe(false)
    }
  )

  it('evaluates a custom condition containing a tab comparison when compilation is allowed', () => {
    const child = createPaneChild('return parentProps.activeKey === "Item1" || parentProps.showPane')

    expect(checkSlotCondition(child, {activeKey: 'Item2', showPane: true})).toBe(true)
    expect(checkSlotCondition(child, {activeKey: 'Item2', showPane: false})).toBe(false)
  })

  it('hides a child when CSP blocks its custom condition', () => {
    const child = createPaneChild('return parentProps.showPane')
    const sibling = createPaneChild()
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    disallowStringCompilation()

    expect(checkSlotCondition(child, {showPane: true})).toBe(false)
    expect(checkSlotCondition(sibling, {})).toBe(true)
    expect(warn).toHaveBeenCalledWith(expect.any(EvalError))
  })
})
