import { prisma } from '../lib/prisma';
import bcrypt from 'bcryptjs';

const SALT_ROUNDS = 12;

export const User = {
  async findByEmail(email: string) {
    return prisma.user.findUnique({
      where: { email },
    });
  },

  async findById(id: string) {
    return prisma.user.findUnique({
      where: { id },
    });
  },

  async create(data: { email: string; password: string; name?: string }) {
    const passwordHash = await bcrypt.hash(data.password, SALT_ROUNDS);
    return prisma.user.create({
      data: {
        email: data.email,
        passwordHash,
        name: data.name,
      },
    });
  },

  async comparePassword(user: { passwordHash: string }, password: string): Promise<boolean> {
    return bcrypt.compare(password, user.passwordHash);
  },

  async update(id: string, data: Partial<{ name: string; password: string }>) {
    const updateData: any = { ...data };
    if (data.password) {
      updateData.passwordHash = await bcrypt.hash(data.password, SALT_ROUNDS);
      delete updateData.password;
    }
    return prisma.user.update({
      where: { id },
      data: updateData,
    });
  },
};