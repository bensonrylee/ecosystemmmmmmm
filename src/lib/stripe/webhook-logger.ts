/**
 * Webhook Event Logger
 * 
 * Logs webhook events for monitoring and debugging
 */

export interface WebhookLog {
  id: string;
  eventId: string;
  eventType: string;
  status: 'received' | 'processing' | 'success' | 'failed';
  error?: string;
  metadata?: Record<string, any>;
  timestamp: Date;
  processingTime?: number;
}

class WebhookLogger {
  private logs: WebhookLog[] = [];
  private maxLogs = 100; // Keep last 100 logs in memory

  /**
   * Log a webhook event
   */
  logEvent(
    eventId: string,
    eventType: string,
    status: WebhookLog['status'],
    metadata?: Record<string, any>,
    error?: string
  ): WebhookLog {
    const log: WebhookLog = {
      id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      eventId,
      eventType,
      status,
      error,
      metadata,
      timestamp: new Date(),
    };

    // Add to logs array (keep only last maxLogs)
    this.logs.unshift(log);
    if (this.logs.length > this.maxLogs) {
      this.logs = this.logs.slice(0, this.maxLogs);
    }

    // Log to console based on status
    this.consoleLog(log);

    // TODO: In production, send to logging service (e.g., Datadog, Sentry)
    // await this.sendToLoggingService(log);

    return log;
  }

  /**
   * Log event processing time
   */
  logProcessingTime(eventId: string, startTime: number) {
    const processingTime = Date.now() - startTime;
    const log = this.logs.find(l => l.eventId === eventId);
    if (log) {
      log.processingTime = processingTime;
    }
    return processingTime;
  }

  /**
   * Console logging with appropriate formatting
   */
  private consoleLog(log: WebhookLog) {
    const timestamp = log.timestamp.toISOString();
    const prefix = `[Webhook ${timestamp}]`;

    switch (log.status) {
      case 'received':
        console.log(`${prefix} 📨 Received: ${log.eventType} (${log.eventId})`);
        break;
      case 'processing':
        console.log(`${prefix} ⚡ Processing: ${log.eventType} (${log.eventId})`);
        if (log.metadata) {
          console.log(`  Metadata:`, log.metadata);
        }
        break;
      case 'success':
        console.log(`${prefix} ✅ Success: ${log.eventType} (${log.eventId})`);
        if (log.processingTime) {
          console.log(`  Processing time: ${log.processingTime}ms`);
        }
        break;
      case 'failed':
        console.error(`${prefix} ❌ Failed: ${log.eventType} (${log.eventId})`);
        if (log.error) {
          console.error(`  Error: ${log.error}`);
        }
        break;
    }
  }

  /**
   * Get recent logs
   */
  getRecentLogs(limit = 10): WebhookLog[] {
    return this.logs.slice(0, limit);
  }

  /**
   * Get logs by event type
   */
  getLogsByType(eventType: string): WebhookLog[] {
    return this.logs.filter(log => log.eventType === eventType);
  }

  /**
   * Get failed logs
   */
  getFailedLogs(): WebhookLog[] {
    return this.logs.filter(log => log.status === 'failed');
  }

  /**
   * Get statistics
   */
  getStatistics() {
    const total = this.logs.length;
    const successful = this.logs.filter(l => l.status === 'success').length;
    const failed = this.logs.filter(l => l.status === 'failed').length;
    const avgProcessingTime = this.logs
      .filter(l => l.processingTime)
      .reduce((acc, l) => acc + (l.processingTime || 0), 0) / (successful || 1);

    const eventTypeCounts = this.logs.reduce((acc, log) => {
      acc[log.eventType] = (acc[log.eventType] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return {
      total,
      successful,
      failed,
      successRate: total > 0 ? (successful / total) * 100 : 0,
      avgProcessingTime: Math.round(avgProcessingTime),
      eventTypeCounts,
      recentLogs: this.getRecentLogs(5),
    };
  }

  /**
   * Clear logs
   */
  clearLogs() {
    this.logs = [];
    console.log('[Webhook Logger] Logs cleared');
  }

  /**
   * Export logs as JSON
   */
  exportLogs(): string {
    return JSON.stringify(this.logs, null, 2);
  }
}

// Create singleton instance
export const webhookLogger = new WebhookLogger();

// Helper function for easy logging
export function logWebhookEvent(
  eventId: string,
  eventType: string,
  status: WebhookLog['status'],
  metadata?: Record<string, any>,
  error?: string
) {
  return webhookLogger.logEvent(eventId, eventType, status, metadata, error);
}

// Helper function for timing
export function startWebhookTimer() {
  return Date.now();
}

export function endWebhookTimer(eventId: string, startTime: number) {
  return webhookLogger.logProcessingTime(eventId, startTime);
}