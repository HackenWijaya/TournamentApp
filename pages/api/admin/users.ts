// pages/api/admin/users.ts
import { NextApiRequest, NextApiResponse } from "next";
import { getServerSession } from "next-auth/next";
import { authOptions } from "../auth/[...nextauth]";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Get session
  const session = await getServerSession(req, res, authOptions);
  
  // Check if user is authenticated and is admin
  if (!session || session.user.role !== "ADMIN") {
    return res.status(401).json({ message: "Unauthorized" });
  }
  
  if (req.method === "GET") {
    try {
      // Get all users with additional information
      const users = await prisma.user.findMany({
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          ign: true,
          // Tambahkan informasi tambahan
          _count: {
            select: {
              tournaments: true, // Jumlah turnamen yang diikuti
              organized: true,   // Jumlah turnamen yang diorganisir
              histories: true,   // Jumlah history
            }
          }
        },
      });
      
      // Transform data untuk menyertakan informasi tambahan
      const transformedUsers = users.map(user => ({
        ...user,
        tournamentsCount: user._count.tournaments,
        organizedCount: user._count.organized,
        historiesCount: user._count.histories,
        // Hapus field _count dari response akhir
        _count: undefined
      }));
      
      return res.status(200).json(transformedUsers);
    } catch (error) {
      console.error("Error fetching users:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }
  
  if (req.method === "POST") {
    try {
      const { name, email, role, ign } = req.body;
      
      // Check if user with this email already exists
      const existingUser = await prisma.user.findUnique({
        where: { email },
      });
      
      if (existingUser) {
        return res.status(400).json({ message: "User with this email already exists in the system" });
      }
      
      // Create new user
      // Note: The user will need to sign in with Google using this email to access the system
      const newUser = await prisma.user.create({
        data: {
          name,
          email,
          role,
          ign: ign || null, // IGN bisa null jika tidak diisi
          password: "", // Password kosong untuk user yang dibuat admin
        },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          ign: true,
        },
      });
      
      return res.status(201).json(newUser);
    } catch (error) {
      console.error("Error creating user:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }
  
  return res.status(405).json({ message: "Method not allowed" });
}