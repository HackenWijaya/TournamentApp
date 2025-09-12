// lib/bracketGenerator.ts
type Participant = {
  id: string;
  name: string;
};

type BracketMatch = {
  id: string;
  round: number;
  player1Id: string | null;
  player1Name: string | null;
  player2Id: string | null;
  player2Name: string | null;
  winnerId: string | null;
};

export function generateBracket(participants: Participant[]): BracketMatch[] {
  if (participants.length === 0) return [];
  
  // Buat salinan peserta agar tidak mengubah array asli
  let players = [...participants];
  
  // Jika jumlah peserta ganjil, tambahkan "bye"
  if (players.length % 2 !== 0) {
    players.push({ id: "bye", name: "Bye" });
  }
  
  const matches: BracketMatch[] = [];
  let round = 1;
  
  // Round 1: 8 players → 4 matches
  const round1Matches: BracketMatch[] = [];
  for (let i = 0; i < players.length; i += 2) {
    const player1 = players[i];
    const player2 = players[i + 1];
    
    // Buat ID unik untuk match
    const matchId = `match-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    const match: BracketMatch = {
      id: matchId,
      round: 1,
      player1Id: player1.id !== "bye" ? player1.id : null,
      player1Name: player1.name !== "Bye" ? player1.name : "Bye",
      player2Id: player2?.id && player2.id !== "bye" ? player2.id : null,
      player2Name: player2?.name && player2.name !== "Bye" ? player2.name : (player2 ? "Bye" : "TBD"),
      winnerId: null
    };
    
    round1Matches.push(match);
  }
  
  matches.push(...round1Matches);
  
  // Round 2 (Semifinal): 4 winners → 2 matches
  const round2Matches: BracketMatch[] = [];
  for (let i = 0; i < round1Matches.length; i += 2) {
    const matchId = `match-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    const match: BracketMatch = {
      id: matchId,
      round: 2,
      player1Id: null, // Will be updated when winners are determined
      player1Name: "TBD",
      player2Id: null, // Will be updated when winners are determined
      player2Name: "TBD",
      winnerId: null
    };
    
    round2Matches.push(match);
  }
  
  matches.push(...round2Matches);
  
  // Round 3 (Final): 2 winners → 1 match
  const finalMatch: BracketMatch = {
    id: `match-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    round: 3,
    player1Id: null, // Will be updated when winners are determined
    player1Name: "TBD",
    player2Id: null, // Will be updated when winners are determined
    player2Name: "TBD",
    winnerId: null
  };
  
  matches.push(finalMatch);
  
  return matches;
}