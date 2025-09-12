// pages/tournaments.tsx
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/router";

type Participant = {
  id: string;
  name: string;
  email: string;
  ign?: string;
};

type Tournament = {
  id: string;
  name: string;
  game: string | null;
  maxParticipants: number | null;
  participants: number;
  startEventDate: string;
  openRegistrationDate: string;
  closeRegistrationDate: string;
  prizePool: number;
  status: string;
  organizerId: string;
};

export default function Tournaments() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showParticipantsModal, setShowParticipantsModal] = useState(false);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [selectedTournament, setSelectedTournament] = useState<Tournament | null>(null);
  const [participantsLoading, setParticipantsLoading] = useState(false);
  
  // Redirect to login if not authenticated
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/api/auth/signin");
    }
  }, [status, router]);

  // Fetch tournaments
  useEffect(() => {
    if (session) {
      fetchTournaments();
    }
  }, [session]);

  const fetchTournaments = async () => {
    try {
      setError(null);
      const response = await fetch('/api/tournaments');
      if (response.ok) {
        const data = await response.json();
        // Ensure data is an array
        if (Array.isArray(data)) {
          setTournaments(data);
        } else {
          console.error("Unexpected data format:", data);
          setTournaments([]);
        }
      } else {
        const errorData = await response.json();
        setError(errorData.message || "Failed to fetch tournaments");
        setTournaments([]);
      }
    } catch (error) {
      console.error("Error fetching tournaments:", error);
      setError("Failed to fetch tournaments. Please try again later.");
      setTournaments([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchParticipants = async (tournamentId: string) => {
    setParticipantsLoading(true);
    try {
      const response = await fetch(`/api/tournaments/${tournamentId}/participants`);
      if (response.ok) {
        const data = await response.json();
        setParticipants(data.participants);
      } else {
        const errorData = await response.json();
        console.error("Error fetching participants:", errorData.message);
        setParticipants([]);
      }
    } catch (error) {
      console.error("Error fetching participants:", error);
      setParticipants([]);
    } finally {
      setParticipantsLoading(false);
    }
  };

  const removeParticipant = async (tournamentId: string, participantId: string) => {
    // Konfirmasi sebelum menghapus peserta
    if (!confirm("Apakah Anda yakin ingin menghapus peserta ini dari turnamen?")) {
      return;
    }

    try {
      const response = await fetch(`/api/tournaments/${tournamentId}/remove-participant`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ participantId })
      });

      if (response.ok) {
        // Refresh participants list
        await fetchParticipants(tournamentId);
        alert("Peserta berhasil dihapus dari turnamen!");
      } else {
        const errorData = await response.json();
        alert(`Gagal menghapus peserta: ${errorData.message || "Unknown error"}`);
      }
    } catch (error) {
      console.error("Error removing participant:", error);
      alert("Gagal menghapus peserta. Silakan coba lagi.");
    }
  };

  const openParticipantsModal = async (tournament: Tournament) => {
    setSelectedTournament(tournament);
    setShowParticipantsModal(true);
    await fetchParticipants(tournament.id);
  };

  const closeParticipantsModal = () => {
    setShowParticipantsModal(false);
    setSelectedTournament(null);
    setParticipants([]);
  };

  const getStatus = (tournament: Tournament) => {
    // If tournament status is already "Done", return it
    if (tournament.status === "Done") {
      return "Done";
    }
    
    const now = new Date();
    const startDate = new Date(tournament.startEventDate);
    const openRegDate = new Date(tournament.openRegistrationDate);
    const closeRegDate = new Date(tournament.closeRegistrationDate);
    
    if (now < openRegDate) {
      return "Registration Not Open";
    } else if (now >= openRegDate && now <= closeRegDate) {
      return "Registration Open";
    } else if (now > closeRegDate && now < startDate) {
      return "Registration Closed";
    } else if (now >= startDate) {
      return "Ongoing";
    } else {
      return "Upcoming";
    }
  };

  // Format date to a more readable format
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  // Show loading state while checking session
  if (status === "loading" || loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading tournaments...</p>
      </div>
    );
  }

  // Show nothing if not authenticated (redirecting)
  if (!session) {
    return null;
  }

  if (error) {
    return (
      <div className="tournaments-container">
        <div className="error-container">
          <div className="error-message">Error: {error}</div>
          <button className="retry-button" onClick={fetchTournaments}>Try Again</button>
        </div>
      </div>
    );
  }

  return (
    <div className="tournaments-container">
      <div className="tournaments-header">
        <h1>View Tournaments</h1>
        <p>Daftar turnamen yang tersedia.</p>
      </div>
      
      <div className="tournaments-content">
        {tournaments.length === 0 ? (
          <p className="no-tournaments">No tournaments available.</p>
        ) : (
          <div className="tournaments-grid">
            {tournaments.map((tournament) => (
              <div className="tournament-card" key={tournament.id}>
                <div className="tournament-header">
                  <h3 className="tournament-title">{tournament.name}</h3>
                  <p className="tournament-game">{tournament.game || "Game not specified"}</p>
                </div>
                
                <div className="tournament-info">
                  <div className="info-section">
                    <h4 className="info-title">Participants</h4>
                    <p className="info-value">
                      <button 
                        className="participants-button"
                        onClick={() => openParticipantsModal(tournament)}
                      >
                        {tournament.participants} / {tournament.maxParticipants || '∞'}
                      </button>
                    </p>
                  </div>
                  
                  <div className="info-section">
                    <h4 className="info-title">Prize Pool</h4>
                    <p className="info-value prize-pool">
                      {tournament.prizePool > 0 ? `${tournament.prizePool}` : '-'}
                    </p>
                  </div>
                  
                  <div className="info-section">
                    <h4 className="info-title">Status</h4>
                    <span className={`status ${getStatus(tournament) === 'Done' ? 'completed' : getStatus(tournament).toLowerCase().replace(' ', '-')}`}>
                      {getStatus(tournament)}
                    </span>
                  </div>
                </div>
                
                <div className="tournament-dates">
                  <div className="date-item">
                    <span className="date-label">Registration:</span>
                    <span className="date-value">
                      {formatDate(tournament.openRegistrationDate)} - {formatDate(tournament.closeRegistrationDate)}
                    </span>
                  </div>
                  <div className="date-item">
                    <span className="date-label">Event Start:</span>
                    <span className="date-value">{formatDate(tournament.startEventDate)}</span>
                  </div>
                </div>
                
                <button 
                  className="join-button"
                  onClick={() => router.push(`/p/${tournament.id}`)}
                >
                  View Details
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
      
      {/* Participants Modal */}
      {showParticipantsModal && selectedTournament && (
        <div className="modal-overlay" onClick={closeParticipantsModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Participants - {selectedTournament.name}</h2>
              <button className="close-button" onClick={closeParticipantsModal}>×</button>
            </div>
            
            <div className="modal-body">
              {participantsLoading ? (
                <div className="loading-participants">
                  <div className="loading-spinner"></div>
                  <p>Loading participants...</p>
                </div>
              ) : participants.length === 0 ? (
                <p className="no-participants">No participants registered yet.</p>
              ) : (
                <div className="participants-list">
                  <div className="participants-grid">
                    {participants.map((participant, index) => (
                      <div className="participant-card" key={participant.id}>
                  <div className="participant-number">#{index + 1}</div>
                  <div className="participant-info">
                    <h4 className="participant-name">{participant.ign || participant.name}</h4>
                    {participant.ign && (
                      <p className="participant-ign">IGN: {participant.ign}</p>
                    )}
                    <p className="participant-email">{participant.email}</p>
                  </div>
                  {(session?.user?.role === "ADMIN" || session?.user?.id === selectedTournament?.organizerId) && (
                    <button 
                      className="remove-participant-button"
                      onClick={() => removeParticipant(selectedTournament!.id, participant.id)}
                      title="Remove participant"
                    >
                      ×
                    </button>
                  )}
                </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      
      <style jsx>{`
        .tournaments-container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 1rem;
        }
        
        .tournaments-header {
          margin-bottom: 30px;
        }
        
        .tournaments-header h1 {
          color: #f1f5f9;
          margin-bottom: 10px;
        }
        
        .tournaments-header p {
          color: #94a3b8;
          font-size: 1.1rem;
        }
        
        .tournaments-content {
          display: flex;
          flex-direction: column;
        }
        
        .loading-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 50px 20px;
          color: #94a3b8;
        }
        
        .loading-spinner {
          width: 50px;
          height: 50px;
          border: 5px solid rgba(59, 130, 246, 0.3);
          border-top: 5px solid #3b82f6;
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin-bottom: 20px;
        }
        
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        
        .error-container {
          text-align: center;
          padding: 40px 20px;
          background-color: #1e293b;
          border-radius: 12px;
          border: 1px solid #334155;
        }
        
        .error-message {
          color: #ef4444;
          font-size: 1.2rem;
          margin-bottom: 20px;
        }
        
        .retry-button {
          padding: 12px 25px;
          background-color: #3b82f6;
          color: white;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          font-weight: 600;
          font-size: 1rem;
          transition: background 0.3s ease;
        }
        
        .retry-button:hover {
          background-color: #2563eb;
        }
        
        .no-tournaments {
          text-align: center;
          color: #94a3b8;
          font-size: 1.1rem;
          padding: 40px 20px;
          background-color: #1e293b;
          border-radius: 8px;
          border: 1px solid #334155;
        }
        
        .tournaments-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
          gap: 25px;
        }
        
        .tournament-card {
          background-color: #1e293b;
          border-radius: 12px;
          padding: 25px;
          box-shadow: 0 6px 16px rgba(0, 0, 0, 0.4);
          transition: all 0.3s ease;
          border: 1px solid #334155;
          display: flex;
          flex-direction: column;
          gap: 20px;
        }
        
        .tournament-card:hover {
          transform: translateY(-5px);
          border-color: #3b82f6;
          box-shadow: 0 8px 20px rgba(59, 130, 246, 0.3);
        }
        
        .tournament-header {
          border-bottom: 1px solid #334155;
          padding-bottom: 15px;
        }
        
        .tournament-title {
          margin: 0 0 8px 0;
          color: #f1f5f9;
          font-size: 1.4rem;
        }
        
        .tournament-game {
          color: #94a3b8;
          margin: 0;
          font-size: 1.1rem;
          font-weight: 500;
        }
        
        .tournament-info {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 15px;
        }
        
        .info-section {
          text-align: center;
        }
        
        .info-title {
          color: #94a3b8;
          font-size: 0.9rem;
          margin: 0 0 5px 0;
          font-weight: 500;
        }
        
        .info-value {
          color: #f1f5f9;
          font-size: 1.1rem;
          font-weight: 600;
          margin: 0;
        }
        
        .prize-pool {
          color: #fbbf24;
        }
        
        .status {
          display: inline-block;
          padding: 5px 10px;
          border-radius: 20px;
          font-size: 0.85rem;
          font-weight: bold;
          margin-top: 5px;
        }
        
        .status.registration-not-open {
          background-color: rgba(107, 114, 128, 0.2);
          color: #6b7280;
        }
        
        .status.registration-open {
          background-color: rgba(16, 185, 129, 0.2);
          color: #10b981;
        }
        
        .status.registration-closed {
          background-color: rgba(245, 158, 11, 0.2);
          color: #f59e0b;
        }
        
        .status.ongoing {
          background-color: rgba(59, 130, 246, 0.2);
          color: #3b82f6;
        }
        
        .status.upcoming {
          background-color: rgba(251, 191, 36, 0.2);
          color: #fbbf24;
        }
        
        .status.completed {
          background-color: rgba(16, 185, 129, 0.2);
          color: #10b981;
        }
        
        .tournament-dates {
          background-color: rgba(30, 41, 59, 0.7);
          border-radius: 8px;
          padding: 15px;
          border: 1px solid #334155;
        }
        
        .date-item {
          display: flex;
          justify-content: space-between;
          margin-bottom: 8px;
          align-items: center;
        }
        
        .date-item:last-child {
          margin-bottom: 0;
        }
        
        .date-label {
          color: #94a3b8;
          font-weight: 500;
          min-width: 100px; /* Ensure consistent label width */
        }
        
        .date-value {
          color: #f1f5f9;
          font-weight: 500;
          text-align: right; /* Align dates to the right */
        }
        
        .join-button {
          width: 100%;
          padding: 12px;
          background: linear-gradient(90deg, #3b82f6, #2563eb);
          color: white;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          font-weight: 600;
          font-size: 1rem;
          transition: all 0.3s ease;
          box-shadow: 0 4px 15px rgba(59, 130, 246, 0.3);
        }
        
        .join-button:hover {
          background: linear-gradient(90deg, #2563eb, #1d4ed8);
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(59, 130, 246, 0.4);
        }
        
        /* Tablet styles */
        @media (max-width: 1024px) {
          .tournaments-container {
            padding: 0 1.5rem;
          }
          
          .tournaments-grid {
            grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
            gap: 20px;
          }
          
          .tournament-card {
            padding: 20px;
          }
          
          .tournament-info {
            gap: 12px;
          }
          
          .info-value {
            font-size: 1rem;
          }
        }
        
        /* Mobile styles */
        @media (max-width: 768px) {
          .tournaments-container {
            padding: 1rem;
          }
          
          .tournaments-grid {
            grid-template-columns: 1fr;
            gap: 20px;
          }
          
          .tournament-card {
            padding: 20px;
          }
          
          .tournament-title {
            font-size: 1.3rem;
          }
          
          .tournament-game {
            font-size: 1rem;
          }
          
          .tournament-info {
            grid-template-columns: 1fr;
            gap: 15px;
          }
          
          .info-section {
            display: flex;
            justify-content: space-between;
            align-items: center;
            border-bottom: 1px solid #334155;
            padding-bottom: 10px;
          }
          
          .info-section:last-child {
            border-bottom: none;
            margin-bottom: 0;
          }
          
          .tournament-dates {
            padding: 12px;
          }
        }
        
        @media (max-width: 480px) {
          .tournaments-container {
            padding: 0.8rem;
          }
          
          .tournaments-grid {
            gap: 15px;
          }
          
          .tournament-card {
            padding: 15px;
          }
          
          .tournament-title {
            font-size: 1.2rem;
          }
          
          .tournament-game {
            font-size: 1rem;
          }
          
          .info-title {
            font-size: 0.85rem;
          }
          
          .info-value {
            font-size: 1rem;
          }
          
          .status {
            font-size: 0.8rem;
            padding: 4px 8px;
          }
          
          .date-label, .date-value {
            font-size: 0.9rem;
          }
          
          .join-button {
            padding: 10px;
            font-size: 0.95rem;
          }
        }
        
        /* Participants Modal Styles */
        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background-color: rgba(0, 0, 0, 0.7);
          display: flex;
          justify-content: center;
          align-items: center;
          z-index: 1000;
          padding: 1rem;
        }
        
        .modal-content {
          background-color: #1e293b;
          border-radius: 12px;
          border: 1px solid #334155;
          max-width: 600px;
          width: 100%;
          max-height: 80vh;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.5), 0 10px 10px -5px rgba(0, 0, 0, 0.2);
        }
        
        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 20px;
          border-bottom: 1px solid #334155;
        }
        
        .modal-header h2 {
          margin: 0;
          color: #f1f5f9;
          font-size: 1.4rem;
        }
        
        .close-button {
          background: none;
          border: none;
          color: #94a3b8;
          font-size: 2rem;
          cursor: pointer;
          padding: 0;
          width: 30px;
          height: 30px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
          transition: background-color 0.2s;
        }
        
        .close-button:hover {
          background-color: rgba(255, 255, 255, 0.1);
          color: #f1f5f9;
        }
        
        .modal-body {
          padding: 20px;
          overflow-y: auto;
          flex: 1;
        }
        
        .loading-participants {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 40px 20px;
          color: #94a3b8;
        }
        
        .loading-participants .loading-spinner {
          width: 40px;
          height: 40px;
          margin-bottom: 15px;
        }
        
        .no-participants {
          text-align: center;
          color: #94a3b8;
          font-size: 1.1rem;
          padding: 40px 20px;
        }
        
        .participants-list {
          width: 100%;
        }
        
        .participants-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
          gap: 15px;
        }
        
        .participant-card {
          background-color: rgba(30, 41, 59, 0.7);
          border-radius: 8px;
          padding: 15px;
          border: 1px solid #334155;
          display: flex;
          gap: 15px;
          transition: all 0.2s ease;
          position: relative;
        }
        
        .participant-card:hover {
          background-color: rgba(56, 189, 248, 0.1);
          border-color: #3b82f6;
        }
        
        .participant-number {
          background-color: #334155;
          color: #f1f5f9;
          width: 30px;
          height: 30px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: bold;
          font-size: 0.9rem;
          flex-shrink: 0;
        }
        
        .participant-info {
          flex: 1;
          min-width: 0;
        }
        
        .participant-name {
          margin: 0 0 5px 0;
          color: #f1f5f9;
          font-size: 1.1rem;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        
        .participant-ign {
          margin: 0 0 3px 0;
          color: #94a3b8;
          font-size: 0.9rem;
        }
        
        .participant-email {
          margin: 0;
          color: #64748b;
          font-size: 0.85rem;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        
        .remove-participant-button {
          position: absolute;
          top: 10px;
          right: 10px;
          background-color: #ef4444;
          color: white;
          border: none;
          border-radius: 50%;
          width: 24px;
          height: 24px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: bold;
          cursor: pointer;
          transition: background-color 0.2s;
        }
        
        .remove-participant-button:hover {
          background-color: #dc2626;
        }
        
        /* Participants Button Styles */
        .participants-button {
          background: none;
          border: none;
          color: #3b82f6;
          font-weight: 600;
          font-size: 1.1rem;
          cursor: pointer;
          padding: 0;
          text-decoration: underline;
          transition: color 0.2s;
        }
        
        .participants-button:hover {
          color: #60a5fa;
        }
        
        /* Mobile Modal Styles */
        @media (max-width: 768px) {
          .modal-content {
            margin: 1rem;
          }
          
          .modal-header h2 {
            font-size: 1.2rem;
          }
          
          .participants-grid {
            grid-template-columns: 1fr;
          }
          
          .participant-card {
            padding: 12px;
          }
          
          .participant-name {
            font-size: 1rem;
          }
        }
        
        @media (max-width: 480px) {
          .modal-overlay {
            padding: 0.5rem;
          }
          
          .modal-header {
            padding: 15px;
          }
          
          .modal-header h2 {
            font-size: 1.1rem;
          }
          
          .modal-body {
            padding: 15px;
          }
          
          .participant-card {
            padding: 10px;
          }
          
          .participant-name {
            font-size: 0.95rem;
          }
          
          .participant-ign, .participant-email {
            font-size: 0.8rem;
          }
        }
      `}</style>
    </div>
  );
}