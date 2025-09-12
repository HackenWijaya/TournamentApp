// pages/p/[id].tsx
import React, { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { useSession } from "next-auth/react";
import Layout from "../../components/Layout";
import TournamentInfo from "../../components/tournament/TournamentInfo";
import TournamentActions from "../../components/tournament/TournamentActions";
import TournamentBracket from "../../components/tournament/TournamentBracket";

type Participant = {
  id: string;
  name: string;
  email: string;
  ign?: string;
};

type Tournament = {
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
};

type TournamentMatch = {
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
};

export default function TournamentDetailPage() {
  const router = useRouter();
  const { id } = router.query;
  const { data: session, status } = useSession();
  const [tournament, setTournament] = useState<Tournament | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isJoining, setIsJoining] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);
  const [isRegistered, setIsRegistered] = useState(false);
  const [matches, setMatches] = useState<TournamentMatch[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [showParticipantsModal, setShowParticipantsModal] = useState(false);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [participantsLoading, setParticipantsLoading] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/api/auth/signin");
    }
  }, [status, router]);

  useEffect(() => {
    if (id && session) {
      fetchTournament();
      checkRegistrationStatus();
      fetchMatches();
    }
  }, [id, session]);

  const fetchTournament = async () => {
    try {
      setError(null);
      const response = await fetch(`/api/tournaments/${id}`);
      if (response.ok) {
        const data = await response.json();
        setTournament(data);
      } else {
        const errorData = await response.json();
        setError(errorData.message || "Failed to fetch tournament");
      }
    } catch (error) {
      console.error("Error fetching tournament:", error);
      setError("Failed to fetch tournament. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  const checkRegistrationStatus = async () => {
    if (!session || !id) return;

    try {
      const response = await fetch(`/api/tournaments/${id}/join`);
      if (response.ok) {
        const data = await response.json();
        setIsRegistered(data.isRegistered);
      }
    } catch (error) {
      console.error("Error checking registration status:", error);
    }
  };

  const fetchMatches = async () => {
    try {
      const res = await fetch(`/api/tournaments/${id}/matches`);
      if (res.ok) {
        const data = await res.json();
        setMatches(data);
      } else {
        const errorData = await res.json();
        console.error("Failed to fetch matches:", errorData.message || "Unknown error");
      }
    } catch (err) {
      console.error("Failed to fetch matches:", err);
    }
  };

  const fetchParticipants = async () => {
    if (!id) return;

    setParticipantsLoading(true);
    try {
      const response = await fetch(`/api/tournaments/${id}/participants`);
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

  const handleShowParticipants = async () => {
    setShowParticipantsModal(true);
    await fetchParticipants();
  };

  const closeParticipantsModal = () => {
    setShowParticipantsModal(false);
    setParticipants([]);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatus = () => {
    if (!tournament) return "";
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

  const handleJoinTournament = async () => {
    if (!tournament || !session) return;

    setIsJoining(true);
    try {
      const response = await fetch(`/api/tournaments/${id}/join`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (response.ok) {
        const data = await response.json();
        alert(data.message);
        setIsRegistered(true);
        // Refresh tournament data to show updated participant count
        fetchTournament();
      } else {
        const errorData = await response.json();
        alert(`Failed to join tournament: ${errorData.message || "Unknown error"}`);
      }
    } catch (error) {
      console.error("Error joining tournament:", error);
      alert("Failed to join tournament. Please try again.");
    } finally {
      setIsJoining(false);
    }
  };

  const handleLeaveTournament = async () => {
    if (!tournament || !session) return;

    // Confirm before leaving
    if (!confirm("Are you sure you want to leave this tournament? This action cannot be undone.")) {
      return;
    }

    setIsLeaving(true);
    try {
      const response = await fetch(`/api/tournaments/${id}/join`, {
        method: "DELETE",
      });

      if (response.ok) {
        const data = await response.json();
        alert(data.message);
        setIsRegistered(false);
        // Refresh tournament data to show updated participant count
        fetchTournament();
      } else {
        const errorData = await response.json();
        alert(`Failed to leave tournament: ${errorData.message || "Unknown error"}`);
      }
    } catch (error) {
      console.error("Error leaving tournament:", error);
      alert("Failed to leave tournament. Please try again.");
    } finally {
      setIsLeaving(false);
    }
  };

  const handleGenerateBracket = async () => {
    if (!tournament || !session) return;

    setIsGenerating(true);
    try {
      const response = await fetch(`/api/tournaments/${id}/matches/generate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (response.ok) {
        // Refresh matches after generating
        fetchMatches();
        alert("Bracket generated successfully!");
      } else {
        const errorData = await response.json();
        alert(`Failed to generate bracket: ${errorData.message || "Unknown error"}`);
      }
    } catch (error) {
      console.error("Error generating bracket:", error);
      alert("Failed to generate bracket. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSelectWinner = async (matchId: string, playerId: string, playerName: string) => {
    if (!isOrganizer || !session) return;

    // Konfirmasi sebelum memilih pemenang
    if (!confirm(`Apakah Anda yakin ingin memilih ${playerName} sebagai pemenang?`)) {
      return;
    }

    try {
      const response = await fetch(`/api/tournaments/${id}/matches/${matchId}/winner`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ winnerId: playerId })
      });

      if (response.ok) {
        // Refresh matches after updating winner
        fetchMatches();
        alert("Pemenang telah diperbarui!");
      } else {
        const errorData = await response.json();
        alert(`Gagal memperbarui pemenang: ${errorData.message || "Unknown error"}`);
      }
    } catch (error) {
      console.error("Error updating winner:", error);
      alert("Gagal memperbarui pemenang. Silakan coba lagi.");
    }
  };

  const handleRemoveParticipant = async (participantId: string) => {
    if (!isOrganizer && !isAdmin) return;

    // Konfirmasi sebelum menghapus peserta
    if (!confirm("Apakah Anda yakin ingin menghapus peserta ini dari turnamen?")) {
      return;
    }

    try {
      const response = await fetch(`/api/tournaments/${id}/remove-participant`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ participantId })
      });

      if (response.ok) {
        // Refresh participants list
        await fetchParticipants();
        alert("Peserta berhasil dihapus dari turnamen!");
        
        // Also refresh tournament data to show updated participant count
        fetchTournament();
      } else {
        const errorData = await response.json();
        alert(`Gagal menghapus peserta: ${errorData.message || "Unknown error"}`);
      }
    } catch (error) {
      console.error("Error removing participant:", error);
      alert("Gagal menghapus peserta. Silakan coba lagi.");
    }
  };

  // Fungsi handleCreateDummyMatches telah dihapus

  const handleDeleteAllMatches = async () => {
    if (!tournament || !session) return;

    // Konfirmasi sebelum menghapus semua matches
    if (!confirm("Apakah Anda yakin ingin menghapus semua bracket? Ini akan menghapus semua data bracket untuk turnamen ini.")) {
      return;
    }

    setIsGenerating(true);
    try {
      const response = await fetch(`/api/tournaments/${id}/matches`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (response.ok) {
        // Refresh matches after deleting all matches
        fetchMatches();
        alert("Semua bracket berhasil dihapus!");
      } else {
        const errorData = await response.json();
        alert(`Gagal menghapus bracket: ${errorData.message || "Unknown error"}`);
      }
    } catch (error) {
      console.error("Error deleting matches:", error);
      alert("Gagal menghapus bracket. Silakan coba lagi.");
    } finally {
      setIsGenerating(false);
    }
  };

  if (status === "loading" || loading) {
    return (
      <Layout>
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading tournament details...</p>
        </div>
      </Layout>
    );
  }

  if (!session) {
    return null;
  }

  if (error) {
    return (
      <Layout>
        <div className="error-container">
          <div className="error-message">Error: {error}</div>
          <button className="retry-button" onClick={fetchTournament}>Try Again</button>
        </div>
      </Layout>
    );
  }

  if (!tournament) {
    return (
      <Layout>
        <div className="not-found-container">
          <h2>Tournament Not Found</h2>
          <p>The tournament you are looking for doesn't exist or has been removed.</p>
          <button className="back-button" onClick={() => router.push("/tournaments")}>Back to Tournaments</button>
        </div>
      </Layout>
    );
  }

  const isOrganizer = tournament?.organizerId === session?.user?.id;
  const isAdmin = session?.user?.role === "ADMIN";

  return (
    <Layout>
      <div className="tournament-detail-container">
        <TournamentInfo tournament={tournament} formatDate={formatDate} onShowParticipants={handleShowParticipants} />
        <TournamentActions
          isOrganizer={isOrganizer}
          isAdmin={isAdmin}
          isRegistered={isRegistered}
          isJoining={isJoining}
          isLeaving={isLeaving}
          handleJoinTournament={handleJoinTournament}
          handleLeaveTournament={handleLeaveTournament}
          getStatus={getStatus}
        />
        <TournamentBracket
          tournamentId={tournament.id}
          matches={matches}
          isOrganizer={isOrganizer}
          isGenerating={isGenerating}
          tournamentStatus={tournament.status}
          numberOfParticipants={tournament.participants}
          handleGenerateBracket={handleGenerateBracket}
          handleDeleteAllMatches={handleDeleteAllMatches}
          handleSelectWinner={handleSelectWinner}
        />
      </div>

      {/* Participants Modal */}
      {showParticipantsModal && (
        <div className="modal-overlay" onClick={closeParticipantsModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Participants - {tournament.name}</h2>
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
                        {(isOrganizer || isAdmin) && (
                          <button 
                            className="remove-participant-button"
                            onClick={() => handleRemoveParticipant(participant.id)}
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
        .tournament-detail-container {
          max-width: 900px;
          margin: 0 auto;
          padding: 0 1rem 2rem;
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

        .not-found-container {
          text-align: center;
          padding: 50px 20px;
          background-color: #1e293b;
          border-radius: 12px;
          border: 1px solid #334155;
        }

        .not-found-container h2 {
          color: #f1f5f9;
          margin-bottom: 15px;
        }

        .not-found-container p {
          color: #94a3b8;
          font-size: 1.1rem;
          margin-bottom: 30px;
        }

        .back-button {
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

        .back-button:hover {
          background-color: #2563eb;
        }

        /* Tablet styles */
        @media (max-width: 1024px) {
          .tournament-detail-container {
            padding: 0 1.5rem 1.5rem;
          }
        }

        /* Mobile styles */
        @media (max-width: 768px) {
          .tournament-detail-container {
            padding: 1rem;
          }
        }

        @media (max-width: 480px) {
          .tournament-detail-container {
            padding: 0.8rem;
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
    </Layout>
  );
}