// pages/history.tsx
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/router";

export default function History() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [userTournaments, setUserTournaments] = useState([]);
  const [loading, setLoading] = useState(true);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/api/auth/signin");
    }
  }, [status, router]);

  // Fetch user tournaments data
  useEffect(() => {
    if (session) {
      fetchUserTournaments();
    }
  }, [session]);

  const fetchUserTournaments = async () => {
    try {
      const response = await fetch("/api/user/tournaments");
      if (response.ok) {
        const data = await response.json();
        setUserTournaments(data.completed);
      }
    } catch (error) {
      console.error("Error fetching user tournaments:", error);
    } finally {
      setLoading(false);
    }
  };

  // Function to refresh data
  const refreshData = () => {
    setLoading(true);
    fetchUserTournaments();
  };

  // Show loading state while checking session
  if (status === "loading" || loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading history...</p>
      </div>
    );
  }

  // Show nothing if not authenticated (redirecting)
  if (!session) {
    return null;
  }

  return (
    <div className="history-container">
      <div className="history-header">
        <div className="header-content">
          <div>
            <h1>History</h1>
            <p>Turnamen yang pernah diikuti.</p>
          </div>
          <button className="refresh-button" onClick={refreshData} disabled={loading}>
            <svg xmlns="http://www.w3.org/2000/svg" className="refresh-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </button>
        </div>
      </div>
      
      <div className="history-content">
        <div className="history-list">
          {userTournaments.length > 0 ? (
            userTournaments.map((tournament) => (
              <div className="history-item" key={tournament.id}>
                <div className="tournament-info">
                  <h3>{tournament.name}</h3>
                  <p className="tournament-game">{tournament.game}</p>
                </div>
                <div className="tournament-details">
                  <span className="tournament-date">
                    {new Date(tournament.startEventDate).toLocaleDateString()}
                  </span>
                  <span className={`position ${tournament.status === 'Done' ? 'participant' : 'participant'}`}>
                    {tournament.status === 'Done' ? 'Completed' : 'Participant'}
                  </span>
                  <span className="participants">{tournament.participants} participants</span>
                </div>
              </div>
            ))
          ) : (
            <div className="no-history">
              <p>No tournament history found.</p>
            </div>
          )}
        </div>
      </div>
      
      <style jsx>{`
        .history-container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 1rem;
        }
        
        .history-header {
          margin-bottom: 30px;
        }
        
        .header-content {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
        }
        
        .history-header h1 {
          color: #f1f5f9;
          margin-bottom: 10px;
        }
        
        .refresh-button {
          background-color: #334155;
          border: 1px solid #475569;
          border-radius: 50%;
          width: 40px;
          height: 40px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.3s ease;
        }
        
        .refresh-button:hover:not(:disabled) {
          background-color: #475569;
          transform: rotate(90deg);
        }
        
        .refresh-button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
        
        .refresh-icon {
          width: 20px;
          height: 20px;
          color: #f1f5f9;
        }
        
        .history-header p {
          color: #94a3b8;
          font-size: 1.1rem;
        }
        
        .history-content {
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
        
        .no-history {
          text-align: center;
          padding: 40px 20px;
          color: #94a3b8;
          font-size: 1.1rem;
        }
        
        .history-list {
          display: flex;
          flex-direction: column;
          gap: 15px;
        }
        
        .history-item {
          background-color: #1e293b;
          border-radius: 8px;
          padding: 20px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
          display: flex;
          justify-content: space-between;
          align-items: center;
          border: 1px solid #334155;
        }
        
        .tournament-info h3 {
          margin: 0 0 5px 0;
          color: #f1f5f9;
        }
        
        .tournament-game {
          color: #94a3b8;
          margin: 0;
        }
        
        .tournament-details {
          display: flex;
          gap: 20px;
          align-items: center;
        }
        
        .tournament-date {
          color: #94a3b8;
        }
        
        .position {
          padding: 4px 8px;
          border-radius: 4px;
          font-size: 0.9rem;
          font-weight: bold;
        }
        
        .position.1st-place {
          background-color: rgba(251, 191, 36, 0.2);
          color: #fbbf24;
        }
        
        .position.2nd-place {
          background-color: rgba(209, 213, 219, 0.2);
          color: #d1d5db;
        }
        
        .position.3rd-place {
          background-color: rgba(205, 127, 50, 0.2);
          color: #cd7f32;
        }
        
        .position.participant {
          background-color: rgba(16, 185, 129, 0.2);
          color: #10b981;
        }
        
        .participants {
          color: #94a3b8;
        }
        
        /* Tablet styles */
        @media (max-width: 1024px) {
          .history-container {
            padding: 0 1.5rem;
          }
          
          .history-item {
            padding: 15px;
          }
          
          .tournament-details {
            gap: 15px;
          }
        }
        
        /* Mobile styles */
        @media (max-width: 768px) {
          .history-container {
            padding: 1rem;
          }
          
          .history-item {
            flex-direction: column;
            align-items: flex-start;
            padding: 15px;
          }
          
          .tournament-details {
            width: 100%;
            margin-top: 15px;
            flex-wrap: wrap;
            gap: 10px;
          }
          
          .tournament-date {
            order: 1;
          }
          
          .position {
            order: 2;
            margin-left: 15px;
          }
          
          .participants {
            order: 3;
            margin-left: auto;
          }
        }
        
        @media (max-width: 480px) {
          .history-container {
            padding: 0.8rem;
          }
          
          .history-item {
            padding: 12px;
          }
          
          .tournament-info h3 {
            font-size: 1.2rem;
          }
          
          .tournament-game {
            font-size: 0.9rem;
          }
          
          .tournament-date, .participants {
            font-size: 0.8rem;
          }
          
          .position {
            font-size: 0.8rem;
            padding: 3px 6px;
          }
        }
      `}</style>
    </div>
  );
}