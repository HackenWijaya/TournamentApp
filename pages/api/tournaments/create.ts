// pages/api/tournaments/create.ts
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
  
  // Check if user has ORGANIZER or ADMIN role
  if (session.user.role !== "ORGANIZER" && session.user.role !== "ADMIN") {
    return res.status(403).json({ message: "Forbidden: Only organizers and admins can create tournaments" });
  }
  
  if (req.method === "POST") {
    try {
      const { 
        name, 
        description, 
        openRegistrationDate, 
        closeRegistrationDate, 
        startEventDate, 
        startEventTime,
        game,
        maxParticipants,
        prizePool
      } = req.body;
      
      // Validate required fields with specific error messages
      if (!name) {
        return res.status(400).json({ message: "Tournament name is required" });
      }
      
      if (!openRegistrationDate) {
        return res.status(400).json({ message: "Open registration date is required" });
      }
      
      if (!closeRegistrationDate) {
        return res.status(400).json({ message: "Close registration date is required" });
      }
      
      if (!startEventDate) {
        return res.status(400).json({ message: "Start event date is required" });
      }
      
      if (!startEventTime) {
        return res.status(400).json({ message: "Start event time is required" });
      }
      
      if (!game) {
        return res.status(400).json({ message: "Game is required" });
      }
      
      // Combine date and time for start event
      const startEventDateTime = `${startEventDate}T${startEventTime}:00`;
      
      // Create tournament
      const tournament = await prisma.tournament.create({
        data: {
          name,
          description,
          game,
          maxParticipants: maxParticipants ? parseInt(maxParticipants) : null,
          prizePool: prizePool ? parseFloat(prizePool) : 0,
          openRegistrationDate: new Date(openRegistrationDate),
          closeRegistrationDate: new Date(closeRegistrationDate),
          startEventDate: new Date(startEventDateTime),
          organizer: {
            connect: {
              id: session.user.id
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
          }
        }
      });
      
      return res.status(201).json(tournament);
    } catch (error) {
      console.error("Error creating tournament:", error);
      return res.status(500).json({ message: "Internal server error" });
    } finally {
      await prisma.$disconnect();
    }
  }
  
  return res.status(405).json({ message: "Method not allowed" });
}