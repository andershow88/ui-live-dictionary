import type { MenuItemConstructorOptions } from 'electron'
import type { Labels } from './labels.ts'

/**
 * What a secondary click offers. A browser has a menu there; an application has to bring its own. It holds what
 * people expect in a text field (cut, copy, paste, the corrections of a misspelled word) and for selected text
 * or a link, and nothing else. Where there is nothing to offer, there is no menu.
 *
 * A demonstration that shows a context menu of its own cancels the browser's event, and this is never asked.
 */
export interface ContextMenuQuestion {
  isEditable: boolean
  selectionText: string
  /** The link under the pointer, when it leads out of the application. */
  outsideLink: string | null
  misspelledWord: string
  dictionarySuggestions: string[]
  editFlags: { canCut: boolean; canCopy: boolean; canPaste: boolean; canSelectAll: boolean }
}

export interface ContextMenuActions {
  replaceMisspelling: (word: string) => void
  openLink: (url: string) => void
  copyLink: (url: string) => void
}

export function contextMenuTemplate(label: Labels, question: ContextMenuQuestion, actions: ContextMenuActions): MenuItemConstructorOptions[] {
  const groups: MenuItemConstructorOptions[][] = []
  if (question.isEditable && question.misspelledWord && question.dictionarySuggestions.length > 0) {
    groups.push(question.dictionarySuggestions.slice(0, 5).map((word) => ({ label: word, click: () => actions.replaceMisspelling(word) })))
  }
  if (question.outsideLink) {
    const link = question.outsideLink
    groups.push([
      { label: label('openLink'), click: () => actions.openLink(link) },
      { label: label('copyLink'), click: () => actions.copyLink(link) },
    ])
  }
  if (question.isEditable) {
    groups.push([
      { label: label('cut'), role: 'cut', enabled: question.editFlags.canCut },
      { label: label('copy'), role: 'copy', enabled: question.editFlags.canCopy },
      { label: label('paste'), role: 'paste', enabled: question.editFlags.canPaste },
      { label: label('selectAll'), role: 'selectAll', enabled: question.editFlags.canSelectAll },
    ])
  } else if (question.selectionText.trim()) {
    groups.push([{ label: label('copy'), role: 'copy', enabled: question.editFlags.canCopy }])
  }
  return groups.flatMap((group, index) => (index === 0 ? group : [{ type: 'separator' as const }, ...group]))
}
