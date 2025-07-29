/**
 * Node Telemetry - A simple OpenTelemetry integration library for Node.js
 *
 * This library provides a clean, simple API for adding telemetry to Node.js applications
 * using OpenTelemetry. It supports both metrics and tracing with minimal configuration.
 */

// Otel components and types
export {
  context,
  metrics,
  propagation,
  trace,
  Attributes,
  AttributeValue,
  Context,
  Exception,
  Link,
  Meter,
  SpanContext,
  SpanOptions,
  SpanStatus,
  SpanStatusCode,
  TimeInput,
  SpanKind,
  Span,
  Tracer,
  ValueType,
} from '@opentelemetry/api';

// Core interfaces
export { ITelemetry, TelemetryConfig } from './domain/interfaces/ITelemetry';

// Factory and utility functions
export {
  TelemetryFactory,
  initTelemetry,
  getTelemetry,
  shutdownTelemetry,
} from './application/TelemetryFactory';

// Concrete implementations (for advanced usage)
export { Telemetry } from './infrastructure/telemetry/Telemetry';
