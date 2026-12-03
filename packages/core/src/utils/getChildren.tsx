import type {ComponentType} from 'react'
import type {ComponentTreeProps} from '../ComponentTreeProps'
import type {ComponentStore} from '../stores/ComponentStore'
import type {ComponentData, IComponentDataProvider} from './contexts/ComponentDataContext'
import {groupBy} from './groupBy'
import {getVisualChildren} from './isNonVisual'
import {needRender} from './needRender'

type SlotConditionFn = (parentProps: Record<string, unknown>) => boolean

const fnCache = new Map<string, SlotConditionFn>()
const activeKeyConditionPrefix = 'return parentProps.activeKey === '
const legacyStringLiteral = /^'((?:[^'\\\r\n]|\\(?:\r\n|.))*)'$/su
const legacyStringEscape = /\\(\r\n|x[\da-fA-F]{2}|u(?:[\da-fA-F]{4}|\{[\da-fA-F]+\})|[0-3][0-7]{0,2}|[4-7][0-7]?|.)/gsu
const legacyEscapes: Readonly<Record<string, string>> = {
  b: '\b',
  f: '\f',
  n: '\n',
  r: '\r',
  t: '\t',
  v: '\v',
  '\r\n': '',
  '\r': '',
  '\n': '',
  '\u2028': '',
  '\u2029': '',
}

function decodeLegacyEscape(_match: string, escape: string): string {
  const first = escape[0]
  if (first === 'x' || first === 'u') {
    if (escape.length === 1) throw new SyntaxError('Invalid escape sequence in slot condition')
    const digits = escape.startsWith('u{') ? escape.slice(2, -1) : escape.slice(1)
    return String.fromCodePoint(Number.parseInt(digits, 16))
  }
  if (first >= '0' && first <= '7') return String.fromCharCode(Number.parseInt(escape, 8))
  return legacyEscapes[escape] ?? escape
}

function getActiveKey(source: string): string | undefined {
  if (!source.startsWith(activeKeyConditionPrefix)) return undefined

  const literal = source.slice(activeKeyConditionPrefix.length)
  if (literal.startsWith('"')) {
    try {
      const key: unknown = JSON.parse(literal)
      return typeof key === 'string' ? key : undefined
    } catch {
      return undefined
    }
  }

  // Older RsTab forms store a single-quoted JavaScript string literal.
  return legacyStringLiteral.exec(literal)?.[1].replace(legacyStringEscape, decodeLegacyEscape)
}

function createSlotConditionFn(source: string): SlotConditionFn {
  const activeKey = getActiveKey(source)
  if (activeKey === undefined) {
    return new Function('parentProps', source) as SlotConditionFn
  }
  return parentProps => parentProps.activeKey === activeKey
}

function getOrCreateFn(source: string): SlotConditionFn {
  const fn = fnCache.get(source)
  if (fn) return fn

  const result = createSlotConditionFn(source)
  fnCache.set(source, result)
  return result
}

/**
 * Performs the function of checking if the child component can be bound. **Internal use only.**
 * @param childStore the child component settings.
 * @param parentProps the parent component properties.
 * @returns true, if the child component can be bound, false otherwise.
 */
export function checkSlotCondition(childStore: ComponentStore, parentProps: any) {
  const fnSource = childStore.slotCondition?.trim()
  // it's OK - no condition to bind
  if (!fnSource) return true
  try {
    return getOrCreateFn(fnSource)(parentProps)
  } catch (e) {
    console.warn(e)
    return false
  }
}

const defaultContainerKey = 'children'

/**
 * Returns the {@link Record} with all child components. **Internal use only.**
 * @param data the parent component's data necessary to display the component.
 * @param componentTreeItem the type of React component that wraps child components.
 * @param componentProps the properties of the parent component.
 * @returns the {@link Record} with all child components.
 */
export function getChildren(
  data: ComponentData,
  componentTreeItem: ComponentType<ComponentTreeProps>,
  componentProps: Record<string, any>
) {
  const containers =
    data.field?.fieldType === 'repeater' ? (data.field as unknown as IComponentDataProvider).componentData : getVisualChildren(data)
  const ComponentTree = componentTreeItem
  const currentProps: Record<string, any> = {}

  const groups = groupBy(containers, value => value.store.slot || defaultContainerKey)
  const isSlotConditionSatisfied = (child: ComponentData) => checkSlotCondition(child.store, componentProps)
  const isNeedRender = (child: ComponentData) => needRender(child.store, data.dataRoot)

  for (const [key, children] of Object.entries(groups)) {
    const filteredChildren = children.filter(isSlotConditionSatisfied).filter(isNeedRender)

    if (filteredChildren.length) {
      currentProps[key] =
        data.model.propsBindingTypes[key] === 'array' ? (
          filteredChildren
            .map<[string, ComponentData[]]>(item => [item.id, [item]])
            .map(([id, data]) => <ComponentTree key={id} data={data} />)
        ) : (
          <ComponentTree data={filteredChildren} />
        )
    }
  }

  return currentProps
}
