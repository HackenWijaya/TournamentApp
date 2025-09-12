// pages/api/tournaments/[id]/matches/index.ts
import { NextApiRequest, NextApiResponse } from "next";
import { getServerSession } from "next-auth/next";
import { authOptions } from "../../../auth/[...nextauth]";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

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
      // Check if tournament exists
      const tournament = await prisma.tournament.findUnique({
        where: { id },
        include: {
          organizer: {
            select: {
              id: true,
              name: true,
              email: true
            }
          },
          participants: {
            select: {
              id: true,
              name: true,
              email: true,
              ign: true
            }
          }
        }
      });
      
      if (!tournament) {
        return res.status(404).json({ message: "Tournament not found" });
      }
      
      // Check if user has permission to view matches
      // Only organizer, participants, and admins can view matches
      const isOrganizer = tournament.organizerId === session.user.id;
      const isParticipant = tournament.participants.some(p => p.id === session.user.id);
      const isAdmin = session.user.role === "ADMIN";
      
      if (!isOrganizer && !isParticipant && !isAdmin) {
        return res.status(403).json({ message: "Forbidden" });
      }
      
      // Get matches for this tournament
      const matches = await prisma.match.findMany({
        where: { tournamentId: id },
        include: {
          player1: {
            select: {
              id: true,
              name: true
            }
          },
          player2: {
            select: {
              id: true,
              name: true
            }
          },
          winner: {
            select: {
              id: true,
              name: true
            }
          }
        },
        orderBy: {
          round: "asc"
        }
      });
      
      return res.status(200).json(matches);
    } catch (error) {
      console.error("Error fetching tournament matches:", error);
      return res.status(500).json({ message: "Internal server error" });
    } finally {
      await prisma.$disconnect();
    }
  }
  
  return res.status(405).json({ message: "Method not allowed" });
}