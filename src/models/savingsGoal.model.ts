import { prisma } from '../lib/prisma';

export const SavingsGoal = {
  async create(userId: string, data: { goalName: string; targetAmount: number; targetDate: Date }) {
    return prisma.savingsGoal.create({
      data: {
        userId,
        goalName: data.goalName,
        targetAmount: data.targetAmount,
        targetDate: new Date(data.targetDate),
        currentAmount: 0,
      },
    });
  },

  async findByUser(userId: string) {
    return prisma.savingsGoal.findMany({
      where: { userId },
      orderBy: { targetDate: 'asc' },
    });
  },

  async findById(id: string) {
    return prisma.savingsGoal.findUnique({ where: { id } });
  },

  async update(id: string, userId: string, data: Partial<{ goalName: string; targetAmount: number; targetDate: Date; currentAmount: number }>) {
    return prisma.savingsGoal.update({
      where: { id },
      data,
    });
  },

  async delete(id: string, userId: string) {
    return prisma.savingsGoal.delete({ where: { id } });
  },
};