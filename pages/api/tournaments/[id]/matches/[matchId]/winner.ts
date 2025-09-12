// pages/api/tournaments/[id]/matches/[matchId]/winner.ts
import { NextApiRequest, NextApiResponse } from "next";
import { getServerSession } from "next-auth/next";
import { authOptions } from "../../../../auth/[...nextauth]";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Get session
  const session = await getServerSession(req, res, authOptions);
  
  // Check if user is authenticated
  if (!session) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  
  const { id, matchId } = req.query;
  
  // Validate input
  if (!id || typeof id !== "string" || !matchId || typeof matchId !== "string") {
    return res.status(400).json({ message: "Invalid tournament ID or match ID" });
  }
  
  if (req.method === "PUT") {
    try {
      const { winnerId } = req.body;
      
      // Validate winnerId
      if (!winnerId || typeof winnerId !== "string") {
        return res.status(400).json({ message: "Invalid winner ID" });
      }
      
      // Check if match exists and belongs to this tournament
      const match = await prisma.match.findUnique({
        where: { id: matchId },
        include: {
          tournament: {
            include: {
              participants: true,
              organizer: true,
              matches: true
            }
          }
        }
      });
      
      if (!match || match.tournamentId !== id) {
        return res.status(404).json({ message: "Match not found" });
      }
      
      // Check if user is the organizer or admin
      const isOrganizer = match.tournament.organizerId === session.user.id;
      const isAdmin = session.user.role === "ADMIN";
      
      if (!isOrganizer && !isAdmin) {
        return res.status(403).json({ message: "Forbidden" });
      }
      
      // Check if the selected winner is one of the players in this match
      if (winnerId !== match.player1Id && winnerId !== match.player2Id) {
        return res.status(400).json({ message: "Selected winner is not a player in this match" });
      }
      
      // Get winner name
      let winnerName = null;
      if (winnerId === match.player1Id) {
        winnerName = match.player1Name;
      } else if (winnerId === match.player2Id) {
        winnerName = match.player2Name;
      }
      
      // Update match winner
      const updatedMatch = await prisma.match.update({
        where: { id: matchId },
        data: { 
          winnerId,
          winnerName
        },
        include: {
          player1: true,
          player2: true,
          winner: true
        }
      });
      
      // Check if this is the final match
      // A match is final if it has the highest round number and all matches in that round are complete
      const maxRound = Math.max(...match.tournament.matches.map(m => m.round));
      const isFinalRound = match.round === maxRound;
      
      // Check if all matches in the final round have winners
      const finalRoundMatches = match.tournament.matches.filter(m => m.round === maxRound);
      const allFinalRoundMatchesHaveWinners = finalRoundMatches.every(m => m.winnerId !== null);
      
      if (isFinalRound && allFinalRoundMatchesHaveWinners) {
        // This is the final match, update tournament status to "Done"
        await prisma.tournament.update({
          where: { id: match.tournamentId },
          data: { 
            status: "Done"
          }
        });
      } else {
        // This is not the final match, update the next match in the bracket
        // Find the next round matches
        const nextRound = match.round + 1;
        const nextRoundMatches = match.tournament.matches.filter(m => m.round === nextRound);
        const currentRoundMatches = match.tournament.matches.filter(m => m.round === match.round);
        const matchIndex = currentRoundMatches.findIndex(m => m.id === matchId);
        const nextMatchIndex = Math.floor(matchIndex / 2);
        
        if (nextRoundMatches[nextMatchIndex]) {
          const nextMatch = nextRoundMatches[nextMatchIndex];
          
          // Determine if this is player1 or player2 in the next match
          const isPlayer1 = matchIndex % 2 === 0;
          
          // Update the next match
          await prisma.match.update({
            where: { id: nextMatch.id },
            data: {
              player1Id: isPlayer1 ? winnerId : nextMatch.player1Id,
              player1Name: isPlayer1 ? winnerName : nextMatch.player1Name,
              player2Id: !isPlayer1 ? winnerId : nextMatch.player2Id,
              player2Name: !isPlayer1 ? winnerName : nextMatch.player2Name
            }
          });
        }
      }
      
      // Refresh data match setelah update
      const finalMatch = await prisma.match.findUnique({
        where: { id: matchId },
        include: {
          player1: true,
          player2: true,
          winner: true
        }
      });
      
      return res.status(200).json(finalMatch);
    } catch (error) {
      console.error("Error updating match winner:", error);
      return res.status(500).json({ message: "Internal server error" });
    } finally {
      await prisma.$disconnect();
    }
  }
  
  return res.status(405).json({ message: "Method not allowed" });
}