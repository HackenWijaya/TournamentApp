// components/tournament/TournamentInfo.tsx
import React from 'react';

interface Tournament {
  id: string;
  name: string;
  description: string | null;
  game: string | null;
  maxParticipants: number | null;
  prizePool: number | null;
  openRegistrationDate: string;
  closeRegistrationDate: string;
  startEventDate: string;
  organizer: {
    name: string;
    email: string;
  };
  organizerId: string;
  participants: number;
  status: string;
}

interface TournamentInfoProps {
  tournament: Tournament;
  formatDate: (dateString: string) => string;
  onShowParticipants?: () => void;
}

const TournamentInfo: React.FC<TournamentInfoProps> = ({ tournament, formatDate, onShowParticipants }) => {
  return (
    <>
      <div className="tournament-header">
        <h1 className="tournament-title">{tournament.name}</h1>
        <p className="tournament-game">{tournament.game || "Game not specified"}</p>
      </div>

      <div className="tournament-content">
        <div className="tournament-description">
          <h2 className="section-title">Description</h2>
          <p className="description-text">{tournament.description || "No description provided for this tournament."}</p>
        </div>

        <div className="tournament-info-grid">
          <div className="info-card">
            <h3 className="card-title">Organizer</h3>
            <div className="card-content">
              <p className="organizer-name">{tournament.organizer.name}</p>
              <p className="organizer-email">{tournament.organizer.email}</p>
            </div>
          </div>

          <div className="info-card">
            <h3 className="card-title">Participants</h3>
            <div className="card-content">
              <p className="participants-count">
                {tournament.participants} / {tournament.maxParticipants || '∞'}
              </p>
              {onShowParticipants && (
                <button 
                  className="view-participants-button"
                  onClick={onShowParticipants}
                >
                  View Participants
                </button>
              )}
            </div>
          </div>

          <div className="info-card">
            <h3 className="card-title">Prize Pool</h3>
            <div className="card-content">
              <p className="prize-amount">
                {tournament.prizePool ? `${tournament.prizePool}` : 'Not specified'}
              </p>
            </div>
          </div>
        </div>

        <div className="tournament-dates-section">
          <h2 className="section-title">Tournament Dates</h2>
          <div className="dates-container">
            <div className="date-item">
              <span className="date-label">Registration Opens</span>
              <span className="date-value">{formatDate(tournament.openRegistrationDate)}</span>
            </div>
            <div className="date-item">
              <span className="date-label">Registration Closes</span>
              <span className="date-value">{formatDate(tournament.closeRegistrationDate)}</span>
            </div>
            <div className="date-item">
              <span className="date-label">Event Starts</span>
              <span className="date-value">{formatDate(tournament.startEventDate)}</span>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .tournament-header {
          text-align: center;
          margin-bottom: 30px;
          padding: 20px;
          background-color: #1e293b;
          border-radius: 12px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
          border: 1px solid #334155;
        }

        .tournament-title {
          margin: 0 0 10px 0;
          color: #f1f5f9;
          font-size: 2rem;
        }

        .tournament-game {
          color: #94a3b8;
          font-size: 1.3rem;
          margin: 0;
          font-weight: 500;
        }

        .tournament-content {
          display: flex;
          flex-direction: column;
          gap: 30px;
        }

        .section-title {
          color: #f1f5f9;
          font-size: 1.5rem;
          margin-bottom: 15px;
          padding-bottom: 10px;
          border-bottom: 1px solid #334155;
        }

        .tournament-description {
          background-color: #1e293b;
          padding: 25px;
          border-radius: 12px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
          border: 1px solid #334155;
        }

        .description-text {
          color: #cbd5e1;
          line-height: 1.6;
          font-size: 1.1rem;
        }

        .tournament-info-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 20px;
        }

        .info-card {
          background-color: #1e293b;
          border-radius: 12px;
          padding: 20px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
          border: 1px solid #334155;
          transition: transform 0.3s ease;
        }

        .info-card:hover {
          transform: translateY(-5px);
          border-color: #3b82f6;
          box-shadow: 0 6px 20px rgba(59, 130, 246, 0.3);
        }

        .card-title {
          color: #94a3b8;
          margin: 0 0 15px 0;
          font-size: 1.1rem;
          text-align: center;
        }

        .card-content {
          text-align: center;
        }

        .organizer-name {
          color: #f1f5f9;
          font-size: 1.2rem;
          font-weight: 600;
          margin: 0 0 5px 0;
        }

        .organizer-email {
          color: #94a3b8;
          font-size: 0.9rem;
          margin: 0;
        }

        .participants-count {
          color: #f1f5f9;
          font-size: 2rem;
          font-weight: 700;
          margin: 10px 0 0;
        }

        .view-participants-button {
          margin-top: 15px;
          padding: 8px 16px;
          background-color: #3b82f6;
          color: white;
          border: none;
          border-radius: 6px;
          cursor: pointer;
          font-weight: 600;
          font-size: 0.9rem;
          transition: background-color 0.2s;
        }

        .view-participants-button:hover {
          background-color: #2563eb;
        }

        .prize-amount {
          color: #fbbf24;
          font-size: 2rem;
          font-weight: 700;
          margin: 10px 0 0;
        }

        .tournament-dates-section {
          background-color: #1e293b;
          padding: 25px;
          border-radius: 12px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
          border: 1px solid #334155;
        }

        .dates-container {
          display: flex;
          flex-direction: column;
          gap: 15px;
        }

        .date-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 12px 0;
          border-bottom: 1px solid #334155;
        }

        .date-item:last-child {
          border-bottom: none;
        }

        .date-label {
          color: #94a3b8;
          font-weight: 500;
          font-size: 1.1rem;
        }

        .date-value {
          color: #f1f5f9;
          font-weight: 600;
          font-size: 1.1rem;
        }

        /* Tablet styles */
        @media (max-width: 1024px) {
          .tournament-title {
            font-size: 1.8rem;
          }
          
          .tournament-game {
            font-size: 1.2rem;
          }
          
          .section-title {
            font-size: 1.3rem;
          }
          
          .description-text {
            font-size: 1rem;
          }
          
          .tournament-info-grid {
            grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
            gap: 15px;
          }
          
          .info-card {
            padding: 15px;
          }
          
          .participants-count, .prize-amount {
            font-size: 1.7rem;
          }
          
          .date-label, .date-value {
            font-size: 1rem;
          }
        }

        /* Mobile styles */
        @media (max-width: 768px) {
          .tournament-header {
            padding: 15px;
          }
          
          .tournament-title {
            font-size: 1.6rem;
          }
          
          .tournament-game {
            font-size: 1.1rem;
          }
          
          .tournament-content {
            gap: 20px;
          }
          
          .section-title {
            font-size: 1.2rem;
          }
          
          .tournament-description, .tournament-dates-section {
            padding: 20px;
          }
          
          .tournament-info-grid {
            grid-template-columns: 1fr;
            gap: 20px;
          }
          
          .info-card {
            padding: 15px;
          }
          
          .participants-count, .prize-amount {
            font-size: 1.5rem;
          }
          
          .date-item {
            flex-direction: column;
            align-items: flex-start;
            gap: 5px;
          }
        }

        @media (max-width: 480px) {
          .tournament-header {
            padding: 12px;
          }
          
          .tournament-title {
            font-size: 1.4rem;
          }
          
          .tournament-game {
            font-size: 1rem;
          }
          
          .section-title {
            font-size: 1.1rem;
          }
          
          .tournament-description, .tournament-dates-section {
            padding: 15px;
          }
          
          .description-text {
            font-size: 0.95rem;
          }
          
          .info-card {
            padding: 12px;
          }
          
          .card-title {
            font-size: 1rem;
          }
          
          .participants-count, .prize-amount {
            font-size: 1.3rem;
          }
          
          .date-label, .date-value {
            font-size: 0.9rem;
          }
        }
      `}</style>
    </>
  );
};

export default TournamentInfo;