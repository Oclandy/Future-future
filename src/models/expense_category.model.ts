import { prisma } from '../lib/prisma';

export const ExpenseCategory = {
  async create(userId: string, data: { name: string; color?: string }) {
    return prisma.expenseCategory.create({
      data: {
        userId,
        name: data.name,
        color: data.color || '#6366f1',
      },
    });
  },

  async findByUser(userId: string) {
    return prisma.expenseCategory.findMany({
      where: { userId },
      orderBy: { name: 'asc' },
    });
  },

  async findById(id: string) {
    return prisma.expenseCategory.findUnique({ where: { id } });
  },

  async update(id: string, userId: string, data: Partial<{ name: string; color: string }>) {
    return prisma.expenseCategory.update({
      where: { id },
      data,
    });
  },

  async delete(id: string, userId: string) {
    return prisma.expenseCategory.delete({ where: { id } });
  },
};