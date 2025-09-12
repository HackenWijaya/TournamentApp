// pages/auth/error.tsx
import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { useSession } from "next-auth/react";

export default function AuthError() {
  const router = useRouter();
  const { error } = router.query;
  const { data: session, status } = useSession();
  const [errorMessage, setErrorMessage] = useState("An unexpected error occurred during authentication.");

  useEffect(() => {
    // Set specific error message based on error type
    switch (error) {
      case "Configuration":
        setErrorMessage("There is a problem with the server configuration. Please contact support.");
        break;
      case "AccessDenied":
        setErrorMessage("Access denied. You do not have permission to sign in.");
        break;
      case "Verification":
        setErrorMessage("The sign-in link is no longer valid. It may have been used already or it may have expired.");
        break;
      default:
        setErrorMessage("An unexpected error occurred during authentication. Please try again.");
        break;
    }
  }, [error]);

  // If user is authenticated, redirect to dashboard
  useEffect(() => {
    if (status === "authenticated") {
      router.push("/dashboard");
    }
  }, [status, router]);

  return (
    <div className="auth-error-container">
      <div className="auth-error-card">
        <div className="error-icon">
          <svg xmlns="http://www.w3.org/2000/svg" className="icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <h1 className="error-title">Authentication Error</h1>
        <p className="error-message">{errorMessage}</p>
        
        <div className="error-actions">
          <button 
            className="retry-button"
            onClick={() => router.push('/auth/signin')}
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
          background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
        }
        
        .auth-error-card {
          background-color: #1e293b;
          border-radius: 16px;
          padding: 50px;
          box-shadow: 0 10px 25px rgba(0, 0, 0, 0.5);
          border: 1px solid #334155;
          width: 100%;
          max-width: 500px;
          text-align: center;
        }
        
        .error-icon {
          display: flex;
          justify-content: center;
          margin-bottom: 30px;
        }
        
        .icon {
          width: 60px;
          height: 60px;
          color: #ef4444;
        }
        
        .error-title {
          color: #ef4444;
          margin: 0 0 20px 0;
          font-size: 2rem;
          font-weight: 700;
        }
        
        .error-message {
          color: #94a3b8;
          font-size: 1.2rem;
          margin: 0 0 40px 0;
          line-height: 1.6;
        }
        
        .error-actions {
          display: flex;
          gap: 15px;
          justify-content: center;
        }
        
        .retry-button, .home-button {
          padding: 12px 25px;
          border-radius: 8px;
          font-weight: 600;
          font-size: 1rem;
          cursor: pointer;
          transition: all 0.3s ease;
          border: none;
        }
        
        .retry-button {
          background-color: #3b82f6;
          color: white;
          box-shadow: 0 4px 15px rgba(59, 130, 246, 0.3);
        }
        
        .retry-button:hover {
          background-color: #2563eb;
          transform: translateY(-3px);
          box-shadow: 0 6px 20px rgba(59, 130, 246, 0.4);
        }
        
        .home-button {
          background-color: #64748b;
          color: white;
          box-shadow: 0 4px 15px rgba(100, 116, 139, 0.3);
        }
        
        .home-button:hover {
          background-color: #475569;
          transform: translateY(-3px);
          box-shadow: 0 6px 20px rgba(100, 116, 139, 0.4);
        }
        
        /* Tablet styles */
        @media (max-width: 1024px) {
          .auth-error-card {
            padding: 40px;
          }
          
          .icon {
            width: 50px;
            height: 50px;
          }
          
          .error-title {
            font-size: 1.8rem;
          }
          
          .error-message {
            font-size: 1.1rem;
          }
          
          .error-actions {
            gap: 12px;
          }
          
          .retry-button, .home-button {
            padding: 10px 20px;
            font-size: 0.95rem;
          }
        }
        
        /* Mobile styles */
        @media (max-width: 768px) {
          .auth-error-container {
            padding: 15px;
          }
          
          .auth-error-card {
            padding: 35px 25px;
          }
          
          .icon {
            width: 45px;
            height: 45px;
            margin-bottom: 25px;
          }
          
          .error-title {
            font-size: 1.6rem;
            margin-bottom: 15px;
          }
          
          .error-message {
            font-size: 1rem;
            margin-bottom: 30px;
          }
          
          .error-actions {
            flex-direction: column;
            gap: 10px;
          }
          
          .retry-button, .home-button {
            width: 100%;
            padding: 12px;
            font-size: 1rem;
          }
        }
        
        @media (max-width: 480px) {
          .auth-error-container {
            padding: 10px;
          }
          
          .auth-error-card {
            padding: 30px 20px;
          }
          
          .icon {
            width: 40px;
            height: 40px;
            margin-bottom: 20px;
          }
          
          .error-title {
            font-size: 1.4rem;
          }
          
          .error-message {
            font-size: 0.95rem;
          }
          
          .retry-button, .home-button {
            padding: 10px;
            font-size: 0.95rem;
          }
        }
      `}</style>
    </div>
  );
}