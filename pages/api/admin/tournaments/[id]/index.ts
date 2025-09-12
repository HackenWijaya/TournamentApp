// pages/api/admin/tournaments/[id]/index.ts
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
  
  // Check if user has ADMIN role
  if (session.user.role !== "ADMIN") {
    return res.status(403).json({ message: "Forbidden: Only admins can access this resource" });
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
        // Add a default status if needed
        status: new Date() > tournament.startEventDate ? 'Completed' : 
                new Date() > tournament.openRegistrationDate ? 'Ongoing' : 'Upcoming'
      };
      
      return res.status(200).json(transformedTournament);
    } catch (error) {
      console.error("Error fetching tournament:", error);
      return res.status(500).json({ message: "Internal server error" });
    } finally {
      await prisma.$disconnect();
    }
  }
  
  if (req.method === "PUT") {
    try {
      const { name, description, openRegistrationDate, closeRegistrationDate, startEventDate, game, maxParticipants, prizePool } = req.body;
      
      // Validate date formats
      if (openRegistrationDate && isNaN(Date.parse(openRegistrationDate))) {
        return res.status(400).json({ message: "Invalid open registration date format" });
      }
      
      if (closeRegistrationDate && isNaN(Date.parse(closeRegistrationDate))) {
        return res.status(400).json({ message: "Invalid close registration date format" });
      }
      
      if (startEventDate && isNaN(Date.parse(startEventDate))) {
        return res.status(400).json({ message: "Invalid start event date format" });
      }
      
      // Update tournament
      const updatedTournament = await prisma.tournament.update({
        where: { id },
        data: {
          name,
          description,
          openRegistrationDate: openRegistrationDate ? new Date(openRegistrationDate) : undefined,
          closeRegistrationDate: closeRegistrationDate ? new Date(closeRegistrationDate) : undefined,
          startEventDate: startEventDate ? new Date(startEventDate) : undefined,
          game,
          maxParticipants: maxParticipants ? parseInt(maxParticipants) : undefined,
          prizePool: prizePool ? parseFloat(prizePool) : undefined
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
      });
      
      // Transform data to match frontend expectations
      const transformedTournament = {
        ...updatedTournament,
        participants: updatedTournament._count?.participants || 0,
        // Add a default status if needed
        status: new Date() > updatedTournament.startEventDate ? 'Completed' : 
                new Date() > updatedTournament.openRegistrationDate ? 'Ongoing' : 'Upcoming'
      };
      
      return res.status(200).json(transformedTournament);
    } catch (error) {
      console.error("Error updating tournament:", error);
      return res.status(500).json({ message: "Internal server error" });
    } finally {
      await prisma.$disconnect();
    }
  }
  
  if (req.method === "DELETE") {
    try {
      // Delete tournament
      await prisma.tournament.delete({
        where: { id },
      });
      
      return res.status(200).json({ message: "Tournament deleted successfully" });
    } catch (error) {
      console.error("Error deleting tournament:", error);
      return res.status(500).json({ message: "Internal server error" });
    } finally {
      await prisma.$disconnect();
    }
  }
  
  return res.status(405).json({ message: "Method not allowed" });
}