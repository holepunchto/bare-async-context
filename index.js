const binding = require('./binding')

const UNDEFINED = Symbol('bare.async-context.undefined')

exports.AsyncLocalStorage = class AsyncLocalStorage {
  constructor(opts = {}) {
    const { name = '', defaultValue } = opts

    this._variable = Symbol(name)
    this._name = `${name}`
    this._defaultValue = defaultValue
    this._enabled = true
  }

  get name() {
    return this._name
  }

  getStore() {
    if (this._enabled === false) return this._defaultValue

    const store = binding.get(this._variable)

    if (store === undefined) return this._defaultValue
    if (store === UNDEFINED) return undefined

    return store
  }

  run(store, fn, ...args) {
    this._enabled = true

    return binding.run(this._variable, store === undefined ? UNDEFINED : store, () => fn(...args))
  }

  exit(fn, ...args) {
    return this.run(undefined, fn, ...args)
  }

  disable() {
    this._enabled = false
  }

  static bind(fn) {
    const snapshot = binding.snapshot()

    return function (...args) {
      return binding.restore(snapshot, () => fn.apply(this, args))
    }
  }

  static snapshot() {
    const snapshot = binding.snapshot()

    return function (fn, ...args) {
      return binding.restore(snapshot, () => fn(...args))
    }
  }
}
