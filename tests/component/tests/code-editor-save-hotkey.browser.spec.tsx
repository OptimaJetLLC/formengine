import {render, waitFor} from '@testing-library/react'
import type {editor} from 'monaco-editor'
import type {ReactNode} from 'react'
import {describe, expect, it, vi} from 'vitest'
import {userEvent} from 'vitest/browser'
import {UnconstrainedCodeEditor} from '../../../packages/designer/src/features/components/CodeEditor/UnconstrainedCodeEditor'
import {HotkeysPropProvider} from '../../../packages/designer/src/features/hotkeys/HotkeysPropContext'
import type {DesignerHotkeysProp} from '../../../packages/designer/src/features/hotkeys/types'
import {isBrowserMode} from '../config/isBrowserMode'

type SaveHotkeyHarnessProps = {
  initialValue: string
  onSave?: (value: string) => void
  hotkeys?: DesignerHotkeysProp
  onEditor?: (ed: editor.IStandaloneCodeEditor) => void
}

const SaveHotkeyHarness = ({initialValue, onSave, hotkeys, onEditor}: SaveHotkeyHarnessProps) => {
  const wrap = (children: ReactNode) =>
    hotkeys === undefined ? children : <HotkeysPropProvider value={hotkeys}>{children}</HotkeysPropProvider>

  return wrap(
    <div style={{height: 320, width: 640}}>
      <UnconstrainedCodeEditor
        language="javascript"
        initialValue={initialValue}
        onChange={vi.fn()}
        onSave={onSave}
        onMount={ed => {
          onEditor?.(ed)
        }}
      />
    </div>
  )
}

const focusMonacoEditor = async (monacoEditor: editor.IStandaloneCodeEditor) => {
  const editorDom = document.querySelector('.monaco-editor')
  expect(editorDom).toBeTruthy()
  await userEvent.click(editorDom!)
  monacoEditor.focus()
}

const dispatchSaveChord = (target: EventTarget) => {
  const isMac = /Mac|iPhone|iPod|iPad/i.test(navigator.platform || navigator.userAgent)
  const keydown = new KeyboardEvent('keydown', {
    key: 's',
    code: 'KeyS',
    keyCode: 83,
    which: 83,
    ctrlKey: !isMac,
    metaKey: isMac,
    bubbles: true,
    cancelable: true,
  })
  target.dispatchEvent(keydown)
  return keydown
}

describe('Code editor Ctrl/Cmd+S save with real Monaco', () => {
  it.skipIf(!isBrowserMode())('invokes onSave and prevents the browser save chord when the editor is focused', async () => {
    const onSave = vi.fn()
    let monacoEditor: editor.IStandaloneCodeEditor | undefined

    render(
      <SaveHotkeyHarness
        initialValue="return 1"
        onSave={onSave}
        onEditor={ed => {
          monacoEditor = ed
        }}
      />
    )

    await waitFor(() => {
      expect(monacoEditor).toBeDefined()
    })

    await focusMonacoEditor(monacoEditor!)

    const textarea = document.querySelector('.monaco-editor textarea')
    expect(textarea).toBeTruthy()
    const keydown = dispatchSaveChord(textarea!)

    await waitFor(() => {
      expect(onSave).toHaveBeenCalledExactlyOnceWith('return 1')
    })
    expect(keydown.defaultPrevented).toBe(true)
  })

  it.skipIf(!isBrowserMode())('does not invoke onSave when hotkeys={false}', async () => {
    const onSave = vi.fn()
    let monacoEditor: editor.IStandaloneCodeEditor | undefined

    render(
      <SaveHotkeyHarness
        initialValue="return 2"
        onSave={onSave}
        hotkeys={false}
        onEditor={ed => {
          monacoEditor = ed
        }}
      />
    )

    await waitFor(() => {
      expect(monacoEditor).toBeDefined()
    })

    await focusMonacoEditor(monacoEditor!)
    await userEvent.keyboard('{ControlOrMeta>}s{/ControlOrMeta}')

    await expect(
      waitFor(
        () => {
          expect(onSave).toHaveBeenCalled()
        },
        {timeout: 500}
      )
    ).rejects.toThrow()
    expect(onSave).not.toHaveBeenCalled()
  })
})
