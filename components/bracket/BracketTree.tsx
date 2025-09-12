// components/bracket/BracketTree.tsx
import React, { useMemo } from 'react';
import BracketMatch from './BracketMatch';

interface TournamentMatch {
  id: string;
  round: number;
  player1: { id: string; name: string; ign?: string } | null;
  player2: { id: string; name: string; ign?: string } | null;
  winner: { id: string; name: string; ign?: string } | null;
  player1Id?: string;
  player1Name?: string;
  player2Id?: string;
  player2Name?: string;
  winnerId?: string;
  winnerName?: string;
}

interface BracketTreeProps {
  matches: TournamentMatch[];
  isOrganizer: boolean;
  onSelectWinner: (matchId: string, playerId: string, playerName: string) => void;
  tournamentStatus: string;
  numberOfParticipants?: number; // Tambahkan prop untuk jumlah peserta
}

const BracketTree: React.FC<BracketTreeProps> = ({ 
  matches, 
  isOrganizer, 
  onSelectWinner,
  tournamentStatus,
  numberOfParticipants = 0
}) => {
  // Group matches by round
  const groupedMatches = useMemo(() => {
    const rounds: Record<number, TournamentMatch[]> = {};
    matches.forEach(match => {
      if (!rounds[match.round]) rounds[match.round] = [];
      rounds[match.round].push(match);
    });
    
    // Sort rounds numerically and matches within each round
    const sortedRounds: Record<number, TournamentMatch[]> = {};
    Object.keys(rounds)
      .sort((a, b) => parseInt(a) - parseInt(b))
      .forEach(round => {
        sortedRounds[parseInt(round)] = rounds[parseInt(round)].sort((a, b) => 
          a.id.localeCompare(b.id)
        );
      });
    
    return sortedRounds;
  }, [matches]);

  // Check if tournament is completed
  const isTournamentDone = tournamentStatus === "Done";

  // Calculate bracket dimensions
  const maxMatchesInRound = useMemo(() => {
    return Math.max(...Object.values(groupedMatches).map(round => round.length), 0);
  }, [groupedMatches]);

  // Calculate number of rounds
  const numberOfRounds = useMemo(() => {
    const rounds = Object.keys(groupedMatches);
    return rounds.length > 0 ? Math.max(...rounds.map(r => parseInt(r))) : 0;
  }, [groupedMatches]);
  
  // Function to get round name
  const getRoundName = (round: number, totalRounds: number) => {
    if (round === totalRounds) {
      return "Final";
    } else if (round === totalRounds - 1) {
      return "Semifinal";
    } else if (round === totalRounds - 2) {
      return "Quarterfinal";
    } else {
      return `Round ${round}`;
    }
  };
  
  // Function to get tournament winner
  const getTournamentWinner = () => {
    // Find the final match (highest round)
    const maxRound = Math.max(...matches.map(m => m.round));
    const finalMatches = matches.filter(m => m.round === maxRound);
    
    // Get the winner from the final match
    if (finalMatches.length > 0) {
      const finalMatch = finalMatches[0];
      return finalMatch.winnerName || (finalMatch.winner ? ((finalMatch.winner as any).ign || finalMatch.winner.name) : null);
    }
    
    return null;
  };

  return (
    <div className="bracket-tree-container">
      <div 
        className="bracket-tree" 
        style={{ 
          gridTemplateColumns: `repeat(${Object.keys(groupedMatches).length}, 220px)`,
          minHeight: `${Math.max(maxMatchesInRound * 100, 200)}px`,
          width: `${Math.max(Object.keys(groupedMatches).length * 250, numberOfParticipants > 0 ? numberOfParticipants * 50 : 300)}px`
        }}
      >
        {Object.entries(groupedMatches).map(([round, roundMatches]) => {
            const roundNumber = parseInt(round);
            return (
              <div key={round} className="bracket-tree-column">
                <div className="bracket-tree-round-header">
                  <h3>{getRoundName(roundNumber, numberOfRounds)}</h3>
                </div>
                <div className="bracket-tree-round">
                  {roundMatches.map((match, index) => (
                    <div 
                      key={match.id} 
                      className="bracket-tree-match-wrapper"
                      style={{
                        gridRow: `${index * 2 + 1} / span 2`
                      }}
                    >
                      <BracketMatch 
                        match={match} 
                        isOrganizer={isOrganizer}
                        onSelectWinner={onSelectWinner}
                        isTournamentDone={isTournamentDone}
                      />
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
      </div>
      
      {isTournamentDone && (
        <div className="tournament-completed-overlay">
          <div className="completed-message">
            <h3>🏆 Tournament Completed!</h3>
            <p>This tournament has ended. Thank you for participating!</p>
            {getTournamentWinner() && (
              <p className="winner-text">Winner: {getTournamentWinner()}</p>
            )}
          </div>
        </div>
      )}
      
      <style jsx>{`
        .bracket-tree-container {
          position: relative;
          overflow-x: auto;
          padding: 20px 0;
          width: 100%;
        }
        
        .bracket-tree {
          display: grid;
          gap: 60px;
          position: relative;
          min-width: max-content;
          padding: 20px;
          margin: 0 auto;
        }
        
        .bracket-tree::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background-image: 
            radial-gradient(circle at 50% 25%, rgba(59, 130, 246, 0.1) 1px, transparent 1px),
            radial-gradient(circle at 50% 75%, rgba(59, 130, 246, 0.1) 1px, transparent 1px);
          background-size: 20px 20px;
          opacity: 0.3;
          z-index: -1;
        }
        
        .bracket-tree-column {
          display: flex;
          flex-direction: column;
          min-width: 220px;
          position: relative;
          z-index: 1;
        }
        
        .bracket-tree-round-header {
          text-align: center;
          margin-bottom: 20px;
        }
        
        .bracket-tree-round-header h3 {
          color: #f1f5f9;
          margin: 0;
          font-size: 1.1rem;
          background: linear-gradient(90deg, #3b82f6, #2563eb);
          padding: 8px 12px;
          border-radius: 4px;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
          display: inline-block;
          min-width: 120px;
          position: relative;
          z-index: 2;
        }
        
        .bracket-tree-round {
          display: grid;
          grid-template-rows: repeat(${Math.max(maxMatchesInRound * 2, 16)}, 35px);
          gap: 35px;
          position: relative;
          z-index: 1;
        }
        
        .bracket-tree-match-wrapper {
          position: relative;
          z-index: 2;
        }
        
        .tournament-completed-overlay {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background-color: rgba(0, 0, 0, 0.8);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 100;
          border-radius: 8px;
        }
        
        .completed-message {
          text-align: center;
          color: #f1f5f9;
          padding: 30px;
          background: linear-gradient(145deg, #1e293b, #0f172a);
          border-radius: 12px;
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
          border: 1px solid #334155;
          max-width: 500px;
        }
        
        .completed-message h3 {
          margin: 0 0 15px 0;
          color: #fbbf24;
          font-size: 1.8rem;
        }
        
        .completed-message p {
          margin: 0;
          color: #94a3b8;
          font-size: 1.2rem;
          line-height: 1.5;
        }
        
        .winner-text {
          margin-top: 15px;
          color: #fbbf24;
          font-size: 1.4rem;
          font-weight: bold;
        }
      `}</style>
    </div>
  );
};

export default BracketTree;