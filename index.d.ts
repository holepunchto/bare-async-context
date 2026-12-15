export interface AsyncLocalStorageOptions<T> {
  /** The value returned by `getStore()` when no store is set. Defaults to `undefined`. */
  defaultValue?: T
  /** The name of the instance. Defaults to an empty string. */
  name?: string
}

/**
 * Stores state that follows the asynchronous flow of execution, such as across
 * promise continuations, with the same API as `AsyncLocalStorage` in Node.js.
 */
export class AsyncLocalStorage<T> {
  constructor(opts?: AsyncLocalStorageOptions<T>)

  /** The name of the instance, or an empty string if it has none. */
  readonly name: string

  /**
   * Returns the current store, or the default value if no store is set or the
   * instance is disabled.
   */
  getStore(): T | undefined

  /**
   * Runs `fn` with `store` as the current store, which then follows any
   * asynchronous work started by `fn`. Enables the instance if it was
   * disabled.
   */
  run<R, A extends unknown[]>(store: T, fn: (...args: A) => R, ...args: A): R

  /** Runs `fn` with no current store. */
  exit<R, A extends unknown[]>(fn: (...args: A) => R, ...args: A): R

  /**
   * Disables the instance, making `getStore()` return the default value until
   * `run()` is called again.
   */
  disable(): void

  /** Binds `fn` to the current execution context. */
  static bind<F extends (...args: any[]) => unknown>(fn: F): F

  /**
   * Captures the current execution context and returns a function that runs
   * another function in it.
   */
  static snapshot(): <R, A extends unknown[]>(fn: (...args: A) => R, ...args: A) => R
}
