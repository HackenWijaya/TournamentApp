import { PrismaClient, Role } from "@prisma/client";

const prisma = new PrismaClient();

export async function getUserRole(email: string) {
  try {
    const user = await prisma.user.findUnique({
      where: { email },
      select: { role: true }
    });
    
    return user?.role || "PLAYER";
  } catch (error) {
    console.error("Error getting user role:", error);
    return "PLAYER";
  }
}

export async function updateUserRole(email: string, role: Role) {
  try {
    const user = await prisma.user.update({
      where: { email },
      data: { role }
    });
    
    return user.role;
  } catch (error) {
    console.error("Error updating user role:", error);
    return null;
  }
}