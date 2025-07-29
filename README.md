# Node Telemetry

A simple, clean OpenTelemetry integration library for Node.js applications to generate metrics and traces.

## Features

- 📊 **Metrics**: Record counters, gauges, histograms, and timers
- 🔍 **Tracing**: Create spans, add attributes, and record exceptions
- 🧩 **Clean Architecture**: Follows clean architecture principles with clear separation of concerns
- 🔌 **Interface Segregation**: Uses interface segregation principle for flexible implementation
- 🚀 **Simple API**: Easy-to-use API with minimal configuration
- 🛠️ **Configurable**: Supports custom endpoints, sampling rates, and more

## Installation

```bash
npm install node-telemetry
```

## Quick Start

```typescript
import { initTelemetry, getTelemetry, shutdownTelemetry } from 'node-telemetry';

async function main() {
  // Initialize telemetry
  await initTelemetry({
    appName: 'my-service',
    appVersion: '1.0.0',
    environment: 'production'
  });

  const telemetry = getTelemetry();

  // Record a metric
  telemetry.metrics.recordCounter('api_requests', 1, {
    endpoint: '/users',
    method: 'GET'
  });

  // Create a span
  const span = telemetry.tracer.startSpan('process-request');

  try {
    // Your business logic here

    // Add attributes to the span
    span.setAttributes({
      'request.id': '12345',
      'user.id': '789'
    });

    // End the span
    span.end();
  } catch (error) {
    // Record the error
    span.recordException(error as Error);
    span.end();
  }

  // Shutdown telemetry when your application exits
  await shutdownTelemetry();
}
```

## Tracing API

The tracing API allows you to create spans, add attributes, and record exceptions. It's accessible through the `tracer` property of the telemetry instance.

### Creating Spans

```typescript
// Start a new span
const span = telemetry.tracer.startSpan('operation-name');

// Start a span with attributes
const spanWithAttributes = telemetry.tracer.startSpan('operation-name', {
  attributes: {
    'operation.id': '12345',
    'user.id': 'abc123'
  }
});

// Create a child span using nested context
const parentSpan = telemetry.tracer.startSpan('parent-operation');
const nestedContext = telemetry.tracer.getNestedContext(parentSpan);
const childSpan = telemetry.tracer.startSpan('child-operation', {}, nestedContext);

// End a span
span.end();

// End a span with a specific timestamp
span.end(Date.now());
```

### Using Active Spans

```typescript
// Get the active context
const activeContext = telemetry.tracer.getActiveContext();

// Get a span from a context
const spanFromContext = telemetry.tracer.getSpanFromContext(activeContext);

// Start an active span and execute a function within its context
const result = telemetry.tracer.startActiveSpan(
  'operation-name',
  {
    attributes: {
      'operation.type': 'database-query'
    }
  },
  activeContext,
  (span) => {
    // This code runs with the span active in the current context
    try {
      // Your code here
      return 'result';
    } finally {
      span.end();
    }
  }
);
```

### Adding Attributes to Spans

```typescript
// Add a single attribute to a span
span.setAttribute('request.id', '12345');

// Add multiple attributes to a span
span.setAttributes({
  'user.id': 'abc123',
  'operation.type': 'database-query'
});
```

### Recording Exceptions

```typescript
try {
  // Your code that might throw an error
} catch (error) {
  // Record the exception in the span
  span.recordException(error as Error);
}
```

### Adding Events to Spans

```typescript
// Add an event to a span
span.addEvent('cache-miss');

// Add an event with attributes
span.addEvent('cache-miss', {
  'key': 'user-profile',
  'cache.name': 'user-cache'
});

// Add an event with a timestamp
span.addEvent('cache-miss', {
  'key': 'user-profile'
}, Date.now());
```

### Setting Span Status

```typescript
import { SpanStatusCode } from 'node-telemetry';

// Set span status to OK
span.setStatus({ code: SpanStatusCode.OK });

// Set span status to ERROR with a message
span.setStatus({
  code: SpanStatusCode.ERROR,
  message: 'Failed to process request'
});
```

### Tracer with Attributes

```typescript
// Create a tracer with additional attributes
const tracerWithAttributes = telemetry.tracer.withAttribute('component', 'auth-service');

// All spans created with this tracer will have the 'component' attribute
const span = tracerWithAttributes.startSpan('authenticate-user');
```

## Metrics API

The metrics API allows you to record various types of metrics. It's accessible through the `metrics` property of the telemetry instance.

### Counters

Counters are used to measure a value that increases over time, such as the number of requests:

```typescript
// Record a counter with a value of 1
telemetry.metrics.recordCounter('api_requests', 1);

// Record a counter with attributes
telemetry.metrics.recordCounter('api_requests', 1, {
  'endpoint': '/users',
  'method': 'GET',
  'status': 200
});
```

### Gauges

Gauges are used to measure a value that can go up and down, such as memory usage:

```typescript
// Record the current memory usage
const memoryUsage = process.memoryUsage().heapUsed;
telemetry.metrics.recordGauge('memory_usage', memoryUsage);

// Record with attributes
telemetry.metrics.recordGauge('active_connections', 42, {
  'server': 'api-1',
  'region': 'us-west-2'
});
```

### Histograms

Histograms are used to measure the distribution of values, such as request durations:

```typescript
// Record a request duration
telemetry.metrics.recordHistogram('request_duration', 123.45);

// Record with attributes
telemetry.metrics.recordHistogram('request_duration', 123.45, {
  'endpoint': '/users',
  'method': 'GET'
});
```

### Timers

Timers are used to measure the duration of operations:

```typescript
// Start a timer
const stopTimer = telemetry.metrics.startTimer('operation_duration');

// Do some work
await someAsyncOperation();

// Stop the timer and record the duration
stopTimer();

// Timer with attributes
const stopTimerWithAttributes = telemetry.metrics.startTimer('operation_duration', {
  'operation': 'database-query',
  'table': 'users'
});

// Do some work
await someDatabaseQuery();

// Stop the timer
stopTimerWithAttributes();
```

### Metrics with Attributes

```typescript
// Create a metrics instance with additional attributes
const metricsWithAttributes = telemetry.metrics.withAttribute('component', 'auth-service');

// All metrics recorded with this instance will have the 'component' attribute
metricsWithAttributes.recordCounter('auth_attempts', 1);
```

## Configuration Options

The telemetry system can be configured with various options:

| Option                        | Type | Description | Default |
|-------------------------------|------|-------------|---------|
| `appName`                     | string | Name of the service | Required |
| `appVersion`                  | string | Version of the service | Required |
| `environment`                 | string | Environment (production, staging, development) | Required |
| `enableTraces`                | boolean | Whether to enable tracing | `true` |
| `enableMetrics`               | boolean | Whether to enable metrics | `true` |
| `tracesEndpoint`              | string | Endpoint for sending traces | `http://localhost:4318/v1/traces` |
| `metricsEndpoint`             | string | Endpoint for sending metrics | `http://localhost:4318/v1/metrics` |
| `globalAttributes`            | object | Attributes to add to all telemetry | `{}` |
| `tracesSamplingRate`          | number | Sampling rate for traces (0.0 to 1.0) | `1.0` |
| `metricsExportIntervalMillis` | number | Interval for exporting metrics in milliseconds | `60000` (1 minute) |

### Example Configuration

```typescript
await initTelemetry({
  appName: 'my-service',
  appVersion: '1.0.0',
  environment: 'production',
  enableTraces: true,
  enableMetrics: true,
  tracesEndpoint: 'https://otel-collector.example.com/v1/traces',
  metricsEndpoint: 'https://otel-collector.example.com/v1/metrics',
  globalAttributes: {
    'deployment.region': 'us-west-2',
    'service.team': 'backend'
  },
  tracesSamplingRate: 0.5, // Sample 50% of traces
  metricsExportIntervalMillis: 30000 // Export metrics every 30 seconds
});
```

## Architecture

This library follows clean architecture principles with a clear separation of concerns:

### Core Layer

- **Interfaces**: Defines the contract for telemetry functionality
  - `ITracer`: Interface for tracing operations
  - `IMetrics`: Interface for metrics operations
  - `ITelemetry`: Combines tracing and metrics functionality

### Infrastructure Layer

- **OpenTelemetry Implementations**: Concrete implementations of the core interfaces
  - `OpenTelemetryTracer`: Implements `ITracer` using OpenTelemetry
  - `OpenTelemetryMetrics`: Implements `IMetrics` using OpenTelemetry
  - `Telemetry`: Implements `ITelemetry` combining both tracer and metrics

### Application Layer

- **Factory and Utilities**: Simplifies creation and management of telemetry instances
  - `TelemetryFactory`: Creates and initializes telemetry instances
  - Utility functions for managing a global telemetry instance

### Presentation Layer

- **Examples**: Demonstrates how to use the library in real applications
  - `basic-initialization.ts`: Shows how to initialize the telemetry system
  - `tracing-example.ts`: Demonstrates various tracing capabilities
  - `metrics-example.ts`: Shows how to use different types of metrics
  - `complete-example.ts`: A comprehensive example with a simulated API server

You can find these examples in the `src/presentation/examples` directory. To run them:

```typescript
// Run a specific example
import { basicInitializationExample } from '@hostedenv/lib_node-telemetry/dist/presentation/examples';
await basicInitializationExample();

// Or run all examples sequentially
import { runAllExamples } from '@hostedenv/lib_node-telemetry/dist/presentation/examples';
await runAllExamples();
```

## Advanced Usage

### Creating Custom Telemetry Instances

```typescript
import { TelemetryFactory } from 'node-telemetry';

// Create a custom telemetry instance
const telemetry = await TelemetryFactory.create({
  appName: 'component-name',
  appVersion: '1.0.0',
  environment: 'production'
});

// Use the instance
const span = telemetry.tracer.startSpan('operation');
// ...
span.end();

// Shutdown when done
await telemetry.shutdown();
```

### Nested Spans

```typescript
// Create a parent span
const parentSpan = telemetry.tracer.startSpan('parent-operation');

// Add attributes to the parent span
parentSpan.setAttributes({
  'operation.level': 'parent',
  'operation.id': '1'
});

// Create a nested context from the parent span
const nestedContext = telemetry.tracer.getNestedContext(parentSpan);

// Create a child span with the nested context
const childSpan = telemetry.tracer.startSpan('child-operation', {}, nestedContext);

// Add attributes to the child span
childSpan.setAttributes({
  'operation.level': 'child',
  'operation.id': '1.1'
});

// End the child span
childSpan.end();

// End the parent span
parentSpan.end();
```

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is licensed under the Proprietary License - see the LICENSE file for details.
