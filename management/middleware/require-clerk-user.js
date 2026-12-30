import { getAuth } from '@clerk/express';

export function requireClerkUser(req, res, next) {
  const { isAuthenticated, userId } = getAuth(req);

  if (!isAuthenticated || !userId) {
    return res.status(401).json({ error: 'Authentication required.' });
  }

  req.clerkUserId = userId;
  return next();
}
