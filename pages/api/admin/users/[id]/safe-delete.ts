// pages/api/admin/users/[id]/safe-delete.ts
import { NextApiRequest, NextApiResponse } from "next";
import { getServerSession } from "next-auth/next";
import { authOptions } from "../../../auth/[...nextauth]";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Get session
  const session = await getServerSession(req, res, authOptions);
  
  // Check if user is authenticated and is admin
  if (!session || session.user.role !== "ADMIN") {
    return res.status(401).json({ message: "Unauthorized" });
  }
  
  const { id } = req.query;
  
  // Validate input
  if (!id || typeof id !== "string") {
    return res.status(400).json({ message: "Invalid user ID" });
  }
  
  if (req.method === "DELETE") {
    try {
      // Cek apakah user adalah organizer dari turnamen yang sedang berlangsung
      const organizedTournaments = await prisma.tournament.findMany({
        where: {
          organizerId: id,
          status: {
            not: "Done"
          }
        }
      });
      
      if (organizedTournaments.length > 0) {
        return res.status(400).json({ 
          message: "Cannot delete user who is organizer of ongoing tournaments. Please transfer ownership or cancel tournaments first." 
        });
      }
      
      // Cek apakah user adalah peserta dalam turnamen yang sedang berlangsung
      const participatingTournaments = await prisma.tournament.findMany({
        where: {
          participants: {
            some: {
              id: id
            }
          },
          status: {
            not: "Done"
          }
        }
      });
      
      if (participatingTournaments.length > 0) {
        return res.status(400).json({ 
          message: "Cannot delete user who is participant in ongoing tournaments. Please remove them from tournaments first." 
        });
      }
      
      // Hapus user (Prisma akan secara otomatis menangani semua relasi karena onDelete: Cascade)
      const deletedUser = await prisma.user.delete({
        where: { id },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          ign: true,
        },
      });
      
      return res.status(200).json({ user: deletedUser });
    } catch (error: any) {
      console.error("Error deleting user:", error);
      
      // Tangani error khusus foreign key constraint
      if (error.code === 'P2003') {
        return res.status(400).json({ 
          message: "Cannot delete user because they are associated with ongoing tournaments or matches." 
        });
      }
      
      // Tangani error khusus record not found
      if (error.code === 'P2025') {
        return res.status(404).json({ 
          message: "User not found." 
        });
      }
      
      return res.status(500).json({ message: "Internal server error" });
    } finally {
      await prisma.$disconnect();
    }
  }
  
  return res.status(405).json({ message: "Method not allowed" });
}