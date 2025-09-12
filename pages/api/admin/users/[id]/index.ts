// pages/api/admin/users/[id]/index.ts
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
      
      // Hapus semua entri history terkait user
      await prisma.history.deleteMany({
        where: {
          userId: id
        }
      });
      
      // Hapus user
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
      
      return res.status(200).json(deletedUser);
    } catch (error: any) {
      console.error("Error deleting user:", error);
      
      // Tangani error khusus foreign key constraint
      if (error.code === 'P2003') {
        return res.status(400).json({ 
          message: "Cannot delete user because they are associated with tournaments or matches. Please remove them from all tournaments and matches first." 
        });
      }
      
      return res.status(500).json({ message: "Internal server error" });
    }
  }
  
  if (req.method === "GET") {
    try {
      // Get user by ID
      const user = await prisma.user.findUnique({
        where: { id },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          ign: true,
        },
      });
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      return res.status(200).json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }
  
  if (req.method === "PUT") {
    try {
      const { name, email, role, ign } = req.body;
      
      // Update user (email cannot be changed as it comes from Google)
      const updatedUser = await prisma.user.update({
        where: { id },
        data: {
          name,
          role,
          ign: ign || null, // IGN bisa null jika tidak diisi
        },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          ign: true,
        },
      });
      
      return res.status(200).json(updatedUser);
    } catch (error) {
      console.error("Error updating user:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }
  
  return res.status(405).json({ message: "Method not allowed" });
}