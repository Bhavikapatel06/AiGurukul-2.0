import mongoose from 'mongoose';
import { Logger } from '@ai-gurukul/logging';

export interface DatabaseConnectionOptions {
  uri: string;
  dbName?: string;
  logger: Logger;
}

export class DatabaseService {
  private static instance: DatabaseService | null = null;
  private isConnected = false;
  private manualDisconnect = false;
  private connectPromise: Promise<typeof mongoose> | null = null;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private uri: string;
  private dbName?: string;
  private logger: Logger;

  private constructor(options: DatabaseConnectionOptions) {
    this.uri = options.uri;
    this.dbName = options.dbName;
    this.logger = options.logger.child({ module: 'DatabaseService' });
    this.setupListeners();
  }

  public static getInstance(options?: DatabaseConnectionOptions): DatabaseService {
    if (!DatabaseService.instance) {
      if (!options) {
        throw new Error('DatabaseService must be initialized with options before getting instance');
      }
      DatabaseService.instance = new DatabaseService(options);
    }
    return DatabaseService.instance;
  }

  private setupListeners(): void {
    mongoose.connection.on('connected', () => {
      this.isConnected = true;
      if (this.reconnectTimer) {
        clearTimeout(this.reconnectTimer);
        this.reconnectTimer = null;
      }
      this.logger.info('MongoDB connection established successfully');
    });

    mongoose.connection.on('error', (err) => {
      this.isConnected = false;
      this.logger.error({ err }, 'MongoDB connection error encountered');
    });

    mongoose.connection.on('disconnected', () => {
      this.isConnected = false;
      this.logger.warn('MongoDB connection lost.');
      if (!this.manualDisconnect) {
        this.scheduleReconnect(3000);
      }
    });
  }

  public scheduleReconnect(delayMs = 5000, onConnected?: () => void): void {
    if (this.manualDisconnect || this.reconnectTimer || mongoose.connection.readyState === 1) {
      return;
    }
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      if (this.manualDisconnect || mongoose.connection.readyState === 1) return;
      this.connect()
        .then(() => {
          onConnected?.();
        })
        .catch(() => {
          this.scheduleReconnect(Math.min(30000, delayMs * 1.5), onConnected);
        });
    }, delayMs);
    this.reconnectTimer.unref();
  }

  public async connect(): Promise<typeof mongoose> {
    if (this.isConnected && mongoose.connection.readyState === 1) {
      return mongoose;
    }

    if (this.connectPromise) {
      return this.connectPromise;
    }

    this.manualDisconnect = false;
    this.connectPromise = (async () => {
      try {
        this.logger.info(
          { uri: this.sanitizeUri(this.uri), dbName: this.dbName },
          'Connecting to MongoDB...'
        );
        await mongoose.connect(this.uri, {
          ...(this.dbName ? { dbName: this.dbName } : {}),
          maxPoolSize: 20,
          minPoolSize: 2,
          serverSelectionTimeoutMS: 10000,
          connectTimeoutMS: 10000,
          socketTimeoutMS: 45000,
        });
        this.isConnected = true;
        return mongoose;
      } catch (error) {
        this.isConnected = false;
        this.logger.error({ error }, 'Failed to connect to MongoDB');
        throw error;
      } finally {
        this.connectPromise = null;
      }
    })();

    return this.connectPromise;
  }

  public async disconnect(): Promise<void> {
    this.manualDisconnect = true;
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }

    if (!this.isConnected && mongoose.connection.readyState === 0) {
      return;
    }

    try {
      this.logger.info('Closing MongoDB connection gracefully...');
      await mongoose.disconnect();
      this.isConnected = false;
      this.logger.info('MongoDB connection closed');
    } catch (error) {
      this.logger.error({ error }, 'Error while disconnecting from MongoDB');
      throw error;
    }
  }

  public async ping(): Promise<{ healthy: boolean; latencyMs: number }> {
    const start = Date.now();
    try {
      if (mongoose.connection.readyState !== 1 || !mongoose.connection.db) {
        return { healthy: false, latencyMs: Date.now() - start };
      }
      await mongoose.connection.db.admin().ping();
      return { healthy: true, latencyMs: Date.now() - start };
    } catch {
      return { healthy: false, latencyMs: Date.now() - start };
    }
  }

  public get readyState(): number {
    return mongoose.connection.readyState;
  }

  private sanitizeUri(uri: string): string {
    return uri.replace(/\/\/([^:]+):([^@]+)@/, '//***:***@');
  }
}
