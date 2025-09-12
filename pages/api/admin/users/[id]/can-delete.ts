// pages/api/admin/users/[id]/can-delete.ts
import { NextApiRequest, NextApiResponse } from "next";
import { getServerSession } from "next-auth/next";
import { authOptions } from "../../../auth/[...nextauth]";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Get session
  const session = await getServerSession(req, res, authOptions);
  
  // Check if user is authenticated and is admin
  if (!session || session.user.role !== "ADMIN") {
    return res.status(401).json({ message: "Unauthorized" });
  }
  
  const { id } = req.query;
  
  // Validate input
  if (!id || typeof id !== "string") {
    return res.status(400).json({ message: "Invalid user ID" });
  }
  
  if (req.method === "GET") {
    try {
      // Cek apakah user adalah organizer dari turnamen yang sedang berlangsung
      const organizedTournaments = await prisma.tournament.findMany({
        where: {
          organizerId: id,
          status: {
            not: "Done"
          }
        },
        select: {
          id: true,
          name: true,
          status: true
        }
      });
      
      // Cek apakah user adalah peserta dalam turnamen yang sedang berlangsung
      const participatingTournaments = await prisma.tournament.findMany({
        where: {
          participants: {
            some: {
              id: id
            }
          },
          status: {
            not: "Done"
          }
        },
        select: {
          id: true,
          name: true,
          status: true
        }
      });
      
      // Cek apakah user adalah pemenang dalam match yang belum selesai
      const wonMatches = await prisma.match.findMany({
        where: {
          winnerId: id,
          tournament: {
            status: {
              not: "Done"
            }
          }
        },
        select: {
          id: true,
          tournament: {
            select: {
              id: true,
              name: true
            }
          }
        }
      });
      
      const canDelete = organizedTournaments.length === 0 && 
                       participatingTournaments.length === 0 && 
                       wonMatches.length === 0;
      
      return res.status(200).json({
        canDelete,
        organizedTournaments,
        participatingTournaments,
        wonMatches,
        reasons: [
          ...(organizedTournaments.length > 0 ? [`Organizer of ${organizedTournaments.length} ongoing tournament(s)`] : []),
          ...(participatingTournaments.length > 0 ? [`Participant in ${participatingTournaments.length} ongoing tournament(s)`] : []),
          ...(wonMatches.length > 0 ? [`Winner in ${wonMatches.length} ongoing match(es)`] : [])
        ]
      });
    } catch (error) {
      console.error("Error checking user deletion status:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  }
  
  return res.status(405).json({ message: "Method not allowed" });
}