import express from 'express';
import { body } from 'express-validator';
import { authenticate } from '../middleware/auth';
import { SavingsGoal } from '../models/savingsGoal.model';
import { AppError } from '../middleware/errorHandler';
import { validateRequest } from '../middleware/validateRequest';

const router = express.Router();
router.use(authenticate);

router.get('/', async (req, res, next) => {
  try {
    const goals = await SavingsGoal.findByUser(req.userId!);
    res.json({ success: true, data: goals });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/',
  [
    body('goalName').notEmpty().withMessage('Goal name required'),
    body('targetAmount').isFloat({ min: 0.01 }).withMessage('Target amount must be positive'),
    body('targetDate').isISO8601().withMessage('Invalid target date'),
  ],
  validateRequest,
  async (req, res, next) => {
    try {
      const goal = await SavingsGoal.create(req.userId!, {
        goalName: req.body.goalName,
        targetAmount: req.body.targetAmount,
        targetDate: req.body.targetDate,
      });
      res.status(201).json({ success: true, data: goal });
    } catch (err) {
      next(err);
    }
  }
);

router.get('/:id', async (req, res, next) => {
  try {
    const goal = await SavingsGoal.findById(req.params.id);
    if (!goal || goal.userId !== req.userId) throw new AppError('Not found', 404);
    res.json({ success: true, data: goal });
  } catch (err) {
    next(err);
  }
});

router.put(
  '/:id',
  [
    body('goalName').optional().notEmpty(),
    body('targetAmount').optional().isFloat({ min: 0.01 }),
    body('targetDate').optional().isISO8601(),
  ],
  validateRequest,
  async (req, res, next) => {
    try {
      const { id } = req.params;
      const existing = await SavingsGoal.findById(id);
      if (!existing || existing.userId !== req.userId) throw new AppError('Not found', 404);

      const updated = await SavingsGoal.update(id, req.userId!, {
        goalName: req.body.goalName,
        targetAmount: req.body.targetAmount,
        targetDate: req.body.targetDate,
      });
      res.json({ success: true, data: updated });
    } catch (err) {
      next(err);
    }
  }
);

router.delete('/:id', async (req, res, next) => {
  try {
    const goal = await SavingsGoal.findById(req.params.id);
    if (!goal || goal.userId !== req.userId) throw new AppError('Not found', 404);
    await SavingsGoal.delete(req.params.id, req.userId!);
    res.json({ success: true, message: 'Deleted' });
  } catch (err) {
    next(err);
  }
});

export default router;