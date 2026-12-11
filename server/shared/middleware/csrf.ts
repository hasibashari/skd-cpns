import type { Request, Response, NextFunction } from 'express';

export function csrfProtectionMiddleware(req: Request, res: Response, next: NextFunction): void {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    next();
    return;
  }

  const xRequestedWith = req.get('x-requested-with');
  if (xRequestedWith && xRequestedWith.toLowerCase() === 'xmlhttprequest') {
    next();
    return;
  }

  const origin = req.get('origin');
  const host = req.get('x-forwarded-host') || req.get('host');
  if (origin && host) {
    try {
      const originHost = new URL(origin).host;
      if (originHost === host) {
        next();
        return;
      }
    } catch {
      // fall through to 403
    }
  }

  res.status(403).json({
    error: {
      code: 'CSRF_CHECK_FAILED',
      message: 'Permintaan tidak valid. Muat ulang halaman dan coba lagi.',
    },
  });
}
