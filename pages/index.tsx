"use client";
import { useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/router";
import { signIn } from "next-auth/react";

export default function Home() {
  const { data: session, status } = useSession();
  const router = useRouter();

  // Redirect to dashboard if authenticated
  useEffect(() => {
    if (status === "authenticated" && router.pathname === "/") {
      router.push("/dashboard");
    }
  }, [status, router]);

  // Show loading state while checking session
  if (status === "loading") {
    return (
      <div className="home-container">
        <div className="loading-section">
          <div className="loading-spinner"></div>
          <p>Checking authentication...</p>
        </div>
        
        <style jsx>{`
          .home-container {
            min-height: 100vh;
            background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
            display: flex;
            justify-content: center;
            align-items: center;
            padding: 20px;
          }
          
          .loading-section {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            padding: 50px 20px;
            color: #94a3b8;
            text-align: center;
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
          
          p {
            font-size: 1.2rem;
            margin: 0;
          }
        `}</style>
      </div>
    );
  }

  return (
    <div className="home-container">
      <div className="hero-section">
        <div className="hero-content">
          <h1 className="hero-title">Selamat Datang di Sistem Turnamen</h1>
          <p className="hero-subtitle">Platform terbaik untuk mengelola dan mengikuti turnamen gaming</p>
          
          <div className="auth-section">
            <p className="auth-description">Silakan login untuk mengakses sistem turnamen.</p>
            <button 
              onClick={() => signIn("google")} 
              className="auth-button signin"
            >
              <span className="google-icon">G</span>
              Sign in with Google
            </button>
          </div>
        </div>
      </div>
      
      <div className="features-section">
        <div className="feature-card">
          <h3>🏆 Turnamen Gaming</h3>
          <p>Ikuti berbagai turnamen gaming terpopuler seperti FIFA, Valorant, PUBG, dan lainnya.</p>
        </div>
        <div className="feature-card">
          <h3>📊 Statistik Lengkap</h3>
          <p>Lacak perkembangan dan prestasi Anda dalam setiap turnamen yang diikuti.</p>
        </div>
        <div className="feature-card">
          <h3>👥 Komunitas Aktif</h3>
          <p>Bergabung dengan komunitas gamer dan temukan lawan yang sepadan.</p>
        </div>
      </div>
      
      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');
        
        html {
          box-sizing: border-box;
        }

        *,
        *:before,
        *:after {
          box-sizing: inherit;
        }

        body {
          margin: 0;
          padding: 0;
          font-size: 16px;
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto,
            Helvetica, Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji",
            "Segoe UI Symbol";
          background-color: #0f172a; /* Dark blue background */
          color: #f1f5f9; /* Light gray font */
        }

        input,
        textarea {
          font-size: 16px;
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto,
            Helvetica, Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji",
            "Segoe UI Symbol";
        }

        button {
          cursor: pointer;
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto,
            Helvetica, Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji",
            "Segoe UI Symbol";
        }
      `}</style>
      
      <style jsx>{`
        .home-container {
          min-height: 100vh;
          background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
          color: #f1f5f9;
          padding: 2rem;
        }
        
        .loading-section {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 70vh;
          padding: 2rem 0;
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
        
        .hero-section {
          display: flex;
          justify-content: center;
          align-items: center;
          min-height: 70vh;
          padding: 2rem 0;
        }
        
        .hero-content {
          max-width: 800px;
          text-align: center;
          padding: 2rem;
          background-color: rgba(30, 41, 59, 0.7);
          border-radius: 12px;
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
          border: 1px solid rgba(51, 65, 85, 0.5);
        }
        
        .hero-title {
          font-size: 2.5rem;
          margin-bottom: 1rem;
          background: linear-gradient(90deg, #3b82f6, #60a5fa);
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        
        .hero-subtitle {
          font-size: 1.2rem;
          color: #94a3b8;
          margin-bottom: 2rem;
        }
        
        .auth-section {
          margin-top: 2rem;
        }
        
        .auth-description {
          color: #94a3b8;
          margin-bottom: 1.5rem;
        }
        
        .auth-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 0.8rem 1.5rem;
          border: none;
          border-radius: 24px;
          font-weight: 600;
          font-size: 1rem;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 0 4px 15px rgba(59, 130, 246, 0.3);
        }
        
        .auth-button.signin {
          background: linear-gradient(90deg, #3b82f6, #2563eb);
          color: white;
        }
        
        .auth-button.signin:hover {
          transform: translateY(-3px);
          box-shadow: 0 6px 20px rgba(59, 130, 246, 0.4);
        }
        
        .google-icon {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 24px;
          height: 24px;
          background-color: white;
          color: #3b82f6;
          border-radius: 50%;
          margin-right: 10px;
          font-weight: bold;
          font-size: 0.8rem;
        }
        
        .features-section {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 2rem;
          max-width: 1200px;
          margin: 0 auto;
          padding: 2rem 0;
        }
        
        .feature-card {
          background-color: rgba(30, 41, 59, 0.7);
          padding: 1.5rem;
          border-radius: 8px;
          text-align: center;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
          border: 1px solid rgba(51, 65, 85, 0.5);
          transition: transform 0.3s ease;
        }
        
        .feature-card:hover {
          transform: translateY(-5px);
        }
        
        .feature-card h3 {
          margin-top: 0;
          color: #3b82f6;
        }
        
        .feature-card p {
          color: #94a3b8;
        }
        
        /* Tablet styles */
        @media (max-width: 1024px) {
          .home-container {
            padding: 1.5rem;
          }
          
          .hero-title {
            font-size: 2.2rem;
          }
          
          .hero-content {
            padding: 1.8rem;
          }
          
          .features-section {
            gap: 1.8rem;
          }
        }
        
        /* Mobile styles */
        @media (max-width: 768px) {
          .home-container {
            padding: 1rem;
          }
          
          .hero-title {
            font-size: 2rem;
          }
          
          .hero-subtitle {
            font-size: 1rem;
          }
          
          .hero-content {
            padding: 1.5rem;
          }
          
          .features-section {
            grid-template-columns: 1fr;
            gap: 1.5rem;
          }
          
          .auth-button {
            padding: 0.7rem 1.2rem;
            font-size: 0.9rem;
          }
        }
        
        @media (max-width: 480px) {
          .home-container {
            padding: 0.8rem;
          }
          
          .hero-title {
            font-size: 1.8rem;
          }
          
          .hero-subtitle {
            font-size: 0.9rem;
          }
          
          .hero-content {
            padding: 1.2rem;
          }
          
          .features-section {
            gap: 1.2rem;
          }
          
          .auth-button {
            padding: 0.6rem 1rem;
            font-size: 0.85rem;
          }
          
          .google-icon {
            width: 20px;
            height: 20px;
            font-size: 0.7rem;
          }
        }
      `}</style>
    </div>
  );
}
