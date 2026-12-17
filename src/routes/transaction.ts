import express from 'express';
import { body, query } from 'express-validator';
import { authenticate } from '../middleware/auth';
import { Transaction } from '../models/transaction.model';
import { AppError } from '../middleware/errorHandler';
import { validationResult } from 'express-validator';

const router = express.Router();
router.use(authenticate);

router.get('/', async (req, res, next) => {
  try {
    const transactions = await Transaction.findByUser(req.userId!);
    res.json({ success: true, data: transactions });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/',
  [
    body('type').isIn(['income', 'expense', 'transfer']).withMessage('Invalid type'),
    body('amount').isFloat({ min: 0.01 }).withMessage('Amount must be positive'),
    body('date').isISO8601().withMessage('Invalid date'),
    body('source').optional(),
    body('target').optional(),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) throw new AppError(errors.array()[0].msg, 400);

      const transaction = await Transaction.create(req.userId!, {
        type: req.body.type,
        amount: req.body.amount,
        source: req.body.source,
        target: req.body.target,
        date: req.body.date,
      });
      res.status(201).json({ success: true, data: transaction });
    } catch (err) {
      next(err);
    }
  }
);

router.get('/:id', async (req, res, next) => {
  try {
    const transaction = await Transaction.findById(req.params.id);
    if (!transaction || transaction.userId !== req.userId) throw new AppError('Not found', 404);
    res.json({ success: true, data: transaction });
  } catch (err) {
    next(err);
  }
);

router.put(
  '/:id',
  [
    body('type').optional().isIn(['income', 'expense', 'transfer']),
    body('amount').optional().isFloat({ min: 0.01 }),
    body('date').optional().isISO8601(),
    body('source').optional(),
    body('target').optional(),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) throw new AppError(errors.array()[0].msg, 400);

      const { id } = req.params;
      const existing = await Transaction.findById(id);
      if (!existing || existing.userId !== req.userId) throw new AppError('Not found', 404);

      const updated = await Transaction.update(id, req.userId!, {
        type: req.body.type,
        amount: req.body.amount,
        source: req.body.source,
        target: req.body.target,
        date: req.body.date,
      });
      res.json({ success: true, data: updated });
    } catch (err) {
      next(err);
    }
  }
);

router.delete('/:id', async (req, res, next) => {
  try {
    const transaction = await Transaction.findById(req.params.id);
    if (!transaction || transaction.userId !== req.userId) throw new AppError('Not found', 404);
    await Transaction.delete(req.params.id, req.userId!);
    res.json({ success: true, message: 'Deleted' });
  } catch (err) {
    next(err);
  }
});

export default router;