const { validationResult } = require('express-validator');
const { ApiError } = require('../utils/apiResponse');

/**
 * Middleware to handle validation errors from express-validator
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const messages = errors.array().map((e) => e.msg).join('. ');
    return next(new ApiError(messages, 400));
  }
  next();
};

module.exports = validate;
