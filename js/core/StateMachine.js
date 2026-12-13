/** Each game state owns its entry and per-frame behaviour. */
export class StateMachine {
  #states;
  #current = null;
  name = null;
  constructor(states) {
    this.#states = states;
  }
  go(name) {
    this.name = name;
    this.#current = this.#states[name];
    this.#current.enter?.();
  }
  update(dt) {
    this.#current?.update?.(dt);
  }
  is(...names) {
    return names.includes(this.name);
  }
}
