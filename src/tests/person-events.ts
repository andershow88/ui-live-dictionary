/**
 * Events as a person makes them, for tests.
 *
 * A browser marks what a person does with `isTrusted`, and code that must not take the event of a script for the
 * person's asks for that mark. Nothing a test dispatches is ever trusted, and the mark cannot be set. After
 * `hearPeople(types)` every listener for these types hears an event that was sent with `fromPerson()` as a trusted
 * one, and every other event as it is: dispatched by a script.
 */
const people = new WeakSet<Event>()

/** Marks an event as a person's: a listener that `hearPeople()` reaches sees it as trusted. */
export function fromPerson<E extends Event>(event: E): E {
  people.add(event)
  return event
}

/** The same event, seen as a trusted one. Everything else is the event's own. */
function trusted(event: Event): Event {
  return new Proxy(event, {
    get(target, key) {
      if (key === 'isTrusted') return true
      const value: unknown = Reflect.get(target, key, target)
      return typeof value === 'function' ? (value as (...args: unknown[]) => unknown).bind(target) : value
    },
  })
}

/**
 * From now on a listener that is added for one of `types` hears the events of people as such. Returns what puts the
 * page back as it was: call it after the mocks of a test have been restored.
 */
export function hearPeople(types: readonly string[]): () => void {
  const { addEventListener: add, removeEventListener: remove } = EventTarget.prototype
  /** What is added in place of a listener, so that it can be removed again. */
  const views = new WeakMap<EventListener, EventListener>()
  const view = (listener: EventListener): EventListener => {
    let seen = views.get(listener)
    if (!seen) {
      seen = function (this: unknown, event: Event) {
        return listener.call(this, people.has(event) ? trusted(event) : event)
      }
      views.set(listener, seen)
    }
    return seen
  }
  EventTarget.prototype.addEventListener = function (this: EventTarget, type: string, listener: EventListenerOrEventListenerObject | null, options?: boolean | AddEventListenerOptions) {
    return add.call(this, type, typeof listener === 'function' && types.includes(type) ? view(listener) : listener, options)
  }
  EventTarget.prototype.removeEventListener = function (this: EventTarget, type: string, listener: EventListenerOrEventListenerObject | null, options?: boolean | EventListenerOptions) {
    return remove.call(this, type, typeof listener === 'function' && types.includes(type) ? (views.get(listener) ?? listener) : listener, options)
  }
  return () => {
    EventTarget.prototype.addEventListener = add
    EventTarget.prototype.removeEventListener = remove
  }
}
