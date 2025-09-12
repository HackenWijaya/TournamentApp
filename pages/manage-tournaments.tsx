// pages/manage-tournaments.tsx
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/router";

type Tournament = {
  id: string;
  name: string;
  game: string | null;
  organizer: {
    name: string;
  } | null;
  openRegistrationDate: string;
  closeRegistrationDate: string;
  startEventDate: string;
  status: string;
};

export default function ManageTournaments() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [editingTournament, setEditingTournament] = useState<Tournament | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editForm, setEditForm] = useState({
    name: "",
    game: "",
    openRegistrationDate: "",
    closeRegistrationDate: "",
    startEventDate: ""
  });

  // Redirect if not authenticated or not admin
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/api/auth/signin");
    } else if (session && session.user.role !== "ADMIN" && router.pathname !== "/dashboard") {
      router.push("/dashboard");
    }
  }, [status, session, router]);

  // Fetch tournaments
  useEffect(() => {
    const fetchTournaments = async () => {
      try {
        setError(null);
        const response = await fetch("/api/admin/tournaments");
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
        setLoading(false);
      } catch (error) {
        console.error("Error fetching tournaments:", error);
        setError("Failed to fetch tournaments. Please try again later.");
        setTournaments([]);
        setLoading(false);
      }
    };

    if (session && session.user.role === "ADMIN") {
      fetchTournaments();
    }
  }, [session]);

  const handleStatusChange = async (id: string, newStatus: string) => {
    setIsUpdating(true);
    try {
      // Note: In a real implementation, you would update the status via API
      // For now, we're just updating the local state
      setTournaments(tournaments.map(tournament => 
        tournament.id === id ? { ...tournament, status: newStatus } : tournament
      ));
      
      // In a real implementation, you would make an API call here:
      /*
      const response = await fetch(`/api/admin/tournaments/${id}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: newStatus }),
      });
      
      if (!response.ok) {
        throw new Error('Failed to update status');
      }
      */
    } catch (error) {
      console.error("Error updating tournament status:", error);
      setError("Failed to update tournament status. Please try again.");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleEditClick = (tournament: Tournament) => {
    setEditingTournament(tournament);
    setEditForm({
      name: tournament.name,
      game: tournament.game || "",
      openRegistrationDate: tournament.openRegistrationDate.split('T')[0],
      closeRegistrationDate: tournament.closeRegistrationDate.split('T')[0],
      startEventDate: tournament.startEventDate.split('T')[0]
    });
    setShowEditModal(true);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTournament) return;

    setIsUpdating(true);
    try {
      const response = await fetch(`/api/admin/tournaments/${editingTournament.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(editForm),
      });

      if (response.ok) {
        const updatedTournament = await response.json();
        // Update tournament in the list
        setTournaments(tournaments.map(t => 
          t.id === editingTournament.id ? updatedTournament : t
        ));
        setShowEditModal(false);
        setEditingTournament(null);
        alert("Tournament updated successfully!");
      } else {
        const errorData = await response.json();
        alert(`Error updating tournament: ${errorData.message || "Unknown error"}`);
      }
    } catch (error) {
      console.error("Error updating tournament:", error);
      alert("Error updating tournament. Please try again.");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDeleteClick = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete tournament "${name}"? This action cannot be undone.`)) {
      return;
    }

    try {
      const response = await fetch(`/api/admin/tournaments/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        // Remove tournament from the list
        setTournaments(tournaments.filter(t => t.id !== id));
        alert("Tournament deleted successfully!");
      } else {
        const errorData = await response.json();
        alert(`Error deleting tournament: ${errorData.message || "Unknown error"}`);
      }
    } catch (error) {
      console.error("Error deleting tournament:", error);
      alert("Error deleting tournament. Please try again.");
    }
  };

  if (status === "loading") {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading...</p>
      </div>
    );
  }

  if (!session) {
    return null;
  }

  return (
    <div className="manage-tournaments-container">
      <div className="manage-header">
        <h1>Manage Tournaments</h1>
        <p>CRUD semua turnamen (punya semua organizer).</p>
      </div>
      
      {loading ? (
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading tournaments...</p>
        </div>
      ) : (
        <div className="manage-content">
          <div className="table-container">
            <table className="tournaments-table">
              <thead>
                <tr>
                  <th>Tournament</th>
                  <th>Game</th>
                  <th>Organizer</th>
                  <th>Dates</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {tournaments.map((tournament) => (
                  <tr key={tournament.id}>
                    <td>{tournament.name}</td>
                    <td>{tournament.game || "Not specified"}</td>
                    <td>{tournament.organizer?.name || "Unknown"}</td>
                    <td>
                      Reg: {new Date(tournament.openRegistrationDate).toLocaleDateString()} - {new Date(tournament.closeRegistrationDate).toLocaleDateString()}
                      <br />
                      Event: {new Date(tournament.startEventDate).toLocaleDateString()}
                    </td>
                    <td>
                      <select 
                        value={tournament.status} 
                        onChange={(e) => handleStatusChange(tournament.id, e.target.value)}
                        className="status-select"
                        disabled={isUpdating}
                      >
                        <option value="Ongoing">Ongoing</option>
                        <option value="Upcoming">Upcoming</option>
                        <option value="Completed">Completed</option>
                      </select>
                    </td>
                    <td>
                      <button 
                        className="action-button edit"
                        onClick={() => handleEditClick(tournament)}
                      >
                        Edit
                      </button>
                      <button 
                        className="action-button delete"
                        onClick={() => handleDeleteClick(tournament.id, tournament.name)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          <div className="actions">
            <button className="add-button">Add New Tournament</button>
          </div>
        </div>
      )}
      
      {error && !loading && (
        <div className="error-container">
          <div className="error-message">Error: {error}</div>
          <button 
            className="retry-button" 
            onClick={() => {
              setLoading(true);
              setError(null);
              // Fetch tournaments again
              const fetchTournaments = async () => {
                try {
                  const response = await fetch("/api/admin/tournaments");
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
                  setLoading(false);
                } catch (error) {
                  console.error("Error fetching tournaments:", error);
                  setError("Failed to fetch tournaments. Please try again later.");
                  setTournaments([]);
                  setLoading(false);
                }
              };
              fetchTournaments();
            }}
          >
            Try Again
          </button>
        </div>
      )}

      {/* Edit Tournament Modal */}
      {showEditModal && editingTournament && (
        <div className="modal-overlay" onClick={() => setShowEditModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Edit Tournament</h2>
              <button className="close-button" onClick={() => setShowEditModal(false)}>×</button>
            </div>
            
            <form className="modal-body" onSubmit={handleEditSubmit}>
              <div className="form-group">
                <label htmlFor="name">Tournament Name</label>
                <input
                  type="text"
                  id="name"
                  value={editForm.name}
                  onChange={(e) => setEditForm({...editForm, name: e.target.value})}
                  required
                  disabled={isUpdating}
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="game">Game</label>
                <input
                  type="text"
                  id="game"
                  value={editForm.game}
                  onChange={(e) => setEditForm({...editForm, game: e.target.value})}
                  disabled={isUpdating}
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="openRegistrationDate">Open Registration Date</label>
                <input
                  type="date"
                  id="openRegistrationDate"
                  value={editForm.openRegistrationDate}
                  onChange={(e) => setEditForm({...editForm, openRegistrationDate: e.target.value})}
                  required
                  disabled={isUpdating}
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="closeRegistrationDate">Close Registration Date</label>
                <input
                  type="date"
                  id="closeRegistrationDate"
                  value={editForm.closeRegistrationDate}
                  onChange={(e) => setEditForm({...editForm, closeRegistrationDate: e.target.value})}
                  required
                  disabled={isUpdating}
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="startEventDate">Start Event Date</label>
                <input
                  type="date"
                  id="startEventDate"
                  value={editForm.startEventDate}
                  onChange={(e) => setEditForm({...editForm, startEventDate: e.target.value})}
                  required
                  disabled={isUpdating}
                />
              </div>
              
              <div className="modal-actions">
                <button 
                  type="button" 
                  className="cancel-button" 
                  onClick={() => setShowEditModal(false)}
                  disabled={isUpdating}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="save-button" 
                  disabled={isUpdating}
                >
                  {isUpdating ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      
      <style jsx>{`
        .manage-tournaments-container {
          width: 100%;
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 1rem;
        }
        
        .manage-header {
          margin-bottom: 30px;
        }
        
        .manage-header h1 {
          color: #f1f5f9;
          margin-bottom: 10px;
        }
        
        .manage-header p {
          color: #94a3b8;
          font-size: 1.1rem;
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
          margin-top: 20px;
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
        
        .manage-content {
          background-color: #1e293b;
          border-radius: 8px;
          padding: 30px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
          border: 1px solid #334155;
        }
        
        .table-container {
          overflow-x: auto;
        }
        
        .tournaments-table {
          width: 100%;
          border-collapse: collapse;
          color: #f1f5f9;
        }
        
        .tournaments-table th {
          background-color: #0f172a;
          padding: 12px 15px;
          text-align: left;
          font-weight: 600;
          border-bottom: 2px solid #334155;
        }
        
        .tournaments-table td {
          padding: 12px 15px;
          border-bottom: 1px solid #334155;
        }
        
        .tournaments-table tr:hover {
          background-color: rgba(59, 130, 246, 0.1);
        }
        
        .status-select {
          background-color: #0f172a;
          color: #f1f5f9;
          border: 1px solid #334155;
          border-radius: 4px;
          padding: 6px 10px;
        }
        
        .status-select:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
        
        .action-button {
          padding: 6px 12px;
          border: none;
          border-radius: 4px;
          cursor: pointer;
          font-weight: 500;
          margin-right: 5px;
          transition: background 0.3s ease;
        }
        
        .action-button.edit {
          background-color: #3b82f6;
          color: white;
        }
        
        .action-button.edit:hover {
          background-color: #2563eb;
        }
        
        .action-button.delete {
          background-color: #ef4444;
          color: white;
        }
        
        .action-button.delete:hover {
          background-color: #dc2626;
        }
        
        .actions {
          margin-top: 20px;
          display: flex;
          justify-content: flex-end;
        }
        
        .add-button {
          background-color: #10b981;
          color: white;
          border: none;
          border-radius: 4px;
          padding: 10px 20px;
          font-weight: 600;
          cursor: pointer;
          transition: background 0.3s ease;
        }
        
        .add-button:hover {
          background-color: #059669;
        }
        
        /* Modal Styles */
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
        
        .form-group {
          margin-bottom: 20px;
        }
        
        .form-group label {
          display: block;
          color: #f1f5f9;
          margin-bottom: 8px;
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
        
        .save-button:disabled, .cancel-button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
        
        /* Tablet styles */
        @media (max-width: 1024px) {
          .manage-tournaments-container {
            padding: 0 1.5rem;
          }
          
          .manage-content {
            padding: 25px;
          }
          
          .tournaments-table {
            font-size: 0.9rem;
          }
          
          .tournaments-table th,
          .tournaments-table td {
            padding: 10px 12px;
          }
          
          .status-select {
            padding: 4px 8px;
          }
          
          .action-button {
            padding: 5px 10px;
            font-size: 0.85rem;
          }
        }
        
        /* Mobile styles */
        @media (max-width: 768px) {
          .manage-tournaments-container {
            padding: 1rem;
          }
          
          .manage-content {
            padding: 15px;
          }
          
          .tournaments-table {
            font-size: 0.9rem;
          }
          
          .tournaments-table th,
          .tournaments-table td {
            padding: 8px 10px;
          }
          
          .action-button {
            padding: 4px 8px;
            font-size: 0.8rem;
            margin-right: 3px;
          }
        }
        
        @media (max-width: 480px) {
          .manage-tournaments-container {
            padding: 0.8rem;
          }
          
          .manage-content {
            padding: 12px;
          }
          
          .tournaments-table {
            font-size: 0.8rem;
          }
          
          .tournaments-table th,
          .tournaments-table td {
            padding: 6px 8px;
          }
          
          .status-select {
            padding: 3px 6px;
            font-size: 0.8rem;
          }
          
          .action-button {
            padding: 3px 6px;
            font-size: 0.75rem;
          }
          
          .add-button {
            padding: 8px 16px;
            font-size: 0.9rem;
          }
          
          .modal-header h2 {
            font-size: 1.2rem;
          }
          
          .modal-body {
            padding: 15px;
          }
        }
      `}</style>
    </div>
  );
}