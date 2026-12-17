import { prisma } from '../lib/prisma';

export const Budget = {
  async create(userId: string, data: { categoryId: string; periodStart: Date; periodEnd: Date; limitAmount: number }) {
    return prisma.budget.create({
      data: {
        userId,
        categoryId: data.categoryId,
        periodStart: new Date(data.periodStart),
        periodEnd: new Date(data.periodEnd),
        limitAmount: data.limitAmount,
      },
    });
  },

  async findByUser(userId: string) {
    return prisma.budget.findMany({
      where: { userId },
      orderBy: { periodStart: 'desc' },
    });
  },

  async findById(id: string) {
    return prisma.budget.findUnique({ where: { id } });
  },

  async update(id: string, userId: string, data: Partial<{ categoryId: string; periodStart: Date; periodEnd: Date; limitAmount: number }>) {
    return prisma.budget.update({
      where: { id },
      data,
    });
  },

  async delete(id: string, userId: string) {
    return prisma.budget.delete({ where: { id } });
  },
};