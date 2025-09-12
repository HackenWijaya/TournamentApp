// pages/api/tournaments/[id].ts
import { NextApiRequest, NextApiResponse } from "next";
import { getServerSession } from "next-auth/next";
import { authOptions } from "../auth/[...nextauth]";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// Helper function to determine tournament status
const getTournamentStatus = (tournament: any) => {
  // Jika status sudah di-set ke "Done", kembalikan itu
  if (tournament.status === "Done") {
    return "Done";
  }
  
  const now = new Date();
  const startDate = new Date(tournament.startEventDate);
  const openRegDate = new Date(tournament.openRegistrationDate);
  const closeRegDate = new Date(tournament.closeRegistrationDate);
  
  if (now < openRegDate) {
    return "Upcoming";
  } else if (now >= openRegDate && now <= closeRegDate) {
    return "Registration Open";
  } else if (now > closeRegDate && now < startDate) {
    return "Registration Closed";
  } else if (now >= startDate) {
    return "Ongoing";
  } else {
    return "Upcoming";
  }
};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Get session
  const session = await getServerSession(req, res, authOptions);
  
  // Check if user is authenticated
  if (!session) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  
  const { id } = req.query;
  
  // Validate input
  if (!id || typeof id !== "string") {
    return res.status(400).json({ message: "Invalid tournament ID" });
  }
  
  if (req.method === "GET") {
    try {
      // Get tournament by ID with organizer information and participants count
      const tournament = await prisma.tournament.findUnique({
        where: { id },
        include: {
          organizer: {
            select: {
              id: true,
              name: true,
              email: true,
            }
          },
          _count: {
            select: { participants: true }
          }
        },
      });
      
      if (!tournament) {
        return res.status(404).json({ message: "Tournament not found" });
      }
      
      // Transform data to match frontend expectations
      const transformedTournament = {
        ...tournament,
        participants: tournament._count?.participants || 0,
        status: getTournamentStatus(tournament),
        organizerId: tournament.organizerId
      };
      
      return res.status(200).json(transformedTournament);
    } catch (error) {
      console.error("Error fetching tournament:", error);
      return res.status(500).json({ message: "Internal server error" });
    } finally {
      await prisma.$disconnect();
    }
  }
  
  return res.status(405).json({ message: "Method not allowed" });
}