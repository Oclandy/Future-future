import express from 'express';
import { authenticate } from '../middleware/auth';
import { prisma } from '../lib/prisma';

const router = express.Router();
router.use(authenticate);

// GET /api/dashboard/stats
router.get('/stats', async (req, res, next) => {
  try {
    const userId = req.userId!;
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    // Current allowance
    const allowances = await prisma.allowance.findMany({
      where: {
        userId,
        periodEnd: { gte: monthStart },
        periodStart: { lte: monthEnd },
      },
    });
    const totalAllowance = allowances.reduce(
      (sum, a) => sum + Number(a.amount),
      0
    );

    // Current expenses
    const expenses = await prisma.expense.findMany({
      where: {
        userId,
        date: { gte: monthStart, lte: monthEnd },
      },
      include: { category: { select: { name: true } } },
    });
    const totalExpenses = expenses.reduce(
      (sum, e) => sum + Number(e.amount),
      0
    );

    // Current income
    const income = await prisma.transaction.aggregate({
      where: {
        userId,
        type: 'income',
        date: { gte: monthStart, lte: monthEnd },
      },
      _sum: { amount: true },
    });
    const totalIncome = Number(income._sum.amount || 0);

    // Savings totals
    const savings = await prisma.savingsGoal.findMany({ where: { userId } });
    const totalSaved = savings.reduce(
      (sum, s) => sum + Number(s.currentAmount),
      0
    );
    const totalTarget = savings.reduce(
      (sum, s) => sum + Number(s.targetAmount),
      0
    );

    // Remaining budget
    const remaining = totalIncome - totalExpenses;

    res.json({
      success: true,
      data: {
        period: { monthStart, monthEnd },
        totalAllowance,
        totalExpenses,
        totalIncome,
        remainingBalance: remaining,
        totalSaved,
        totalTarget,
        recentExpenses: expenses.slice(0, 10),
      },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/dashboard/category-spending
router.get('/category-spending', async (req, res, next) => {
  try {
    const userId = req.userId!;
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const spending = await prisma.expense.groupBy({
      by: ['categoryId'],
      where: { userId, date: { gte: monthStart } },
      _sum: { amount: true },
    });

    const categories = await prisma.expenseCategory.findMany({
      where: { userId },
    });

    const categoryMap = new Map(categories.map((c) => [c.id, c.name]));

    const data = spending.map((s) => ({
      categoryId: s.categoryId,
      categoryName: categoryMap.get(s.categoryId) || 'Unknown',
      amount: Number(s._sum.amount || 0),
    }));

    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

export default router;