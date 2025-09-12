import React from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/router";

type MenuItem = {
  title: string;
  path: string;
  roles: string[];
  icon: string;
};

const Sidebar: React.FC = () => {
  const { data: session } = useSession();
  const router = useRouter();
  
  // Gunakan role dari session jika tersedia
  const userRole = session?.user?.role || "PLAYER";

  // Definisikan menu items berdasarkan role
  const menuItems: MenuItem[] = [
    {
      title: "Dashboard",
      path: "/dashboard",
      roles: ["PLAYER", "ORGANIZER", "ADMIN"],
      icon: "M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z"
    },
    {
      title: "View Tournaments",
      path: "/tournaments",
      roles: ["PLAYER", "ORGANIZER", "ADMIN"],
      icon: "M5 4a2 2 0 012-2h6a2 2 0 012 2v14l-5-2.5L5 18V4z"
    },
    {
      title: "History",
      path: "/history",
      roles: ["PLAYER", "ORGANIZER", "ADMIN"],
      icon: "M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
    },
    {
      title: "Apply Organizer",
      path: "/apply-organizer",
      roles: ["PLAYER"],
      icon: "M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
    },
    {
      title: "Create Tournament",
      path: "/create-tournament",
      roles: ["ORGANIZER", "ADMIN"],
      icon: "M12 6v6m0 0v6m0-6h6m-6 0H6"
    },
    {
      title: "Manage Users",
      path: "/manage-users",
      roles: ["ADMIN"],
      icon: "M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"
    },
    {
      title: "Manage Tournaments",
      path: "/manage-tournaments",
      roles: ["ADMIN"],
      icon: "M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
    }
  ];

  // Filter menu items berdasarkan role user
  const filteredMenuItems = menuItems.filter(item => item.roles.includes(userRole));

  const handleNavigation = (path: string) => {
    router.push(path);
  };

  const isActive = (path: string) => {
    return router.pathname === path;
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-content">
        {/* Logo Section */}
        <div className="logo-section">
          <button 
            onClick={() => router.push("/")} 
            className="logo-button"
            aria-label="Home"
            title="Turnamen"
          >
            <div className="logo-wrapper">
              <span className="logo-t-top"></span>
              <span className="logo-t-base"></span>
            </div>
          </button>
        </div>
        
        {/* Navigation Menu */}
        <nav className="sidebar-nav">
          <ul className="nav-list">
            {filteredMenuItems.map((item) => (
              <li key={item.path} className="nav-item">
                <button
                  onClick={() => handleNavigation(item.path)}
                  className={`nav-link ${isActive(item.path) ? "active" : ""}`}
                  aria-label={item.title}
                  title={item.title}
                >
                  <svg 
                    className="nav-icon" 
                    fill="none" 
                    stroke="currentColor" 
                    viewBox="0 0 24 24" 
                    width="24" 
                    height="24"
                  >
                    <path 
                      strokeLinecap="round" 
                      strokeLinejoin="round" 
                      strokeWidth={2} 
                      d={item.icon} 
                    />
                  </svg>
                </button>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <style jsx>{`
        .sidebar {
          width: 80px;
          background-color: #1e293b;
          height: calc(100vh - 70px);
          position: fixed;
          top: 70px;
          left: 0;
          overflow-y: auto;
          border-right: 1px solid #334155;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          box-shadow: 4px 0 10px rgba(0, 0, 0, 0.3);
          z-index: 102;
          box-sizing: border-box;
        }

        .sidebar-content {
          padding: 10px 0;
          width: 100%;
        }

        /* Logo Section */
        .logo-section {
          padding: 10px 0;
          border-bottom: 1px solid #334155;
          margin-bottom: 10px;
        }

        .logo-button {
          background: none;
          border: none;
          color: #f1f5f9;
          cursor: pointer;
          padding: 15px;
          border-radius: 12px;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          display: flex;
          align-items: center;
          justify-content: center;
          width: 60px;
          height: 60px;
          position: relative;
          margin: 0 auto;
          overflow: visible;
        }

        .logo-button:hover {
          background-color: rgba(255, 255, 255, 0.1);
          transform: translateY(-2px);
        }

        .logo-wrapper {
          position: relative;
          width: 32px;
          height: 32px;
        }

        .logo-t-top {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 6px;
          background-color: #3b82f6;
          border-radius: 3px;
        }

        .logo-t-base {
          position: absolute;
          top: 0;
          left: 50%;
          transform: translateX(-50%);
          width: 6px;
          height: 32px;
          background-color: #3b82f6;
          border-radius: 3px;
        }

        /* Navigation Styles */
        .sidebar-nav {
          padding: 0;
        }

        .nav-list {
          list-style: none;
          padding: 0;
          margin: 0;
        }

        .nav-item {
          margin-bottom: 5px;
        }

        .nav-link {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 60px;
          height: 60px;
          background: none;
          border: none;
          color: #94a3b8;
          font-size: 1.5rem;
          cursor: pointer;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          position: relative;
          border-radius: 12px;
          margin: 0 auto;
          padding: 0;
          overflow: visible;
        }

        .nav-link:hover {
          color: #f1f5f9;
          background-color: rgba(255, 255, 255, 0.1);
          transform: translateY(-2px);
        }

        .nav-link.active {
          color: #f1f5f9;
          background-color: rgba(59, 130, 246, 0.2);
        }

        .nav-icon {
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          width: 24px;
          height: 24px;
        }

        /* Tablet styles */
        @media (max-width: 1024px) {
          .sidebar {
            width: 70px;
            height: calc(100vh - 70px);
          }
          
          .logo-button,
          .nav-link {
            width: 50px;
            height: 50px;
          }
          
          .logo-wrapper {
            width: 28px;
            height: 28px;
          }
          
          .logo-t-top {
            height: 5px;
          }
          
          .logo-t-base {
            width: 5px;
            height: 28px;
          }
          
          .nav-link {
            font-size: 1.3rem;
          }
        }

        /* Mobile styles */
        @media (max-width: 768px) {
          .sidebar {
            width: 70px;
            height: calc(100vh - 70px);
          }
          
          .logo-button,
          .nav-link {
            width: 50px;
            height: 50px;
          }
          
          .logo-wrapper {
            width: 28px;
            height: 28px;
          }
          
          .logo-t-top {
            height: 5px;
          }
          
          .logo-t-base {
            width: 5px;
            height: 28px;
          }
          
          .nav-link {
            font-size: 1.3rem;
          }
        }

        @media (max-width: 480px) {
          .sidebar {
            width: 60px;
            height: calc(100vh - 60px);
            top: 60px;
          }
          
          .logo-button,
          .nav-link {
            width: 40px;
            height: 40px;
            padding: 10px;
          }
          
          .logo-wrapper {
            width: 24px;
            height: 24px;
          }
          
          .logo-t-top {
            height: 4px;
          }
          
          .logo-t-base {
            width: 4px;
            height: 24px;
          }
          
          .nav-link {
            font-size: 1.2rem;
          }
        }
      `}</style>
    </aside>
  );
};

export default Sidebar;