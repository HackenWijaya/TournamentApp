// pages/api/user/tournaments.ts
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
      // Get user ID from session
      const userId = session.user.id;
      
      // Get tournaments where user is organizer
      const organizedTournaments = await prisma.tournament.findMany({
        where: {
          organizerId: userId
        },
        include: {
          _count: {
            select: { participants: true }
          }
        },
        orderBy: {
          createdAt: 'desc'
        }
      });
      
      // Get tournaments where user is participant
      const participatedTournaments = await prisma.tournament.findMany({
        where: {
          participants: {
            some: {
              id: userId
            }
          }
        },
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
      
      // Get completed tournaments (status is Done)
      const completedTournaments = await prisma.tournament.findMany({
        where: {
          OR: [
            {
              participants: {
                some: {
                  id: userId
                }
              }
            },
            {
              organizerId: userId
            }
          ],
          status: "Done"
        },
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
          startEventDate: 'desc'
        }
      });
      
      // Transform data
      const transformedOrganizedTournaments = organizedTournaments.map(tournament => ({
        id: tournament.id,
        name: tournament.name,
        game: tournament.game,
        maxParticipants: tournament.maxParticipants,
        participants: tournament._count.participants || 0,
        startEventDate: tournament.startEventDate,
        openRegistrationDate: tournament.openRegistrationDate,
        closeRegistrationDate: tournament.closeRegistrationDate,
        prizePool: tournament.prizePool,
        createdAt: tournament.createdAt,
        status: getTournamentStatus(tournament),
        type: "organized"
      }));
      
      const transformedParticipatedTournaments = participatedTournaments.map(tournament => ({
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
        createdAt: tournament.createdAt,
        status: getTournamentStatus(tournament),
        type: "participated"
      }));
      
      const transformedCompletedTournaments = completedTournaments.map(tournament => ({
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
        createdAt: tournament.createdAt,
        status: getTournamentStatus(tournament),
        type: "completed"
      }));
      
      return res.status(200).json({
        organized: transformedOrganizedTournaments,
        participated: transformedParticipatedTournaments,
        completed: transformedCompletedTournaments
      });
    } catch (error) {
      console.error("Error fetching user tournaments:", error);
      return res.status(500).json({ message: "Internal server error" });
    } finally {
      await prisma.$disconnect();
    }
  }
  
  return res.status(405).json({ message: "Method not allowed" });
}