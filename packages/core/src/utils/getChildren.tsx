import type {ComponentType} from 'react'
import type {ComponentTreeProps} from '../ComponentTreeProps'
import type {Model} from '../features/define/utils/Model'
import type {ComponentStore} from '../stores/ComponentStore'
import type {ComponentData, IComponentDataProvider} from './contexts/ComponentDataContext'
import {groupBy} from './groupBy'
import {getVisualChildren} from './isNonVisual'
import {needRender} from './needRender'

type SlotConditionFn = (parentProps: Record<string, unknown>) => boolean

const fnCache = new Map<string, SlotConditionFn>()
const defaultContainerKey = 'children'

function getSlot(componentStore: ComponentStore) {
  return componentStore.slot || defaultContainerKey
}

function getOrCreateFn(source: string): SlotConditionFn | undefined {
  const fn = fnCache.get(source)
  if (fn) return fn

  try {
    const result = new Function('parentProps', source) as SlotConditionFn
    fnCache.set(source, result)
    return result
  } catch (e) {
    if (!(e instanceof EvalError)) throw e
    console.warn(e)
    return undefined
  }
}

/**
 * Performs the function of checking if the child component can be bound. **Internal use only.**
 * @param childStore the child component settings.
 * @param parentProps the parent component properties.
 * @param parentModel the parent component model containing the slot resolvers.
 * @returns true, if the child component can be bound, false otherwise.
 */
export function checkSlotCondition(childStore: ComponentStore, parentProps: any, parentModel?: Model) {
  const fnSource = childStore.slotCondition?.trim()
  // it's OK - no condition to bind
  if (!fnSource) return true
  const resolver = parentModel?.slotConditionResolvers?.get(getSlot(childStore))
  const condition = resolver ? undefined : getOrCreateFn(fnSource)
  try {
    return resolver ? resolver(fnSource, parentProps) : (condition?.(parentProps) ?? false)
  } catch (e) {
    console.warn(e)
    return false
  }
}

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

  const groups = groupBy(containers, value => getSlot(value.store))
  const isSlotConditionSatisfied = (child: ComponentData) => checkSlotCondition(child.store, componentProps, data.model)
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
