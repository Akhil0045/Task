const { verifyAccessToken } = require('../utils/jwt');
const User = require('../models/user.model');
const { ApiError } = require('../utils/apiResponse');

/**
 * Protect routes - verify JWT
 */
const protect = async (req, res, next) => {
  try {
    // 1. Get token from header
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return next(new ApiError('Access denied. No token provided.', 401));
    }

    // 2. Verify token
    const decoded = verifyAccessToken(token);

    // 3. Check if user still exists
    const user = await User.findById(decoded.id).select('+passwordChangedAt');
    if (!user) {
      return next(new ApiError('The user belonging to this token no longer exists.', 401));
    }

    // 4. Check if user is active
    if (!user.isActive) {
      return next(new ApiError('Your account has been deactivated.', 401));
    }

    // 5. Check if password changed after token was issued
    if (user.changedPasswordAfter(decoded.iat)) {
      return next(new ApiError('Password recently changed. Please log in again.', 401));
    }

    // Grant access
    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return next(new ApiError('Invalid token. Please log in again.', 401));
    }
    if (error.name === 'TokenExpiredError') {
      return next(new ApiError('Token expired. Please log in again.', 401));
    }
    next(error);
  }
};

/**
 * Role-Based Access Control (RBAC)
 * Usage: restrictTo('admin') or restrictTo('admin', 'moderator')
 */
const restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(new ApiError('You do not have permission to perform this action.', 403));
    }
    next();
  };
};

module.exports = { protect, restrictTo };
