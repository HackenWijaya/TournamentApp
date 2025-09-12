// pages/api/auth/signout.tsx
import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { signOut } from "next-auth/react";

export default function SignOut() {
  const router = useRouter();
  const [isSigningOut, setIsSigningOut] = useState(false);

  useEffect(() => {
    const performSignOut = async () => {
      if (!isSigningOut) {
        setIsSigningOut(true);
        try {
          // Perform sign out with proper redirect
          await signOut({ 
            callbackUrl: '/', 
            redirect: true 
          });
        } catch (error) {
          console.error("Sign out error:", error);
          // If there's an error, redirect to home anyway
          router.push('/');
        }
      }
    };

    performSignOut();
  }, [isSigningOut, router]);

  return (
    <div className="signout-container">
      <div className="signout-card">
        <div className="loading-spinner"></div>
        <h1 className="signout-title">Signing Out</h1>
        <p className="signout-message">Please wait while we securely sign you out...</p>
      </div>
      
      <style jsx>{`
        .signout-container {
          display: flex;
          justify-content: center;
          align-items: center;
          min-height: 100vh;
          padding: 20px;
          background-color: #0f172a;
        }
        
        .signout-card {
          background-color: #1e293b;
          border-radius: 12px;
          padding: 40px;
          box-shadow: 0 10px 25px rgba(0, 0, 0, 0.5);
          border: 1px solid #334155;
          width: 100%;
          max-width: 400px;
          text-align: center;
        }
        
        .loading-spinner {
          width: 50px;
          height: 50px;
          border: 5px solid rgba(59, 130, 246, 0.3);
          border-top: 5px solid #3b82f6;
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin: 0 auto 20px;
        }
        
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        
        .signout-title {
          color: #f1f5f9;
          margin-bottom: 15px;
          font-size: 1.5rem;
        }
        
        .signout-message {
          color: #94a3b8;
          font-size: 1rem;
          margin: 0;
        }
        
        @media (max-width: 768px) {
          .signout-card {
            padding: 30px 20px;
          }
          
          .signout-title {
            font-size: 1.3rem;
          }
        }
      `}</style>
    </div>
  );
}