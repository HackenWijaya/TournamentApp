// components/bracket/BracketMatch.tsx
import React from 'react';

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

interface BracketMatchProps {
  match: TournamentMatch;
  isOrganizer: boolean;
  onSelectWinner: (matchId: string, playerId: string, playerName: string) => void;
  isTournamentDone: boolean;
}

const BracketMatch: React.FC<BracketMatchProps> = ({ 
  match, 
  isOrganizer, 
  onSelectWinner,
  isTournamentDone
}) => {
  return (
    <div className="bracket-match">
      {/* Player 1 */}
      <div 
        className={`bracket-match-player ${match.winnerId === match.player1Id ? 'winner' : ''}`}
        onClick={() => !isTournamentDone && isOrganizer && match.player1Id && onSelectWinner(match.id, match.player1Id || '', match.player1Name || 'Unknown')}
      >
        <div className="bracket-match-player-content">
          <span className="bracket-match-player-name">
            {match.player1Name || "TBD"}
          </span>
          {match.winnerId === match.player1Id && (
            <span className="bracket-match-winner-indicator">✓</span>
          )}
        </div>
      </div>
      
      {/* VS Separator */}
      <div className="bracket-match-vs">
        <span>VS</span>
      </div>
      
      {/* Player 2 */}
      <div 
        className={`bracket-match-player ${match.winnerId === match.player2Id ? 'winner' : ''}`}
        onClick={() => !isTournamentDone && isOrganizer && match.player2Id && onSelectWinner(match.id, match.player2Id || '', match.player2Name || 'Unknown')}
      >
        <div className="bracket-match-player-content">
          <span className="bracket-match-player-name">
            {match.player2Name || "TBD"}
          </span>
          {match.winnerId === match.player2Id && (
            <span className="bracket-match-winner-indicator">✓</span>
          )}
        </div>
      </div>
      
      {/* Edit Button */}
      {!isTournamentDone && isOrganizer && (
        <button 
          className="bracket-match-edit-button"
          onClick={(e) => {
            e.stopPropagation();
            // Handle edit match
          }}
        >
          Edit
        </button>
      )}
      
      <style jsx>{`
        .bracket-match {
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
        
        .bracket-match:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 16px rgba(0, 0, 0, 0.4);
        }
        
        .bracket-match-player {
          flex: 1;
          display: flex;
          align-items: center;
          padding: 12px 16px;
          cursor: ${!isTournamentDone && isOrganizer ? 'pointer' : 'default'};
          transition: all 0.2s ease;
          border-bottom: 1px solid #334155;
          position: relative;
          z-index: 1;
        }
        
        .bracket-match-player:last-child {
          border-bottom: none;
        }
        
        .bracket-match-player:hover {
          background-color: ${!isTournamentDone && isOrganizer ? 'rgba(59, 130, 246, 0.1)' : 'transparent'};
        }
        
        .bracket-match-player.winner {
          background: linear-gradient(90deg, rgba(16, 185, 129, 0.2), transparent);
        }
        
        .bracket-match-player.winner:hover {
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
          width: 22px;
          height: 22px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.8rem;
          font-weight: bold;
        }
        
        .bracket-match-vs {
          position: absolute;
          top: 50%;
          left: 0;
          right: 0;
          transform: translateY(-50%);
          text-align: center;
          z-index: 0;
        }
        
        .bracket-match-vs span {
          background-color: #334155;
          color: #94a3b8;
          font-size: 0.8rem;
          font-weight: bold;
          padding: 2px 8px;
          border-radius: 10px;
        }
        
        .bracket-match-edit-button {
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
          z-index: 2;
        }
        
        .bracket-match-edit-button:hover {
          background: linear-gradient(90deg, #2563eb, #1d4ed8);
          transform: translateY(-1px);
          box-shadow: 0 3px 6px rgba(0, 0, 0, 0.3);
        }
        
        .bracket-match-player-content {
          display: flex;
          justify-content: space-between;
          align-items: center;
          width: 100%;
        }
        
        .bracket-match-player-name {
          font-weight: 600;
          color: #f1f5f9;
          font-size: 0.95rem;
        }
        
        .bracket-match-winner-indicator {
          background-color: #10b981;
          color: white;
          border-radius: 50%;
          width: 22px;
          height: 22px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.8rem;
          font-weight: bold;
        }
      `}</style>
    </div>
  );
};

export default BracketMatch;