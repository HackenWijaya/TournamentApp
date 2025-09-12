// pages/api/tournaments/[id]/matches/generate.ts
import { NextApiRequest, NextApiResponse } from "next";
import { getServerSession } from "next-auth/next";
import { authOptions } from "../../../auth/[...nextauth]";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// Function to shuffle array
function shuffleArray(array: any[]) {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
}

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
      
      // Shuffle participants before generating bracket
      const shuffledParticipants = shuffleArray(tournament.participants);
      
      // Generate dynamic single elimination bracket structure based on number of participants
      const bracketMatches = [];
      
      // Calculate number of rounds needed based on number of participants
      // This follows the pattern: 2^n participants → n rounds
      // Examples: 2→1, 4→2, 8→3, 16→4, etc.
      const numParticipants = shuffledParticipants.length;
      const numRounds = Math.ceil(Math.log2(numParticipants));
      
      // Create matches for each round
      let currentRoundMatches = Math.ceil(numParticipants / 2);
      let totalMatchesCreated = 0;
      
      for (let round = 1; round <= numRounds; round++) {
        // For the first round, we create matches based on actual participants
        if (round === 1) {
          for (let i = 0; i < numParticipants; i += 2) {
            if (i + 1 < numParticipants) {
              // Normal match with two participants
              bracketMatches.push({
                tournamentId: id,
                round: 1,
                player1Id: shuffledParticipants[i]?.id || null,
                player1Name: shuffledParticipants[i]?.ign || shuffledParticipants[i]?.name || "TBD",
                player2Id: shuffledParticipants[i + 1]?.id || null,
                player2Name: shuffledParticipants[i + 1]?.ign || shuffledParticipants[i + 1]?.name || "TBD",
                winnerId: null,
                winnerName: null
              });
            } else {
              // Bye match for odd number of participants
              bracketMatches.push({
                tournamentId: id,
                round: 1,
                player1Id: shuffledParticipants[i]?.id || null,
                player1Name: shuffledParticipants[i]?.ign || shuffledParticipants[i]?.name || "TBD",
                player2Id: null,
                player2Name: "Bye",
                winnerId: shuffledParticipants[i]?.id || null,
                winnerName: shuffledParticipants[i]?.ign || shuffledParticipants[i]?.name || "TBD"
              });
            }
            totalMatchesCreated++;
          }
        } else {
          // For subsequent rounds, create placeholder matches
          const matchesInRound = Math.ceil(currentRoundMatches / 2);
          for (let i = 0; i < matchesInRound; i++) {
            bracketMatches.push({
              tournamentId: id,
              round: round,
              player1Id: null,
              player1Name: `Winner Round ${round - 1} Match ${i * 2 + 1}`,
              player2Id: null,
              player2Name: `Winner Round ${round - 1} Match ${i * 2 + 2}`,
              winnerId: null,
              winnerName: null
            });
            totalMatchesCreated++;
          }
          currentRoundMatches = matchesInRound;
        }
      }
      
      // Create matches in database
      const createdMatches = [];
      for (const matchData of bracketMatches) {
        const match = await prisma.match.create({
          data: matchData
        });
        createdMatches.push(match);
      }
      
      return res.status(200).json({ message: "Bracket generated successfully", matches: createdMatches });
    } catch (error) {
      console.error("Error generating bracket:", error);
      return res.status(500).json({ message: "Internal server error" });
    } finally {
      await prisma.$disconnect();
    }
  }
  
  return res.status(405).json({ message: "Method not allowed" });
}