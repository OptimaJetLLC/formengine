import {rsLabel, rsTab} from '@react-form-builder/components-rsuite'
import {BuilderView, createView, define, FormViewer, node} from '@react-form-builder/core'
import {FormBuilder} from '@react-form-builder/designer'
import {fireEvent, render, screen} from '@testing-library/react'
import type {PropsWithChildren} from 'react'
import {afterEach, describe, expect, it, vi} from 'vitest'

const ConditionalContainer = ({children}: PropsWithChildren) => <div>{children}</div>

const conditionalContainer = define(ConditionalContainer, 'ConditionalContainer')
  .props({children: node.withSlotConditionResolver(source => (source === 'return true' ? () => true : undefined))})
  .build()

const components = [conditionalContainer, rsTab.build(), rsLabel.build()]
const viewerView = createView(components.map(({model}) => model))
const builderView = new BuilderView(components)

const savedForm = JSON.stringify({
  form: {
    key: 'Screen',
    type: 'Screen',
    children: [
      {
        key: 'container',
        type: 'ConditionalContainer',
        children: [
          {
            key: 'tabs',
            type: 'RsTab',
            slot: '',
            slotCondition: 'return true',
            children: [
              {
                key: 'firstLabel',
                type: 'RsLabel',
                slot: 'pane',
                slotCondition: "return parentProps.activeKey === 'Item1'",
                props: {text: {value: 'First pane content'}},
              },
              {
                key: 'secondLabel',
                type: 'RsLabel',
                slot: 'pane',
                slotCondition: 'return parentProps.activeKey === "Item2"',
                props: {text: {value: 'Second pane content'}},
              },
            ],
          },
        ],
      },
    ],
  },
})

const getForm = () => savedForm

describe('saved tab content with string compilation blocked', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it.each([
    ['FormViewer', <FormViewer view={viewerView} getForm={getForm} />],
    ['FormBuilder', <FormBuilder view={builderView} getForm={getForm} />],
  ])('renders the active pane in %s', async (_name, form) => {
    // Block slot-condition compilation while leaving test framework and DOM internals available.
    vi.stubGlobal(
      'Function',
      new Proxy(Function, {
        construct(target, args, newTarget) {
          if (args[0] === 'parentProps') throw new EvalError('String compilation blocked by Content Security Policy')
          return Reflect.construct(target, args, newTarget)
        },
      })
    )

    render(form)
    expect(await screen.findByText('First pane content')).toBeVisible()
    expect(screen.queryByText('Second pane content')).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('tab', {name: 'Item2'}))
    expect(await screen.findByText('Second pane content')).toBeVisible()
    expect(screen.queryByText('First pane content')).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('tab', {name: 'Item1'}))
    expect(await screen.findByText('First pane content')).toBeVisible()
    expect(screen.queryByText('Second pane content')).not.toBeInTheDocument()
  })
})
