export const logger = {
  info(message: string, meta?: Record<string, unknown>): void {
    if (meta && Object.keys(meta).length > 0) {
      console.log(`[SKD-2026] ${message}`, JSON.stringify(meta));
    } else {
      console.log(`[SKD-2026] ${message}`);
    }
  },
  warn(message: string, meta?: Record<string, unknown>): void {
    if (meta && Object.keys(meta).length > 0) {
      console.warn(`[SKD-2026] ${message}`, JSON.stringify(meta));
    } else {
      console.warn(`[SKD-2026] ${message}`);
    }
  },
  error(message: string, err?: unknown): void {
    const safeDetail = err instanceof Error ? err.message : undefined;
    if (safeDetail) {
      console.error(`[SKD-2026] ${message}: ${safeDetail}`);
    } else {
      console.error(`[SKD-2026] ${message}`);
    }
  },
};
