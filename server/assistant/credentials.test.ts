// @vitest-environment node
import path from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { tilde } from './credentials.ts'

describe('a path as it is shown', () => {
  const original = { home: process.env.HOME, userProfile: process.env.USERPROFILE }
  const home = path.join(path.sep, 'Volumes', 'Disk', 'al')
  beforeEach(() => void (process.env.HOME = process.env.USERPROFILE = home))
  afterEach(() => {
    for (const [name, value] of [['HOME', original.home], ['USERPROFILE', original.userProfile]] as const) {
      if (value === undefined) delete process.env[name]
      else process.env[name] = value
    }
  })

  it('names the home folder ~, and no folder whose name only begins like it', () => {
    expect(tilde(home)).toBe('~')
    expect(tilde(path.join(home, 'shared', '.env'))).toBe(path.join('~', 'shared', '.env'))
    expect(tilde(`${home}ice${path.sep}.env`)).toBe(`${home}ice${path.sep}.env`)
    expect(tilde(path.join(path.sep, 'Volumes', 'Other', '.env'))).toBe(path.join(path.sep, 'Volumes', 'Other', '.env'))
  })
})
