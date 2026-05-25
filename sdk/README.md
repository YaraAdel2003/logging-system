# Logging System SDK

Minimal server SDK for sending logs to the logging system backend.

## Usage

```js
const logger = require("logging-system-sdk");

logger.init({
  apiKey: "your-api-key",
  appName: "my-app",
  baseURL: "http://localhost:5000/api",
});

await logger.log({
  message: "Payment request failed",
  level: "ERROR",
});
```

## API

- `init({ apiKey, appName, baseURL })`
- `log({ message, level })`

Supported levels:

- `INFO`
- `WARN`
- `ERROR`
