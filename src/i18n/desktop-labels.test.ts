import { describe, expect, it } from 'vitest'
import { LABELS } from '../../desktop/labels'
import bundle from './de'

/**
 * The menu bar of the desktop application is shown by the system, outside the window, so its texts are kept
 * with the desktop application (desktop/labels.ts) and not in the dictionary. Where the menu bar names
 * something the application names too (a page, its keyboard shortcuts), both must say the same.
 */
describe('the menu bar of the desktop application', () => {
  const german = (english: string) => bundle.dictionary[english]

  it('calls a page what the application calls it', () => {
    // English is the key of the application's texts.
    expect(LABELS.en.allPatterns).toBe('All Patterns')
    expect(LABELS.de.allPatterns).toBe(german('All Patterns'))
    expect(LABELS.en.favorites).toBe('Favorites')
    expect(LABELS.de.favorites).toBe(german('Favorites'))
    expect(LABELS.en.assistant).toBe('Assistant')
    expect(LABELS.de.assistant).toBe(german('Assistant'))
    expect(LABELS.en.settings).toBe('Settings…')
    expect(LABELS.de.settings).toBe(`${german('Settings')} …`)
  })

  it('calls the keyboard shortcuts what the application calls them', () => {
    expect(LABELS.en.shortcuts.toLowerCase()).toBe('keyboard shortcuts')
    expect(LABELS.de.shortcuts).toBe(german('Keyboard shortcuts'))
  })

  it('uses the word of the application for pattern requests', () => {
    expect(german('Pattern requests')).toBeTruthy()
    expect(LABELS.de.chooseProjectFolderMessage).toContain(german('Pattern requests'))
    expect(LABELS.en.chooseProjectFolderMessage).toContain('Pattern requests')
  })
})
