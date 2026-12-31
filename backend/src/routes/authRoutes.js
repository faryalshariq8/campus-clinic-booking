const express = require('express');
const { login, me } = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');
const { createLoginRateLimiter } = require('../middleware/rateLimiter');

const router = express.Router();
const loginLimiter = createLoginRateLimiter();

router.post('/login', loginLimiter, login);
router.get('/me', authenticate, me);

module.exports = router;
