import { prisma } from '../lib/prisma';

export const Transaction = {
  async create(userId: string, data: { type: 'income' | 'expense' | 'transfer'; amount: number; source?: string; target?: string; date: Date }) {
    return prisma.transaction.create({
      data: {
        userId,
        type: data.type,
        amount: data.amount,
        source: data.source,
        target: data.target,
        date: new Date(data.date),
      },
    });
  },

  async findByUser(userId: string) {
    return prisma.transaction.findMany({
      where: { userId },
      orderBy: { date: 'desc' },
    });
  },

  async findById(id: string) {
    return prisma.transaction.findUnique({ where: { id } });
  },

  async update(id: string, userId: string, data: Partial<{ type: 'income' | 'expense' | 'transfer'; amount: number; source: string; target: string; date: Date }>) {
    return prisma.transaction.update({
      where: { id },
      data,
    });
  },

  async delete(id: string, userId: string) {
    return prisma.transaction.delete({ where: { id } });
  },
};