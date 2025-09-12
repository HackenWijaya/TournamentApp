// components/bracket/ConnectorLines.tsx
import React from 'react';

interface ConnectorLinesProps {
  roundsCount: number;
  matchesPerRound: number[];
}

const ConnectorLines: React.FC<ConnectorLinesProps> = ({ roundsCount, matchesPerRound }) => {
  return (
    <div className="connector-lines-container">
      {/* Connector lines will be rendered here */}
      
      <style jsx>{`
        .connector-lines-container {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          pointer-events: none;
          z-index: 0;
        }
      `}</style>
    </div>
  );
};

export default ConnectorLines;