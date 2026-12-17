import express from 'express';
import { body } from 'express-validator';
import { authenticate } from '../middleware/auth';
import { ExpenseCategory } from '../models/expense_category.model';
import { AppError } from '../middleware/errorHandler';
import { validationResult } from 'express-validator';

const router = express.Router();
router.use(authenticate);

router.get('/', async (req, res, next) => {
  try {
    const categories = await ExpenseCategory.findByUser(req.userId!);
    res.json({ success: true, data: categories });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/',
  [body('name').notEmpty().withMessage('Name required'), body('color').optional()],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) throw new AppError(errors.array()[0].msg, 400);
      const category = await ExpenseCategory.create(req.userId!, {
        name: req.body.name,
        color: req.body.color,
      });
      res.status(201).json({ success: true, data: category });
    } catch (err) {
      next(err);
    }
  }
);

router.get('/:id', async (req, res, next) => {
  try {
    const category = await ExpenseCategory.findById(req.params.id);
    if (!category || category.userId !== req.userId) throw new AppError('Not found', 404);
    res.json({ success: true, data: category });
  } catch (err) {
    next(err);
  }
);

router.put(
  '/:id',
  [body('name').optional().notEmpty(), body('color').optional()],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) throw new AppError(errors.array()[0].msg, 400);
      const { id } = req.params;
      const existing = await ExpenseCategory.findById(id);
      if (!existing || existing.userId !== req.userId) throw new AppError('Not found', 404);
      const updated = await ExpenseCategory.update(id, req.userId!, {
        name: req.body.name,
        color: req.body.color,
      });
      res.json({ success: true, data: updated });
    } catch (err) {
      next(err);
    }
  }
);

router.delete('/:id', async (req, res, next) => {
  try {
    const category = await ExpenseCategory.findById(req.params.id);
    if (!category || category.userId !== req.userId) throw new AppError('Not found', 404);
    await ExpenseCategory.delete(req.params.id, req.userId!);
    res.json({ success: true, message: 'Deleted' });
  } catch (err) {
    next(err);
  }
});

export default router;