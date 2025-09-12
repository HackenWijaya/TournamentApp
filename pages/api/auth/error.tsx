// pages/api/auth/error.tsx
import { useState, useEffect } from "react";
import { useRouter } from "next/router";

export default function AuthError() {
  const router = useRouter();
  const { error, error_description } = router.query;

  return (
    <div className="auth-error-container">
      <div className="auth-error-card">
        <h1 className="error-title">Authentication Error</h1>
        
        {error && (
          <div className="error-details">
            <h2>Error: {error}</h2>
            {error_description && (
              <p className="error-description">{error_description}</p>
            )}
          </div>
        )}
        
        <p className="error-message">
          There was an error during the authentication process. Please try again.
        </p>
        
        <div className="error-actions">
          <button 
            className="retry-button"
            onClick={() => router.push('/api/auth/signin')}
          >
            Try Again
          </button>
          <button 
            className="home-button"
            onClick={() => router.push('/')}
          >
            Go to Home
          </button>
        </div>
      </div>
      
      <style jsx>{`
        .auth-error-container {
          display: flex;
          justify-content: center;
          align-items: center;
          min-height: 100vh;
          padding: 20px;
          background-color: #0f172a;
        }
        
        .auth-error-card {
          background-color: #1e293b;
          border-radius: 12px;
          padding: 40px;
          box-shadow: 0 10px 25px rgba(0, 0, 0, 0.5);
          border: 1px solid #334155;
          width: 100%;
          max-width: 500px;
          text-align: center;
        }
        
        .error-title {
          color: #ef4444;
          margin-bottom: 30px;
          font-size: 2rem;
        }
        
        .error-details {
          background-color: rgba(239, 68, 68, 0.1);
          border: 1px solid rgba(239, 68, 68, 0.3);
          border-radius: 8px;
          padding: 20px;
          margin-bottom: 20px;
        }
        
        .error-details h2 {
          color: #ef4444;
          margin-top: 0;
        }
        
        .error-description {
          color: #94a3b8;
          font-size: 0.9rem;
        }
        
        .error-message {
          color: #94a3b8;
          font-size: 1.1rem;
          margin-bottom: 30px;
        }
        
        .error-actions {
          display: flex;
          gap: 15px;
          justify-content: center;
        }
        
        .retry-button, .home-button {
          padding: 12px 24px;
          border-radius: 8px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          border: none;
        }
        
        .retry-button {
          background-color: #3b82f6;
          color: white;
        }
        
        .retry-button:hover {
          background-color: #2563eb;
          transform: translateY(-2px);
        }
        
        .home-button {
          background-color: #64748b;
          color: white;
        }
        
        .home-button:hover {
          background-color: #475569;
          transform: translateY(-2px);
        }
        
        @media (max-width: 768px) {
          .auth-error-card {
            padding: 30px 20px;
          }
          
          .error-title {
            font-size: 1.5rem;
          }
          
          .error-actions {
            flex-direction: column;
          }
        }
      `}</style>
    </div>
  );
}