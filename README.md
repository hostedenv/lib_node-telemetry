# @hostedenv/lib_node-telemetry

OpenTelemetry bootstrap for Hostedenv Node services.

Prefer `@opentelemetry/sdk-node` for new services unless you need this shared helper.

## Install

```bash
npm install @hostedenv/lib_node-telemetry --registry=https://npm.pkg.github.com
```

## Usage

```ts
import { initTelemetry, getTelemetry } from '@hostedenv/lib_node-telemetry';

await initTelemetry({
  appName: 'example',
  appVersion: '0.1.0',
  environment: 'local',
  enableTraces: true,
  enableMetrics: true,
});

getTelemetry().getCounter('requests').add(1);
```

Traces and metrics stay off unless enabled. Sampling rate `0` is honored. Default OTLP endpoint is `http://localhost:4317`.

## License

MIT. See [LICENSE](LICENSE).
