import { useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { EffortGauge } from './EffortGauge'
import { EFFORTS, type Effort } from './protocol'

afterEach(cleanup)

function gauge(start: Effort) {
  const onChange = vi.fn()
  function Host() {
    const [value, setValue] = useState<Effort>(start)
    return (
      <EffortGauge
        value={value}
        onChange={(next) => {
          onChange(next)
          setValue(next)
        }}
      />
    )
  }
  render(<Host />)
  return { slider: screen.getByRole('slider', { name: 'Thinking mode' }), onChange }
}

const at = (slider: HTMLElement) => EFFORTS[Number(slider.getAttribute('aria-valuenow'))]

describe('the gauge of the thinking mode', () => {
  it('steps with the arrow keys, jumps with Home and End, and stops at both ends', () => {
    const { slider } = gauge(EFFORTS[1])
    fireEvent.keyDown(slider, { key: 'ArrowRight' })
    expect(at(slider)).toBe(EFFORTS[2])
    fireEvent.keyDown(slider, { key: 'ArrowDown' })
    expect(at(slider)).toBe(EFFORTS[1])
    fireEvent.keyDown(slider, { key: 'End' })
    expect(at(slider)).toBe(EFFORTS.at(-1))
    fireEvent.keyDown(slider, { key: 'ArrowRight' })
    expect(at(slider)).toBe(EFFORTS.at(-1))
    fireEvent.keyDown(slider, { key: 'Home' })
    fireEvent.keyDown(slider, { key: 'ArrowLeft' })
    expect(at(slider)).toBe(EFFORTS[0])
  })

  it('leaves the arrow keys with a modifier to the browser and to the system', () => {
    // Alt + ← goes back a page: it must not also change how the next answer is paid for.
    const { slider, onChange } = gauge(EFFORTS[2])
    for (const modifier of ['altKey', 'metaKey', 'ctrlKey'] as const) {
      for (const key of ['ArrowLeft', 'ArrowRight', 'Home', 'End']) expect(fireEvent.keyDown(slider, { key, [modifier]: true }), `${modifier} ${key}`).toBe(true)
    }
    expect(onChange).not.toHaveBeenCalled()
    expect(at(slider)).toBe(EFFORTS[2])
  })

  it('shows its focus: the outline has a style, not only a width', () => {
    const { slider } = gauge(EFFORTS[0])
    expect(slider.className).toContain('focus-visible:outline-solid')
  })
})
