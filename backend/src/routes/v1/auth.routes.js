const express = require('express');
const router = express.Router();

const { register, login, refreshToken, logout, getMe } = require('../../controllers/auth.controller');
const { protect } = require('../../middleware/auth.middleware');
const { registerValidation, loginValidation } = require('../../validators/auth.validator');
const validate = require('../../middleware/validate');

// Public routes
router.post('/register', registerValidation, validate, register);
router.post('/login', loginValidation, validate, login);
router.post('/refresh', refreshToken);

// Protected routes
router.use(protect);
router.post('/logout', logout);
router.get('/me', getMe);

module.exports = router;
