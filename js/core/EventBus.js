/** Observer pattern: systems talk through named events, never through each other. */
export class EventBus {
  #handlers = new Map();
  on(event, fn) {
    if (!this.#handlers.has(event)) this.#handlers.set(event, []);
    this.#handlers.get(event).push(fn);
  }
  emit(event, payload) {
    (this.#handlers.get(event) ?? []).forEach((fn) => fn(payload));
  }
}
