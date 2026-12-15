const test = require('brittle')
const { AsyncLocalStorage } = require('.')

test('run sets the store for the duration of the call', (t) => {
  const storage = new AsyncLocalStorage()

  const result = storage.run(
    1,
    (a, b) => {
      t.is(storage.getStore(), 1)
      return a + b
    },
    2,
    3
  )

  t.is(result, 5)
  t.is(storage.getStore(), undefined)
})

test('run propagates across await', async (t) => {
  const storage = new AsyncLocalStorage()

  await storage.run(1, async () => {
    await null
    t.is(storage.getStore(), 1)
  })
})

test('run propagates to promise reactions created inside it', async (t) => {
  const storage = new AsyncLocalStorage()

  let resolve
  const promise = new Promise((r) => (resolve = r))

  const reaction = storage.run(1, () => promise.then(() => storage.getStore()))

  resolve()

  t.is(await reaction, 1)
})

test('run restores the outer store when the function throws', (t) => {
  const storage = new AsyncLocalStorage()

  storage.run(1, () => {
    t.exception(() =>
      storage.run(2, () => {
        throw new Error('boom')
      })
    )

    t.is(storage.getStore(), 1)
  })
})

test('nested run with separate instances', async (t) => {
  const a = new AsyncLocalStorage()
  const b = new AsyncLocalStorage()

  await a.run(1, () =>
    b.run(2, async () => {
      await a.run(3, async () => {
        await null
        t.is(a.getStore(), 3)
        t.is(b.getStore(), 2)
      })

      t.is(a.getStore(), 1)
      t.is(b.getStore(), 2)
    })
  )
})

test('exit clears the store', (t) => {
  const storage = new AsyncLocalStorage({ defaultValue: 0 })

  storage.run(1, () => {
    storage.exit(() => {
      t.is(storage.getStore(), undefined)
    })

    t.is(storage.getStore(), 1)
  })
})

test('run with undefined store does not fall back to default value', (t) => {
  const storage = new AsyncLocalStorage({ defaultValue: 0 })

  t.is(storage.getStore(), 0)

  storage.run(undefined, () => {
    t.is(storage.getStore(), undefined)
  })
})

test('disable until next run', (t) => {
  const storage = new AsyncLocalStorage()

  storage.run(1, () => {
    storage.disable()
    t.is(storage.getStore(), undefined)

    storage.run(2, () => {
      t.is(storage.getStore(), 2)
    })
  })
})

test('name', (t) => {
  t.is(new AsyncLocalStorage().name, '')
  t.is(new AsyncLocalStorage({ name: 'foo' }).name, 'foo')
})

test('bind', (t) => {
  const storage = new AsyncLocalStorage()

  const bound = storage.run(1, () =>
    AsyncLocalStorage.bind(function (a) {
      return [this, a, storage.getStore()]
    })
  )

  const receiver = {}

  t.alike(bound.call(receiver, 2), [receiver, 2, 1])
})

test('snapshot', (t) => {
  const storage = new AsyncLocalStorage()

  const runInSnapshot = storage.run(1, () => AsyncLocalStorage.snapshot())

  storage.run(2, () => {
    t.is(runInSnapshot((a) => [a, storage.getStore()], 3).join(), '3,1')
    t.is(storage.getStore(), 2)
  })
})
