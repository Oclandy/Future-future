import { prisma } from '../lib/prisma';

export const Expense = {
  async create(userId: string, categoryId: string, data: { amount: number; description?: string; date: Date; receiptUrl?: string }) {
    return prisma.expense.create({
      data: {
        userId,
        categoryId,
        amount: data.amount,
        description: data.description,
        date: new Date(data.date),
        receiptUrl: data.receiptUrl,
      },
    });
  },

  async findByUser(userId: string) {
    return prisma.expense.findMany({
      where: { userId },
      include: {
        category: {
          select: {
            name: true,
            color: true,
          },
        },
      },
      orderBy: { date: 'desc' },
    });
  },

  async findById(id: string) {
    return prisma.expense.findUnique({
      where: { id },
      include: {
        category: {
          select: {
            name: true,
            color: true,
          },
        },
      },
    });
  },

  async update(id: string, userId: string, data: Partial<{ amount: number; description: string; date: Date; receiptUrl: string }>) {
    return prisma.expense.update({
      where: { id },
      data,
    });
  },

  async delete(id: string, userId: string) {
    return prisma.expense.delete({ where: { id } });
  },
};