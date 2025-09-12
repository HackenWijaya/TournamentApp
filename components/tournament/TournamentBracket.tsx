// components/tournament/TournamentBracket.tsx
import React from 'react';
import BracketTree from '../bracket/BracketTree';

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

interface TournamentBracketProps {
  tournamentId: string;
  matches: TournamentMatch[];
  isOrganizer: boolean;
  isGenerating: boolean;
  tournamentStatus: string;
  numberOfParticipants?: number; // Tambahkan prop untuk jumlah peserta
  handleGenerateBracket: () => void;
  handleDeleteAllMatches: () => void;
  handleSelectWinner: (matchId: string, playerId: string, playerName: string) => void;
}

const TournamentBracket: React.FC<TournamentBracketProps> = ({
  tournamentId,
  matches,
  isOrganizer,
  isGenerating,
  tournamentStatus,
  numberOfParticipants,
  handleGenerateBracket,
  handleDeleteAllMatches,
  handleSelectWinner
}) => {
  return (
    <div className="tournament-bracket">
      <div className="bracket-header">
              <h2 className="section-title">Tournament Bracket</h2>
              <div className="bracket-actions">
                {isOrganizer && (
                  <button
                    className="generate-bracket-button"
                    onClick={handleGenerateBracket}
                    disabled={isGenerating}
                  >
                    {isGenerating ? "Generating..." : "Generate Bracket"}
                  </button>
                )}
                {isOrganizer && matches.length > 0 && (
                  <button
                    className="delete-bracket-button"
                    onClick={handleDeleteAllMatches}
                    disabled={isGenerating}
                  >
                    {isGenerating ? "Deleting..." : "Delete All Brackets"}
                  </button>
                )}
              </div>
            </div>
      {matches.length === 0 ? (
        <p>No matches yet.</p>
      ) : (
        <div className="bracket-wrapper">
          <BracketTree 
            matches={matches} 
            isOrganizer={isOrganizer} 
            onSelectWinner={handleSelectWinner} 
            tournamentStatus={tournamentStatus}
            numberOfParticipants={numberOfParticipants}
          />
        </div>
      )}
      
      <style jsx>{`
        .bracket-actions {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
        }
        
        .bracket-wrapper {
          background: linear-gradient(145deg, #0f172a, #1e293b);
          border-radius: 8px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
          border: 1px solid #334155;
          padding: 20px;
          margin: 20px 0;
        }
        
        .generate-bracket-button, .delete-bracket-button {
          padding: 8px 16px;
          background: linear-gradient(90deg, #3b82f6, #2563eb);
          color: white;
          border: none;
          border-radius: 4px;
          cursor: pointer;
          font-weight: 600;
          font-size: 0.9rem;
          transition: all 0.3s ease;
          box-shadow: 0 2px 8px rgba(59, 130, 246, 0.3);
        }
        
        .generate-bracket-button:hover:not(:disabled), 
        .delete-bracket-button:hover:not(:disabled) {
          background: linear-gradient(90deg, #2563eb, #1d4ed8);
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(59, 130, 246, 0.4);
        }
        
        .generate-bracket-button:disabled, 
        .delete-bracket-button:disabled {
          background: #64748b;
          cursor: not-allowed;
          transform: none;
          box-shadow: none;
        }
        
        .delete-bracket-button {
          background: linear-gradient(90deg, #ef4444, #dc2626);
          box-shadow: 0 2px 8px rgba(239, 68, 68, 0.3);
        }
        
        .delete-bracket-button:hover:not(:disabled) {
          background: linear-gradient(90deg, #dc2626, #b91c1c);
          box-shadow: 0 4px 12px rgba(239, 68, 68, 0.4);
        }
        
        @media (max-width: 768px) {
          .bracket-actions {
            flex-direction: column;
            align-items: stretch;
          }
          
          .generate-bracket-button,
          .delete-bracket-button {
            margin: 5px 0;
            width: 100%;
          }
        }
      `}</style>
    </div>
  );
};

export default TournamentBracket;