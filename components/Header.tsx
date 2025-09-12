import React from "react";
import { useRouter } from "next/router";
import { useSession } from "next-auth/react";
import { signOut } from "next-auth/react";

const Header: React.FC = () => {
  const router = useRouter();
  const { data: session } = useSession();
  const isActive: (pathname: string) => boolean = (pathname) =>
    router.pathname === pathname;

  // Gunakan role dari session jika tersedia
  const userRole = session?.user?.role || "PLAYER";

  // Gunakan IGN jika tersedia, jika tidak gunakan nama dari Google
  const displayName = session?.user?.ign || session?.user?.name || session?.user?.email;

  const handleNavigation = (path: string) => {
    router.push(path);
  };

  const handleSignOut = async () => {
    try {
      // Use the proper signOut function with redirect
      await signOut({ 
        callbackUrl: '/auth/signin',
        redirect: true
      });
    } catch (error) {
      console.error("Sign out error:", error);
      // Fallback: redirect to signin page
      router.push('/auth/signin');
    }
  };

  return (
    <header className="header">
      <div className="header-container">
        <div className="header-left">
          <button 
            onClick={() => handleNavigation("/")} 
            className={`logo ${isActive("/") ? "active" : ""}`}
          >
            <span className="logo-icon"></span>
          </button>
        </div>

        <div className="header-right">
          {session ? (
            <div className="user-menu">
              <div className="user-info">
                <span className="user-name">{displayName}</span>
                {userRole === "ADMIN" && (
                  <span className="user-role">Admin</span>
                )}
              </div>
              <button onClick={handleSignOut} className="auth-button">
                Sign out
              </button>
            </div>
          ) : (
            <button onClick={() => router.push("/auth/signin")} className="auth-button">
              Sign in
            </button>
          )}
        </div>
      </div>

      <style jsx>{`
        .header {
          background-color: #1e293b; /* Dark surface */
          padding: 0.8rem 2rem;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.5);
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          border-bottom: 1px solid #334155;
          height: 70px;
          display: flex;
          align-items: center;
          z-index: 101;
        }

        .header-container {
          display: flex;
          justify-content: space-between;
          align-items: center;
          max-width: 1400px;
          width: 100%;
          margin: 0 auto;
        }

        .header-left {
          flex: 0 0 auto;
        }

        .logo {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          background: none;
          border: none;
          color: #f1f5f9; /* Light font */
          cursor: pointer;
          padding: 0.5rem;
          border-radius: 8px;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          justify-content: center;
        }

        .logo:hover {
          background: rgba(255, 255, 255, 0.1);
          transform: translateY(-2px);
        }

        .logo.active {
          background: rgba(59, 130, 246, 0.2); /* Accent color with opacity */
        }

        .logo-icon {
          font-size: 1.8rem;
        }

        .logo-text {
          font-size: 1.7rem;
          font-weight: 800;
          color: #f1f5f9; /* Light font */
        }

        .header-nav {
          display: flex;
          gap: 1.5rem;
        }

        .header-nav button {
          background: none;
          border: none;
          color: #94a3b8; /* Muted font */
          font-size: 1.1rem;
          font-weight: 500;
          padding: 0.6rem 1.2rem;
          border-radius: 8px;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          cursor: pointer;
          position: relative;
        }

        .header-nav button::after {
          content: "";
          position: absolute;
          bottom: 0;
          left: 50%;
          transform: translateX(-50%);
          width: 0;
          height: 3px;
          background-color: #3b82f6; /* Accent color */
          border-radius: 2px;
          transition: width 0.3s ease;
        }

        .header-nav button:hover {
          color: #f1f5f9; /* Light font */
          background: rgba(255, 255, 255, 0.1);
        }

        .header-nav button:hover::after {
          width: 70%;
        }

        .header-nav button.active {
          color: #f1f5f9; /* Light font */
          background: rgba(59, 130, 246, 0.2); /* Accent color with opacity */
        }

        .header-nav button.active::after {
          width: 70%;
        }

        .header-right {
          flex: 0 0 auto;
        }

        .user-menu {
          display: flex;
          align-items: center;
          gap: 1.2rem;
        }

        .user-info {
          background: rgba(255, 255, 255, 0.1);
          padding: 0.5rem 1rem;
          border-radius: 20px;
          display: flex;
          flex-direction: column;
          align-items: flex-end;
        }

        .user-name {
          color: #e2e8f0; /* Light font */
          font-weight: 500;
        }

        .user-role {
          color: #94a3b8;
          font-size: 0.8rem;
        }

        .auth-button {
          background-color: #3b82f6; /* Accent color */
          color: white;
          border: none;
          padding: 0.7rem 1.5rem;
          border-radius: 20px;
          font-weight: 600;
          font-size: 1rem;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          cursor: pointer;
          box-shadow: 0 4px 15px rgba(59, 130, 246, 0.3);
        }

        .auth-button:hover {
          background-color: #2563eb; /* Darker accent */
          transform: translateY(-3px);
          box-shadow: 0 6px 20px rgba(59, 130, 246, 0.4);
        }

        .auth-button:active {
          transform: translateY(-1px);
        }

        /* Tablet styles */
        @media (max-width: 1024px) {
          .header {
            padding: 0.8rem 1.5rem;
          }
          
          .user-name {
            max-width: 120px;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
          }
        }

        /* Mobile styles */
        @media (max-width: 768px) {
          .header {
            padding: 0.8rem 1rem;
          }

          .header-container {
            flex-wrap: wrap;
          }

          .header-nav {
            order: 3;
            width: 100%;
            justify-content: center;
            margin-top: 0.8rem;
            gap: 0.8rem;
          }

          .header-nav button {
            padding: 0.5rem 1rem;
            font-size: 1rem;
          }

          .user-name {
            display: none;
          }

          .user-info {
            padding: 0.4rem 0.8rem;
          }

          .auth-button {
            padding: 0.5rem 1rem;
            font-size: 0.9rem;
          }
        }

        @media (max-width: 480px) {
          .header {
            padding: 0.6rem 0.8rem;
            height: 60px;
          }
          
          .logo-icon {
            font-size: 1.5rem;
          }

          .header-nav {
            gap: 0.5rem;
          }

          .header-nav button {
            padding: 0.4rem 0.8rem;
            font-size: 0.9rem;
          }
          
          .auth-button {
            padding: 0.4rem 0.8rem;
            font-size: 0.85rem;
          }
          
          .user-info {
            padding: 0.3rem 0.6rem;
          }
        }
      `}</style>
    </header>
  );
};

export default Header;