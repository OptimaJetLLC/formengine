---
title: "Keyboard shortcuts"
description: "Designer keyboard shortcuts for save, print, undo, redo, duplicate, delete, and saving code in the bottom panel editor."
---

# Keyboard shortcuts

Most shortcuts apply when focus is on the **page background** (not while typing inside a field). Click an empty area of the canvas first.
**Print** still works with focus inside a field. In the bottom **code editor**,
<span class="fe-key-combo"><kbd>Ctrl</kbd>+<kbd>S</kbd></span> /
<span class="fe-key-combo"><kbd>⌘</kbd>+<kbd>S</kbd></span> saves the script instead of the whole form.

## Windows and Linux

<img src="/assets/guide/workspace/header-toolbar.png" alt="Header toolbar with save, undo, and redo shortcuts." />

| Action                                             | Shortcut                                                                        |
| -------------------------------------------------- | ------------------------------------------------------------------------------- |
| :toolbar-icon[remove]: Delete selected component   | <kbd>Delete</kbd>                                                               |
| :toolbar-icon[clone]: Duplicate selected component | <span class="fe-key-combo"><kbd>Ctrl</kbd>+<kbd>D</kbd></span>                  |
| Save form                                          | <span class="fe-key-combo"><kbd>Ctrl</kbd>+<kbd>S</kbd></span>                  |
| Print form                                         | <span class="fe-key-combo"><kbd>Ctrl</kbd>+<kbd>P</kbd></span>                  |
| Undo                                               | <span class="fe-key-combo"><kbd>Ctrl</kbd>+<kbd>Z</kbd></span>                  |
| Redo                                               | <span class="fe-key-combo"><kbd>Ctrl</kbd>+<kbd>Y</kbd></span>                  |
| Redo (alternative)                                 | <span class="fe-key-combo"><kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>Z</kbd></span> |

## macOS

<img src="/assets/guide/workspace/header-toolbar.png" alt="Header toolbar with save, undo, and redo shortcuts." />

| Action                                             | Shortcut                                                                     |
| -------------------------------------------------- | ---------------------------------------------------------------------------- |
| :toolbar-icon[remove]: Delete selected component   | <kbd>Delete</kbd>                                                            |
| :toolbar-icon[clone]: Duplicate selected component | <span class="fe-key-combo"><kbd>⌘</kbd>+<kbd>D</kbd></span>                  |
| Save form                                          | <span class="fe-key-combo"><kbd>⌘</kbd>+<kbd>S</kbd></span>                  |
| Print form                                         | <span class="fe-key-combo"><kbd>⌘</kbd>+<kbd>P</kbd></span>                  |
| Undo                                               | <span class="fe-key-combo"><kbd>⌘</kbd>+<kbd>Z</kbd></span>                  |
| Redo                                               | <span class="fe-key-combo"><kbd>⌘</kbd>+<kbd>Shift</kbd>+<kbd>Z</kbd></span> |

## Code editor

The bottom panel opens a code editor for calculable values, validation **Code**, form actions, and similar scripts. While the cursor is in
that editor, the same chord as **Save form** saves the **script** (same as clicking **Save** under the editor). It does not save the form
to storage.

<img src="/assets/guide/behavior/highlight-form-action-code-editor.png" alt="Bottom panel code editor with Save and Close under the script." />

| Action      | Windows / Linux                                                | macOS                                                       |
| ----------- | -------------------------------------------------------------- | ----------------------------------------------------------- |
| Save script | <span class="fe-key-combo"><kbd>Ctrl</kbd>+<kbd>S</kbd></span> | <span class="fe-key-combo"><kbd>⌘</kbd>+<kbd>S</kbd></span> |

Close the code panel or click the canvas when you want
<span class="fe-key-combo"><kbd>Ctrl</kbd>+<kbd>S</kbd></span> /
<span class="fe-key-combo"><kbd>⌘</kbd>+<kbd>S</kbd></span> to save the form again. Host apps that pass
`hotkeys={false}` also turn off this script-save chord so they can own the key. Remapping only the form Save shortcut
does not turn off script save in the code editor.

## Tips

- Select exactly one component to duplicate with <span class="fe-key-combo"><kbd>Ctrl</kbd>+<kbd>D</kbd></span> (Windows/Linux) or
  <span class="fe-key-combo"><kbd>⌘</kbd>+<kbd>D</kbd></span> (macOS).
- If save, undo, or delete does nothing, click outside input fields so Designer receives the key press.
- **Print** also lives under **Menu** → **Print**. See [Print your form](/preview-and-handoff/print-your-form).

## See also

- [Collapse panels and resize the code panel](/meet-the-designer/collapse-panels-and-resize-the-code-panel)
- [Form-level actions in Settings](/behavior-and-validation/form-level-actions-in-settings)
- [Select and edit components](/meet-the-designer/select-and-edit-components)
- [Print your form](/preview-and-handoff/print-your-form)
- [Export and share your form](/preview-and-handoff/export-and-share-your-form)
