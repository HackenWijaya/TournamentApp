import React, { ReactNode } from "react";
import Header from "./Header";
import Sidebar from "./Sidebar";

type LayoutProps = {
  children: ReactNode;
};

const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="layout">
      <Header />
      <div className="layout-container">
        <Sidebar />
        <main className="main-content">
          {children}
        </main>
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
        .layout-container {
          display: flex;
          min-height: 100vh;
          margin-top: 70px;
        }
        
        .main-content {
          flex: 1;
          padding: 1rem;
          margin-left: 80px;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          width: calc(100% - 80px);
        }
        
        /* Tablet styles */
        @media (max-width: 1024px) {
          .main-content {
            margin-left: 70px;
            padding: 1rem;
            width: calc(100% - 70px);
          }
        }
        
        /* Mobile styles */
        @media (max-width: 768px) {
          .layout-container {
            margin-top: 70px;
          }
          
          .main-content {
            margin-left: 70px;
            padding: 1rem;
            width: calc(100% - 70px);
          }
        }
        
        @media (max-width: 480px) {
          .layout-container {
            margin-top: 70px;
          }
          
          .main-content {
            margin-left: 60px;
            padding: 0.5rem;
            width: calc(100% - 60px);
          }
        }
      `}</style>
    </div>
  );
};

export default Layout;