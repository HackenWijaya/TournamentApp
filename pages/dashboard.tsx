import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/router";

export default function Dashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [userTournaments, setUserTournaments] = useState({
    organized: [],
    participated: [],
    completed: []
  });
  const [loading, setLoading] = useState(true);
  const [showIGNModal, setShowIGNModal] = useState(false);
  const [ign, setIgn] = useState("");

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

  // Initialize IGN state when session changes
  useEffect(() => {
    if (session && session.user?.ign !== undefined) {
      setIgn(session.user.ign || "");
    }
  }, [session]);

  const fetchUserTournaments = async () => {
    try {
      const response = await fetch("/api/user/tournaments");
      if (response.ok) {
        const data = await response.json();
        setUserTournaments(data);
      }
    } catch (error) {
      console.error("Error fetching user tournaments:", error);
    } finally {
      setLoading(false);
    }
  };

  const updateIGN = async () => {
    try {
      // Validate input
      const trimmedIGN = ign.trim();
      if (!trimmedIGN || trimmedIGN.length === 0) {
        alert("IGN cannot be empty!");
        return;
      }
      
      // Additional validation: Check if IGN is actually changed
      if (session?.user?.ign && trimmedIGN === session.user.ign) {
        alert("You're already using this IGN!");
        return;
      }
      
      const response = await fetch("/api/user/update-ign", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ ign: trimmedIGN }),
      });

      if (response.ok) {
        const updatedUser = await response.json();
        // Update the session with the new IGN
        setIgn(updatedUser.ign);
        setShowIGNModal(false);
        alert(session?.user?.ign ? "IGN updated successfully!" : "IGN added successfully!");
        // Refresh the session to reflect the updated IGN
        window.location.reload();
      } else {
        const errorData = await response.json();
        alert(`Error updating IGN: ${errorData.message}`);
      }
    } catch (error) {
      console.error("Error updating IGN:", error);
      alert("Error updating IGN. Please try again.");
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
        <p>Loading dashboard...</p>
      </div>
    );
  }

  // Show nothing if not authenticated (redirecting)
  if (!session) {
    return null;
  }

  // Gunakan role dari session jika tersedia
  const userRole = session?.user?.role || "PLAYER";

  // Gunakan IGN jika tersedia, jika tidak gunakan nama dari Google
  const displayName = ign || session?.user?.name || session?.user?.email;

  // Filter active tournaments (ongoing and registration open)
  const activeTournaments = [
    ...userTournaments.organized.filter(t => t.status === "Ongoing" || t.status === "Registration Open"),
    ...userTournaments.participated.filter(t => t.status === "Ongoing" || t.status === "Registration Open")
  ];

  // Filter upcoming tournaments
  const upcomingTournaments = [
    ...userTournaments.organized.filter(t => t.status === "Upcoming" || t.status === "Registration Closed"),
    ...userTournaments.participated.filter(t => t.status === "Upcoming" || t.status === "Registration Closed")
  ];

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <div className="header-content">
          <div>
            <h1 className="dashboard-title">Dashboard</h1>
            <p className="welcome-text">Welcome back, <span className="user-name">{displayName}</span></p>
            <p className="role-text">Role: <span className={`role-badge ${userRole.toLowerCase()}`}>{userRole}</span></p>
            {!ign && (
              <button className="add-ign-button" onClick={() => setShowIGNModal(true)}>
                Add IGN
              </button>
            )}
            {ign && (
              <button className="change-ign-button" onClick={() => setShowIGNModal(true)}>
                Change IGN
              </button>
            )}
          </div>
          <button className="refresh-button" onClick={refreshData} disabled={loading}>
            <svg xmlns="http://www.w3.org/2000/svg" className="refresh-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </button>
        </div>
        {!ign && (
          <div className="ign-warning">
            <div className="warning-content">
              <svg xmlns="http://www.w3.org/2000/svg" className="warning-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <div>
                <p className="warning-text">You haven't set your In-Game Name (IGN) yet!</p>
                <p className="warning-subtext">Setting your IGN will help other players identify you in tournaments.</p>
              </div>
            </div>
            <button className="add-ign-warning-button" onClick={() => setShowIGNModal(true)}>
              Add IGN
            </button>
          </div>
        )}
      </div>

      <div className="dashboard-stats">
        <div className="stat-card">
          <div className="stat-icon">
            <svg xmlns="http://www.w3.org/2000/svg" className="icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          </div>
          <h3 className="stat-title">Active Tournaments</h3>
          <p className="stat-number">{activeTournaments.length}</p>
        </div>
        <div className="stat-card">
          <div className="stat-icon">
            <svg xmlns="http://www.w3.org/2000/svg" className="icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <h3 className="stat-title">Upcoming Events</h3>
          <p className="stat-number">{upcomingTournaments.length}</p>
        </div>
        <div className="stat-card">
          <div className="stat-icon">
            <svg xmlns="http://www.w3.org/2000/svg" className="icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h3 className="stat-title">Completed</h3>
          <p className="stat-number">{userTournaments.completed.length}</p>
        </div>
      </div>

      <div className="recent-activity">
        <h2 className="section-title">Recent Activity</h2>
        <div className="activity-list">
          {activeTournaments.slice(0, 3).map((tournament, index) => (
            <div className="activity-item" key={tournament.id}>
              <div className="activity-icon">
                <svg xmlns="http://www.w3.org/2000/svg" className="icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <div className="activity-content">
                <p className="activity-text">
                  {tournament.type === "organized" 
                    ? <>You organized tournament <span className="tournament-name">{tournament.name}</span></> 
                    : <>You joined <span className="tournament-name">{tournament.name}</span></>}
                </p>
                <span className="activity-time">{new Date(tournament.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
          ))}
          {activeTournaments.length === 0 && (
            <div className="activity-item">
              <div className="activity-icon">
                <svg xmlns="http://www.w3.org/2000/svg" className="icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="activity-content">
                <p className="activity-text">No recent activity</p>
                <span className="activity-time">-</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* IGN Modal */}
      {showIGNModal && session && (
        <div className="modal-overlay" onClick={() => setShowIGNModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{session?.user?.ign ? "Update Your IGN" : "Add Your IGN"}</h2>
              <button className="close-button" onClick={() => setShowIGNModal(false)}>×</button>
            </div>
            
            <div className="modal-body">
              <p className="modal-description">
                {session?.user?.ign 
                  ? `Update your In-Game Name (IGN) from "${session.user.ign}" to help other players identify you in tournaments.` 
                  : "Please enter your In-Game Name (IGN) so other players can identify you in tournaments."}
              </p>
              
              <div className="form-group">
                <label htmlFor="ign">In-Game Name (IGN)</label>
                <input
                  type="text"
                  id="ign"
                  value={ign}
                  onChange={(e) => setIgn(e.target.value)}
                  placeholder={session?.user?.ign ? session.user.ign : "Enter your IGN"}
                  className="form-input"
                />
                {ign && ign.trim().length === 0 && (
                  <p className="error-text">IGN cannot be empty!</p>
                )}
              </div>
              
              <div className="modal-actions">
                <button className="cancel-button" onClick={() => setShowIGNModal(false)}>
                  Cancel
                </button>
                <button 
                  className="save-button" 
                  onClick={updateIGN}
                  disabled={!ign || ign.trim().length === 0}
                >
                  {session?.user?.ign ? "Update IGN" : "Save IGN"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        .dashboard-container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 1rem;
        }
        
        .dashboard-header {
          margin-bottom: 30px;
          padding: 20px;
          background-color: #1e293b;
          border-radius: 12px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
          border: 1px solid #334155;
        }
        
        .header-content {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
        }
        
        .dashboard-title {
          margin: 0 0 10px 0;
          color: #f1f5f9;
          font-size: 2rem;
        }
        
        .welcome-text {
          color: #94a3b8;
          font-size: 1.2rem;
          margin: 0 0 5px 0;
        }
        
        .user-name {
          color: #f1f5f9;
          font-weight: 600;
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
        
        .role-badge {
          padding: 5px 10px;
          border-radius: 20px;
          font-size: 0.9rem;
          font-weight: bold;
        }
        
        .role-badge.player {
          background-color: rgba(16, 185, 129, 0.2);
          color: #10b981;
        }
        
        .role-badge.organizer {
          background-color: rgba(251, 191, 36, 0.2);
          color: #fbbf24;
        }
        
        .role-badge.admin {
          background-color: rgba(239, 68, 68, 0.2);
          color: #ef4444;
        }
        
        .dashboard-stats {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 25px;
          margin-bottom: 30px;
        }
        
        .stat-card {
          background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%);
          border-radius: 12px;
          padding: 25px;
          box-shadow: 0 6px 16px rgba(0, 0, 0, 0.4);
          border: 1px solid #334155;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          transition: transform 0.3s ease;
        }
        
        .stat-card:hover {
          transform: translateY(-5px);
        }
        
        .stat-icon {
          background-color: rgba(59, 130, 246, 0.1);
          width: 60px;
          height: 60px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 15px;
        }
        
        .icon {
          width: 30px;
          height: 30px;
          color: #3b82f6;
        }
        
        .stat-title {
          margin: 0 0 10px 0;
          color: #94a3b8;
          font-size: 1.1rem;
          font-weight: 500;
        }
        
        .stat-number {
          font-size: 2.5rem;
          font-weight: 700;
          margin: 0;
          color: #3b82f6;
        }
        
        .section-title {
          color: #f1f5f9;
          font-size: 1.5rem;
          margin: 0 0 20px 0;
          padding-bottom: 10px;
          border-bottom: 1px solid #334155;
        }
        
        .recent-activity {
          margin-bottom: 30px;
        }
        
        .activity-list {
          background-color: #1e293b;
          border-radius: 12px;
          padding: 20px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
          border: 1px solid #334155;
        }
        
        .no-activity {
          text-align: center;
          padding: 20px;
          color: #94a3b8;
        }
        
        .activity-item {
          display: flex;
          align-items: center;
          padding: 15px 0;
          border-bottom: 1px solid #334155;
        }
        
        .activity-item:last-child {
          border-bottom: none;
        }
        
        .activity-icon {
          background-color: rgba(59, 130, 246, 0.1);
          width: 40px;
          height: 40px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-right: 15px;
          flex-shrink: 0;
        }
        
        .activity-icon .icon {
          width: 20px;
          height: 20px;
          color: #3b82f6;
        }
        
        .activity-content {
          flex: 1;
        }
        
        .activity-text {
          color: #f1f5f9;
          margin: 0 0 5px 0;
          font-size: 1rem;
        }
        
        .activity-text .tournament-name {
          color: #3b82f6;
          font-weight: 600;
        }
        
        .activity-time {
          color: #94a3b8;
          font-size: 0.9rem;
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
        
        /* Tablet styles */
        @media (max-width: 1024px) {
          .dashboard-container {
            padding: 0 1.5rem;
          }
          
          .dashboard-header {
            padding: 15px;
          }
          
          .dashboard-title {
            font-size: 1.8rem;
          }
          
          .welcome-text {
            font-size: 1.1rem;
          }
          
          .stat-card {
            padding: 20px;
          }
          
          .stat-number {
            font-size: 2.2rem;
          }
          
          .activity-item {
            padding: 12px 0;
          }
        }
        
        /* Mobile styles */
        @media (max-width: 768px) {
          .dashboard-container {
            padding: 1rem;
          }
          
          .dashboard-header {
            padding: 15px;
          }
          
          .dashboard-title {
            font-size: 1.6rem;
          }
          
          .dashboard-stats {
            grid-template-columns: 1fr;
          }
          
          .stat-card {
            padding: 20px;
          }
          
          .stat-number {
            font-size: 2rem;
          }
          
          .section-title {
            font-size: 1.3rem;
          }
          
          .activity-item {
            padding: 12px 0;
          }
        }
        
        @media (max-width: 480px) {
          .dashboard-container {
            padding: 0.8rem;
          }
          
          .dashboard-header {
            padding: 12px;
          }
          
          .dashboard-title {
            font-size: 1.4rem;
          }
          
          .welcome-text {
            font-size: 1rem;
          }
          
          .role-text {
            font-size: 0.9rem;
          }
          
          .stat-card {
            padding: 15px;
          }
          
          .stat-icon {
            width: 50px;
            height: 50px;
          }
          
          .stat-icon .icon {
            width: 25px;
            height: 25px;
          }
          
          .stat-title {
            font-size: 1rem;
          }
          
          .stat-number {
            font-size: 1.8rem;
          }
          
          .section-title {
            font-size: 1.2rem;
          }
          
          .activity-list {
            padding: 15px;
          }
          
          .activity-item {
            padding: 10px 0;
          }
          
          .activity-text {
            font-size: 0.95rem;
          }
          
          .activity-time {
            font-size: 0.85rem;
          }
        }
        
        /* IGN Notification Styles */
        .ign-warning {
          background-color: rgba(251, 191, 36, 0.15);
          border: 1px solid rgba(251, 191, 36, 0.3);
          border-radius: 8px;
          padding: 15px;
          margin-top: 20px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 15px;
        }
        
        .warning-content {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          flex: 1;
          min-width: 0;
        }
        
        .warning-icon {
          width: 24px;
          height: 24px;
          color: #fbbf24;
          flex-shrink: 0;
          margin-top: 2px;
        }
        
        .warning-text {
          color: #fbbf24;
          font-weight: 600;
          margin: 0 0 5px 0;
          font-size: 1rem;
        }
        
        .warning-subtext {
          color: #d97706;
          margin: 0;
          font-size: 0.9rem;
          line-height: 1.4;
        }
        
        .add-ign-warning-button {
          background-color: #fbbf24;
          color: #000;
          border: none;
          border-radius: 6px;
          padding: 8px 16px;
          font-weight: 600;
          cursor: pointer;
          white-space: nowrap;
          transition: background-color 0.2s;
        }
        
        .add-ign-warning-button:hover {
          background-color: #f59e0b;
        }
        
        /* IGN Modal Styles */
        .add-ign-button {
          margin-top: 10px;
          padding: 6px 12px;
          background-color: #3b82f6;
          color: white;
          border: none;
          border-radius: 6px;
          cursor: pointer;
          font-size: 0.9rem;
          font-weight: 500;
          transition: background-color 0.2s;
        }
        
        .add-ign-button:hover {
          background-color: #2563eb;
        }
        
        .change-ign-button {
          margin-top: 10px;
          padding: 6px 12px;
          background-color: #4b5563;
          color: white;
          border: none;
          border-radius: 6px;
          cursor: pointer;
          font-size: 0.9rem;
          font-weight: 500;
          transition: background-color 0.2s;
        }
        
        .change-ign-button:hover {
          background-color: #374151;
        }
        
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
          max-width: 500px;
          width: 100%;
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
        }
        
        .modal-description {
          color: #94a3b8;
          margin: 0 0 20px 0;
          line-height: 1.5;
        }
        
        .form-group {
          margin-bottom: 20px;
        }
        
        .form-group label {
          display: block;
          color: #f1f5f9;
          margin-bottom: 8px;
          font-weight: 500;
        }
        
        .error-text {
          color: #ef4444;
          font-size: 0.85rem;
          margin-top: 5px;
          font-weight: 500;
        }
        
        .form-input {
          width: 100%;
          padding: 12px;
          background-color: #334155;
          border: 1px solid #475569;
          border-radius: 6px;
          color: #f1f5f9;
          font-size: 1rem;
        }
        
        .form-input:focus {
          outline: none;
          border-color: #3b82f6;
        }
        
        .modal-actions {
          display: flex;
          justify-content: flex-end;
          gap: 10px;
        }
        
        .cancel-button, .save-button {
          padding: 10px 20px;
          border-radius: 6px;
          cursor: pointer;
          font-weight: 600;
          transition: background-color 0.2s;
        }
        
        .cancel-button {
          background-color: #334155;
          color: #f1f5f9;
          border: 1px solid #475569;
        }
        
        .cancel-button:hover {
          background-color: #475569;
        }
        
        .save-button {
          background-color: #3b82f6;
          color: white;
          border: none;
        }
        
        .save-button:hover {
          background-color: #2563eb;
        }
        
        .save-button:disabled {
          background-color: #60a5fa;
          cursor: not-allowed;
          opacity: 0.7;
        }
      `}</style>
    </div>
  );
}