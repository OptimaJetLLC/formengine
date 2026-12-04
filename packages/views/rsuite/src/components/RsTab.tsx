import {array, boolean, define, node, toLabeledValues, useComponentData} from '@react-form-builder/core'
import cx from 'clsx'
import type {ReactNode, SyntheticEvent} from 'react'
import {useCallback} from 'react'
import type {NavProps} from 'rsuite'
import {Nav} from 'rsuite'
import {navProps} from '../commonProperties'
import {structureCategory} from './categories'
import styles from './RsTab.module.css'

/**
 * Tab item for RsTab component.
 */
export type RsTabItem = {
  /**
   * Label for the tab item.
   */
  label: string
  /**
   * Value for the tab item.
   */
  value: string
}

/**
 * Props for the RsTab component.
 */
export interface RsTabProps extends NavProps {
  /**
   * Items for the tab.
   */
  items?: RsTabItem[]
  /**
   * Whether to show navigation.
   */
  showNavigation?: boolean
  /**
   * Pane content for the tab.
   */
  pane: ReactNode
}

/**
 * Tab component with navigation and pane support.
 * @param props the component props.
 * @param props.pane the pane content for the tab.
 * @param props.onSelect the callback when tab is selected.
 * @param props.showNavigation whether to show navigation.
 * @param props.items the items for the tab.
 * @param props.className the CSS class name.
 * @param props.props the additional tab props.
 * @returns the React element.
 */
const RsTab = ({pane, onSelect, showNavigation, items, className, ...props}: RsTabProps) => {
  const componentData = useComponentData()

  const onNavSelect = useCallback(
    (eventKey: string, event: SyntheticEvent) => {
      componentData.setUserDefinedProp('activeKey', eventKey)
      onSelect?.(eventKey, event)
    },
    [componentData, onSelect]
  )

  if (!items?.length) return null

  const activeKey = props.activeKey ?? items?.[0].value

  return (
    <>
      {showNavigation === true && (
        <Nav onSelect={onNavSelect} activeKey={activeKey} {...props} className={cx(styles.tabs, className)}>
          {items.map((item, index) => (
            // eslint-disable-next-line @eslint-react/no-array-index-key -- Tab values are editable and may repeat; no stable item ID exists.
            <Nav.Item key={index} eventKey={item.value} role="tab" as="button" type="button">
              {item.label}
            </Nav.Item>
          ))}
        </Nav>
      )}
      <div>{pane}</div>
    </>
  )
}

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
  try {
    if (literal.startsWith('"')) {
      const key: unknown = JSON.parse(literal)
      return typeof key === 'string' ? key : undefined
    }

    // Older RsTab forms store a single-quoted JavaScript string literal.
    return legacyStringLiteral.exec(literal)?.[1].replace(legacyStringEscape, decodeLegacyEscape)
  } catch {
    return undefined
  }
}

function resolveTabSlotCondition(source: string, parentProps: Record<string, unknown>): boolean {
  const activeKey = getActiveKey(source)
  if (activeKey === undefined) {
    console.warn('Invalid RsTab pane slot condition')
    return false
  }
  return parentProps.activeKey === activeKey
}

export const rsTab = define(RsTab, 'RsTab')
  .name('Tab')
  .category(structureCategory)
  .props({
    ...navProps,
    items: array.localize.default(toLabeledValues(['Item1', 'Item2', 'Item3'])),
    showNavigation: boolean.default(true),
    pane: node
      .withSlotConditionBuilder(props => activeKeyConditionPrefix + JSON.stringify(String(props.activeKey?.value ?? props.activeKey)))
      .withSlotConditionResolver(resolveTabSlotCondition)
      .calculable(false),
  })
