/**
 * Logger utility for production-safe logging
 * 
 * In production, console methods are disabled to prevent sensitive data leakage.
 * In development, logs are displayed normally.
 * 
 * Future: Can be extended to integrate with Sentry, LogRocket, Datadog, etc.
 */

const isDevelopment = process.env.NODE_ENV === 'development';

type LogLevel = 'error' | 'warn' | 'info' | 'debug' | 'log';

interface LogContext {
  [key: string]: unknown;
}

class Logger {
  private shouldLog(level: LogLevel): boolean {
    // Always log in development
    if (isDevelopment) {
      return true;
    }

    // In production, only log errors and warnings
    // This prevents console.log/info/debug from appearing in production
    return level === 'error' || level === 'warn';
  }

  error(message: string, error?: unknown, context?: LogContext): void {
    if (!this.shouldLog('error')) {
      return;
    }

    const logData: unknown[] = [message];
    
    if (error) {
      logData.push(error);
    }
    
    if (context && Object.keys(context).length > 0) {
      logData.push(context);
    }

    console.error(...logData);
  }

  warn(message: string, context?: LogContext): void {
    if (!this.shouldLog('warn')) {
      return;
    }

    if (context && Object.keys(context).length > 0) {
      console.warn(message, context);
    } else {
      console.warn(message);
    }
  }

  info(message: string, context?: LogContext): void {
    if (!this.shouldLog('info')) {
      return;
    }

    if (context && Object.keys(context).length > 0) {
      console.info(message, context);
    } else {
      console.info(message);
    }
  }

  debug(message: string, context?: LogContext): void {
    if (!this.shouldLog('debug')) {
      return;
    }

    if (context && Object.keys(context).length > 0) {
      console.debug(message, context);
    } else {
      console.debug(message);
    }
  }

  log(message: string, context?: LogContext): void {
    if (!this.shouldLog('log')) {
      return;
    }

    if (context && Object.keys(context).length > 0) {
      console.log(message, context);
    } else {
      console.log(message);
    }
  }
}

// Export singleton instance
export const logger = new Logger();

