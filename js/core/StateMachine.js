/** State pattern: each state owns its enter/update/exit behaviour. */
export class StateMachine {
  #states;
  #current = null;
  name = null;
  constructor(states) {
    this.#states = states;
  }
  go(name, data) {
    this.#current?.exit?.();
    this.name = name;
    this.#current = this.#states[name];
    this.#current.enter?.(data);
  }
  update(dt) {
    this.#current?.update?.(dt);
  }
  is(...names) {
    return names.includes(this.name);
  }
}
