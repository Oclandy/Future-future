import express from 'express';
import { body, query } from 'express-validator';
import { authenticate } from '../middleware/auth';
import { Expense } from '../models/expense.model';
import { ExpenseCategory } from '../models/expense_category.model';
import { AppError } from '../middleware/errorHandler';
import { validationResult } from 'express-validator';

const router = express.Router();
router.use(authenticate);

router.get('/', async (req, res, next) => {
  try {
    const expenses = await Expense.findByUser(req.userId!);
    res.json({ success: true, data: expenses });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/',
  [
    body('categoryId').isUUID().withMessage('Valid category required'),
    body('amount').isFloat({ min: 0.01 }).withMessage('Amount must be positive'),
    body('date').isISO8601().withMessage('Invalid date'),
    body('description').optional(),
    body('receiptUrl').optional(),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) throw new AppError(errors.array()[0].msg, 400);

      // Verify category belongs to user
      const category = await ExpenseCategory.findById(req.body.categoryId);
      if (!category || category.userId !== req.userId) {
        throw new AppError('Invalid category', 400);
      }

      const expense = await Expense.create(req.userId!, req.body.categoryId, {
        amount: req.body.amount,
        description: req.body.description,
        date: req.body.date,
        receiptUrl: req.body.receiptUrl,
      });
      res.status(201).json({ success: true, data: expense });
    } catch (err) {
      next(err);
    }
  }
);

router.get('/:id', async (req, res, next) => {
  try {
    const expense = await Expense.findById(req.params.id);
    if (!expense || expense.userId !== req.userId) throw new AppError('Not found', 404);
    res.json({ success: true, data: expense });
  } catch (err) {
    next(err);
  }
);

router.put(
  '/:id',
  [
    body('amount').optional().isFloat({ min: 0.01 }),
    body('date').optional().isISO8601(),
    body('description').optional(),
    body('receiptUrl').optional(),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) throw new AppError(errors.array()[0].msg, 400);

      const { id } = req.params;
      const existing = await Expense.findById(id);
      if (!existing || existing.userId !== req.userId) throw new AppError('Not found', 404);

      const updated = await Expense.update(id, req.userId!, {
        amount: req.body.amount,
        date: req.body.date,
        description: req.body.description,
        receiptUrl: req.body.receiptUrl,
      });
      res.json({ success: true, data: updated });
    } catch (err) {
      next(err);
    }
  }
);

router.delete('/:id', async (req, res, next) => {
  try {
    const expense = await Expense.findById(req.params.id);
    if (!expense || expense.userId !== req.userId) throw new AppError('Not found', 404);
    await Expense.delete(req.params.id, req.userId!);
    res.json({ success: true, message: 'Deleted' });
  } catch (err) {
    next(err);
  }
});

export default router;