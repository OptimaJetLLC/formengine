import type {editor} from 'monaco-editor'
import {useCallback, useEffect, useRef, useState} from 'react'
import {useHotkeysProp} from '../../hotkeys/HotkeysPropContext'
import {registerCodeEditorSaveAction} from './registerCodeEditorSaveAction'

/**
 * Binds Monaco Ctrl/Cmd+S script save when FormBuilder hotkeys are enabled and {@link onSave} is set.
 * Does not register the chord when `hotkeys={false}` or `onSave` is omitted, so the host can own Ctrl/Cmd+S.
 * @param onSave the callback that receives the value to save.
 * @param getSaveValue resolves the string passed to {@link onSave}; defaults to the full editor value.
 * @returns a mount binder that stores the editor instance for registration.
 */
export function useCodeEditorSaveHotkey(onSave: ((value: string) => void) | undefined, getSaveValue?: (ed: editor.ICodeEditor) => string) {
  const hotkeys = useHotkeysProp()
  const onSaveRef = useRef(onSave)
  const getSaveValueRef = useRef(getSaveValue)
  const editorRef = useRef<editor.IStandaloneCodeEditor | null>(null)
  const [mountGeneration, setMountGeneration] = useState(0)

  useEffect(() => {
    onSaveRef.current = onSave
  }, [onSave])

  useEffect(() => {
    getSaveValueRef.current = getSaveValue
  }, [getSaveValue])

  const bindEditor = useCallback((editorInstance: editor.IStandaloneCodeEditor) => {
    editorRef.current = editorInstance
    setMountGeneration(generation => generation + 1)
  }, [])

  useEffect(() => {
    if (hotkeys === false || !onSave) return
    const editorInstance = editorRef.current
    if (!editorInstance) return

    const disposable = registerCodeEditorSaveAction(
      editorInstance,
      value => onSaveRef.current?.(value),
      ed => (getSaveValueRef.current ?? (e => e.getValue()))(ed)
    )
    return () => disposable.dispose()
  }, [hotkeys, mountGeneration, onSave])

  return bindEditor
}
