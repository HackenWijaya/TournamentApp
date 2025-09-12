// pages/demo/create-tournament.tsx
import { useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/router";

export default function CreateDemoTournament() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [creating, setCreating] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Redirect if not authenticated or not admin
  if (status === "loading") {
    return <div>Loading...</div>;
  }

  if (!session) {
    router.push("/api/auth/signin");
    return null;
  }

  // Check if user is admin
  if (session.user.role !== "ADMIN") {
    return (
      <div>
        <h1>Access Denied</h1>
        <p>You don't have permission to access this page.</p>
      </div>
    );
  }

  const createDemoTournament = async () => {
    if (creating) return;
    
    setCreating(true);
    setMessage(null);
    setError(null);
    
    try {
      const response = await fetch("/api/tournaments/demo", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        setMessage(`Successfully created demo tournament: ${data.name}`);
      } else {
        const errorData = await response.json();
        setError(errorData.message || "Failed to create demo tournament");
      }
    } catch (error) {
      console.error("Error creating demo tournament:", error);
      setError("Failed to create demo tournament. Please try again.");
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="container">
      <h1>Create Demo Tournament</h1>
      <p>This page is for creating a demo tournament for testing purposes.</p>
      
      {message && (
        <div className="message success">
          {message}
        </div>
      )}
      
      {error && (
        <div className="message error">
          {error}
        </div>
      )}
      
      <button 
        onClick={createDemoTournament}
        disabled={creating}
        className="create-button"
      >
        {creating ? "Creating..." : "Create Demo Tournament"}
      </button>
      
      <style jsx>{`
        .container {
          max-width: 600px;
          margin: 0 auto;
          padding: 2rem;
          text-align: center;
        }
        
        h1 {
          color: #f1f5f9;
          margin-bottom: 1rem;
        }
        
        p {
          color: #94a3b8;
          font-size: 1.1rem;
          margin-bottom: 2rem;
        }
        
        .message {
          padding: 1rem;
          margin-bottom: 1rem;
          border-radius: 8px;
        }
        
        .message.success {
          background-color: rgba(16, 185, 129, 0.2);
          color: #10b981;
          border: 1px solid rgba(16, 185, 129, 0.3);
        }
        
        .message.error {
          background-color: rgba(239, 68, 68, 0.2);
          color: #ef4444;
          border: 1px solid rgba(239, 68, 68, 0.3);
        }
        
        .create-button {
          padding: 1rem 2rem;
          background-color: #3b82f6;
          color: white;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          font-weight: 600;
          font-size: 1.1rem;
          transition: background 0.3s ease;
        }
        
        .create-button:hover:not(:disabled) {
          background-color: #2563eb;
        }
        
        .create-button:disabled {
          background-color: #64748b;
          cursor: not-allowed;
        }
      `}</style>
    </div>
  );
}