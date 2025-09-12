// pages/api/tournaments/[id]/matches/dummy.ts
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
  
  if (req.method === "POST") {
    try {
      // Check if user is the organizer
      const tournament = await prisma.tournament.findUnique({
        where: { id },
        include: {
          organizer: true,
          participants: {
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
      
      if (tournament.organizerId !== session.user.id && session.user.role !== "ADMIN") {
        return res.status(403).json({ message: "Forbidden" });
      }
      
      // Hapus matches yang ada sebelumnya
      await prisma.match.deleteMany({
        where: { tournamentId: id }
      });
      
      // Ambil peserta turnamen dan gunakan IGN jika tersedia
      const participantsWithIGN = tournament.participants.map(p => ({
        id: p.id,
        name: p.ign || p.name,
        ign: p.ign
      }));
      
      // Buat matches dummy
      const dummyMatches = [
        {
          tournamentId: id,
          round: 1,
          player1Name: participantsWithIGN[0]?.name || "Andi Prasetyo",
          player2Name: participantsWithIGN[1]?.name || "Budi Santoso",
          winnerName: participantsWithIGN[0]?.name || "Andi Prasetyo"
        },
        {
          tournamentId: id,
          round: 1,
          player1Name: participantsWithIGN[2]?.name || "Citra Dewi",
          player2Name: participantsWithIGN[3]?.name || "Dedi Kurniawan",
          winnerName: participantsWithIGN[2]?.name || "Citra Dewi"
        },
        {
          tournamentId: id,
          round: 1,
          player1Name: participantsWithIGN[4]?.name || "Eka Putri",
          player2Name: participantsWithIGN[5]?.name || "Fajar Nugroho",
          winnerName: participantsWithIGN[4]?.name || "Eka Putri"
        },
        {
          tournamentId: id,
          round: 1,
          player1Name: participantsWithIGN[6]?.name || "Gita Puspita",
          player2Name: participantsWithIGN[7]?.name || "Hadi Wijaya",
          winnerName: participantsWithIGN[6]?.name || "Gita Puspita"
        },
        {
          tournamentId: id,
          round: 2,
          player1Name: participantsWithIGN[0]?.name || "Andi Prasetyo",
          player2Name: participantsWithIGN[2]?.name || "Citra Dewi",
          winnerName: participantsWithIGN[0]?.name || "Andi Prasetyo"
        },
        {
          tournamentId: id,
          round: 2,
          player1Name: participantsWithIGN[4]?.name || "Eka Putri",
          player2Name: participantsWithIGN[6]?.name || "Gita Puspita",
          winnerName: participantsWithIGN[4]?.name || "Eka Putri"
        },
        {
          tournamentId: id,
          round: 3,
          player1Name: participantsWithIGN[0]?.name || "Andi Prasetyo",
          player2Name: participantsWithIGN[4]?.name || "Eka Putri",
          winnerName: null
        }
      ];
      
      // Buat matches baru
      const createdMatches = [];
      for (const matchData of dummyMatches) {
        const match = await prisma.match.create({
          data: matchData
        });
        createdMatches.push(match);
      }
      
      return res.status(200).json({ message: "Dummy matches created successfully", matches: createdMatches });
    } catch (error) {
      console.error("Error creating dummy matches:", error);
      return res.status(500).json({ message: "Internal server error" });
    } finally {
      await prisma.$disconnect();
    }
  }
  
  return res.status(405).json({ message: "Method not allowed" });
}