# bare-async-context

Async context propagation for Bare. Provides an `AsyncLocalStorage` that follows the Node.js API.

```
npm i bare-async-context
```

## Usage

```js
const { AsyncLocalStorage } = require('bare-async-context')

const storage = new AsyncLocalStorage()

storage.run({ id: 1 }, async () => {
  await null

  storage.getStore() // { id: 1 }
})
```

## License

Apache-2.0
