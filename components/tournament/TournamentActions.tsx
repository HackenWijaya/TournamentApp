// components/tournament/TournamentActions.tsx
import React from 'react';

interface TournamentActionsProps {
  isOrganizer: boolean;
  isAdmin: boolean;
  isRegistered: boolean;
  isJoining: boolean;
  isLeaving: boolean;
  handleJoinTournament: () => void;
  handleLeaveTournament: () => void;
  getStatus: () => string;
}

const TournamentActions: React.FC<TournamentActionsProps> = ({
  isOrganizer,
  isAdmin,
  isRegistered,
  isJoining,
  isLeaving,
  handleJoinTournament,
  handleLeaveTournament,
  getStatus
}) => {
  return (
    <div className="actions">
      {isOrganizer ? (
        <p className="organizer-note">As the organizer, you cannot join your own tournament.</p>
      ) : isAdmin ? (
        <p className="admin-note">As an admin, you cannot join tournaments.</p>
      ) : isRegistered ? (
        <button
          className="leave-button"
          onClick={handleLeaveTournament}
          disabled={isLeaving}
        >
          {isLeaving ? "Leaving..." : "Leave Tournament"}
        </button>
      ) : (
        <button
          className="join-button"
          onClick={handleJoinTournament}
          disabled={isJoining || getStatus() !== "Registration Open"}
        >
          {isJoining ? "Joining..." :
            getStatus() !== "Registration Open" ?
              `Registration ${getStatus()}` :
              "Join Tournament"}
        </button>
      )}
      
      <style jsx>{`
        .actions {
          text-align: center;
          margin-top: 20px;
        }

        .organizer-note, .admin-note {
          color: #94a3b8;
          font-style: italic;
          padding: 15px;
          background-color: rgba(59, 130, 246, 0.1);
          border-radius: 8px;
          border: 1px solid rgba(59, 130, 246, 0.3);
        }

        .join-button, .leave-button {
          padding: 15px 40px;
          background: linear-gradient(90deg, #3b82f6, #2563eb);
          color: white;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          font-weight: 600;
          font-size: 1.1rem;
          transition: all 0.3s ease;
          box-shadow: 0 4px 15px rgba(59, 130, 246, 0.3);
        }

        .join-button:hover:not(:disabled) {
          background: linear-gradient(90deg, #2563eb, #1d4ed8);
          transform: translateY(-3px);
          box-shadow: 0 6px 20px rgba(59, 130, 246, 0.4);
        }

        .join-button:disabled {
          background: #64748b;
          cursor: not-allowed;
          transform: none;
          box-shadow: none;
        }

        .leave-button {
          background: linear-gradient(90deg, #ef4444, #dc2626);
          color: white;
          padding: 15px 40px;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          font-weight: 600;
          font-size: 1.1rem;
          transition: all 0.3s ease;
          box-shadow: 0 4px 15px rgba(239, 68, 68, 0.3);
        }

        .leave-button:hover:not(:disabled) {
          background: linear-gradient(90deg, #dc2626, #b91c1c);
          transform: translateY(-3px);
          box-shadow: 0 6px 20px rgba(239, 68, 68, 0.4);
        }

        .leave-button:disabled {
          background: #64748b;
          cursor: not-allowed;
          transform: none;
          box-shadow: none;
        }

        /* Tablet styles */
        @media (max-width: 1024px) {
          .join-button, .leave-button {
            padding: 12px 30px;
            font-size: 1rem;
          }
        }

        /* Mobile styles */
        @media (max-width: 768px) {
          .join-button, .leave-button {
            padding: 10px 25px;
            font-size: 0.95rem;
            width: 100%;
          }
        }

        @media (max-width: 480px) {
          .join-button, .leave-button {
            padding: 8px 20px;
            font-size: 0.9rem;
          }
          
          .organizer-note, .admin-note {
            padding: 10px;
            font-size: 0.85rem;
          }
        }
      `}</style>
    </div>
  );
};

export default TournamentActions;