---
sidebar_position: 9
title: Using tabs
slug: /formengine-designer/features/using-tabs
description: In this guide, you will learn how to connect components with tabs
tags: [designer, tabs]
---

:::info[For form authors]

Split long forms with tab layout components from the palette.

[Full guide →](designer-guide:form-structure-and-layout/tabs-and-multi-step-layouts/)
:::

## Using tabs

Imagine you have a component that displays tabs. As an example, let's use the [Nav](https://rsuitejs.com/components/nav/#nav) component from
the React Suite library. The `Nav` component only displays the navigation, but what if we need to display different content when the user
switches navigation tabs in the same place? In this case, we can use conditional binding of the child component to the parent component.

## Conditional binding

First of all, you need to familiarise yourself with the component slots from
this [article](/formengine-designer/features/nested-components#slots).

Let's create a custom component that will display tabs and different components depending on which tab is currently active.

```tsx title='RsTab.tsx' showLineNumbers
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
const RsTab = ({
                 pane,
                 onSelect,
                 showNavigation,
                 items,
                 className,
                 ...props
               }: RsTabProps) => {
  const componentData = useComponentData()

  const onNavSelect = useCallback((eventKey: string, event: SyntheticEvent) => {
    componentData.setUserDefinedProp('activeKey', eventKey)
    onSelect?.(eventKey, event)
  }, [componentData, onSelect])

  if (!items?.length) return null

  const activeKey = props.activeKey ?? items?.[0].value

  return <>
    {showNavigation === true &&
      <Nav onSelect={onNavSelect} activeKey={activeKey} {...props} className={cx(styles.tabs, className)}>
        {items.map((item, index) => <Nav.Item key={index}
                                              eventKey={item.value}
                                              role="tab"
                                              as="button"
                                              type="button">
            {item.label}
          </Nav.Item>
        )}
      </Nav>
    }
    <div>{pane}</div>
  </>
}

const activeKeyConditionPrefix = 'return parentProps.activeKey === '

function resolvePaneCondition(source: string, parentProps: Record<string, unknown>): boolean {
  if (!source.startsWith(activeKeyConditionPrefix)) return false

  try {
    const key: unknown = JSON.parse(source.slice(activeKeyConditionPrefix.length))
    return typeof key === 'string' && parentProps.activeKey === key
  } catch {
    return false
  }
}

export const rsTab = define(RsTab, 'RsTab')
  .name('Tab')
  .category(structureCategory)
  .props({
    ...navProps,
    items: array.default(toLabeledValues(['Item1', 'Item2', 'Item3'])),
    showNavigation: boolean.default(true),
    pane: node
      .withSlotConditionBuilder(props => activeKeyConditionPrefix + JSON.stringify(String(props.activeKey?.value ?? props.activeKey)))
      .withSlotConditionResolver(resolvePaneCondition)
      .calculable(false),
  })
```

The `pane` property is the slot that holds the active tab's content. When a user selects a tab, `onNavSelect` updates the component's
`activeKey` through the [ComponentData](/api-reference/@react-form-builder/core/classes/ComponentData) instance returned by
[useComponentData](/api-reference/@react-form-builder/core/variables/useComponentData).

## Slot condition

When a child is placed in a tab, Form Builder Designer calls the builder registered with
[withSlotConditionBuilder](/api-reference/@react-form-builder/core/classes/NodeAnnotationBuilder#withslotconditionbuilder). The builder
receives the parent's design-time props and saves a string in the child's `slotCondition` field. `JSON.stringify` escapes the tab key so
that keys containing apostrophes, quotation marks, or backslashes can be saved correctly.

Designer and FormViewer pass the saved string to the resolver registered with `withSlotConditionResolver` for the `pane` slot. The resolver
reads the saved key and returns whether it matches the parent's current `activeKey`. A match displays the child in the pane.
This comparison works under a Content Security Policy (CSP) that disallows `'unsafe-eval'`. The built-in `RsTab` also recognizes
single-quoted conditions generated by earlier versions.

A registered resolver handles every saved condition for its slot and returns `false` for unsupported formats. For slots without a resolver,
FormEngine compiles the condition as JavaScript, which requires `'unsafe-eval'` when CSP restricts script execution.

## Example form

For example, let's open [demo](https://demo.formengine.io/) and add a Tab component to the form. On the first tab let's add Checkbox, on the
second tab add TextArea, on the third tab add Image, and look at the resulting JSON of the form:

```json title='Form.json' showLineNumbers
{
  "form": {
    "key": "Screen",
    "type": "Screen",
    "props": {},
    "children": [
      {
        "key": "RsTab 1",
        "type": "RsTab",
        "props": {},
        "children": [
          {
            "key": "RsCheckbox 1",
            "type": "RsCheckbox",
            "props": {},
            "slot": "pane",
            "slotCondition": "return parentProps.activeKey === \"Item1\""
          },
          {
            "key": "RsTextArea 1",
            "type": "RsTextArea",
            "props": {},
            "slot": "pane",
            "slotCondition": "return parentProps.activeKey === \"Item2\""
          },
          {
            "key": "RsImage 1",
            "type": "RsImage",
            "props": {},
            "slot": "pane",
            "slotCondition": "return parentProps.activeKey === \"Item3\""
          }
        ]
      }
    ]
  }
}
```

Each child uses the `pane` slot and stores a different key in its `slotCondition`. Select `Item1` to display Checkbox, `Item2` to display
TextArea, or `Item3` to display Image.
