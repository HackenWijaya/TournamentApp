// pages/auth/verify-request.tsx
import { useState, useEffect } from "react";
import { useRouter } from "next/router";

export default function VerifyRequest() {
  const router = useRouter();
  const [countdown, setCountdown] = useState(5);

  useEffect(() => {
    // Countdown timer
    const timer = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          router.push('/auth/signin');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    // Cleanup timer
    return () => clearInterval(timer);
  }, [router]);

  return (
    <div className="verify-request-container">
      <div className="verify-request-card">
        <div className="check-icon">
          <svg xmlns="http://www.w3.org/2000/svg" className="icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h1 className="verify-title">Check Your Email</h1>
        <p className="verify-message">
          A sign-in link has been sent to your email address. Please click the link to complete your sign-in.
        </p>
        <p className="verify-submessage">
          If you don't see the email, check your spam folder.
        </p>
        
        <div className="verify-actions">
          <button 
            className="resend-button"
            onClick={() => router.push('/auth/signin')}
          >
            Resend Email
          </button>
          <button 
            className="signin-button"
            onClick={() => router.push('/auth/signin')}
          >
            Back to Sign In
          </button>
        </div>
        
        <p className="auto-redirect">
          Automatically redirecting to sign in page in {countdown} seconds...
        </p>
      </div>
      
      <style jsx>{`
        .verify-request-container {
          display: flex;
          justify-content: center;
          align-items: center;
          min-height: 100vh;
          padding: 20px;
          background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
        }
        
        .verify-request-card {
          background-color: #1e293b;
          border-radius: 16px;
          padding: 50px;
          box-shadow: 0 10px 25px rgba(0, 0, 0, 0.5);
          border: 1px solid #334155;
          width: 100%;
          max-width: 500px;
          text-align: center;
        }
        
        .check-icon {
          display: flex;
          justify-content: center;
          margin-bottom: 30px;
        }
        
        .icon {
          width: 70px;
          height: 70px;
          color: #10b981;
          stroke-width: 1.5;
        }
        
        .verify-title {
          color: #f1f5f9;
          margin: 0 0 20px 0;
          font-size: 2.2rem;
          font-weight: 700;
        }
        
        .verify-message {
          color: #94a3b8;
          font-size: 1.2rem;
          margin: 0 0 15px 0;
          line-height: 1.6;
        }
        
        .verify-submessage {
          color: #64748b;
          font-size: 1rem;
          margin: 0 0 30px 0;
          font-style: italic;
        }
        
        .verify-actions {
          display: flex;
          gap: 15px;
          justify-content: center;
          margin-bottom: 30px;
        }
        
        .resend-button, .signin-button {
          padding: 12px 25px;
          border-radius: 8px;
          font-weight: 600;
          font-size: 1rem;
          cursor: pointer;
          transition: all 0.3s ease;
          border: none;
        }
        
        .resend-button {
          background-color: #3b82f6;
          color: white;
          box-shadow: 0 4px 15px rgba(59, 130, 246, 0.3);
        }
        
        .resend-button:hover {
          background-color: #2563eb;
          transform: translateY(-3px);
          box-shadow: 0 6px 20px rgba(59, 130, 246, 0.4);
        }
        
        .signin-button {
          background-color: #64748b;
          color: white;
          box-shadow: 0 4px 15px rgba(100, 116, 139, 0.3);
        }
        
        .signin-button:hover {
          background-color: #475569;
          transform: translateY(-3px);
          box-shadow: 0 6px 20px rgba(100, 116, 139, 0.4);
        }
        
        .auto-redirect {
          color: #94a3b8;
          font-size: 0.9rem;
          margin: 0;
        }
        
        /* Tablet styles */
        @media (max-width: 1024px) {
          .verify-request-card {
            padding: 40px;
          }
          
          .icon {
            width: 60px;
            height: 60px;
          }
          
          .verify-title {
            font-size: 2rem;
          }
          
          .verify-message {
            font-size: 1.1rem;
          }
          
          .verify-actions {
            gap: 12px;
          }
          
          .resend-button, .signin-button {
            padding: 10px 20px;
            font-size: 0.95rem;
          }
        }
        
        /* Mobile styles */
        @media (max-width: 768px) {
          .verify-request-container {
            padding: 15px;
          }
          
          .verify-request-card {
            padding: 35px 25px;
          }
          
          .icon {
            width: 55px;
            height: 55px;
            margin-bottom: 25px;
          }
          
          .verify-title {
            font-size: 1.8rem;
            margin-bottom: 15px;
          }
          
          .verify-message {
            font-size: 1rem;
            margin-bottom: 12px;
          }
          
          .verify-submessage {
            font-size: 0.9rem;
            margin-bottom: 25px;
          }
          
          .verify-actions {
            flex-direction: column;
            gap: 10px;
          }
          
          .resend-button, .signin-button {
            width: 100%;
            padding: 12px;
            font-size: 1rem;
          }
          
          .auto-redirect {
            font-size: 0.85rem;
          }
        }
        
        @media (max-width: 480px) {
          .verify-request-container {
            padding: 10px;
          }
          
          .verify-request-card {
            padding: 30px 20px;
          }
          
          .icon {
            width: 50px;
            height: 50px;
            margin-bottom: 20px;
          }
          
          .verify-title {
            font-size: 1.6rem;
          }
          
          .verify-message {
            font-size: 0.95rem;
          }
          
          .verify-submessage {
            font-size: 0.85rem;
          }
          
          .resend-button, .signin-button {
            padding: 10px;
            font-size: 0.95rem;
          }
          
          .auto-redirect {
            font-size: 0.8rem;
          }
        }
      `}</style>
    </div>
  );
}