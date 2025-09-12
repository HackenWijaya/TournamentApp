// components/bracket/StartGGBracket.tsx
import React, { useMemo } from 'react';
import BracketConnectorLines from './BracketConnectorLines';

interface TournamentMatch {
  id: string;
  round: number;
  player1: { id: string; name: string } | null;
  player2: { id: string; name: string } | null;
  winner: { id: string; name: string } | null;
  player1Id?: string;
  player1Name?: string;
  player2Id?: string;
  player2Name?: string;
  winnerId?: string;
  winnerName?: string;
}

interface StartGGBracketProps {
  matches: TournamentMatch[];
  isOrganizer: boolean;
  onSelectWinner: (matchId: string, playerId: string, playerName: string) => void;
  tournamentStatus: string;
}

const StartGGBracket: React.FC<StartGGBracketProps> = ({ 
  matches, 
  isOrganizer, 
  onSelectWinner,
  tournamentStatus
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
    return Object.keys(groupedMatches).length;
  }, [groupedMatches]);

  return (
    <div className="startgg-bracket-container">
      <div 
        className="startgg-bracket" 
        style={{ 
          gridTemplateColumns: `repeat(${Object.keys(groupedMatches).length}, 250px)`,
          minHeight: `${Math.max(maxMatchesInRound * 100, 300)}px`
        }}
      >
        {Object.entries(groupedMatches).map(([round, roundMatches]) => (
          <div key={round} className="bracket-column">
            <div className="bracket-round-header">
              <h3>Round {round}</h3>
            </div>
            <div className="bracket-round">
              {roundMatches.map((match, index) => (
                <div 
                  key={match.id} 
                  className="bracket-match-wrapper"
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
        ))}
        <BracketConnectorLines 
          matches={matches}
          rounds={numberOfRounds}
          maxMatchesInRound={maxMatchesInRound}
        />
      </div>
      
      {isTournamentDone && (
        <div className="tournament-completed-overlay">
          <div className="completed-message">
            <h3>🏆 Tournament Completed!</h3>
            <p>This tournament has ended. Thank you for participating!</p>
          </div>
        </div>
      )}
      
      <style jsx>{`
        .startgg-bracket-container {
          position: relative;
          overflow-x: auto;
          padding: 20px 0;
        }
        
        .startgg-bracket {
          display: grid;
          gap: 50px;
          position: relative;
          min-width: max-content;
          padding: 20px;
        }
        
        .bracket-column {
          display: flex;
          flex-direction: column;
          min-width: 250px;
          position: relative;
          z-index: 1;
        }
        
        .bracket-round-header {
          text-align: center;
          margin-bottom: 20px;
        }
        
        .bracket-round-header h3 {
          color: #f1f5f9;
          margin: 0;
          font-size: 1.1rem;
          background: linear-gradient(90deg, #3b82f6, #2563eb);
          padding: 8px 12px;
          border-radius: 6px;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
          display: inline-block;
          min-width: 120px;
        }
        
        .bracket-round {
          display: grid;
          grid-template-rows: repeat(${Math.max(maxMatchesInRound * 2, 16)}, 50px);
          gap: 50px;
          position: relative;
          z-index: 1;
        }
        
        .bracket-match-wrapper {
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
      `}</style>
    </div>
  );
};

// BracketMatch Component
const BracketMatch: React.FC<{
  match: TournamentMatch;
  isOrganizer: boolean;
  onSelectWinner: (matchId: string, playerId: string, playerName: string) => void;
  isTournamentDone: boolean;
}> = ({ match, isOrganizer, onSelectWinner, isTournamentDone }) => {
  return (
    <div className="startgg-match">
      {/* Player 1 */}
      <div 
        className={`match-player ${match.winnerId === match.player1Id ? 'winner' : ''}`}
        onClick={() => !isTournamentDone && isOrganizer && match.player1Id && onSelectWinner(match.id, match.player1Id || '', match.player1Name || 'Unknown')}
      >
        <div className="player-content">
          <span className="player-name">{match.player1Name || "TBD"}</span>
          {match.winnerId === match.player1Id && (
            <span className="winner-badge">🏆</span>
          )}
        </div>
      </div>
      
      {/* VS Separator */}
      <div className="match-vs">
        <span>VS</span>
      </div>
      
      {/* Player 2 */}
      <div 
        className={`match-player ${match.winnerId === match.player2Id ? 'winner' : ''}`}
        onClick={() => !isTournamentDone && isOrganizer && match.player2Id && onSelectWinner(match.id, match.player2Id || '', match.player2Name || 'Unknown')}
      >
        <div className="player-content">
          <span className="player-name">{match.player2Name || "TBD"}</span>
          {match.winnerId === match.player2Id && (
            <span className="winner-badge">🏆</span>
          )}
        </div>
      </div>
      
      {/* Edit Button */}
      {!isTournamentDone && isOrganizer && (
        <button 
          className="edit-match-btn"
          onClick={(e) => {
            e.stopPropagation();
            // Handle edit match
          }}
        >
          Edit
        </button>
      )}
      
      <style jsx>{`
        .startgg-match {
          position: relative;
          background: linear-gradient(145deg, #1e293b, #0f172a);
          border: 1px solid #334155;
          border-radius: 8px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
          min-height: 100px;
          display: flex;
          flex-direction: column;
          transition: all 0.3s ease;
          overflow: hidden;
          z-index: 3;
        }
        
        .startgg-match:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 16px rgba(0, 0, 0, 0.4);
        }
        
        .match-player {
          flex: 1;
          display: flex;
          align-items: center;
          padding: 12px 16px;
          cursor: ${!isTournamentDone && isOrganizer ? 'pointer' : 'default'};
          transition: all 0.2s ease;
          border-bottom: 1px solid #334155;
          position: relative;
          z-index: 4;
        }
        
        .match-player:last-child {
          border-bottom: none;
        }
        
        .match-player:hover {
          background-color: ${!isTournamentDone && isOrganizer ? 'rgba(59, 130, 246, 0.1)' : 'transparent'};
        }
        
        .match-player.winner {
          background: linear-gradient(90deg, rgba(16, 185, 129, 0.2), transparent);
        }
        
        .match-player.winner:hover {
          background: linear-gradient(90deg, rgba(16, 185, 129, 0.3), rgba(16, 185, 129, 0.1));
        }
        
        .player-content {
          display: flex;
          justify-content: space-between;
          align-items: center;
          width: 100%;
        }
        
        .player-name {
          font-weight: 600;
          color: #f1f5f9;
          font-size: 0.95rem;
        }
        
        .winner-badge {
          background-color: #10b981;
          color: white;
          border-radius: 50%;
          width: 24px;
          height: 24px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.8rem;
          font-weight: bold;
        }
        
        .match-vs {
          position: absolute;
          top: 50%;
          left: 0;
          right: 0;
          transform: translateY(-50%);
          text-align: center;
          z-index: 0;
        }
        
        .match-vs span {
          background-color: #334155;
          color: #94a3b8;
          font-size: 0.8rem;
          font-weight: bold;
          padding: 2px 8px;
          border-radius: 10px;
        }
        
        .edit-match-btn {
          position: absolute;
          top: 8px;
          right: 8px;
          background: linear-gradient(90deg, #3b82f6, #2563eb);
          color: white;
          border: none;
          border-radius: 4px;
          padding: 4px 8px;
          font-size: 0.75rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
          z-index: 5;
        }
        
        .edit-match-btn:hover {
          background: linear-gradient(90deg, #2563eb, #1d4ed8);
          transform: translateY(-1px);
          box-shadow: 0 3px 6px rgba(0, 0, 0, 0.3);
        }
      `}</style>
    </div>
  );
};

export default StartGGBracket;