// components/bracket/BracketConnector.tsx
import React from 'react';

interface BracketConnectorProps {
  fromRound: number;
  fromMatch: number;
  toRound: number;
  toMatch: number;
  maxMatches: number;
}

const BracketConnector: React.FC<BracketConnectorProps> = ({ 
  fromRound, 
  fromMatch, 
  toRound, 
  toMatch,
  maxMatches
}) => {
  // Calculate positions based on grid layout
  // Each match takes 2 grid rows (35px height + 35px gap = 70px total per match)
  const fromTop = (fromMatch * 2 + 1) * 35; // Middle of from match
  const toTop = (toMatch * 2 + 1) * 35; // Middle of to match
  const left = fromRound * 280 + 220; // Position after match column
  const height = Math.abs(toTop - fromTop);
  const verticalPosition = Math.min(fromTop, toTop);
  
  return (
    <>
      {/* Horizontal line from match to vertical connector */}
      <div 
        className="connector-line connector-line-horizontal"
        style={{
          top: `${fromTop}px`,
          left: `${left}px`,
          width: '30px'
        }}
      />
      
      {/* Vertical line connecting matches */}
      <div 
        className="connector-line connector-line-vertical"
        style={{
          top: `${verticalPosition}px`,
          left: `${left + 30}px`,
          height: `${height}px`
        }}
      />
      
      <style jsx>{`
        .connector-line {
          position: absolute;
          background: linear-gradient(90deg, #334155, #475569);
          z-index: -1;
        }
        
        .connector-line-horizontal {
          height: 2px;
        }
        
        .connector-line-vertical {
          width: 2px;
        }
      `}</style>
    </>
  );
};

export default BracketConnector;