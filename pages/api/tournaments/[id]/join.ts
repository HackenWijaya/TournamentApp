// pages/api/tournaments/[id]/join.ts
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
  
  // Validate input
  if (!id || typeof id !== "string") {
    return res.status(400).json({ message: "Invalid tournament ID" });
  }
  
  if (req.method === "GET") {
    try {
      // Check if user is registered for the tournament
      const tournament = await prisma.tournament.findUnique({
        where: { id },
        select: {
          participants: {
            where: { id: session.user.id },
            select: {
              id: true,
              name: true,
              ign: true
            }
          }
        }
      });
      
      if (!tournament) {
        return res.status(404).json({ message: "Tournament not found" });
      }
      
      const isRegistered = tournament.participants.length > 0;
      
      return res.status(200).json({ isRegistered });
    } catch (error) {
      console.error("Error checking registration status:", error);
      return res.status(500).json({ message: "Internal server error" });
    } finally {
      await prisma.$disconnect();
    }
  }
  
  if (req.method === "POST") {
    try {
      // Check if tournament exists
      const tournament = await prisma.tournament.findUnique({
        where: { id },
        select: {
          id: true,
          name: true,
          game: true,
          maxParticipants: true,
          openRegistrationDate: true,
          closeRegistrationDate: true,
          startEventDate: true,
          organizerId: true,
          participants: {
            where: { id: session.user.id },
            select: {
              id: true,
              name: true,
              ign: true
            }
          },
          _count: {
            select: { participants: true }
          }
        }
      });
      
      if (!tournament) {
        return res.status(404).json({ message: "Tournament not found" });
      }
      
      // Check if user is the organizer (organizers can't join their own tournaments)
      if (tournament.organizerId === session.user.id) {
        return res.status(400).json({ message: "Organizers cannot join their own tournaments" });
      }
      
      // Check if user is already registered
      if (tournament.participants.length > 0) {
        return res.status(400).json({ message: "You are already registered for this tournament" });
      }
      
      // Check if registration is open
      const now = new Date();
      const openRegDate = new Date(tournament.openRegistrationDate);
      const closeRegDate = new Date(tournament.closeRegistrationDate);
      
      if (now < openRegDate) {
        return res.status(400).json({ message: "Registration is not open yet" });
      }
      
      if (now > closeRegDate) {
        return res.status(400).json({ message: "Registration is closed" });
      }
      
      // Check if tournament is full (if maxParticipants is set)
      if (tournament.maxParticipants) {
        const participantCount = tournament._count.participants;
        if (participantCount >= tournament.maxParticipants) {
          return res.status(400).json({ message: "Tournament is full" });
        }
      }
      
      // Register user for the tournament
      await prisma.tournament.update({
        where: { id },
        data: {
          participants: {
            connect: { id: session.user.id }
          }
        }
      });
      
      // Create history entry
      await prisma.history.create({
        data: {
          userId: session.user.id,
          tournamentId: id,
          status: "Registered"
        }
      });
      
      return res.status(200).json({ message: "Successfully joined the tournament" });
    } catch (error) {
      console.error("Error joining tournament:", error);
      return res.status(500).json({ message: "Internal server error" });
    } finally {
      await prisma.$disconnect();
    }
  }
  
  if (req.method === "DELETE") {
    try {
      // Check if user is registered for the tournament
      const tournament = await prisma.tournament.findUnique({
        where: { id },
        select: {
          participants: {
            where: { id: session.user.id },
            select: {
              id: true,
              name: true,
              ign: true
            }
          },
          closeRegistrationDate: true
        }
      });
      
      if (!tournament) {
        return res.status(404).json({ message: "Tournament not found" });
      }
      
      // Check if user is registered
      if (tournament.participants.length === 0) {
        return res.status(400).json({ message: "You are not registered for this tournament" });
      }
      
      // Check if registration period is still open (can only leave before registration closes)
      const now = new Date();
      const closeRegDate = new Date(tournament.closeRegistrationDate);
      
      if (now > closeRegDate) {
        return res.status(400).json({ message: "Cannot leave tournament after registration closes" });
      }
      
      // Remove user from tournament
      await prisma.tournament.update({
        where: { id },
        data: {
          participants: {
            disconnect: { id: session.user.id }
          }
        }
      });
      
      // Remove history entry
      await prisma.history.deleteMany({
        where: {
          userId: session.user.id,
          tournamentId: id
        }
      });
      
      return res.status(200).json({ message: "Successfully left the tournament" });
    } catch (error) {
      console.error("Error leaving tournament:", error);
      return res.status(500).json({ message: "Internal server error" });
    } finally {
      await prisma.$disconnect();
    }
  }
  
  return res.status(405).json({ message: "Method not allowed" });
}