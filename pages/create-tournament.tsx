// pages/create-tournament.tsx
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/router";

export default function CreateTournament() {
  const { data: session, status } = useSession();
  const router = useRouter();
  
  // Redirect to login if not authenticated
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/api/auth/signin");
    }
  }, [status, router]);

  // Show loading state while checking session
  if (status === "loading") {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading...</p>
      </div>
    );
  }

  // Show nothing if not authenticated (redirecting)
  if (!session) {
    return null;
  }

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    openRegistrationDate: "",
    closeRegistrationDate: "",
    startEventDate: "",
    startEventTime: "09:00",
    game: "",
    maxParticipants: 16,
    prizePool: 0
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
    
    // Clear submit error when user starts typing
    if (submitError) {
      setSubmitError("");
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.name.trim()) {
      newErrors.name = "Tournament name is required";
    }
    
    if (!formData.game.trim()) {
      newErrors.game = "Game is required";
    }
    
    if (!formData.openRegistrationDate) {
      newErrors.openRegistrationDate = "Open registration date is required";
    }
    
    if (!formData.closeRegistrationDate) {
      newErrors.closeRegistrationDate = "Close registration date is required";
    }
    
    if (!formData.startEventDate) {
      newErrors.startEventDate = "Start event date is required";
    }
    
    if (formData.openRegistrationDate && formData.closeRegistrationDate) {
      const openDate = new Date(formData.openRegistrationDate);
      const closeDate = new Date(formData.closeRegistrationDate);
      
      if (openDate >= closeDate) {
        newErrors.closeRegistrationDate = "Close registration date must be after open registration date";
      }
    }
    
    if (formData.closeRegistrationDate && formData.startEventDate) {
      const closeDate = new Date(formData.closeRegistrationDate);
      const startDate = new Date(formData.startEventDate);
      
      if (closeDate >= startDate) {
        newErrors.startEventDate = "Start event date must be after close registration date";
      }
    }
    
    if (formData.maxParticipants < 2) {
      newErrors.maxParticipants = "Minimum participants is 2";
    }
    
    if (formData.maxParticipants > 1000) {
      newErrors.maxParticipants = "Maximum participants is 1000";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setIsSubmitting(true);
    setSubmitError("");
    
    try {
      // Combine date and time for start event
      const startEventDateTime = `${formData.startEventDate}T${formData.startEventTime}`;
      
      // Prepare data for API
      const tournamentData = {
        name: formData.name,
        description: formData.description,
        openRegistrationDate: formData.openRegistrationDate,
        closeRegistrationDate: formData.closeRegistrationDate,
        startEventDate: formData.startEventDate,
        startEventTime: formData.startEventTime,
        game: formData.game,
        maxParticipants: formData.maxParticipants,
        prizePool: formData.prizePool
      };
      
      // Send data to API
      const response = await fetch('/api/tournaments/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(tournamentData),
      });
      
      if (response.ok) {
        const result = await response.json();
        console.log("Tournament created:", result);
        
        setSubmitSuccess(true);
        setFormData({
          name: "",
          description: "",
          openRegistrationDate: "",
          closeRegistrationDate: "",
          startEventDate: "",
          startEventTime: "09:00",
          game: "",
          maxParticipants: 16,
          prizePool: 0
        });
        
        // Reset success message after 3 seconds
        setTimeout(() => {
          setSubmitSuccess(false);
        }, 3000);
        
        // Redirect to tournaments page after successful creation
        setTimeout(() => {
          router.push("/tournaments");
        }, 2000);
      } else {
        const error = await response.json();
        console.error("Error creating tournament:", error);
        setSubmitError(`Failed to create tournament: ${error.message || "Unknown error occurred"}`);
      }
    } catch (error) {
      console.error("Error creating tournament:", error);
      setSubmitError("Failed to create tournament. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="create-tournament-container">
      <div className="create-header">
        <div className="header-content">
          <div className="logo-wrapper">
            <span className="logo-t-top"></span>
            <span className="logo-t-base"></span>
          </div>
          <div className="header-text">
            <h1>Create Tournament</h1>
            <p>Create a new gaming tournament</p>
          </div>
        </div>
      </div>
      
      <div className="create-content">
        {submitSuccess && (
          <div className="success-message">
            Tournament created successfully! Redirecting to tournaments page...
          </div>
        )}
        
        {submitError && (
          <div className="error-message">
            {submitError}
          </div>
        )}
        
        <form onSubmit={handleSubmit} className="create-form">
          <div className="form-section">
            <h2>Tournament Details</h2>
            <div className="form-group">
              <label htmlFor="name">Tournament Name *</label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                className={errors.name ? "error" : ""}
                placeholder="Enter tournament name"
                disabled={isSubmitting}
              />
              {errors.name && <span className="error-message">{errors.name}</span>}
            </div>
            
            <div className="form-group">
              <label htmlFor="game">Game *</label>
              <input
                type="text"
                id="game"
                name="game"
                value={formData.game}
                onChange={handleChange}
                required
                className={errors.game ? "error" : ""}
                placeholder="Enter game name"
                disabled={isSubmitting}
              />
              {errors.game && <span className="error-message">{errors.game}</span>}
            </div>
            
            <div className="form-group">
              <label htmlFor="description">Description</label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={4}
                placeholder="Describe your tournament..."
                disabled={isSubmitting}
              />
            </div>
          </div>
          
          <div className="form-section">
            <h2>Event Schedule</h2>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="openRegistrationDate">Open Registration Date *</label>
                <input
                  type="date"
                  id="openRegistrationDate"
                  name="openRegistrationDate"
                  value={formData.openRegistrationDate}
                  onChange={handleChange}
                  required
                  className={errors.openRegistrationDate ? "error" : ""}
                  disabled={isSubmitting}
                />
                {errors.openRegistrationDate && <span className="error-message">{errors.openRegistrationDate}</span>}
              </div>
              
              <div className="form-group">
                <label htmlFor="closeRegistrationDate">Close Registration Date *</label>
                <input
                  type="date"
                  id="closeRegistrationDate"
                  name="closeRegistrationDate"
                  value={formData.closeRegistrationDate}
                  onChange={handleChange}
                  required
                  className={errors.closeRegistrationDate ? "error" : ""}
                  disabled={isSubmitting}
                />
                {errors.closeRegistrationDate && <span className="error-message">{errors.closeRegistrationDate}</span>}
              </div>
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="startEventDate">Start Event Date *</label>
                <input
                  type="date"
                  id="startEventDate"
                  name="startEventDate"
                  value={formData.startEventDate}
                  onChange={handleChange}
                  required
                  className={errors.startEventDate ? "error" : ""}
                  disabled={isSubmitting}
                />
                {errors.startEventDate && <span className="error-message">{errors.startEventDate}</span>}
              </div>
              
              <div className="form-group">
                <label htmlFor="startEventTime">Start Event Time (WIB) *</label>
                <input
                  type="time"
                  id="startEventTime"
                  name="startEventTime"
                  value={formData.startEventTime}
                  onChange={handleChange}
                  required
                  className={errors.startEventTime ? "error" : ""}
                  disabled={isSubmitting}
                />
              </div>
            </div>
          </div>
          
          <div className="form-section">
            <h2>Tournament Settings</h2>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="maxParticipants">Max Participants *</label>
                <input
                  type="number"
                  id="maxParticipants"
                  name="maxParticipants"
                  value={formData.maxParticipants}
                  onChange={handleChange}
                  min="2"
                  max="1000"
                  required
                  className={errors.maxParticipants ? "error" : ""}
                  disabled={isSubmitting}
                />
                {errors.maxParticipants && <span className="error-message">{errors.maxParticipants}</span>}
              </div>
              
              <div className="form-group">
                <label htmlFor="prizePool">Prize Pool ($)</label>
                <input
                  type="number"
                  id="prizePool"
                  name="prizePool"
                  value={formData.prizePool}
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                  disabled={isSubmitting}
                />
              </div>
            </div>
          </div>
          
          <div className="form-actions">
            <button 
              type="button" 
              className="cancel-button"
              onClick={() => router.push("/tournaments")}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="submit-button"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Creating..." : "Create Tournament"}
            </button>
          </div>
        </form>
      </div>
      
      <style jsx>{`
        .create-tournament-container {
          width: 100%;
          max-width: 800px;
          margin: 0 auto;
          padding: 0 1rem;
        }
        
        .create-header {
          margin-bottom: 30px;
          padding: 20px;
          background-color: #1e293b;
          border-radius: 8px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
          border: 1px solid #334155;
        }
        
        .header-content {
          display: flex;
          align-items: center;
          gap: 20px;
        }
        
        .logo-wrapper {
          position: relative;
          width: 40px;
          height: 40px;
        }
        
        .logo-t-top {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 6px;
          background-color: #f1f5f9; /* White color */
          border-radius: 3px;
        }
        
        .logo-t-base {
          position: absolute;
          top: 0;
          left: 50%;
          transform: translateX(-50%);
          width: 6px;
          height: 40px;
          background-color: #f1f5f9; /* White color */
          border-radius: 3px;
        }
        
        .header-text h1 {
          margin: 0;
          color: #f1f5f9;
        }
        
        .header-text p {
          margin: 5px 0 0;
          color: #94a3b8;
        }
        
        .create-content {
          width: 100%;
        }
        
        .success-message {
          background-color: rgba(16, 185, 129, 0.2);
          color: #10b981;
          padding: 15px;
          border-radius: 8px;
          margin-bottom: 20px;
          border: 1px solid rgba(16, 185, 129, 0.3);
          text-align: center;
        }
        
        .error-message {
          background-color: rgba(239, 68, 68, 0.2);
          color: #ef4444;
          padding: 15px;
          border-radius: 8px;
          margin-bottom: 20px;
          border: 1px solid rgba(239, 68, 68, 0.3);
        }
        
        .create-form {
          background-color: #1e293b;
          border-radius: 8px;
          padding: 30px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
          border: 1px solid #334155;
        }
        
        .form-section {
          margin-bottom: 30px;
        }
        
        .form-section h2 {
          color: #f1f5f9;
          margin-bottom: 20px;
          padding-bottom: 10px;
          border-bottom: 1px solid #334155;
        }
        
        .form-group {
          margin-bottom: 20px;
        }
        
        .form-row {
          display: flex;
          gap: 20px;
        }
        
        .form-row .form-group {
          flex: 1;
        }
        
        label {
          display: block;
          margin-bottom: 8px;
          font-weight: bold;
          color: #f1f5f9;
        }
        
        input,
        textarea {
          width: 100%;
          padding: 12px;
          border-radius: 4px;
          border: 1px solid #334155;
          background-color: #0f172a;
          color: #f1f5f9;
          font-size: 1rem;
          box-sizing: border-box;
        }
        
        input:focus,
        textarea:focus {
          outline: none;
          border-color: #3b82f6;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.3);
        }
        
        input.error,
        textarea.error {
          border-color: #ef4444;
        }
        
        input::placeholder,
        textarea::placeholder {
          color: #64748b;
        }
        
        input:disabled,
        textarea:disabled {
          background-color: #334155;
          cursor: not-allowed;
        }
        
        .error-message {
          color: #ef4444;
          font-size: 0.875rem;
          margin-top: 5px;
          display: block;
        }
        
        .form-actions {
          display: flex;
          gap: 15px;
          margin-top: 30px;
          padding-top: 20px;
          border-top: 1px solid #334155;
        }
        
        .cancel-button {
          flex: 1;
          padding: 12px;
          background-color: #334155;
          color: #f1f5f9;
          border: none;
          border-radius: 4px;
          cursor: pointer;
          font-weight: bold;
          font-size: 1rem;
          transition: background 0.3s ease;
        }
        
        .cancel-button:hover:not(:disabled) {
          background-color: #475569;
        }
        
        .cancel-button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
        
        .submit-button {
          flex: 2;
          padding: 12px;
          background-color: #3b82f6;
          color: white;
          border: none;
          border-radius: 4px;
          cursor: pointer;
          font-weight: bold;
          font-size: 1rem;
          transition: background 0.3s ease;
        }
        
        .submit-button:hover:not(:disabled) {
          background-color: #2563eb;
        }
        
        .submit-button:disabled {
          background-color: #64748b;
          cursor: not-allowed;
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
          .create-tournament-container {
            padding: 0 1.5rem;
          }
          
          .create-form {
            padding: 25px;
          }
          
          .form-row {
            gap: 15px;
          }
        }
        
        /* Mobile styles */
        @media (max-width: 768px) {
          .create-tournament-container {
            padding: 1rem;
          }
          
          .form-row {
            flex-direction: column;
            gap: 0;
          }
          
          .create-form {
            padding: 20px;
          }
          
          .header-content {
            flex-direction: column;
            text-align: center;
          }
          
          .form-actions {
            flex-direction: column;
          }
          
          .cancel-button,
          .submit-button {
            width: 100%;
          }
        }
        
        @media (max-width: 480px) {
          .create-tournament-container {
            padding: 0.8rem;
          }
          
          .create-header {
            padding: 15px;
          }
          
          .create-form {
            padding: 15px;
          }
          
          .header-text h1 {
            font-size: 1.3rem;
          }
          
          .header-text p {
            font-size: 0.9rem;
          }
          
          .form-section h2 {
            font-size: 1.1rem;
            margin-bottom: 15px;
          }
          
          label {
            font-size: 0.9rem;
          }
          
          input,
          textarea {
            padding: 10px;
            font-size: 0.9rem;
          }
          
          .error-message {
            font-size: 0.8rem;
          }
          
          .cancel-button,
          .submit-button {
            padding: 10px;
            font-size: 0.9rem;
          }
        }
      `}</style>
    </div>
  );
}