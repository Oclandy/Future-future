import { prisma } from '../lib/prisma';

export const Allowance = {
  async create(userId: string, data: { amount: number; currency?: string; periodStart: Date; periodEnd: Date }) {
    return prisma.allowance.create({
      data: {
        userId,
        amount: data.amount,
        currency: data.currency || 'USD',
        periodStart: new Date(data.periodStart),
        periodEnd: new Date(data.periodEnd),
      },
    });
  },

  async findByUser(userId: string) {
    return prisma.allowance.findMany({
      where: { userId },
      orderBy: { periodStart: 'desc' },
    });
  },

  async findById(id: string) {
    return prisma.allowance.findUnique({ where: { id } });
  },

  async update(id: string, userId: string, data: Partial<{ amount: number; currency: string; periodStart: Date; periodEnd: Date }>) {
    return prisma.allowance.update({
      where: { id },
      data,
    });
  },

  async delete(id: string, userId: string) {
    return prisma.allowance.delete({ where: { id } });
  },
};