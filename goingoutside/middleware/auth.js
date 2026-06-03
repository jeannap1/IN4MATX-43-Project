const jwt = require('jsonwebtoken');

/* v8 ignore next */
const JWT_SECRET = process.env.JWT_SECRET || 'change-me-in-production';

function requireAuth(req, res, next) {
  const token = req.cookies?.go_token;
  if (!token)
    return res.status(401).json({ error: 'Not authenticated.' });

  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.clearCookie('go_token');
    return res.status(401).json({ error: 'Session expired. Please log in again.' });
  }
}

module.exports = { requireAuth };
