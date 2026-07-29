import jwt from 'jsonwebtoken';

// In production, use a proper secret from env. For MVP, a fixed secret is fine.
const JWT_SECRET = process.env.JWT_SECRET || 'evermine-sellai-mvp-secret-2026';
const JWT_EXPIRES_IN = '7d';

/**
 * Generate a JWT for a given user ID.
 */
export function generateToken(userId) {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

/**
 * Express middleware: verifies the Authorization Bearer token.
 * Attaches `req.userId` on success, returns 401 on failure.
 */
export function authMiddleware(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Missing or malformed authorization header' });
  }

  const token = header.split(' ')[1];
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.userId = payload.userId;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}
