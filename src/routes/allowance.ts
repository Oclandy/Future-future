import express from 'express';
import { body, query } from 'express-validator';
import { authenticate } from '../middleware/auth';
import { Allowance } from '../models/allowance.model';
import { AppError } from '../middleware/errorHandler';

const router = express.Router();

// All routes require auth
router.use(authenticate);

// GET /api/allowances
router.get('/', async (req, res, next) => {
  try {
    const allowances = await Allowance.findByUser(req.userId!);
    res.json({ success: true, data: allowances });
  } catch (err) {
    next(err);
  }
});

// POST /api/allowances
router.post(
  '/',
  [
    body('amount').isFloat({ min: 0.01 }).withMessage('Amount must be positive'),
    body('currency').optional(),
    body('periodStart').isISO8601().withMessage('Invalid start date'),
    body('periodEnd').isISO8601().withMessage('Invalid end date'),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        throw new AppError(errors.array()[0].msg, 400);
      }

      const allowance = await Allowance.create(req.userId!, {
        amount: req.body.amount,
        currency: req.body.currency,
        periodStart: req.body.periodStart,
        periodEnd: req.body.periodEnd,
      });
      res.status(201).json({ success: true, data: allowance });
    } catch (err) {
      next(err);
    }
  }
);

// GET /api/allowances/:id
router.get('/:id', async (req, res, next) => {
  try {
    const allowance = await Allowance.findById(req.params.id);
    if (!allowance || allowance.userId !== req.userId) {
      throw new AppError('Allowance not found', 404);
    }
    res.json({ success: true, data: allowance });
  } catch (err) {
    next(err);
  }
});

// PUT /api/allowances/:id
router.put(
  '/:id',
  [
    body('amount').optional().isFloat({ min: 0.01 }).withMessage('Amount must be positive'),
    body('periodStart').optional().isISO8601(),
    body('periodEnd').optional().isISO8601(),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        throw new AppError(errors.array()[0].msg, 400);
      }

      const { id } = req.params;
      const existing = await Allowance.findById(id);
      if (!existing || existing.userId !== req.userId) {
        throw new AppError('Allowance not found', 404);
      }

      const updated = await Allowance.update(id, req.userId!, {
        amount: req.body.amount,
        periodStart: req.body.periodStart,
        periodEnd: req.body.periodEnd,
      });
      res.json({ success: true, data: updated });
    } catch (err) {
      next(err);
    }
  }
);

// DELETE /api/allowances/:id
router.delete('/:id', async (req, res, next) => {
  try {
    const allowance = await Allowance.findById(req.params.id);
    if (!allowance || allowance.userId !== req.userId) {
      throw new AppError('Allowance not found', 404);
    }
    await Allowance.delete(req.params.id, req.userId!);
    res.json({ success: true, message: 'Deleted' });
  } catch (err) {
    next(err);
  }
});

export default router;

import { validationResult } from 'express-validator';