// pages/auth/signout.tsx
import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { signOut, useSession } from "next-auth/react";

export default function SignOut() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState<string | null>(null);

  useEffect(() => {
    const performSignOut = async () => {
      if (!isSigningOut && status !== "loading") {
        setIsSigningOut(true);
        setSignOutError(null);
        
        try {
          // Perform sign out with proper redirect
          await signOut({ 
            callbackUrl: '/',
            redirect: false // We'll handle redirect manually
          });
          
          // Manual redirect after successful signout
          router.push('/');
        } catch (error) {
          console.error("Sign out error:", error);
          setSignOutError("Failed to sign out. Redirecting to home...");
          
          // Even if there's an error, still redirect to home
          setTimeout(() => {
            router.push('/');
          }, 2000);
        }
      }
    };

    // Only proceed if we're not already redirecting and have session data
    if (status !== "loading" && !isSigningOut) {
      performSignOut();
    }
  }, [isSigningOut, status, router]);

  return (
    <div className="signout-container">
      <div className="signout-card">
        <div className="loading-spinner"></div>
        <h1 className="signout-title">Signing Out</h1>
        <p className="signout-message">
          {signOutError ? signOutError : "Please wait while we securely sign you out..."}
        </p>
        
        {signOutError && (
          <button 
            onClick={() => router.push('/')}
            className="home-button"
          >
            Go to Home
          </button>
        )}
      </div>
      
      <style jsx>{`
        .signout-container {
          display: flex;
          justify-content: center;
          align-items: center;
          min-height: 100vh;
          padding: 20px;
          background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
        }
        
        .signout-card {
          background-color: #1e293b;
          border-radius: 16px;
          padding: 50px 30px;
          box-shadow: 0 10px 25px rgba(0, 0, 0, 0.5);
          border: 1px solid #334155;
          width: 100%;
          max-width: 400px;
          text-align: center;
        }
        
        .loading-spinner {
          width: 60px;
          height: 60px;
          border: 6px solid rgba(59, 130, 246, 0.3);
          border-top: 6px solid #3b82f6;
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin: 0 auto 30px;
        }
        
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        
        .signout-title {
          color: #f1f5f9;
          margin: 0 0 15px 0;
          font-size: 2rem;
          font-weight: 700;
        }
        
        .signout-message {
          color: #94a3b8;
          font-size: 1.2rem;
          margin: 0 0 25px 0;
          line-height: 1.5;
        }
        
        .home-button {
          padding: 12px 25px;
          background-color: #3b82f6;
          color: white;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          font-weight: 600;
          font-size: 1rem;
          transition: background 0.3s ease;
          box-shadow: 0 4px 15px rgba(59, 130, 246, 0.3);
        }
        
        .home-button:hover {
          background-color: #2563eb;
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(59, 130, 246, 0.4);
        }
        
        /* Tablet styles */
        @media (max-width: 1024px) {
          .signout-card {
            padding: 40px 25px;
          }
          
          .loading-spinner {
            width: 50px;
            height: 50px;
            border-width: 5px;
          }
          
          .signout-title {
            font-size: 1.8rem;
          }
          
          .signout-message {
            font-size: 1.1rem;
          }
        }
        
        /* Mobile styles */
        @media (max-width: 768px) {
          .signout-container {
            padding: 15px;
          }
          
          .signout-card {
            padding: 35px 20px;
          }
          
          .loading-spinner {
            width: 45px;
            height: 45px;
            border-width: 4px;
            margin-bottom: 25px;
          }
          
          .signout-title {
            font-size: 1.6rem;
            margin-bottom: 12px;
          }
          
          .signout-message {
            font-size: 1rem;
            margin-bottom: 20px;
          }
          
          .home-button {
            padding: 10px 20px;
            font-size: 0.95rem;
          }
        }
        
        @media (max-width: 480px) {
          .signout-container {
            padding: 10px;
          }
          
          .signout-card {
            padding: 30px 15px;
          }
          
          .loading-spinner {
            width: 40px;
            height: 40px;
            border-width: 3px;
            margin-bottom: 20px;
          }
          
          .signout-title {
            font-size: 1.4rem;
          }
          
          .signout-message {
            font-size: 0.95rem;
          }
          
          .home-button {
            padding: 8px 16px;
            font-size: 0.9rem;
          }
        }
      `}</style>
    </div>
  );
}