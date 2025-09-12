// pages/api/admin/users/[id]/role.ts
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
  
  if (req.method === "PUT") {
    const { id } = req.query;
    const { role } = req.body;
    
    // Validate input
    if (!id || typeof id !== "string") {
      return res.status(400).json({ message: "Invalid user ID" });
    }
    
    if (!role || !["PLAYER", "ORGANIZER", "ADMIN"].includes(role)) {
      return res.status(400).json({ message: "Invalid role" });
    }
    
    try {
      // Update user role
      const updatedUser = await prisma.user.update({
        where: { id },
        data: { role },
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
      console.error("Error updating user role:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }
  
  return res.status(405).json({ message: "Method not allowed" });
}