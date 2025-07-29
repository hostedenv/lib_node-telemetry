import { Meter } from '@opentelemetry/api';

/**
 * Main telemetry interface that combines tracing and metrics
 * Following interface segregation principle by composing more specific interfaces
 */
export interface ITelemetry {
  /**
   * Initialize the telemetry system
   * @param config Configuration options
   */
  init(config: TelemetryConfig): Promise<void>;

  /**
   * Shutdown the telemetry system gracefully
   */
  shutdown(): Promise<void>;
  /**
   * Retrieves a gauge metric identified by the given name.
   *
   * @param {string} name - The name of the gauge to retrieve.
   * @return {ReturnType<Meter['createGauge']>} The gauge metric associated with the specified name.
   */
  getGauge(name: string): ReturnType<Meter['createGauge']>;
  /**
   * Retrieves a histogram metric by the provided name.
   *
   * @param {string} name - The name of the histogram to retrieve.
   * @return {ReturnType<Meter['createHistogram']>} The histogram object associated with the given name.
   */
  getHistogram(name: string): ReturnType<Meter['createHistogram']>;
  /**
   * Retrieves a counter metric by the given name.
   *
   * @param {string} name - The name of the counter to retrieve.
   * @return {ReturnType<Meter['createCounter']>} The counter object associated with the specified name.
   */
  getCounter(name: string): ReturnType<Meter['createCounter']>;
  /**
   * Retrieves or creates an UpDownCounter instrument with the specified name.
   *
   * @param name The unique name of the UpDownCounter to retrieve or create.
   * @return An UpDownCounter instrument, which allows tracking values that can increase or decrease.
   */
  getUpDownCounter(name: string): ReturnType<Meter['createUpDownCounter']>;
  /**
   * Retrieves an observable gauge with the specified name.
   *
   * @param name The name of the observable gauge to retrieve.
   * @return The observable gauge created using the Meter's `createObservableGauge` method.
   */
  getObservableGauge(name: string): ReturnType<Meter['createObservableGauge']>;
  /**
   * Retrieves an observable counter by the specified name.
   *
   * @param {string} name - The name of the observable counter to retrieve.
   * @return {ReturnType<Meter['createObservableCounter']>} The observable counter object created by the meter.
   */
  getObservableCounter(name: string): ReturnType<Meter['createObservableCounter']>;
  /**
   * Retrieves an observable up-down counter by the given name.
   *
   * @param name The name of the observable up-down counter to retrieve.
   * @return An observable up-down counter instance created using the Meter's `createObservableUpDownCounter` method.
   */
  getObservableUpDownCounter(name: string): ReturnType<Meter['createObservableUpDownCounter']>;
}

/**
 * Configuration options for telemetry
 */
export interface TelemetryConfig {
  /**
   * Application name for identification
   */
  appName: string;

  /**
   * Application version
   */
  appVersion: string;

  /**
   * Environment (production, staging, sandbox development)
   */
  environment: string;

  /**
   * Whether to enable traces
   * @default true
   */
  enableTraces?: boolean;

  /**
   * Endpoint for sending traces
   * @default 'http://localhost:4317/v1/traces'
   */
  tracesEndpoint?: string;

  /**
   * Sampling rate for traces (0.0 to 1.0)
   * @default 1.0
   */
  tracesSamplingRate?: number;

  /**
   * Whether to enable metrics
   * @default true
   */
  enableMetrics?: boolean;

  /**
   * Endpoint for sending metrics
   * @default 'http://localhost:4317/v1/metrics'
   */
  metricsEndpoint?: string;

  /**
   * Metrics export interval in milliseconds
   * @default 60000 (1 minute)
   */
  metricsExportIntervalMillis?: number;

  /**
   * Additional attributes to add to all telemetry
   */
  globalAttributes?: Record<string, any>;

  /**
   * Debug mode - when true, only console processor is used (no OTLP exporter)
   * This is useful for local debugging of span relationships
   * @default false
   */
  debugMode?: boolean;
}
