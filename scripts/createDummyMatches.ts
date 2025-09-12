// scripts/createDummyMatches.ts
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function createDummyMatches() {
  // Ganti dengan ID turnamen yang valid di database Anda
  const TOURNAMENT_ID = "YOUR_TOURNAMENT_ID_HERE";
  
  const dummyMatches = [
    {
      round: 1,
      player1Name: "Andi Prasetyo",
      player2Name: "Budi Santoso",
      winnerName: "Andi Prasetyo"
    },
    {
      round: 1,
      player1Name: "Citra Dewi",
      player2Name: "Dedi Kurniawan",
      winnerName: "Citra Dewi"
    },
    {
      round: 1,
      player1Name: "Eka Putri",
      player2Name: "Fajar Nugroho",
      winnerName: "Eka Putri"
    },
    {
      round: 1,
      player1Name: "Gita Puspita",
      player2Name: "Hadi Wijaya",
      winnerName: "Gita Puspita"
    },
    {
      round: 2,
      player1Name: "Andi Prasetyo",
      player2Name: "Citra Dewi",
      winnerName: "Andi Prasetyo"
    },
    {
      round: 2,
      player1Name: "Eka Putri",
      player2Name: "Gita Puspita",
      winnerName: "Eka Putri"
    },
    {
      round: 3,
      player1Name: "Andi Prasetyo",
      player2Name: "Eka Putri",
      winnerName: null
    }
  ];

  try {
    // Hapus matches yang ada sebelumnya
    await prisma.match.deleteMany({
      where: { tournamentId: TOURNAMENT_ID }
    });
    
    // Buat matches baru
    for (const matchData of dummyMatches) {
      const match = await prisma.match.create({
        data: {
          tournamentId: TOURNAMENT_ID,
          round: matchData.round,
          player1Name: matchData.player1Name,
          player2Name: matchData.player2Name,
          winnerName: matchData.winnerName
        }
      });
      
      console.log(`Created match: ${match.player1Name} vs ${match.player2Name}`);
    }
    
    console.log("All dummy matches created successfully!");
  } catch (error) {
    console.error("Error creating dummy matches:", error);
  } finally {
    await prisma.$disconnect();
  }
}

createDummyMatches();