import { NextFunction, Request, Response } from 'express';
import { gzip } from 'zlib';
import { promisify } from 'util';

const gzipAsync = promisify(gzip);

/** Compress JSON responses when the client explicitly advertises gzip support. */
export async function mobileApiMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  res.setHeader('Vary', 'Accept-Encoding');
  res.setHeader('X-Mobile-API', '1');

  if (!req.headers['accept-encoding']?.includes('gzip')) {
    next();
    return;
  }

  res.json = ((body: unknown) => {
    void gzipAsync(Buffer.from(JSON.stringify(body), 'utf8'))
      .then((compressed) => {
        if (res.headersSent) return;
        res.setHeader('Content-Encoding', 'gzip');
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.setHeader('Content-Length', compressed.length);
        res.end(compressed);
      })
      .catch(next);
    return res;
  }) as Response['json'];

  next();
}