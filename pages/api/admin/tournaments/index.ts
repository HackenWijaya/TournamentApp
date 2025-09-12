// pages/api/admin/tournaments/index.ts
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
  
  // Check if user has ADMIN role
  if (session.user.role !== "ADMIN") {
    return res.status(403).json({ message: "Forbidden: Only admins can access this resource" });
  }
  
  if (req.method === "GET") {
    try {
      // Get all tournaments with organizer information and participants count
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
      
      // Transform data to match frontend expectations
      const transformedTournaments = tournaments.map(tournament => ({
        ...tournament,
        participants: tournament._count?.participants || 0,
        // Add a default status if needed
        status: new Date() > tournament.startEventDate ? 'Completed' : 
                new Date() > tournament.openRegistrationDate ? 'Ongoing' : 'Upcoming'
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