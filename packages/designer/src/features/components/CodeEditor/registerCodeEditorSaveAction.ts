import type {editor, IDisposable} from 'monaco-editor'

/**
 * Monaco `KeyMod.CtrlCmd | KeyCode.KeyS` numeric value.
 * Read from stable enum values instead of the onMount `monaco` object — vitest harnesses often pass `{}`.
 */
const CTRL_CMD_S = (1 << 11) | 49

/**
 * Registers Ctrl/Cmd+S on a Monaco editor instance to invoke {@link onSave}.
 * Uses {@link editor.IStandaloneCodeEditor.addAction} so the chord is scoped to this editor
 * (same approach as constrained Ctrl/Cmd+A). Callers skip registration when FormBuilder
 * `hotkeys={false}` so the host owns the chord.
 * @param editorInstance the Monaco standalone editor.
 * @param onSave the callback that receives the value to save.
 * @param getSaveValue resolves the string passed to {@link onSave}; defaults to the full editor value.
 * @returns the action disposable.
 */
export function registerCodeEditorSaveAction(
  editorInstance: editor.IStandaloneCodeEditor,
  onSave: (value: string) => void,
  getSaveValue: (ed: editor.ICodeEditor) => string = ed => ed.getValue()
): IDisposable {
  return editorInstance.addAction({
    id: 'code-editor.save',
    label: 'Save',
    keybindings: [CTRL_CMD_S],
    precondition: 'editorTextFocus',
    run: ed => {
      onSave(getSaveValue(ed))
    },
  })
}
