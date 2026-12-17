import express from 'express';
import { body } from 'express-validator';
import { validateRequest } from '../middleware/validateRequest';
import { authenticate } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';
import { User } from '../models/user.model';
import { generateToken, generateRefreshToken, rotateRefreshToken, verifyRefreshToken } from '../lib/jwt';
import { prisma } from '../lib/prisma';

const router = express.Router();

// Register
router.post(
  '/register',
  [
    body('email').isEmail().withMessage('Valid email required'),
    body('password').isLength({ min: 8 }).withMessage('Password at least 8 chars'),
    body('name').optional().trim().notEmpty(),
  ],
  validateRequest,
  async (req, res, next) => {
    try {
      const { email, password, name } = req.body;

      const existingUser = await User.findByEmail(email);
      if (existingUser) {
        throw new AppError('Email already registered', 409);
      }

      const user = await User.create({ email, password, name });
      const accessToken = generateToken(user.id);
      const refreshToken = await generateRefreshToken(user.id);

      res.cookie('refreshToken', refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000,
        path: '/',
      });

      res.json({
        success: true,
        user: { id: user.id, email: user.email, name: user.name },
        accessToken,
      });
    } catch (err) {
      next(err);
    }
  }
);

// Login
router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Valid email required'),
    body('password').exists().withMessage('Password required'),
  ],
  validateRequest,
  async (req, res, next) => {
    try {
      const { email, password } = req.body;
      const user = await User.findByEmail(email);
      if (!user) {
        throw new AppError('Invalid credentials', 401);
      }

      const isMatch = await User.comparePassword(user, password);
      if (!isMatch) {
        throw new AppError('Invalid credentials', 401);
      }

      const accessToken = generateToken(user.id);
      const refreshToken = await generateRefreshToken(user.id);

      res.cookie('refreshToken', refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000,
        path: '/',
      });

      res.json({
        success: true,
        user: { id: user.id, email: user.email, name: user.name },
        accessToken,
      });
    } catch (err) {
      next(err);
    }
  }
);

// Refresh token
router.post('/refresh', async (req, res, next) => {
  try {
    const token = req.cookies.refreshToken;
    if (!token) {
      throw new AppError('No refresh token', 401);
    }

    const userId = await verifyRefreshToken(token);
    const newRefreshToken = await rotateRefreshToken(token);
    const accessToken = generateToken(userId);

    res.cookie('refreshToken', newRefreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000,
      path: '/',
    });

    res.json({
      success: true,
      accessToken,
      userId,
    });
  } catch (err) {
    // Clear invalid refresh token cookie
    res.clearCookie('refreshToken', { path: '/' });
    next(err);
  }
});

// Logout
router.post('/logout', (req, res) => {
  res.clearCookie('refreshToken', { path: '/' });
  res.json({ success: true, message: 'Logged out' });
});

// Get current user
router.get('/me', authenticate, async (req, res, next) => {
  try {
    const user = await User.findById(req.userId!);
    if (!user) {
      throw new AppError('User not found', 404);
    }
    res.json({
      success: true,
      user: { id: user.id, email: user.email, name: user.name },
    });
  } catch (err) {
    next(err);
  }
});

export default router;