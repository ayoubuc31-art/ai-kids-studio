/**
 * Production Crash Reporting & Analytics Module
 * Captures unhandled errors, client runtime exceptions, and user analytics events.
 */

export interface AnalyticsEvent {
  eventName: string;
  params?: Record<string, any>;
  timestamp?: number;
}

class AnalyticsService {
  private isInitialized = false;

  public init() {
    if (this.isInitialized || typeof window === 'undefined') return;

    // Global Error Listener for Crash Reporting
    window.addEventListener('error', (event) => {
      this.logCrash('UncaughtException', {
        message: event.message,
        filename: event.filename,
        lineno: event.lineno,
        colno: event.colno,
        stack: event.error?.stack,
      });
    });

    // Unhandled Promise Rejection Listener
    window.addEventListener('unhandledrejection', (event) => {
      this.logCrash('UnhandledPromiseRejection', {
        reason: event.reason?.toString() || 'Unknown rejection',
        stack: event.reason?.stack,
      });
    });

    this.isInitialized = true;
    console.log('[Analytics & CrashReporting] Initialized successfully.');
  }

  public logEvent(eventName: string, params: Record<string, any> = {}) {
    const payload: AnalyticsEvent = {
      eventName,
      params: {
        ...params,
        url: typeof window !== 'undefined' ? window.location.pathname : '',
        userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : '',
      },
      timestamp: Date.now(),
    };

    if (process.env.NODE_ENV !== 'production') {
      console.log(`[Analytics Event: ${eventName}]`, payload.params);
    }

    // Persist event in session analytics batch
    try {
      const stored = sessionStorage.getItem('app_analytics_log');
      const logs = stored ? JSON.parse(stored) : [];
      logs.push(payload);
      sessionStorage.setItem('app_analytics_log', JSON.stringify(logs.slice(-50)));
    } catch {
      // Ignore quota error
    }
  }

  public logCrash(type: string, errorDetails: Record<string, any>) {
    const crashReport = {
      type,
      errorDetails,
      timestamp: Date.now(),
      url: typeof window !== 'undefined' ? window.location.href : '',
    };

    console.error(`[CrashReport] ${type}:`, errorDetails);

    try {
      const stored = localStorage.getItem('app_crash_reports');
      const reports = stored ? JSON.parse(stored) : [];
      reports.push(crashReport);
      localStorage.setItem('app_crash_reports', JSON.stringify(reports.slice(-10)));
    } catch {
      // Ignore storage errors
    }
  }
}

export const analytics = new AnalyticsService();
