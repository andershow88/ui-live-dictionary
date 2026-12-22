import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { DemoController, type StageBinding } from './controller'
import type { ScriptBuilder } from '../script/builder'
import type { ScriptContext, ScriptItem, StageSettings } from '../script/types'

/*
 * The controller without a stage around it: a root element, a script and a clock that follows the animation frames of
 * the test. What a stage adds is tested with the demos (src/tests/pattern-contract.tsx).
 */
describe('the controller of a demonstration', () => {
  let root: HTMLElement
  let controller: DemoController
  let settings: StageSettings
  const context = (config: Record<string, unknown> = {}) => ({ config, variant: 'enhanced', size: 'stage' }) as unknown as ScriptContext
  const bind = (script: (b: ScriptBuilder, context: ScriptContext) => ScriptItem[], config?: Record<string, unknown>, stepCount = 0) =>
    controller.attach({ root, script, context: context(config), translate: undefined, stepCount, getSettings: () => settings, getApi: () => ({}), getTimeline: () => null } as unknown as StageBinding)
  const state = () => controller.getSnapshot()

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance', 'setTimeout', 'clearTimeout', 'Date'] })
    root = document.createElement('div')
    document.body.append(root)
    settings = { showCaptions: true, showNotices: true, showClickIndicators: true }
    controller = new DemoController()
  })
  afterEach(() => {
    controller.dispose()
    root.remove()
    // The frame loop is shared by all clocks and ends with its next frame: a frame of this test's timers.
    vi.advanceTimersByTime(50)
    vi.useRealTimers()
    vi.restoreAllMocks()
  })
  const pass = (ms: number) => vi.advanceTimersByTimeAsync(ms)

  it('is at rest again when its stage goes away while it plays: another pattern may take the place', async () => {
    bind((b) => [b.wait(5000)])
    controller.play()
    await pass(500)
    expect(state()).toMatchObject({ status: 'playing' })
    expect(state().progress).toBeGreaterThan(0)
    controller.pause()
    controller.detach(root)
    expect(state()).toMatchObject({ status: 'idle', progress: 0, ready: false })
    // The next stage plays from its start, and its clock runs.
    bind((b) => [b.wait(1000)])
    controller.togglePlay()
    await pass(2000)
    expect(state().status).toBe('finished')
  })

  it('goes on with the steps it had paused', async () => {
    controller.setMode('step')
    bind(() => [], undefined, 4)
    controller.togglePlay()
    await pass(100)
    expect(state()).toMatchObject({ stepPlaying: true, step: 0 })
    controller.togglePlay()
    await pass(8000)
    expect(state()).toMatchObject({ status: 'paused', step: 0 })
    controller.togglePlay()
    await pass(2000)
    expect(state()).toMatchObject({ status: 'idle', stepPlaying: true, step: 1 })
  })

  it('stays at the step somebody chooses while the steps play or are paused', async () => {
    controller.setMode('step')
    bind(() => [], undefined, 6)
    controller.play()
    await pass(100)
    controller.setStep(4)
    await pass(8000)
    expect(state()).toMatchObject({ step: 4, stepPlaying: false })
    controller.play()
    await pass(100)
    controller.pause()
    controller.previousStep()
    // The clock runs: what the step shows can move there.
    expect(controller.clock.paused).toBe(false)
    expect(state()).toMatchObject({ step: 3, status: 'idle' })
  })

  it('follows a switch of the captions in the middle of a run', async () => {
    bind((b) => [b.caption('One'), b.wait(500), b.caption('Two'), b.wait(500)])
    const caption = vi.spyOn(controller.overlay, 'setCaption')
    controller.play()
    await pass(100)
    settings = { ...settings, showCaptions: false }
    await pass(700)
    expect(caption.mock.calls.map(([text]) => text).filter(Boolean)).toEqual(['One'])
  })

  describe('when the configuration changes in the middle of a run', () => {
    const script = (b: ScriptBuilder, { config }: ScriptContext) => [b.caption(config.several ? 'Several open' : 'One opens'), b.wait(6000)]

    it('starts afresh if it asks for another script, once the change has come to rest', async () => {
      bind(script, { several: false, stiffness: 100 })
      controller.play()
      await pass(1000)
      const before = state().resetKey
      controller.refreshScript(context({ several: true, stiffness: 100 }))
      await pass(200)
      expect(state()).toMatchObject({ status: 'playing', resetKey: before })
      await pass(300)
      // A new stage is asked for, and it will play.
      expect(state().resetKey).toBe(before + 1)
      bind(script, { several: true, stiffness: 100 })
      expect(state().status).toBe('playing')
    })

    it('goes on if the script is the same: the change is seen live', async () => {
      bind(script, { several: false, stiffness: 100 })
      controller.play()
      await pass(1000)
      const before = state()
      controller.refreshScript(context({ several: false, stiffness: 300 }))
      // There and back again counts as no change.
      controller.refreshScript(context({ several: true, stiffness: 300 }))
      controller.refreshScript(context({ several: false, stiffness: 300 }))
      await pass(1000)
      expect(state()).toMatchObject({ status: 'playing', resetKey: before.resetKey })
      expect(state().progress).toBeGreaterThan(before.progress)
    })

    it('waits while it is paused, and starts afresh when it is resumed', async () => {
      bind(script, { several: false })
      controller.play()
      await pass(500)
      controller.pause()
      const before = state().resetKey
      controller.refreshScript(context({ several: true }))
      await pass(1000)
      expect(state()).toMatchObject({ status: 'paused', resetKey: before })
      controller.resume()
      expect(state().resetKey).toBe(before + 1)
    })
  })

  it('ends everything a failing script had begun', async () => {
    const reported = vi.spyOn(console, 'error').mockImplementation(() => undefined)
    bind((b) => [
      b.caption('Shown'),
      b.parallel(
        // Shows how long the pointer has been held, frame by frame, until its time is over or the run ends.
        b.hold(5000),
        b.call(() => {
          throw new Error('nothing there')
        }),
      ),
    ])
    controller.play()
    await pass(1000)
    expect(state()).toMatchObject({ status: 'idle', progress: 0, error: 'nothing there' })
    expect(controller.overlay.getSnapshot()).toMatchObject({ caption: null })
    expect(controller.overlay.pointer).toMatchObject({ visible: false, holdProgress: null })
    expect(reported).toHaveBeenCalledTimes(1)
  })
})
