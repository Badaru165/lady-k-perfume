import type { NextFunction, Request, Response } from 'express'
import { SESSION_COOKIE, findSessionUser } from './sessions'
import type { AuthUser } from './types'

// Tells TypeScript that a request can carry the signed-in user.
declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: AuthUser
    }
  }
}

// Runs on every request. If the browser sent a valid session cookie,
// the person is attached to the request. Otherwise the request carries no user.
export function attachUser(req: Request, _res: Response, next: NextFunction) {
  const token: unknown = req.cookies?.[SESSION_COOKIE]

  if (typeof token !== 'string' || !token) {
    next()
    return
  }

  findSessionUser(token)
    .then((user) => {
      req.user = user
      next()
    })
    .catch(next)
}

// 401 means "I don't know who you are". 403 means "I know, and you may not."
export function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.user) {
    res.status(401).json({ error: 'Please sign in.' })
    return
  }

  next()
}

export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  if (!req.user) {
    res.status(401).json({ error: 'Please sign in.' })
    return
  }

  if (req.user.role !== 'admin') {
    res.status(403).json({ error: 'Admins only.' })
    return
  }

  next()
}