import {
  CompositePropagator,
  W3CBaggagePropagator,
  W3CTraceContextPropagator,
} from '@opentelemetry/core';
import { Meter, metrics, propagation, trace } from '@opentelemetry/api';
import { BatchSpanProcessor } from '@opentelemetry/sdk-trace-base';
import { NodeSDK, NodeSDKConfiguration } from '@opentelemetry/sdk-node';
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-grpc';
import { OTLPMetricExporter } from '@opentelemetry/exporter-metrics-otlp-grpc';
import { defaultResource, resourceFromAttributes } from '@opentelemetry/resources';
import { MeterProvider, PeriodicExportingMetricReader } from '@opentelemetry/sdk-metrics';
import { NodeTracerProvider, TraceIdRatioBasedSampler } from '@opentelemetry/sdk-trace-node';
import { ATTR_SERVICE_NAME, ATTR_SERVICE_VERSION } from '@opentelemetry/semantic-conventions';

import { ITelemetry, TelemetryConfig } from '../../domain/interfaces/ITelemetry';

/**
 * Main implementation of the ITelemetry interface using OpenTelemetry
 */
export class Telemetry implements ITelemetry {
  private sdk?: NodeSDK;
  private meter?: Meter;
  private initialized = false;
  private meterProvider?: MeterProvider;
  private tracerProvider?: NodeTracerProvider;
  private gauges: Record<string, ReturnType<Meter['createGauge']>> = {};
  private histograms: Record<string, ReturnType<Meter['createHistogram']>> = {};
  private counters: Record<string, ReturnType<Meter['createCounter']>> = {};
  private upDownCounters: Record<string, ReturnType<Meter['createUpDownCounter']>> = {};
  private observableGauges: Record<string, ReturnType<Meter['createObservableGauge']>> = {};
  private observableCounters: Record<string, ReturnType<Meter['createObservableCounter']>> = {};
  private observableUpDownCounters: Record<
    string,
    ReturnType<Meter['createObservableUpDownCounter']>
  > = {};

  /**
   * Initialize the telemetry system
   * @param config Configuration options
   */
  async init(config: TelemetryConfig): Promise<void> {
    if (this.initialized) {
      return;
    }

    const resource = defaultResource().merge(
      resourceFromAttributes({
        [ATTR_SERVICE_NAME]: config.appName,
        [ATTR_SERVICE_VERSION]: config.appVersion,
        ['deployment.environment']: config.environment,
        ...config.globalAttributes,
      }),
    );

    const nodeSDKConfiguration = <NodeSDKConfiguration>{
      resource: resource,
      autoDetectResources: true,
    };

    if (config.enableTraces) {
      const otlpTraceExporter = new OTLPTraceExporter({
        url: config.tracesEndpoint || 'http://localhost:4317',
      });
      const otlpProcessor = new BatchSpanProcessor(otlpTraceExporter);
      const spanProcessors = [otlpProcessor];
      const sampler = new TraceIdRatioBasedSampler(
        config.tracesSamplingRate === undefined ? 1.0 : config.tracesSamplingRate,
      );
      nodeSDKConfiguration.sampler = sampler;
      nodeSDKConfiguration.spanProcessors = spanProcessors;
      this.tracerProvider = new NodeTracerProvider({
        resource,
        sampler: sampler,
        spanProcessors,
      });
      trace.setGlobalTracerProvider(this.tracerProvider);
      propagation.setGlobalPropagator(
        new CompositePropagator({
          propagators: [new W3CTraceContextPropagator(), new W3CBaggagePropagator()],
        }),
      );
    }

    if (config.enableMetrics) {
      const otlpMetricExporter = new OTLPMetricExporter({
        url: config.metricsEndpoint || 'http://localhost:4317',
      });
      nodeSDKConfiguration.metricReader = new PeriodicExportingMetricReader({
        exporter: otlpMetricExporter,
        exportIntervalMillis: config.metricsExportIntervalMillis || 60000,
      });
    }

    this.sdk = new NodeSDK(nodeSDKConfiguration);
    this.sdk.start();
    this.meter = metrics.getMeter(config.appName, config.appVersion);
    this.initialized = true;
  }

  /**
   * Shutdown the telemetry system gracefully
   */
  async shutdown(): Promise<void> {
    if (!this.initialized) {
      return;
    }

    const shutdownPromises: Promise<void>[] = [];

    if (this.tracerProvider) {
      shutdownPromises.push(this.tracerProvider.shutdown());
    }

    if (this.meterProvider) {
      shutdownPromises.push(this.meterProvider.shutdown());
    }

    await Promise.all(shutdownPromises);
    this.initialized = false;
  }

  private ensureInitialized(): void {
    if (!this.initialized) {
      throw new Error('telemetry has not been initialized');
    }
  }

  public getGauge(name: string): ReturnType<Meter['createGauge']> {
    this.ensureInitialized();
    if (!this.gauges[name]) {
      this.gauges[name] = (this.meter as Meter).createGauge(name);
    }
    return this.gauges[name];
  }

  public getHistogram(name: string): ReturnType<Meter['createHistogram']> {
    this.ensureInitialized();
    if (!this.histograms[name]) {
      this.histograms[name] = (this.meter as Meter).createHistogram(name);
    }
    return this.histograms[name];
  }

  public getCounter(name: string): ReturnType<Meter['createCounter']> {
    this.ensureInitialized();
    if (!this.counters[name]) {
      this.counters[name] = (this.meter as Meter).createCounter(name);
    }
    return this.counters[name];
  }

  public getObservableGauge(name: string): ReturnType<Meter['createObservableGauge']> {
    this.ensureInitialized();
    if (!this.observableGauges[name]) {
      this.observableGauges[name] = (this.meter as Meter).createObservableGauge(name);
    }
    return this.observableGauges[name];
  }
  public getObservableCounter(name: string): ReturnType<Meter['createObservableCounter']> {
    this.ensureInitialized();
    if (!this.observableCounters[name]) {
      this.observableCounters[name] = (this.meter as Meter).createObservableCounter(name);
    }
    return this.observableCounters[name];
  }
  public getObservableUpDownCounter(
    name: string,
  ): ReturnType<Meter['createObservableUpDownCounter']> {
    this.ensureInitialized();
    if (!this.observableUpDownCounters[name]) {
      this.observableUpDownCounters[name] = (this.meter as Meter).createObservableUpDownCounter(
        name,
      );
    }
    return this.observableUpDownCounters[name];
  }

  public getUpDownCounter(name: string): ReturnType<Meter['createUpDownCounter']> {
    this.ensureInitialized();
    if (!this.upDownCounters[name]) {
      this.upDownCounters[name] = (this.meter as Meter).createUpDownCounter(name);
    }
    return this.upDownCounters[name];
  }
}
