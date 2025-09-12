// pages/apply-organizer.tsx
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/router";

export default function ApplyOrganizer() {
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
    fullName: "",
    email: "",
    experience: "",
    reason: ""
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear error when user starts typing
    if (submitError) {
      setSubmitError("");
    }
  };

  const validateForm = () => {
    if (!formData.fullName.trim()) {
      setSubmitError("Full name is required");
      return false;
    }
    
    if (!formData.email.trim()) {
      setSubmitError("Email is required");
      return false;
    }
    
    if (!formData.experience.trim()) {
      setSubmitError("Gaming experience is required");
      return false;
    }
    
    if (!formData.reason.trim()) {
      setSubmitError("Reason for applying is required");
      return false;
    }
    
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setIsSubmitting(true);
    setSubmitError("");
    
    try {
      // In a real app, you would send this data to your backend
      console.log("Form submitted:", formData);
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setSubmitSuccess(true);
      setFormData({
        fullName: "",
        email: "",
        experience: "",
        reason: ""
      });
      
      // Reset success message after 3 seconds
      setTimeout(() => {
        setSubmitSuccess(false);
      }, 3000);
    } catch (error) {
      console.error("Error submitting form:", error);
      setSubmitError("Failed to submit application. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="apply-organizer-container">
      <div className="apply-header">
        <h1>Apply Organizer</h1>
        <p>Kirim permintaan jadi organizer.</p>
      </div>
      
      <div className="apply-content">
        {submitSuccess && (
          <div className="success-message">
            Application submitted successfully! We'll review your application and get back to you soon.
          </div>
        )}
        
        {submitError && (
          <div className="error-message">
            {submitError}
          </div>
        )}
        
        <form onSubmit={handleSubmit} className="apply-form">
          <div className="form-group">
            <label htmlFor="fullName">Full Name</label>
            <input
              type="text"
              id="fullName"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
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
              value={formData.email}
              onChange={handleChange}
              required
              disabled={isSubmitting}
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="experience">Gaming Experience</label>
            <textarea
              id="experience"
              name="experience"
              value={formData.experience}
              onChange={handleChange}
              rows={4}
              required
              disabled={isSubmitting}
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="reason">Why do you want to be an organizer?</label>
            <textarea
              id="reason"
              name="reason"
              value={formData.reason}
              onChange={handleChange}
              rows={4}
              required
              disabled={isSubmitting}
            />
          </div>
          
          <div className="form-actions">
            <button 
              type="button" 
              className="cancel-button"
              onClick={() => router.push("/dashboard")}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="submit-button"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Submitting..." : "Submit Application"}
            </button>
          </div>
        </form>
      </div>
      
      <style jsx>{`
        .apply-organizer-container {
          width: 100%;
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 1rem;
        }
        
        .apply-header {
          margin-bottom: 30px;
        }
        
        .apply-header h1 {
          color: #f1f5f9;
          margin-bottom: 10px;
        }
        
        .apply-header p {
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
        
        .success-message {
          background-color: rgba(16, 185, 129, 0.2);
          color: #10b981;
          padding: 15px;
          border-radius: 8px;
          margin-bottom: 20px;
          border: 1px solid rgba(16, 185, 129, 0.3);
        }
        
        .error-message {
          background-color: rgba(239, 68, 68, 0.2);
          color: #ef4444;
          padding: 15px;
          border-radius: 8px;
          margin-bottom: 20px;
          border: 1px solid rgba(239, 68, 68, 0.3);
        }
        
        .apply-content {
          max-width: 600px;
          margin: 0 auto;
        }
        
        .apply-form {
          background-color: #1e293b;
          border-radius: 8px;
          padding: 30px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
          border: 1px solid #334155;
        }
        
        .form-group {
          margin-bottom: 20px;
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
        
        input:disabled,
        textarea:disabled {
          background-color: #334155;
          cursor: not-allowed;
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
        
        /* Tablet styles */
        @media (max-width: 1024px) {
          .apply-organizer-container {
            padding: 0 1.5rem;
          }
          
          .apply-form {
            padding: 25px;
          }
        }
        
        /* Mobile styles */
        @media (max-width: 768px) {
          .apply-organizer-container {
            padding: 1rem;
          }
          
          .apply-form {
            padding: 20px;
          }
          
          .apply-header h1 {
            font-size: 1.5rem;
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
          .apply-organizer-container {
            padding: 0.8rem;
          }
          
          .apply-form {
            padding: 15px;
          }
          
          .apply-header h1 {
            font-size: 1.3rem;
          }
          
          .apply-header p {
            font-size: 0.9rem;
          }
          
          label {
            font-size: 0.9rem;
          }
          
          input,
          textarea {
            padding: 10px;
            font-size: 0.9rem;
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