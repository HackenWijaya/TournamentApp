// pages/api/tournaments/demo.ts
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
  
  // Only allow demo creation for admins
  if (session.user.role !== "ADMIN") {
    return res.status(403).json({ message: "Forbidden: Only admins can create demo tournaments" });
  }
  
  if (req.method === "POST") {
    try {
      // Create a demo tournament
      const demoTournament = await prisma.tournament.create({
        data: {
          name: "Demo Tournament",
          description: "This is a demo tournament for testing purposes.",
          game: "Demo Game",
          maxParticipants: 16,
          prizePool: 1000,
          openRegistrationDate: new Date(Date.now() + 24 * 60 * 60 * 1000), // Tomorrow
          closeRegistrationDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), // In 5 days
          startEventDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // In 7 days
          organizer: {
            connect: {
              id: session.user.id
            }
          }
        }
      });
      
      return res.status(201).json(demoTournament);
    } catch (error) {
      console.error("Error creating demo tournament:", error);
      return res.status(500).json({ message: "Internal server error" });
    } finally {
      await prisma.$disconnect();
    }
  }
  
  return res.status(405).json({ message: "Method not allowed" });
}