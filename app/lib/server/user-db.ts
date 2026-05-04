import { getPrisma } from "./prisma";
import { hashPassword } from "./auth";

export type SafeUser = { id: string; username: string; role: string; createdAt: Date; updatedAt: Date };
export type UserWithHash = SafeUser & { passwordHash: string };

function stripHash(user: UserWithHash): SafeUser {
  const { passwordHash, ...safeUser } = user;
  return safeUser;
}

export async function createUser(data: { username: string; password: string; role: string }): Promise<SafeUser> {
  const prisma = getPrisma();
  const passwordHash = await hashPassword(data.password);
  
  const user = await prisma.user.create({
    data: {
      username: data.username,
      passwordHash,
      role: data.role,
    },
  });
  
  return stripHash(user);
}

export async function findUserByUsername(username: string): Promise<UserWithHash | null> {
  const prisma = getPrisma();
  return prisma.user.findUnique({
    where: { username },
  });
}

export async function findUserById(id: string): Promise<SafeUser | null> {
  const prisma = getPrisma();
  const user = await prisma.user.findUnique({
    where: { id },
  });
  
  return user ? stripHash(user) : null;
}

export async function findAllUsers(): Promise<SafeUser[]> {
  const prisma = getPrisma();
  const users = await prisma.user.findMany({
    orderBy: { createdAt: 'asc' },
    select: {
      id: true,
      username: true,
      role: true,
      createdAt: true,
      updatedAt: true,
    }
  });
  
  return users;
}

export async function updateUser(id: string, data: { username?: string; role?: string; password?: string }): Promise<SafeUser> {
  const prisma = getPrisma();
  const updateData: any = { ...data };
  
  if (data.password) {
    updateData.passwordHash = await hashPassword(data.password);
    delete updateData.password;
  }
  
  const user = await prisma.user.update({
    where: { id },
    data: updateData,
  });
  
  return stripHash(user);
}

export async function deleteUser(id: string): Promise<void> {
  const prisma = getPrisma();
  await prisma.user.delete({
    where: { id },
  });
}