// pages/api/user/update-name.ts
import { NextApiRequest, NextApiResponse } from "next";
import { getServerSession } from "next-auth/next";
import { authOptions } from "../auth/[...nextauth]";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Get session
  const session = await getServerSession(req, res, authOptions);
  
  // Check if user is authenticated
  if (!session) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  
  if (req.method === "PUT") {
    try {
      const { name } = req.body;
      
      // Validate input
      if (!name || typeof name !== "string" || name.trim().length === 0) {
        return res.status(400).json({ message: "Name is required and cannot be empty" });
      }
      
      // Update user name
      const updatedUser = await prisma.user.update({
        where: { email: session.user?.email! },
        data: { name: name.trim() },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
        },
      });
      
      return res.status(200).json(updatedUser);
    } catch (error) {
      console.error("Error updating user name:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }
  
  return res.status(405).json({ message: "Method not allowed" });
}