// pages/manage-users.tsx
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/router";

export default function ManageUsers() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAddUserForm, setShowAddUserForm] = useState(false);
  const [showEditUserForm, setShowEditUserForm] = useState(false);
  const [currentUser, setCurrentUser] = useState({
    id: "",
    name: "",
    email: "",
    ign: "",
    role: "PLAYER"
  });
  const [newUser, setNewUser] = useState({
    name: "",
    email: "",
    role: "PLAYER"
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  // Redirect if not authenticated or not admin
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/api/auth/signin");
    } else if (session && session.user && 'role' in session.user && session.user.role !== "ADMIN" && router.pathname !== "/dashboard") {
      router.push("/dashboard");
    }
  }, [status, session, router]);

  // Fetch users
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setError(null);
        const response = await fetch("/api/admin/users");
        if (response.ok) {
          const data = await response.json();
          setUsers(data);
        } else {
          const errorData = await response.json();
          setError(errorData.message || "Failed to fetch users");
        }
      } catch (error) {
        console.error("Error fetching users:", error);
        setError("Failed to fetch users. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    if (session && session.user && 'role' in session.user && session.user.role === "ADMIN") {
      fetchUsers();
    }
  }, [session]);

  const handleRoleChange = async (userId: string, newRole: string) => {
    try {
      const response = await fetch(`/api/admin/users/${userId}/role`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ role: newRole }),
      });

      if (response.ok) {
        const updatedUser = await response.json();
        // Update local state
        setUsers(users.map(user => 
          user.id === userId ? updatedUser : user
        ));
      } else {
        const errorData = await response.json();
        console.error("Failed to update user role:", errorData.message);
        alert(`Failed to update user role: ${errorData.message || "Unknown error"}`);
      }
    } catch (error) {
      console.error("Error updating user role:", error);
      alert("Error updating user role");
    }
  };

  const handleDeleteUser = async (userId: string) => {
    try {
      // Periksa apakah user dapat dihapus dengan aman
      const checkResponse = await fetch(`/api/admin/users/${userId}/can-delete`);
      
      if (!checkResponse.ok) {
        const errorData = await checkResponse.json();
        throw new Error(errorData.message || "Failed to check user deletion status");
      }
      
      const checkData = await checkResponse.json();
      
      if (!checkData.canDelete) {
        // Tampilkan alasan mengapa user tidak dapat dihapus
        const reasons = checkData.reasons.join("\n- ");
        const confirmMessage = `This user cannot be deleted safely because:\n- ${reasons}\n\nDo you want to proceed with force deletion? This will remove all associations and may affect ongoing tournaments.`;
        
        if (!confirm(confirmMessage)) {
          return;
        }
      } else {
        // Konfirmasi normal
        if (!confirm("Are you sure you want to delete this user? This action cannot be undone.")) {
          return;
        }
      }

      // Lakukan penghapusan yang aman
      const response = await fetch(`/api/admin/users/${userId}/safe-delete`, {
        method: "DELETE",
      });

      if (response.ok) {
        // Hapus user dari state lokal
        setUsers(users.filter((user: any) => user.id !== userId));
        const result = await response.json();
        alert(`User ${result.user.name} deleted successfully!`);
      } else {
        const errorData = await response.json();
        console.error("Failed to delete user:", errorData.message);
        alert(`Failed to delete user: ${errorData.message || "Unknown error"}`);
      }
    } catch (error) {
      console.error("Error deleting user:", error);
      alert("Error deleting user. Please try again.");
    }
  };

  const handleEditUser = (user: any) => {
    setCurrentUser({
      id: user.id,
      name: user.name,
      email: user.email,
      ign: user.ign || "",
      role: user.role
    });
    setShowEditUserForm(true);
  };

  const handleUpdateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    
    setIsSubmitting(true);
    setSubmitError("");
    
    try {
      const response = await fetch(`/api/admin/users/${currentUser.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: currentUser.name,
          email: currentUser.email,
          ign: currentUser.ign,
          role: currentUser.role
        }),
      });

      if (response.ok) {
        const updatedUser = await response.json();
        // Update user di state lokal
        setUsers(users.map(user => 
          user.id === currentUser.id ? updatedUser : user
        ));
        // Reset form dan sembunyikan
        setCurrentUser({ id: "", name: "", email: "", ign: "", role: "PLAYER" });
        setShowEditUserForm(false);
      } else {
        const errorData = await response.json();
        console.error("Failed to update user:", errorData.message);
        setSubmitError(`Failed to update user: ${errorData.message || "Unknown error"}`);
      }
    } catch (error) {
      console.error("Error updating user:", error);
      setSubmitError("Error updating user");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    
    setIsSubmitting(true);
    setSubmitError("");
    
    try {
      const response = await fetch("/api/admin/users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(newUser),
      });

      if (response.ok) {
        const createdUser = await response.json();
        // Tambahkan user baru ke state lokal
        setUsers([...users, createdUser]);
        // Reset form dan sembunyikan
        setNewUser({ name: "", email: "", role: "PLAYER" });
        setShowAddUserForm(false);
      } else {
        const errorData = await response.json();
        console.error("Failed to create user:", errorData.message);
        setSubmitError(`Failed to create user: ${errorData.message || "Unknown error"}`);
      }
    } catch (error) {
      console.error("Error creating user:", error);
      setSubmitError("Error creating user");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setNewUser({
      ...newUser,
      [name]: value
    });
    
    // Clear error when user starts typing
    if (submitError) {
      setSubmitError("");
    }
  };

  const handleEditInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setCurrentUser({
      ...currentUser,
      [name]: value
    });
    
    // Clear error when user starts typing
    if (submitError) {
      setSubmitError("");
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
    <div className="manage-users-container">
      <div className="manage-header">
        <h1>Manage Users</h1>
        <p>CRUD User & Organizer.</p>
      </div>
      
      {loading ? (
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading users...</p>
        </div>
      ) : (
        <div className="manage-content">
          {submitError && (
            <div className="error-message">
              {submitError}
            </div>
          )}
          
          {showAddUserForm && (
            <div className="add-user-form">
              <h3>Add New User</h3>
              <form onSubmit={handleAddUser}>
                <div className="form-group">
                  <label htmlFor="name">Name</label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={newUser.name}
                    onChange={handleInputChange}
                    required
                    disabled={isSubmitting}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="email">Email</label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={newUser.email}
                    onChange={handleInputChange}
                    required
                    disabled={isSubmitting}
                  />
                  <small className="form-text">Note: User must sign in with Google using this email to access the system</small>
                </div>
                <div className="form-group">
                  <label htmlFor="role">Role</label>
                  <select
                    id="role"
                    name="role"
                    value={newUser.role}
                    onChange={handleInputChange}
                    disabled={isSubmitting}
                  >
                    <option value="PLAYER">Player</option>
                    <option value="ORGANIZER">Organizer</option>
                    <option value="ADMIN">Admin</option>
                  </select>
                </div>
                <div className="form-actions">
                  <button 
                    type="button" 
                    onClick={() => {
                      setShowAddUserForm(false);
                      setSubmitError("");
                    }}
                    disabled={isSubmitting}
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? "Adding..." : "Add User"}
                  </button>
                </div>
              </form>
            </div>
          )}
          
          {showEditUserForm && (
            <div className="add-user-form">
              <h3>Edit User</h3>
              <form onSubmit={handleUpdateUser}>
                <div className="form-group">
                  <label htmlFor="edit-name">Name</label>
                  <input
                    type="text"
                    id="edit-name"
                    name="name"
                    value={currentUser.name}
                    onChange={handleEditInputChange}
                    required
                    disabled={isSubmitting}
                  />
                </div>
                <div className="form-group">
                  <label>Email</label>
                  <input
                    type="email"
                    value={currentUser.email}
                    disabled
                    className="disabled-input"
                  />
                  <small className="form-text">Email cannot be changed as it comes from Google account</small>
                </div>
                <div className="form-group">
                  <label htmlFor="edit-ign">IGN (In-Game Name)</label>
                  <input
                    type="text"
                    id="edit-ign"
                    name="ign"
                    value={currentUser.ign || ""}
                    onChange={handleEditInputChange}
                    disabled={isSubmitting}
                    placeholder="Enter IGN"
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="edit-role">Role</label>
                  <select
                    id="edit-role"
                    name="role"
                    value={currentUser.role}
                    onChange={handleEditInputChange}
                    disabled={isSubmitting}
                  >
                    <option value="PLAYER">Player</option>
                    <option value="ORGANIZER">Organizer</option>
                    <option value="ADMIN">Admin</option>
                  </select>
                </div>
                <div className="form-actions">
                  <button 
                    type="button" 
                    onClick={() => {
                      setShowEditUserForm(false);
                      setSubmitError("");
                    }}
                    disabled={isSubmitting}
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? "Updating..." : "Update User"}
                  </button>
                </div>
              </form>
            </div>
          )}
          
          <div className="table-container">
            <table className="users-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>IGN</th>
                  <th>Role</th>
                  <th>Tournaments</th>
                  <th>Organized</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user: any) => (
                  <tr key={user.id}>
                    <td>{user.name}</td>
                    <td>{user.email}</td>
                    <td>{user.ign || "-"}</td>
                    <td>
                      <select 
                        value={user.role} 
                        onChange={(e) => handleRoleChange(user.id, e.target.value)}
                        className="role-select"
                      >
                        <option value="PLAYER">Player</option>
                        <option value="ORGANIZER">Organizer</option>
                        <option value="ADMIN">Admin</option>
                      </select>
                    </td>
                    <td>{user.tournamentsCount || 0}</td>
                    <td>{user.organizedCount || 0}</td>
                    <td className="actions-cell">
                      <button 
                        className="action-button edit" 
                        onClick={() => handleEditUser(user)}
                      >
                        Edit
                      </button>
                      <button 
                        className="action-button delete" 
                        onClick={() => handleDeleteUser(user.id)}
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
            <button 
              className="add-button" 
              onClick={() => {
                setShowAddUserForm(true);
                setSubmitError("");
              }}
            >
              Add New User
            </button>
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
              // Fetch users again
              const fetchUsers = async () => {
                try {
                  const response = await fetch("/api/admin/users");
                  if (response.ok) {
                    const data = await response.json();
                    setUsers(data);
                  } else {
                    const errorData = await response.json();
                    setError(errorData.message || "Failed to fetch users");
                  }
                } catch (error) {
                  console.error("Error fetching users:", error);
                  setError("Failed to fetch users. Please try again later.");
                } finally {
                  setLoading(false);
                }
              };
              fetchUsers();
            }}
          >
            Try Again
          </button>
        </div>
      )}
      
      <style jsx>{`
        .manage-users-container {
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
        
        .add-user-form {
          background-color: #0f172a;
          padding: 20px;
          border-radius: 8px;
          margin-bottom: 30px;
          border: 1px solid #334155;
        }
        
        .form-group {
          margin-bottom: 15px;
        }
        
        .form-group label {
          display: block;
          margin-bottom: 5px;
          color: #f1f5f9;
        }
        
        .form-group input,
        .form-group select {
          width: 100%;
          padding: 8px 12px;
          border-radius: 4px;
          border: 1px solid #334155;
          background-color: #1e293b;
          color: #f1f5f9;
        }
        
        .disabled-input {
          background-color: #334155 !important;
          color: #94a3b8 !important;
          cursor: not-allowed;
        }
        
        .form-text {
          color: #94a3b8;
          font-size: 0.8rem;
          margin-top: 5px;
          display: block;
        }
        
        .form-actions {
          display: flex;
          gap: 10px;
          justify-content: flex-end;
        }
        
        .form-actions button {
          padding: 8px 16px;
          border-radius: 4px;
          border: none;
          cursor: pointer;
          font-weight: 500;
        }
        
        .form-actions button[type="button"] {
          background-color: #64748b;
          color: white;
        }
        
        .form-actions button[type="button"]:hover:not(:disabled) {
          background-color: #475569;
        }
        
        .form-actions button[type="submit"] {
          background-color: #10b981;
          color: white;
        }
        
        .form-actions button[type="submit"]:hover:not(:disabled) {
          background-color: #059669;
        }
        
        .form-actions button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
        
        .table-container {
          overflow-x: auto;
          margin-bottom: 20px;
        }
        
        .users-table {
          width: 100%;
          border-collapse: collapse;
          color: #f1f5f9;
          min-width: 700px;
        }
        
        .users-table th {
          background-color: #0f172a;
          padding: 12px 15px;
          text-align: left;
          font-weight: 600;
          border-bottom: 2px solid #334155;
        }
        
        .users-table th:nth-child(7) {
          width: 150px;
        }
        
        .users-table td {
          padding: 12px 15px;
          border-bottom: 1px solid #334155;
        }
        
        .actions-cell {
          white-space: nowrap;
        }
        
        .users-table tr:hover {
          background-color: rgba(59, 130, 246, 0.1);
        }
        
        .role-select {
          background-color: #0f172a;
          color: #f1f5f9;
          border: 1px solid #334155;
          border-radius: 4px;
          padding: 6px 10px;
          min-width: 120px;
        }
        
        .action-button {
          padding: 6px 12px;
          border: none;
          border-radius: 4px;
          cursor: pointer;
          font-weight: 500;
          margin-right: 5px;
          transition: background 0.3s ease;
          display: inline-block;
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
        
        /* Tablet styles */
        @media (max-width: 1024px) {
          .manage-users-container {
            padding: 0 1.5rem;
          }
          
          .manage-content {
            padding: 25px;
          }
          
          .add-user-form {
            padding: 15px;
          }
          
          .users-table {
            font-size: 0.9rem;
          }
          
          .users-table th,
          .users-table td {
            padding: 10px 12px;
          }
          
          .role-select {
            min-width: 110px;
            padding: 5px 8px;
          }
          
          .action-button {
            padding: 5px 10px;
            font-size: 0.85rem;
          }
        }
        
        /* Mobile styles */
        @media (max-width: 768px) {
          .manage-users-container {
            padding: 1rem;
          }
          
          .manage-content {
            padding: 15px;
          }
          
          .users-table {
            font-size: 0.9rem;
          }
          
          .users-table th,
          .users-table td {
            padding: 8px 10px;
          }
          
          .role-select {
            min-width: 100px;
            padding: 4px 8px;
            font-size: 0.9rem;
          }
          
          .action-button {
            padding: 4px 8px;
            font-size: 0.8rem;
            margin-right: 3px;
          }
          
          .actions-cell {
            display: flex;
            gap: 4px;
          }
          
          .form-actions {
            flex-direction: column;
          }
          
          .form-actions button {
            width: 100%;
          }
        }
        
        @media (max-width: 480px) {
          .manage-users-container {
            padding: 0.8rem;
          }
          
          .manage-content {
            padding: 12px;
          }
          
          .add-user-form {
            padding: 12px;
          }
          
          .form-group label {
            font-size: 0.9rem;
          }
          
          .form-group input,
          .form-group select {
            padding: 6px 10px;
            font-size: 0.9rem;
          }
          
          .form-text {
            font-size: 0.75rem;
          }
          
          .users-table {
            font-size: 0.8rem;
            min-width: 500px;
          }
          
          .users-table th,
          .users-table td {
            padding: 6px 8px;
          }
          
          .role-select {
            min-width: 90px;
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
        }
      `}</style>
    </div>
  );
}