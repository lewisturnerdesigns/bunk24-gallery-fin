import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

// Routes that must NEVER be cached
const NO_STORE_PATTERNS = [
  /^\/api\/v1\/admin/,
  /^\/api\/v1\/auth/,
  /^\/api\/v1\/checkout/,
  /^\/api\/v1\/orders/,
];

// Public catalog routes — cache-friendly
const PUBLIC_CACHE_PATTERNS = [
  /^\/api\/v1\/artists/,
  /^\/api\/v1\/artworks/,
  /^\/api\/v1\/collections/,
  /^\/api\/v1\/signals/,
];

@Injectable()
export class CacheControlMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    const path = req.path;

    if (NO_STORE_PATTERNS.some((p) => p.test(path))) {
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
      res.setHeader('Pragma', 'no-cache');
    } else if (PUBLIC_CACHE_PATTERNS.some((p) => p.test(path)) && req.method === 'GET') {
      // GoDaddy CDN-friendly: cache public GET requests for 1 hour, stale-while-revalidate 24hr
      res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
      res.setHeader('Vary', 'Accept-Encoding');
    } else {
      res.setHeader('Cache-Control', 'no-store');
    }

    next();
  }
}
