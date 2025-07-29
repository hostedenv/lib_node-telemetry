import { ITelemetry, TelemetryConfig } from '../domain/interfaces/ITelemetry';
import { Telemetry } from '../infrastructure/telemetry/Telemetry';

/**
 * Factory for creating and initializing telemetry instances
 */
export class TelemetryFactory {
  /**
   * Create and initialize a new telemetry instance
   * @param config Configuration options
   * @returns Initialized telemetry instance
   */
  static async create(config: TelemetryConfig): Promise<ITelemetry> {
    const telemetry = new Telemetry();
    await telemetry.init(config);
    return telemetry;
  }
}

/**
 * Default singleton instance of telemetry
 * Useful for applications that want a global telemetry instance
 */
let defaultTelemetry: ITelemetry | null = null;

/**
 * Initialize the default telemetry instance
 * @param config Configuration options
 * @returns The initialized default telemetry instance
 */
export async function initTelemetry(config: TelemetryConfig): Promise<ITelemetry> {
  if (defaultTelemetry) {
    return defaultTelemetry;
  }

  defaultTelemetry = await TelemetryFactory.create(config);
  return defaultTelemetry;
}

/**
 * Get the default telemetry instance
 * @throws Error if the default telemetry instance has not been initialized
 * @returns The default telemetry instance
 */
export function getTelemetry(): ITelemetry {
  if (!defaultTelemetry) {
    throw new Error('Telemetry has not been initialized. Call initTelemetry first.');
  }

  return defaultTelemetry;
}

/**
 * Shutdown the default telemetry instance
 */
export async function shutdownTelemetry(): Promise<void> {
  if (defaultTelemetry) {
    await defaultTelemetry.shutdown();
    defaultTelemetry = null;
  }
}
