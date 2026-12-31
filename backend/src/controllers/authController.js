const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * POST /api/v1/auth/login
 */
async function login(req, res, next) {
  try {
    const { username, password } = req.body || {};

    if (!username || !password) {
      return res.status(422).json({ message: 'Username and password are required' });
    }

    const user = await User.findOne({ username: String(username).trim() });
    if (!user) {
      return res.status(401).json({ message: 'Invalid username or password' });
    }

    const isMatch = await user.verifyPassword(String(password));
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid username or password' });
    }

    const accessToken = jwt.sign(
      { sub: user._id.toString(), role: user.role, username: user.username },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
    );

    return res.status(200).json({
      accessToken,
      user: {
        id: user._id.toString(),
        username: user.username,
        name: user.name,
        role: user.role,
      },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/v1/auth/me
 */
async function me(req, res) {
  return res.status(200).json({
    user: {
      id: req.user._id.toString(),
      username: req.user.username,
      name: req.user.name,
      role: req.user.role,
    },
  });
}

module.exports = { login, me };
