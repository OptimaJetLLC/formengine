import {useCodeEditorSaveHotkey} from '@react-form-builder/designer/src/features/components/CodeEditor/useCodeEditorSaveHotkey'
import {HotkeysPropProvider} from '@react-form-builder/designer/src/features/hotkeys/HotkeysPropContext'
import type {DesignerHotkeysProp} from '@react-form-builder/designer/src/features/hotkeys/types'
import {act, renderHook} from '@testing-library/react'
import type {ReactNode} from 'react'
import {describe, expect, it, vi} from 'vitest'
import {createFakeEditor, createFakeModel, createFakeMonaco} from './helpers/monacoFakes'

const wrapperFor = (hotkeys: DesignerHotkeysProp | undefined) => {
  return ({children}: {children: ReactNode}) => <HotkeysPropProvider value={hotkeys}>{children}</HotkeysPropProvider>
}

describe('useCodeEditorSaveHotkey', () => {
  it('registers Ctrl/Cmd+S when hotkeys are enabled', () => {
    const monaco = createFakeMonaco()
    const editor = createFakeEditor(createFakeModel('body'))
    const onSave = vi.fn()

    const {result} = renderHook(() => useCodeEditorSaveHotkey(onSave), {wrapper: wrapperFor(undefined)})

    act(() => {
      result.current(editor as any)
    })

    editor.triggerCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS)

    expect(onSave).toHaveBeenCalledExactlyOnceWith('body')
  })

  it('does not register Ctrl/Cmd+S when onSave is omitted', () => {
    const monaco = createFakeMonaco()
    const editor = createFakeEditor(createFakeModel('body'))

    const {result} = renderHook(() => useCodeEditorSaveHotkey(undefined), {wrapper: wrapperFor(undefined)})

    act(() => {
      result.current(editor as any)
    })

    expect(() => editor.triggerCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS)).not.toThrow()
  })

  it('does not register Ctrl/Cmd+S when hotkeys={false}', () => {
    const monaco = createFakeMonaco()
    const editor = createFakeEditor(createFakeModel('body'))
    const onSave = vi.fn()

    const {result} = renderHook(() => useCodeEditorSaveHotkey(onSave), {wrapper: wrapperFor(false)})

    act(() => {
      result.current(editor as any)
    })

    editor.triggerCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS)

    expect(onSave).not.toHaveBeenCalled()
  })

  it('disposes the Monaco save action after rerendering with hotkeys={false}', () => {
    const monaco = createFakeMonaco()
    const editor = createFakeEditor(createFakeModel('body'))
    const onSave = vi.fn()
    let hotkeys: DesignerHotkeysProp | undefined

    const Wrapper = ({children}: {children: ReactNode}) => <HotkeysPropProvider value={hotkeys}>{children}</HotkeysPropProvider>

    const {result, rerender} = renderHook(() => useCodeEditorSaveHotkey(onSave), {wrapper: Wrapper})

    act(() => {
      result.current(editor as any)
    })

    editor.triggerCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS)
    expect(onSave).toHaveBeenCalledOnce()
    onSave.mockClear()

    hotkeys = false
    rerender()
    editor.triggerCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS)

    expect(onSave).not.toHaveBeenCalled()
  })
})
