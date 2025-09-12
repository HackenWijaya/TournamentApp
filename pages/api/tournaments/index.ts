// pages/api/tournaments/index.ts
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
  
  if (req.method === "GET") {
    try {
      // Get all tournaments with participants count
      const tournaments = await prisma.tournament.findMany({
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
        orderBy: {
          createdAt: 'desc'
        }
      });
      
      // Transform data to include participants count and status
      const transformedTournaments = tournaments.map(tournament => ({
        id: tournament.id,
        name: tournament.name,
        game: tournament.game,
        maxParticipants: tournament.maxParticipants,
        participants: tournament._count.participants || 0,
        startEventDate: tournament.startEventDate,
        openRegistrationDate: tournament.openRegistrationDate,
        closeRegistrationDate: tournament.closeRegistrationDate,
        prizePool: tournament.prizePool,
        organizer: tournament.organizer,
        organizerId: tournament.organizerId,
        createdAt: tournament.createdAt,
        status: getTournamentStatus(tournament)
      }));
      
      return res.status(200).json(transformedTournaments);
    } catch (error) {
      console.error("Error fetching tournaments:", error);
      return res.status(500).json({ message: "Internal server error" });
    } finally {
      await prisma.$disconnect();
    }
  }
  
  return res.status(405).json({ message: "Method not allowed" });
}