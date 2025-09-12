// pages/api/tournaments/[id]/remove-participant.ts
import { NextApiRequest, NextApiResponse } from "next";
import { getServerSession } from "next-auth/next";
import { authOptions } from "../../auth/[...nextauth]";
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
  const { participantId } = req.body;
  
  // Validate input
  if (!id || typeof id !== "string") {
    return res.status(400).json({ message: "Invalid tournament ID" });
  }
  
  if (!participantId || typeof participantId !== "string") {
    return res.status(400).json({ message: "Invalid participant ID" });
  }
  
  if (req.method === "DELETE") {
    try {
      // Check if tournament exists and get organizer and participants
      const tournament = await prisma.tournament.findUnique({
        where: { id },
        include: {
          organizer: true,
          participants: {
            where: { id: participantId }
          }
        }
      });
      
      if (!tournament) {
        return res.status(404).json({ message: "Tournament not found" });
      }
      
      // Check if user is the organizer or admin
      const isOrganizer = tournament.organizerId === session.user.id;
      const isAdmin = session.user.role === "ADMIN";
      
      if (!isOrganizer && !isAdmin) {
        return res.status(403).json({ message: "Forbidden" });
      }
      
      // Check if participant is actually registered for the tournament
      if (tournament.participants.length === 0) {
        return res.status(400).json({ message: "Participant is not registered for this tournament" });
      }
      
      // Check if participant is the organizer (organizer cannot be removed)
      if (participantId === tournament.organizerId) {
        return res.status(400).json({ message: "Cannot remove organizer from tournament" });
      }
      
      // Check if tournament has already started
      const now = new Date();
      const startDate = new Date(tournament.startEventDate);
      
      if (now >= startDate) {
        return res.status(400).json({ message: "Cannot remove participant after tournament has started" });
      }
      
      // Check if registration period is still open (can only remove participants before registration closes)
      const closeRegDate = new Date(tournament.closeRegistrationDate);
      
      if (now > closeRegDate) {
        return res.status(400).json({ message: "Cannot remove participant after registration closes" });
      }
      
      // Remove participant from tournament
      await prisma.tournament.update({
        where: { id },
        data: {
          participants: {
            disconnect: { id: participantId }
          }
        }
      });
      
      // Remove history entry
      await prisma.history.deleteMany({
        where: {
          userId: participantId,
          tournamentId: id
        }
      });
      
      return res.status(200).json({ message: "Participant removed successfully" });
    } catch (error) {
      console.error("Error removing participant:", error);
      return res.status(500).json({ message: "Internal server error" });
    } finally {
      await prisma.$disconnect();
    }
  }
  
  return res.status(405).json({ message: "Method not allowed" });
}