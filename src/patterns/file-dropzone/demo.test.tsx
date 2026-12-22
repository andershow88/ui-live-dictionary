import { describe, expect, it } from 'vitest'
import { validateFile } from './demo'

describe('file dropzone: rejection reasons', () => {
  it('words the reason for a file of an unknown type without an extension', () => {
    const reason = validateFile({ name: 'README', type: 'application/x-unknown', size: 100 }, 25)
    expect(reason).toBe('This file type isn’t supported')
  })
})
