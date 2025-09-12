// pages/auth/signin.tsx
import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { useSession, signIn } from "next-auth/react";

export default function SignIn() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Redirect to dashboard if already authenticated
  useEffect(() => {
    if (status === "authenticated") {
      // Check if there's a callback URL in query params
      const callbackUrl = typeof router.query.callbackUrl === 'string' 
        ? router.query.callbackUrl 
        : '/dashboard';
      
      router.push(callbackUrl);
    }
  }, [status, router]);

  // Handle Google sign in
  const handleGoogleSignIn = async () => {
    if (isLoading) return;
    
    setIsLoading(true);
    setError(null);
    
    try {
      // Get callback URL from query params or use default
      const callbackUrl = typeof router.query.callbackUrl === 'string' 
        ? router.query.callbackUrl 
        : '/dashboard';
      
      const result = await signIn("google", {
        callbackUrl: callbackUrl,
        redirect: true
      });
      
      if (result?.error) {
        setError(result.error);
      }
    } catch (error) {
      console.error("Sign in error:", error);
      setError("Failed to sign in. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  // Show loading state while checking session
  if (status === "loading") {
    return (
      <div className="signin-container">
        <div className="loading-section">
          <div className="loading-spinner"></div>
          <p>Checking authentication...</p>
        </div>
      </div>
    );
  }

  // If already authenticated, don't show anything (redirecting)
  if (session) {
    return null;
  }

  return (
    <div className="signin-container">
      <div className="signin-card">
        <div className="logo-section">
          <div className="logo-wrapper">
            <span className="logo-t-top"></span>
            <span className="logo-t-base"></span>
          </div>
          <h1 className="logo-text">Turnamen</h1>
        </div>
        
        <div className="signin-content">
          <h2 className="signin-title">Welcome Back</h2>
          <p className="signin-subtitle">Sign in to access your tournament dashboard</p>
          
          {error && (
            <div className="error-message">
              {error}
            </div>
          )}
          
          <button 
            onClick={handleGoogleSignIn}
            disabled={isLoading}
            className="google-signin-button"
          >
            <span className="google-icon">G</span>
            {isLoading ? "Signing in..." : "Sign in with Google"}
          </button>
          
          <div className="signin-footer">
            <p>Don't have an account? Simply sign in with Google to create one.</p>
          </div>
        </div>
      </div>
      
      <style jsx>{`
        .signin-container {
          display: flex;
          justify-content: center;
          align-items: center;
          min-height: 100vh;
          padding: 20px;
          background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
        }
        
        .loading-section {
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
        
        .signin-card {
          background-color: #1e293b;
          border-radius: 16px;
          padding: 40px;
          box-shadow: 0 10px 25px rgba(0, 0, 0, 0.5);
          border: 1px solid #334155;
          width: 100%;
          max-width: 450px;
          text-align: center;
        }
        
        .logo-section {
          margin-bottom: 30px;
        }
        
        .logo-wrapper {
          position: relative;
          width: 60px;
          height: 60px;
          margin: 0 auto 15px;
        }
        
        .logo-t-top {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 8px;
          background-color: #f1f5f9;
          border-radius: 4px;
        }
        
        .logo-t-base {
          position: absolute;
          top: 0;
          left: 50%;
          transform: translateX(-50%);
          width: 8px;
          height: 60px;
          background-color: #f1f5f9;
          border-radius: 4px;
        }
        
        .logo-text {
          color: #f1f5f9;
          font-size: 2rem;
          font-weight: 800;
          margin: 0;
        }
        
        .signin-content {
          margin-bottom: 20px;
        }
        
        .signin-title {
          color: #f1f5f9;
          font-size: 1.8rem;
          margin: 0 0 10px 0;
          font-weight: 700;
        }
        
        .signin-subtitle {
          color: #94a3b8;
          font-size: 1.1rem;
          margin: 0 0 30px 0;
          line-height: 1.5;
        }
        
        .error-message {
          background-color: rgba(239, 68, 68, 0.2);
          color: #ef4444;
          padding: 15px;
          border-radius: 8px;
          margin-bottom: 20px;
          border: 1px solid rgba(239, 68, 68, 0.3);
        }
        
        .google-signin-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 100%;
          padding: 15px;
          background-color: #4285f4;
          color: white;
          border: none;
          border-radius: 8px;
          font-weight: 600;
          font-size: 1.1rem;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 0 4px 15px rgba(66, 133, 244, 0.3);
        }
        
        .google-signin-button:hover:not(:disabled) {
          background-color: #3367d6;
          transform: translateY(-3px);
          box-shadow: 0 6px 20px rgba(66, 133, 244, 0.4);
        }
        
        .google-signin-button:disabled {
          background-color: #64748b;
          cursor: not-allowed;
          transform: none;
          box-shadow: none;
        }
        
        .google-icon {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 30px;
          height: 30px;
          background-color: white;
          color: #4285f4;
          border-radius: 50%;
          margin-right: 15px;
          font-weight: bold;
          font-size: 0.9rem;
        }
        
        .signin-footer {
          margin-top: 30px;
          padding-top: 20px;
          border-top: 1px solid #334155;
        }
        
        .signin-footer p {
          color: #94a3b8;
          font-size: 0.95rem;
          margin: 0;
          line-height: 1.5;
        }
        
        /* Tablet styles */
        @media (max-width: 1024px) {
          .signin-card {
            padding: 35px;
          }
          
          .logo-wrapper {
            width: 55px;
            height: 55px;
          }
          
          .logo-t-top {
            height: 7px;
          }
          
          .logo-t-base {
            width: 7px;
            height: 55px;
          }
          
          .logo-text {
            font-size: 1.8rem;
          }
          
          .signin-title {
            font-size: 1.6rem;
          }
          
          .signin-subtitle {
            font-size: 1rem;
          }
        }
        
        /* Mobile styles */
        @media (max-width: 768px) {
          .signin-container {
            padding: 15px;
          }
          
          .signin-card {
            padding: 30px;
          }
          
          .logo-wrapper {
            width: 50px;
            height: 50px;
          }
          
          .logo-t-top {
            height: 6px;
          }
          
          .logo-t-base {
            width: 6px;
            height: 50px;
          }
          
          .logo-text {
            font-size: 1.6rem;
          }
          
          .signin-title {
            font-size: 1.4rem;
          }
          
          .signin-subtitle {
            font-size: 0.95rem;
          }
          
          .google-signin-button {
            padding: 12px;
            font-size: 1rem;
          }
          
          .google-icon {
            width: 25px;
            height: 25px;
            font-size: 0.8rem;
            margin-right: 12px;
          }
          
          .signin-footer p {
            font-size: 0.9rem;
          }
        }
        
        @media (max-width: 480px) {
          .signin-container {
            padding: 10px;
          }
          
          .signin-card {
            padding: 25px;
          }
          
          .logo-wrapper {
            width: 45px;
            height: 45px;
          }
          
          .logo-t-top {
            height: 5px;
          }
          
          .logo-t-base {
            width: 5px;
            height: 45px;
          }
          
          .logo-text {
            font-size: 1.4rem;
          }
          
          .signin-title {
            font-size: 1.2rem;
          }
          
          .signin-subtitle {
            font-size: 0.9rem;
            margin-bottom: 20px;
          }
          
          .google-signin-button {
            padding: 10px;
            font-size: 0.95rem;
          }
          
          .google-icon {
            width: 22px;
            height: 22px;
            font-size: 0.75rem;
            margin-right: 10px;
          }
          
          .signin-footer {
            margin-top: 20px;
            padding-top: 15px;
          }
          
          .signin-footer p {
            font-size: 0.85rem;
          }
        }
      `}</style>
    </div>
  );
}