import express from 'express';
import { body, query } from 'express-validator';
import { authenticate } from '../middleware/auth';
import { Budget } from '../models/budget.model';
import { ExpenseCategory } from '../models/expense_category.model';
import { AppError } from '../middleware/errorHandler';
import { validationResult } from 'express-validator';

const router = express.Router();
router.use(authenticate);

// GET /api/budgets
router.get('/', async (req, res, next) => {
  try {
    const budgets = await Budget.findByUser(req.userId!);
    res.json({ success: true, data: budgets });
  } catch (err) {
    next(err);
  }
});

// POST /api/budgets
router.post(
  '/',
  [
    body('categoryId').isUUID().withMessage('Valid category required'),
    body('periodStart').isISO8601().withMessage('Invalid start date'),
    body('periodEnd').isISO8601().withMessage('Invalid end date'),
    body('limitAmount').isFloat({ min: 0.01 }).withMessage('Limit must be positive'),
  ],
  validateRequest,
  async (req, res, next) => {
    try {
      // Verify category belongs to user
      const category = await ExpenseCategory.findById(req.body.categoryId);
      if (!category || category.userId !== req.userId) {
        throw new AppError('Invalid category', 400);
      }

      const budget = await Budget.create(req.userId!, {
        categoryId: req.body.categoryId,
        periodStart: req.body.periodStart,
        periodEnd: req.body.periodEnd,
        limitAmount: req.body.limitAmount,
      });
      res.status(201).json({ success: true, data: budget });
    } catch (err) {
      next(err);
    }
  }
);

// GET /api/budgets/:id
router.get('/:id', async (req, res, next) => {
  try {
    const budget = await Budget.findById(req.params.id);
    if (!budget || budget.userId !== req.userId) throw new AppError('Not found', 404);
    res.json({ success: true, data: budget });
  } catch (err) {
    next(err);
  }
});

// PUT /api/budgets/:id
router.put(
  '/:id',
  [
    body('categoryId').optional().isUUID(),
    body('periodStart').optional().isISO8601(),
    body('periodEnd').optional().isISO8601(),
    body('limitAmount').optional().isFloat({ min: 0.01 }),
  ],
  validateRequest,
  async (req, res, next) => {
    try {
      const { id } = req.params;
      const existing = await Budget.findById(id);
      if (!existing || existing.userId !== req.userId) throw new AppError('Not found', 404);

      // If categoryId is being updated, verify it belongs to user
      if (req.body.categoryId) {
        const category = await ExpenseCategory.findById(req.body.categoryId);
        if (!category || category.userId !== req.userId) {
          throw new AppError('Invalid category', 400);
        }
      }

      const updated = await Budget.update(id, req.userId!, {
        categoryId: req.body.categoryId,
        periodStart: req.body.periodStart,
        periodEnd: req.body.periodEnd,
        limitAmount: req.body.limitAmount,
      });
      res.json({ success: true, data: updated });
    } catch (err) {
      next(err);
    }
  }
);

// DELETE /api/budgets/:id
router.delete('/:id', async (req, res, next) => {
  try {
    const budget = await Budget.findById(req.params.id);
    if (!budget || budget.userId !== req.userId) throw new AppError('Not found', 404);
    await Budget.delete(req.params.id, req.userId!);
    res.json({ success: true, message: 'Deleted' });
  } catch (err) {
    next(err);
  }
});

export default router;