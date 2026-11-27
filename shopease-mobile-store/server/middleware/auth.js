const jwt = require('jsonwebtoken');
const HttpError = require('../utils/httpError');

function authenticate(req, res, next) {
  const authorization = req.headers.authorization || '';
  const token = authorization.startsWith('Bearer ') ? authorization.slice(7) : req.cookies?.token || req.headers['x-auth-token'];

  if (!token) {
    return next(new HttpError(401, 'Authentication required'));
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET || 'mobile-store-secret');
    req.user = payload;
    return next();
  } catch (error) {
    return next(new HttpError(401, 'Invalid or expired token'));
  }
}

function authorizeRoles(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return next(new HttpError(401, 'Authentication required'));
    }

    if (!roles.includes(req.user.role)) {
      return next(new HttpError(403, 'Insufficient permissions'));
    }

    return next();
  };
}

module.exports = {
  authenticate,
  authorizeRoles
};