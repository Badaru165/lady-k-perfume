import type { NextFunction, Request, RequestHandler, Response } from 'express'

// Lets a route use "await". If it fails, the error goes to the server's
// error handler instead of crashing the whole server.
export function asyncHandler(
  handler: (req: Request, res: Response, next: NextFunction) => Promise<void>,
): RequestHandler {
  return (req, res, next) => {
    handler(req, res, next).catch(next)
  }
}